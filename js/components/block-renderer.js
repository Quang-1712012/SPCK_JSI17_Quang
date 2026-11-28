const ASSET_ROOT = "../assets/minecraft-assets/1.21.11/blocks/";

const SPECIAL = {
  grass_block: { top: ["grass_block_top.png"], bottom: ["dirt.png"], front: ["grass_block_side.png"], side: ["grass_block_side.png"] },
  podzol: { top: ["podzol_top.png"], bottom: ["dirt.png"], front: ["podzol_side.png"], side: ["podzol_side.png"] },
  mycelium: { top: ["mycelium_top.png"], bottom: ["dirt.png"], front: ["mycelium_side.png"], side: ["mycelium_side.png"] },
  water: { top: ["water_still.png"], front: ["water_still.png"], side: ["water_still.png"] },
  lava: { top: ["lava_still.png"], front: ["lava_still.png"], side: ["lava_still.png"] },
  oak_log: { top: ["oak_log_top.png"], bottom: ["oak_log_top.png"], front: ["oak_log.png"], side: ["oak_log.png"] },
  crafting_table: { top: ["crafting_table_top.png"], front: ["crafting_table_front.png"], side: ["crafting_table_side.png"] },
  furnace: { top: ["furnace_top.png"], front: ["furnace_front.png"], side: ["furnace_side.png"] },
  blast_furnace: { top: ["blast_furnace_top.png"], front: ["blast_furnace_front.png"], side: ["blast_furnace_side.png"] },
  smoker: { top: ["smoker_top.png"], front: ["smoker_front.png"], side: ["smoker_side.png"] },
  piston: { top: ["piston_top.png"], front: ["piston_side.png"], side: ["piston_side.png"] },
  sticky_piston: { top: ["piston_top_sticky.png"], front: ["piston_side.png"], side: ["piston_side.png"] },
  snow_block: { top: ["snow.png"], front: ["snow.png"], side: ["snow.png"] },
  chest: { top: ["barrel_top.png"], front: ["barrel_side.png"], side: ["barrel_side.png"] }
};

function aliasesFor(name) {
  const out = [];
  const add = value => { if (value && !out.includes(value)) out.push(value); };
  add(name);
  add(name.replace(/_wood$/, "_log"));
  add(name.replace(/^stripped_(.+)_wood$/, "stripped_$1_log"));
  add(name.replace(/^stripped_(.+)_log$/, "$1_log"));
  add(name.replace(/_(stairs|slab|wall|fence|fence_gate|button|pressure_plate|sign|wall_sign|hanging_sign|wall_hanging_sign|door|trapdoor)$/, "_planks"));
  add(name.replace(/_(stairs|slab|wall)$/, ""));
  add(name.replace(/_wood$/, "_planks"));
  add(name.replace(/_ore$/, "_ore"));
  if (name.endsWith("_bed")) add(name.replace(/_bed$/, "_wool"));
  if (name.startsWith("potted_")) add(name.replace(/^potted_/, ""));
  if (name.endsWith("_wall_torch")) add(name.replace("_wall_torch", "_torch"));
  if (name === "wall_torch") add("torch");
  if (name === "redstone_wall_torch") add("redstone_torch");
  if (name === "soul_wall_torch") add("soul_torch");
  if (name === "copper_wall_torch") add("copper_torch");
  if (name === "suspicious_sand") add("sand");
  if (name === "suspicious_gravel") add("gravel");
  if (name === "oak_wood") add("oak_log");
  if (name === "snow_block") add("snow");
  if (name === "end_portal") add("end_portal_frame_top");
  if (name === "infested_stone") add("stone");
  if (name.startsWith("infested_")) add(name.replace("infested_", ""));
  if (name.startsWith("waxed_")) add(name.replace("waxed_", ""));
  if (name === "moving_piston" || name === "piston_head") add("piston_side");
  if (name === "redstone_wire") add("redstone_dust_line0");
  if (name === "wheat") add("wheat_stage7");
  if (name === "carrots") add("carrots_stage3");
  if (name === "potatoes") add("potatoes_stage3");
  if (name === "cocoa") add("cocoa_stage2");
  if (name === "fire") add("fire_0");
  if (name === "soul_fire") add("soul_fire_0");
  return out;
}

function textureCandidates(name, faceName) {
  const explicit = SPECIAL[name]?.[faceName];
  if (explicit) return explicit;
  const suffixes = faceName === "top"
    ? ["_top.png", "_end.png", "_bottom.png", ".png", "_side.png", "_front.png"]
    : faceName === "bottom"
      ? ["_bottom.png", "_end.png", "_top.png", ".png", "_side.png", "_front.png"]
      : faceName === "side"
        ? ["_side.png", ".png", "_front.png", "_bottom.png", "_top.png"]
        : ["_front.png", ".png", "_side.png", "_bottom.png", "_top.png"];
  const result = [];
  for (const alias of aliasesFor(name)) {
    if (alias.endsWith(".png")) result.push(alias);
    else for (const suffix of suffixes) result.push(alias + suffix);
  }
  // Known multi-part Minecraft textures.
  if (name.endsWith("_door")) result.unshift(name + "_bottom.png", name + "_top.png");
  if (name.endsWith("_trapdoor")) result.unshift(name + ".png");
  if (name.endsWith("_sign") || name.endsWith("_hanging_sign")) result.push("oak_planks.png");
  if (name.endsWith("_bed")) result.push("red_wool.png");
  return [...new Set(result)];
}

function face(name, position, textureFace = position) {
  const candidates = textureCandidates(name, textureFace);
  return `<span class="block-cube__face block-cube__face--${position}"><img src="${ASSET_ROOT}${candidates[0]}" alt="${name} ${position}" loading="lazy" decoding="async" data-candidates="${encodeURIComponent(JSON.stringify(candidates))}" data-candidate-index="0"></span>`;
}

export function blockCubeMarkup(name, label = "") {
  // Opposite faces share the same Minecraft texture unless the block has a dedicated face texture.
  const faces = [
    face(name, "front", "front"),
    face(name, "back", "front"),
    face(name, "right", "side"),
    face(name, "left", "side"),
    face(name, "top", "top"),
    face(name, "bottom", "bottom")
  ].join("");
  return `<span class="block-cube-scene" aria-label="${label || name} 3D block preview" role="img"><span class="block-cube">${faces}</span></span>`;
}

document.addEventListener("error", event => {
  const img = event.target;
  if (!(img instanceof HTMLImageElement) || !img.dataset.candidates) return;
  let candidates;
  try { candidates = JSON.parse(decodeURIComponent(img.dataset.candidates)); } catch { candidates = []; }
  const next = Number(img.dataset.candidateIndex || 0) + 1;
  if (next < candidates.length) {
    img.dataset.candidateIndex = String(next);
    img.src = ASSET_ROOT + candidates[next];
  } else if (!img.dataset.usedFallback) {
    img.dataset.usedFallback = "true";
    img.removeAttribute("data-candidates");
    img.src = ASSET_ROOT + "stone.png";
  }
}, true);
