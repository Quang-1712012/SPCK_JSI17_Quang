import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.182.0/build/three.module.js";

const loader = new THREE.TextureLoader();
const textureCache = new Map();

export function loadMobTexture(url) {
    if (textureCache.has(url)) return textureCache.get(url);

    const promise = new Promise((resolve, reject) => {
        loader.load(
            url,
            texture => {
                texture.colorSpace = THREE.SRGBColorSpace;
                texture.magFilter = THREE.NearestFilter;
                texture.minFilter = THREE.NearestFilter;
                texture.generateMipmaps = false;
                texture.wrapS = THREE.ClampToEdgeWrapping;
                texture.wrapT = THREE.ClampToEdgeWrapping;
                resolve(texture);
            },
            undefined,
            error => {
                textureCache.delete(url);
                reject(error);
            }
        );
    });

    textureCache.set(url, promise);
    return promise;
}

export function disposeMobTextures() {
    for (const pendingTexture of textureCache.values()) {
        pendingTexture.then(texture => texture.dispose()).catch(() => {});
    }
    textureCache.clear();
}
