// Local texture helper for MineOS.
// The project stores Minecraft textures locally, so no external API or network
// request is needed to render item icons.

const ASSET_ROOT = "../assets/minecraft-assets/1.21.11/";

export async function loadItemTextures() {
  // Kept async for compatibility with callers that already await this helper.
  // Browser pages cannot enumerate a local directory, so the image itself
  // handles the item -> block texture fallback with onerror.
  return null;
}

export function getItemImageUrl(name, textureMap = null) {
  if (!name) return `${ASSET_ROOT}items/stone.png`;
  return `${ASSET_ROOT}items/${encodeURIComponent(name)}.png`;
}
