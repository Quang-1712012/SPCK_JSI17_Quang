import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.182.0/build/three.module.js";

// BoxGeometry groups are ordered: +X, -X, +Y, -Y, +Z, -Z.
// Each group has 4 vertices in this order: bottom-left, bottom-right,
// top-left, top-right. Region coordinates use PNG pixel coordinates
// with (0, 0) at the top-left of the source texture.
const FACE_ORDER = ["right", "left", "top", "bottom", "front", "back"];

export function applyBoxUV(geometry, regions, textureWidth, textureHeight) {
    const uv = geometry.getAttribute("uv");

    FACE_ORDER.forEach((face, faceIndex) => {
        const region = regions[face];
        if (!region) throw new Error(`Missing UV region: ${face}`);

        const { x, y, width, height } = region;
        if (![x, y, width, height].every(Number.isFinite) || width <= 0 || height <= 0 ||
            x < 0 || y < 0 || x + width > textureWidth || y + height > textureHeight) {
            throw new Error(`Invalid UV region for ${face}: ${JSON.stringify(region)}`);
        }

        // Keep sample points just inside the pixel region to avoid edge bleed.
        const insetU = 0.25 / textureWidth;
        const insetV = 0.25 / textureHeight;
        const uLeft = x / textureWidth + insetU;
        const uRight = (x + width) / textureWidth - insetU;
        const vTop = 1 - y / textureHeight - insetV;
        const vBottom = 1 - (y + height) / textureHeight + insetV;

        const start = faceIndex * 4;
        // Geometry's first two vertices are at the bottom; last two are at the top.
        // This ordering keeps the source PNG upright rather than vertically mirrored.
        uv.setXY(start,     uLeft,  vBottom);
        uv.setXY(start + 1, uRight, vBottom);
        uv.setXY(start + 2, uLeft,  vTop);
        uv.setXY(start + 3, uRight, vTop);
    });

    uv.needsUpdate = true;
    return geometry;
}

export function createTexturedBox({ texture, size, regions, textureWidth, textureHeight }) {
    const geometry = new THREE.BoxGeometry(size[0], size[1], size[2]);
    applyBoxUV(geometry, regions, textureWidth, textureHeight);

    const material = new THREE.MeshStandardMaterial({
        map: texture,
        roughness: 1,
        metalness: 0
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
}
