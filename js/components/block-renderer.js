const BLOCK_TEXTURES = {
  stone: { top: "stone.png", front: "stone.png", side: "stone.png" },
  grass_block: { top: "grass_block_top.png", front: "grass_block_side.png", side: "grass_block_side.png" },
  oak_log: { top: "oak_log_top.png", front: "oak_log.png", side: "oak_log.png" },
  crafting_table: { top: "crafting_table_top.png", front: "crafting_table_front.png", side: "crafting_table_side.png" },
  diamond_ore: { top: "diamond_ore.png", front: "diamond_ore.png", side: "diamond_ore.png" }
};

const ASSET_ROOT = "../assets/minecraft-assets/1.21.11/blocks/";

export function getBlockTextures(name) {
  const mapped = BLOCK_TEXTURES[name];
  const fallback = `${name}.png`;
  return mapped ?? { top: fallback, front: fallback, side: fallback };
}

function face(name, faceName, texture) {
  const src = `${ASSET_ROOT}${texture}`;
  return `<span class="block-cube__face block-cube__face--${faceName}"><img src="${src}" alt="" loading="lazy" data-fallback="${ASSET_ROOT}stone.png"></span>`;
}

export function blockCubeMarkup(name, label = "") {
  const textures = getBlockTextures(name);
  return `<span class="block-cube-scene" aria-label="${label || name} 3D block preview" role="img">
    <span class="block-cube">
      ${face(name, "top", textures.top)}
      ${face(name, "front", textures.front)}
      ${face(name, "side", textures.side)}
    </span>
  </span>`;
}

// If an individual texture is absent, fall back to the known stone texture rather than a broken image.
document.addEventListener("error", event => {
  const image = event.target;
  if (!(image instanceof HTMLImageElement) || !image.dataset.fallback || image.dataset.usedFallback) return;
  image.dataset.usedFallback = "true";
  image.src = image.dataset.fallback;
}, true);
