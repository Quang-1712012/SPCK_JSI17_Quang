import { items } from "../Data/items.js";

const $ = (selector) => document.querySelector(selector);
const categories = [
  { id: "all", label: "All", icon: "📦" },
  { id: "resources", label: "Resources", icon: "⛏️" },
  { id: "tools", label: "Tools", icon: "⚒️" },
  { id: "weapons", label: "Weapons", icon: "⚔️" },
  { id: "equipment", label: "Equipment", icon: "🛡️" },
  { id: "food", label: "Food", icon: "🍞" },
  { id: "seeds", label: "Seeds", icon: "🌱" },
  { id: "potions", label: "Potions", icon: "🧪" },
  { id: "misc", label: "Misc", icon: "🧰" }
];

const ignored = new Set(["air"]);
const patterns = {
  tools: /_(pickaxe|axe|shovel|hoe)$|^(fishing_rod|flint_and_steel|shears|brush|carrot_on_a_stick|warped_fungus_on_a_stick|spyglass|compass|clock)$/,
  weapons: /_(sword|bow|crossbow|trident|mace)$|^(arrow|spectral_arrow|tipped_arrow)$/,
  equipment: /_(helmet|chestplate|leggings|boots|shield|elytra|horse_armor|harness)$|^(turtle_helmet|shield|elytra)$/,
  food: /^(apple|golden_apple|enchanted_golden_apple|bread|cookie|cake|pumpkin_pie|mushroom_stew|rabbit_stew|beetroot_soup|honey_bottle|rotten_flesh|spider_eye|pufferfish|tropical_fish|salmon|cod|cooked_|beef|porkchop|chicken|mutton|rabbit|potato|carrot|beetroot|melon_slice|sweet_berries|glow_berries|chorus_fruit|dried_kelp|suspicious_stew)/,
  seeds: /(_seeds$|_sapling$|_propagule$|_fungus$|_roots$|_crop$)|^(wheat_seeds|pumpkin_seeds|melon_seeds|beetroot_seeds|torchflower_seeds|pitcher_pod)$/,
  potions: /^(potion|splash_potion|lingering_potion|tipped_arrow|glass_bottle|dragon_breath)$/
};

function categoryOf(item) {
  const name = item.name;
  for (const key of ["tools", "weapons", "equipment", "food", "seeds", "potions"]) {
    if (patterns[key].test(name)) return key;
  }
  if (/^(iron_ingot|gold_ingot|copper_ingot|netherite_ingot|diamond|emerald|lapis_lazuli|redstone|quartz|coal|raw_|amethyst_shard|flint|stick|string|leather|feather|gunpowder|blaze_rod|ender_pearl|prismarine_shard|prismarine_crystals|phantom_membrane|slime_ball|honeycomb|ink_sac|glow_ink_sac)/.test(name)) return "resources";
  return "misc";
}

const normalizedItems = items.filter(item => !ignored.has(item.name)).map(item => ({ ...item, category: categoryOf(item) }));
let activeCategory = "all";

function renderTabs() {
  $("#categoryTabs").innerHTML = categories.map(category => `
    <button class="database-tab ${category.id === activeCategory ? "active" : ""}" data-category="${category.id}" type="button">
      ${category.icon} ${category.label}
    </button>`).join("");
  $("#categoryTabs").querySelectorAll("button").forEach(button => {
    button.addEventListener("click", () => {
      activeCategory = button.dataset.category;
      renderTabs();
      renderItems();
    });
  });
}

function displayName(name) {
  return name.replaceAll("_", " ").replace(/\b\w/g, letter => letter.toUpperCase());
}

function renderItems() {
  const keyword = $("#itemSearch").value.trim().toLocaleLowerCase();
  const sort = $("#itemSort").value;
  let filtered = normalizedItems.filter(item =>
    (activeCategory === "all" || item.category === activeCategory) &&
    (item.name.includes(keyword) || item.displayName.toLocaleLowerCase().includes(keyword))
  );

  if (sort === "name-asc") filtered.sort((a,b) => a.displayName.localeCompare(b.displayName));
  if (sort === "name-desc") filtered.sort((a,b) => b.displayName.localeCompare(a.displayName));
  if (sort === "id-asc") filtered.sort((a,b) => a.id - b.id);

  $("#entryCount").textContent = `${filtered.length} entries`;
  if (!filtered.length) {
    $("#itemGroups").innerHTML = '<div class="empty-results">No items found. Try another keyword.</div>';
    return;
  }

  const grouped = activeCategory === "all"
    ? categories.filter(category => category.id !== "all").map(category => ({ ...category, entries: filtered.filter(item => item.category === category.id) })).filter(group => group.entries.length)
    : [{ label: categories.find(category => category.id === activeCategory)?.label ?? "Items", entries: filtered }];

  $("#itemGroups").innerHTML = grouped.map(group => `
    <details class="database-group" open>
      <summary>${group.label.toUpperCase()} <span>${group.entries.length} entries</span></summary>
      <div class="object-grid">${group.entries.map(item => `
        <a class="object-card" href="item.html?id=${encodeURIComponent(item.name)}" title="${item.displayName}">
          <img src="../assets/minecraft-assets/1.21.11/items/${item.name}.png" alt="" loading="lazy" onerror="this.onerror=null;this.src=this.src.replace('/items/','/blocks/');this.onerror=function(){this.style.visibility='hidden'}">
          <span>${item.displayName}</span>
        </a>`).join("")}
      </div>
    </details>`).join("");
}

$("#itemSearch").addEventListener("input", renderItems);
$("#itemSort").addEventListener("change", renderItems);
renderTabs();
renderItems();
