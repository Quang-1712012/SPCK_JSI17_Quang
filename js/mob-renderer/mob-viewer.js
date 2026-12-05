import * as THREE from
    "https://cdn.jsdelivr.net/npm/three@0.182.0/build/three.module.js";

import { loadMobTexture } from "./mob-textures.js";
import { createZombieModel } from "./mob-models.js";

// =====================================
// 1. DOM
// =====================================

const container = document.getElementById("mob-viewer");
const status = document.getElementById("mob-status");

function setStatus(message) {
    if (status) status.textContent = message;
}

if (!container) {
    throw new Error("Mob viewer container not found!");
}

// =====================================
// 2. SCENE
// =====================================

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x202124);

// =====================================
// 3. CAMERA
// =====================================

const camera = new THREE.PerspectiveCamera(
    35,
    1,
    0.1,
    100
);

camera.position.set(3, 2, 4);

camera.lookAt(0, 0.65, 0);

// =====================================
// 4. RENDERER
// =====================================

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false
});

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
);

renderer.outputColorSpace = THREE.SRGBColorSpace;

container.appendChild(renderer.domElement);

// =====================================
// 5. LIGHTING
// =====================================

scene.add(
    new THREE.AmbientLight(0xffffff, 2)
);

const directionalLight = new THREE.DirectionalLight(
    0xffffff,
    2
);

directionalLight.position.set(4, 8, 5);

scene.add(directionalLight);

// =====================================
// 6. MODEL
// =====================================

const pivot = new THREE.Group();

scene.add(pivot);

let zombie = null;

// =====================================
// 7. LOAD TEXTURE + MODEL
// =====================================

async function initializeZombie() {

    try {

        setStatus("Đang tải texture Zombie...");

        const texture = await loadMobTexture(
            new URL("./textures/zombie.png", import.meta.url).href
        );

        console.log("Texture loaded:", texture);

        setStatus("Đang dựng mô hình Zombie...");

        zombie = createZombieModel(texture);

        pivot.add(zombie);

        console.log("Zombie model:", zombie);

        console.log(
            "Number of body parts:",
            zombie.children.length
        );

        setStatus(
            "Zombie 3D đã tải thành công!"
        );

    } catch (error) {

        console.error("Zombie loading failed:", error);

        setStatus(
            "Lỗi tải Zombie: " + error.message
        );

    }
}

initializeZombie();

// =====================================
// 8. MOUSE ROTATION
// =====================================

let dragging = false;
let previousX = 0;

let targetRotation = 0;

renderer.domElement.addEventListener(
    "pointerdown",
    event => {

        dragging = true;

        previousX = event.clientX;

        renderer.domElement.setPointerCapture(
            event.pointerId
        );

    }
);

renderer.domElement.addEventListener(
    "pointermove",
    event => {

        if (!dragging) return;

        const deltaX = event.clientX - previousX;

        targetRotation += deltaX * 0.01;

        previousX = event.clientX;

    }
);

renderer.domElement.addEventListener(
    "pointerup",
    () => dragging = false
);

renderer.domElement.addEventListener(
    "pointercancel",
    () => dragging = false
);

// =====================================
// 9. ZOOM
// =====================================

let cameraDistance = 5;

renderer.domElement.addEventListener(
    "wheel",
    event => {

        event.preventDefault();

        cameraDistance += event.deltaY * 0.005;

        cameraDistance = THREE.MathUtils.clamp(
            cameraDistance,
            2.5,
            10
        );

    },
    { passive: false }
);

// =====================================
// 10. RESIZE
// =====================================

function resizeRenderer() {

    const width = container.clientWidth;
    const height = container.clientHeight;

    if (!width || !height) return;

    camera.aspect = width / height;

    camera.updateProjectionMatrix();

    renderer.setSize(width, height);

}

window.addEventListener(
    "resize",
    resizeRenderer
);

resizeRenderer();

// =====================================
// 11. ANIMATION
// =====================================

function animate() {

    requestAnimationFrame(animate);

    if (zombie) {

        if (!dragging) {
            targetRotation += 0.003;
        }

        pivot.rotation.y +=
            (targetRotation - pivot.rotation.y) * 0.08;

    }

    camera.position.set(
        cameraDistance * 0.6,
        2,
        cameraDistance * 0.8
    );

    camera.lookAt(0, 0.65, 0);

    renderer.render(scene, camera);

}

animate();  