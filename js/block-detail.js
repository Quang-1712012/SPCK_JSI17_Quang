import { blocks } from "../Data/blocks.js";
import { blockCubeMarkup } from "./components/block-renderer.js";
import { items } from "../Data/items.js";
import { recipes } from "../Data/recipes.js";
import {
  loadItemTextures,
  getItemImageUrl
} from "./components/item-image.js";

const id = new URLSearchParams(location.search).get("id");
const block = blocks.find(entry => entry.name === id);

const root = document.querySelector("#blockDetail");

const itemByName = new Map(
  items.map(item => [item.name, item])
);

const itemById = new Map(
  items.map(item => [item.id, item])
);

const blockItem = itemByName.get(block?.name);

const blockRecipes = blockItem
  ? recipes[String(blockItem.id)] ?? []
  : [];
const textureMap = await loadItemTextures();

function property(label, value) {
  return `
    <div style="padding:14px;border-right:1px solid #303438;border-bottom:1px solid #303438">
      <small style="color:#9da7ae">${label}</small>
      <div style="font-weight:700;margin-top:6px;overflow-wrap:anywhere">
        ${value}
      </div>
    </div>
  `;
}

// RENDER CRAFTING RECIPE
function renderRecipe(recipe) {
  const grid = Array(9).fill(null);

  // Shaped recipe
  if (recipe.inShape) {
    const shape = recipe.inShape;

    const height = shape.length;
    const width = Math.max(
      0,
      ...shape.map(row => row.length)
    );

    const offsetX = Math.floor((3 - width) / 2);
    const offsetY = Math.floor((3 - height) / 2);

    shape.forEach((row, y) => {
      row.forEach((itemId, x) => {
        if (itemId !== null && itemId !== undefined) {
          grid[(y + offsetY) * 3 + x + offsetX] = itemId;
        }
      });
    });
  }

  // Shapeless recipe
  else if (recipe.ingredients) {
    recipe.ingredients.slice(0, 9).forEach((itemId, index) => {
      grid[index] = itemId;
    });
  }

  const result = itemById.get(recipe.result.id);

  const slots = grid.map(itemId => {
    const item = itemById.get(itemId);

    if (!item) {
      return `<div class="craft-slot"></div>`;
    }

    return `
      <a class="craft-slot"
         href="item.html?id=${encodeURIComponent(item.name)}"
         title="${item.displayName}">
        <img
          src="../assets/minecraft-assets/1.21.11/items/${item.name}.png"
          alt="${item.displayName}"
          onerror="if(!this.dataset.fallback){this.dataset.fallback='1';this.src=this.src.replace('/items/','/blocks/')}else{this.onerror=null;this.style.visibility='hidden'}">
      </a>
    `;
  }).join("");

  return `
    <div class="craft-recipe">

      <div class="craft-section">
        <h3>CRAFTING TABLE</h3>
        <div class="craft-grid">
          ${slots}
        </div>
      </div>

      <span class="craft-arrow">➜</span>

      <div class="craft-result">
        <h3>RESULT</h3>

        ${result
      ? `
              <a class="craft-slot"
                 href="item.html?id=${encodeURIComponent(result.name)}">
                <img
                  src="${getItemImageUrl(result.name, textureMap)}"
                  alt="${result.displayName}"
                  onerror="if(!this.dataset.fallback){this.dataset.fallback='1';this.src=this.src.replace('/items/','/blocks/')}else{this.onerror=null;this.style.visibility='hidden'}">
              </a>

              <strong>${result.displayName}</strong>
              <small>× ${recipe.result.count}</small>
            `
      : "Unknown item"
    }
      </div>

    </div>
  `;
}

