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
const BATCH_SIZE = 18;
let filteredBlocks = [];
let nextIndex = 0;
let groupElements = new Map();
let loadObserver = null;
let isAppending = false;

function renderTabs() {
  $("#categoryTabs").innerHTML = categories.map(category => `
    <button class="database-tab ${category.id === activeCategory ? "active" : ""}" data-category="${category.id}" type="button">${category.icon} ${category.label}</button>`).join("");
  $("#categoryTabs").querySelectorAll("button").forEach(button => button.addEventListener("click", () => {
    activeCategory = button.dataset.category;
    renderTabs();
    prepareBlocks();
  }));
}

function makeCard(block) {
  const card = document.createElement("a");
  card.className = "object-card";
  card.href = `block.html?id=${encodeURIComponent(block.name)}`;
  card.title = block.displayName;
  card.innerHTML = `${blockCubeMarkup(block.name, block.displayName)}<span>${block.displayName}</span>`;
  return card;
}

function disconnectLoader() {
  if (loadObserver) loadObserver.disconnect();
  loadObserver = null;
}

function prepareBlocks() {
  disconnectLoader();
  nextIndex = 0;
  isAppending = false;

  const keyword = $("#blockSearch").value.trim().toLocaleLowerCase();
  const sort = $("#blockSort").value;
  filteredBlocks = normalizedBlocks.filter(block =>
    (activeCategory === "all" || block.category === activeCategory) &&
    (block.name.includes(keyword) || block.displayName.toLocaleLowerCase().includes(keyword) || String(block.id).includes(keyword) || String(block.material ?? "").toLowerCase().includes(keyword))
  );

  if (sort === "name-asc") filteredBlocks.sort((a,b) => a.displayName.localeCompare(b.displayName));
  if (sort === "name-desc") filteredBlocks.sort((a,b) => b.displayName.localeCompare(a.displayName));
  if (sort === "id-asc") filteredBlocks.sort((a,b) => a.id - b.id);
  if (sort === "hardness-desc") filteredBlocks.sort((a,b) => (b.hardness ?? -1) - (a.hardness ?? -1));

  $("#entryCount").textContent = `${filteredBlocks.length} entries`;
  groupElements = new Map();
  const results = $("#blockGroups");
  results.innerHTML = "";

  if (!filteredBlocks.length) {
    results.innerHTML = '<div class="empty-results">No blocks found. Try another keyword.</div>';
    return;
  }

  const grouped = activeCategory === "all"
    ? categories.filter(category => category.id !== "all").map(category => ({ ...category, entries: filteredBlocks.filter(block => block.category === category.id) })).filter(group => group.entries.length)
    : [{ id: activeCategory, label: categories.find(category => category.id === activeCategory)?.label ?? "Blocks", entries: filteredBlocks }];

  for (const group of grouped) {
    const details = document.createElement("details");
    details.className = "database-group";
    details.open = true;
    const summary = document.createElement("summary");
    summary.innerHTML = `${group.label.toUpperCase()} <span>${group.entries.length} entries</span>`;
    const grid = document.createElement("div");
    grid.className = "object-grid";
    details.append(summary, grid);
    results.append(details);
    groupElements.set(group.id, grid);
  }

  // A single sentinel loads the next group of cards as the visitor scrolls.
  const sentinel = document.createElement("div");
  sentinel.className = "blocks-load-sentinel";
  sentinel.setAttribute("aria-hidden", "true");
  results.append(sentinel);

  if ("IntersectionObserver" in window) {
    loadObserver = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) appendNextBatch();
    }, { rootMargin: "700px 0px" });
    loadObserver.observe(sentinel);
  }

  // Always paint the first batch immediately; remaining batches are appended progressively.
  appendNextBatch();
}

function appendNextBatch() {
  if (isAppending || nextIndex >= filteredBlocks.length) return;
  isAppending = true;
  const end = Math.min(nextIndex + BATCH_SIZE, filteredBlocks.length);
  const fragments = new Map();
  for (const [groupId] of groupElements) fragments.set(groupId, document.createDocumentFragment());

  for (; nextIndex < end; nextIndex++) {
    const block = filteredBlocks[nextIndex];
    const fragment = fragments.get(block.category);
    if (fragment) fragment.append(makeCard(block));
  }
  for (const [groupId, fragment] of fragments) groupElements.get(groupId).append(fragment);
  isAppending = false;

  const sentinel = $(".blocks-load-sentinel");
  if (nextIndex >= filteredBlocks.length) {
    disconnectLoader();
    sentinel?.remove();
  } else if (loadObserver && sentinel) {
    // Re-observe after appending: if the sentinel is still near the viewport,
    // the next batch can load without requiring an extra scroll gesture.
    loadObserver.unobserve(sentinel);
    loadObserver.observe(sentinel);
  } else if (!loadObserver) {
    // Older browser fallback: yield between batches so the page remains responsive.
    setTimeout(appendNextBatch, 40);
  }
}

$("#blockSearch").addEventListener("input", prepareBlocks);
$("#blockSort").addEventListener("change", prepareBlocks);
renderTabs();
prepareBlocks();
