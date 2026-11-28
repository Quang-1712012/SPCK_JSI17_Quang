import { items } from "../Data/items.js";
import { recipes } from "../Data/recipes.js";

const id = new URLSearchParams(location.search).get("id");
const item = items.find(entry => entry.name === id);
const root = document.querySelector("#itemDetail");

const itemById = new Map(items.map(entry => [entry.id, entry]));

function itemImage(itemName) {
  return `../assets/minecraft-assets/1.21.11/items/${itemName}.png`;
}

function renderItemSlot(itemId) {
  if (itemId === null || itemId === undefined) {
    return `<div class="craft-slot"></div>`;
  }

  const ingredient = itemById.get(itemId);
  if (!ingredient || ingredient.name === "air") {
    return `<div class="craft-slot"></div>`;
  }

  const image = itemImage(ingredient.name);
  return `
    <a class="craft-slot"
       href="item.html?id=${encodeURIComponent(ingredient.name)}"
       title="${ingredient.displayName}">
      <img src="${image}"
           alt="${ingredient.displayName}"
           loading="lazy"
           onerror="if(!this.dataset.fallback){this.dataset.fallback='1';this.src=this.src.replace('/items/','/blocks/')}else{this.style.display='none'}">
    </a>
  `;
}

function renderRecipe(recipe, index) {
  const grid = Array(9).fill(null);

  if (Array.isArray(recipe.inShape)) {
    const shape = recipe.inShape;
    const height = Math.min(shape.length, 3);
    const width = Math.min(3, Math.max(0, ...shape.map(row => row.length)));
    const offsetX = Math.floor((3 - width) / 2);
    const offsetY = Math.floor((3 - height) / 2);

    shape.slice(0, 3).forEach((row, y) => {
      row.slice(0, 3).forEach((ingredientId, x) => {
        if (ingredientId !== null && ingredientId !== undefined) {
          grid[(y + offsetY) * 3 + x + offsetX] = ingredientId;
        }
      });
    });
  } else if (Array.isArray(recipe.ingredients)) {
    recipe.ingredients.slice(0, 9).forEach((ingredientId, slot) => {
      grid[slot] = ingredientId;
    });
  }

  return `
    <div class="craft-recipe">
      <div class="craft-section">
        <h3>${recipe.inShape ? "CRAFTING TABLE" : "SHAPELESS RECIPE"} · ${index + 1}</h3>
        <div class="craft-grid">
          ${grid.map(renderItemSlot).join("")}
        </div>
      </div>
      <span class="craft-arrow" aria-hidden="true">➜</span>
      <div class="craft-result">
        <h3>RESULT</h3>
        <a class="craft-slot" href="item.html?id=${encodeURIComponent(item.name)}" title="${item.displayName}">
          <img src="${itemImage(item.name)}"
               alt="${item.displayName}"
               onerror="if(!this.dataset.fallback){this.dataset.fallback='1';this.src=this.src.replace('/items/','/blocks/')}else{this.style.display='none'}">
        </a>
        <strong>${item.displayName}</strong>
        <small>× ${recipe.result?.count ?? 1}</small>
      </div>
    </div>
  `;
}

if (!root) {
  console.error("MineOS: #itemDetail element was not found.");
} else if (!item) {
  root.innerHTML = `<div class="empty-results"><h1>Item not found</h1><a href="items.html">← Back to Items</a></div>`;
} else {
  const title = item.displayName;
  const image = itemImage(item.name);
  const itemRecipes = recipes[String(item.id)] ?? [];

  document.title = `${title} | MineOS`;

  root.innerHTML = `
    <div style="font-size:13px;color:#aab2b8;margin-bottom:22px">
      <a href="../index.html">Home</a>　›　<a href="items.html">Items</a>　›　<strong>${title}</strong>
    </div>

    <section class="database-panel" style="padding:24px">
      <div style="display:grid;grid-template-columns:110px minmax(0,1fr);gap:24px;align-items:start">
        <div style="width:110px;height:110px;display:grid;place-items:center;background:#111416;border:2px solid #303438">
          <img src="${image}" alt="${title}"
               onerror="if(!this.dataset.fallback){this.dataset.fallback='1';this.src=this.src.replace('/items/','/blocks/')}else{this.style.display='none'}"
               style="width:64px;height:64px;object-fit:contain;image-rendering:pixelated">
        </div>
        <div>
          <h1 style="font-size:clamp(30px,5vw,48px);margin:0 0 10px">${title}</h1>
          <span class="database-tab active" style="display:inline-block;cursor:default">ITEM</span>
          <p style="color:#b9c1c8;line-height:1.7;margin-top:18px">
            ${title} is an item in Minecraft. Technical properties and crafting recipes are based on the Minecraft Java Edition 1.21.11 dataset.
          </p>
        </div>
      </div>

      <h2 style="margin:30px 0 12px;font-size:16px;color:#c6cdd2">PROPERTIES</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));border:2px solid #303438;background:#111416">
        <div style="padding:14px;border-right:1px solid #303438"><small style="color:#9da7ae">JAVA ID</small><div style="font-weight:700;margin-top:6px">minecraft:${item.name}</div></div>
        <div style="padding:14px;border-right:1px solid #303438"><small style="color:#9da7ae">NUMERIC ID</small><div style="font-weight:700;margin-top:6px">${item.id}</div></div>
        <div style="padding:14px"><small style="color:#9da7ae">STACK SIZE</small><div style="font-weight:700;margin-top:6px">${item.stackSize}</div></div>
      </div>

      <h2 style="margin:30px 0 12px;font-size:16px;color:#c6cdd2">CRAFTING RECIPES</h2>
      ${itemRecipes.length
        ? itemRecipes.map(renderRecipe).join("")
        : `<div class="empty-results">No crafting recipe available for this item in the current dataset.</div>`}

      <p style="color:#879198;font-size:12px;margin:18px 0 0">
        Source: PrismarineJS minecraft-data · Minecraft Java Edition 1.21.11.
        Only recipes present in the source dataset are displayed.
      </p>
    </section>

    <p style="margin-top:20px"><a href="items.html">← Back to all items</a></p>
  `;
}