// CHECK BLOCK
if (!block || ["air", "cave_air", "void_air"].includes(block.name)) {

  root.innerHTML = `
    <div class="empty-results">
      <h1>Block not found</h1>
      <a href="blocks.html">← Back to Blocks</a>
    </div>
  `;

} else {

  const title = block.displayName;

  // In minecraft-data, block.drops contains ITEM IDs, not BLOCK IDs.
  const drops = (block.drops ?? [])
    .map(dropId => itemById.get(dropId))
    .filter(Boolean);

  document.title = `${title} | MineOS`;

  root.innerHTML = `
    <div style="font-size:13px;color:#aab2b8;margin-bottom:22px">
      <a href="../index.html">Home</a>
     　›　
      <a href="blocks.html">Blocks</a>
     　›　
      <strong>${title}</strong>
    </div>

    <section class="database-panel" style="padding:24px">

      <div style="display:grid;grid-template-columns:110px minmax(0,1fr);gap:24px;align-items:start">

        <div style="width:110px;height:110px;display:grid;place-items:center;background:#111416;border:2px solid #303438">
          ${blockCubeMarkup(block.name, title)}
        </div>

        <div>
          <h1 style="font-size:clamp(30px,5vw,48px);margin:0 0 10px">
            ${title}
          </h1>

          <span class="database-tab active" style="display:inline-block;cursor:default">
            BLOCK
          </span>

          <p style="color:#b9c1c8;line-height:1.7;margin-top:18px">
            ${title} is a block in Minecraft.
            The technical properties below are sourced from
            the Minecraft Java Edition 1.21.11 dataset.
          </p>
        </div>

      </div>

      <h2 style="margin:30px 0 12px;font-size:16px;color:#c6cdd2">
        PROPERTIES
      </h2>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));border:2px solid #303438;background:#111416">

        ${property("JAVA ID", `minecraft:${block.name}`)}
        ${property("NUMERIC ID", block.id)}
        ${property("HARDNESS", block.hardness ?? "Unknown")}
        ${property("BLAST RESISTANCE", block.resistance ?? "Unknown")}
        ${property("MATERIAL", block.material ?? "Unknown")}
        ${property("DIGGABLE", block.diggable ? "Yes" : "No")}
        ${property("TRANSPARENT", block.transparent ? "Yes" : "No")}
        ${property("EMITTED LIGHT", block.emitLight ?? 0)}
        ${property("LIGHT FILTER", block.filterLight ?? 0)}
        ${property("BOUNDING BOX", block.boundingBox ?? "Unknown")}

      </div>

      <h2 style="margin:30px 0 12px;font-size:16px;color:#c6cdd2">
        CRAFTING RECIPES
      </h2>

      ${blockRecipes.length
      ? blockRecipes.map(renderRecipe).join("")
      : `
            <div class="empty-results">
              No crafting recipes available for this block.
            </div>
          `
    }

      ${drops.length
      ? `
            <h2 style="margin:30px 0 12px;font-size:16px;color:#c6cdd2">
              DATASET DROP REFERENCES
            </h2>

            <div class="object-grid">
              ${drops.map(drop => `
                <a class="object-card" href="item.html?id=${encodeURIComponent(drop.name)}" title="${drop.displayName}">
                  <img
                    src="../assets/minecraft-assets/1.21.11/items/${drop.name}.png"
                    alt="${drop.displayName}"
                    loading="lazy"
                    onerror="this.onerror=null;this.src='../assets/minecraft-assets/1.21.11/blocks/${drop.name}.png';this.onerror=function(){this.style.visibility='hidden'}">
                  <span>${drop.displayName}</span>
                </a>
              `).join("")}
            </div>
          `
      : ""
    }

      <p style="color:#879198;font-size:12px;margin:18px 0 0">
        Raw properties from PrismarineJS minecraft-data · Java Edition 1.21.11.
        Drop references are item IDs from the source dataset;
        they are not a complete loot-condition explanation.
      </p>

    </section>

    <p style="margin-top:20px">
      <a href="blocks.html">← Back to all blocks</a>
    </p>
  `;
}