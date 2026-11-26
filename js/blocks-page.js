import { blocks } from "../Data/blocks.js";
import { blockCubeMarkup } from "./components/block-renderer.js";

const $ = (selector) => document.querySelector(selector);
const categories = [
  { id: "all", label: "All", icon: "🧱" },
  { id: "building", label: "Building", icon: "🏠" },
  { id: "natural", label: "Natural", icon: "🌿" },
  { id: "ores", label: "Ores & Minerals", icon: "💎" },
  { id: "functional", label: "Functional", icon: "⚙️" },
  { id: "redstone", label: "Redstone", icon: "🔴" },
  { id: "other", label: "Other", icon: "📦" }
];

const ignored = new Set(["air", "cave_air", "void_air"]);
const redstonePattern = /(redstone|repeater|comparator|observer|piston|dispenser|dropper|hopper|target|daylight_detector|tripwire|lever|button|pressure_plate|rail|note_block|redstone_lamp|sculk_sensor|lightning_rod)/;
const functionalPattern = /(crafting_table|furnace|smoker|blast_furnace|anvil|grindstone|smithing_table|cartography_table|fletching_table|loom|stonecutter|enchanting_table|brewing_stand|chest|barrel|shulker_box|beacon|lectern|bell|door|trapdoor|bed|sign|banner|campfire|lantern|torch|ladder|scaffolding|cauldron|flower_pot)/;
const orePattern = /(ore|ancient_debris|raw_(iron|gold|copper)_block|amethyst_block|coal_block|diamond_block|emerald_block|lapis_block|redstone_block|netherite_block)/;
const naturalPattern = /^(stone|deepslate|granite|diorite|andesite|tuff|calcite|dripstone|dirt|grass_block|podzol|mycelium|sand|red_sand|gravel|clay|mud|moss|snow|ice|packed_ice|blue_ice|water|lava|oak_log|spruce_log|birch_log|jungle_log|acacia_log|dark_oak_log|mangrove|cherry|crimson|warped|netherrack|end_stone|basalt|blackstone|obsidian|bedrock|glowstone|terracotta)/;

function categoryOf(block) {
  const name = block.name;
  if (redstonePattern.test(name)) return "redstone";
  if (functionalPattern.test(name)) return "functional";
  if (orePattern.test(name)) return "ores";
  if (naturalPattern.test(name) || /_ore$/.test(name)) return "natural";
  if (/(planks|stairs|slab|wall|fence|fence_gate|wood|wooden|wool|concrete|glass|bricks|stone_brick|terracotta|carpet|copper|quartz_block|prismarine)/.test(name)) return "building";
  return "other";
}

const normalizedBlocks = blocks.filter(block => !ignored.has(block.name)).map(block => ({ ...block, category: categoryOf(block) }));
let activeCategory = "all";

function displayName(name) {
  return name.replaceAll("_", " ").replace(/\b\w/g, letter => letter.toUpperCase());
}

function renderTabs() {
  $("#categoryTabs").innerHTML = categories.map(category => `
    <button class="database-tab ${category.id === activeCategory ? "active" : ""}" data-category="${category.id}" type="button">${category.icon} ${category.label}</button>`).join("");
  $("#categoryTabs").querySelectorAll("button").forEach(button => button.addEventListener("click", () => {
    activeCategory = button.dataset.category;
    renderTabs();
    renderBlocks();
  }));
}

function renderBlocks() {
  const keyword = $("#blockSearch").value.trim().toLocaleLowerCase();
  const sort = $("#blockSort").value;
  let filtered = normalizedBlocks.filter(block =>
    (activeCategory === "all" || block.category === activeCategory) &&
    (block.name.includes(keyword) || block.displayName.toLocaleLowerCase().includes(keyword) || String(block.id).includes(keyword) || String(block.material ?? "").toLowerCase().includes(keyword))
  );

  if (sort === "name-asc") filtered.sort((a,b) => a.displayName.localeCompare(b.displayName));
  if (sort === "name-desc") filtered.sort((a,b) => b.displayName.localeCompare(a.displayName));
  if (sort === "id-asc") filtered.sort((a,b) => a.id - b.id);
  if (sort === "hardness-desc") filtered.sort((a,b) => (b.hardness ?? -1) - (a.hardness ?? -1));

  $("#entryCount").textContent = `${filtered.length} entries`;
  if (!filtered.length) {
    $("#blockGroups").innerHTML = '<div class="empty-results">No blocks found. Try another keyword.</div>';
    return;
  }

  const grouped = activeCategory === "all"
    ? categories.filter(category => category.id !== "all").map(category => ({ ...category, entries: filtered.filter(block => block.category === category.id) })).filter(group => group.entries.length)
    : [{ label: categories.find(category => category.id === activeCategory)?.label ?? "Blocks", entries: filtered }];

  $("#blockGroups").innerHTML = grouped.map(group => `
    <details class="database-group" open>
      <summary>${group.label.toUpperCase()} <span>${group.entries.length} entries</span></summary>
      <div class="object-grid">${group.entries.map(block => `
        <a class="object-card" href="block.html?id=${encodeURIComponent(block.name)}" title="${block.displayName}">
          ${blockCubeMarkup(block.name, block.displayName)}
          <span>${block.displayName}</span>
        </a>`).join("")}
      </div>
    </details>`).join("");
}

$("#blockSearch").addEventListener("input", renderBlocks);
$("#blockSort").addEventListener("change", renderBlocks);
renderTabs();
renderBlocks();
