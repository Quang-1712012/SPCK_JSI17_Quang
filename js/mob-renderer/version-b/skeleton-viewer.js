import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.182.0/build/three.module.js";
import { createSkeletonModel } from "./model.js";
import { loadMobTexture } from "../mob-textures.js";
const container=document.getElementById("mob-viewer");
const status=document.getElementById("mob-status");
const scene=new THREE.Scene(); scene.background=new THREE.Color(0x202124);
const camera=new THREE.PerspectiveCamera(35,1,0.1,100);
camera.position.set(3,2,4);
const renderer=new THREE.WebGLRenderer({antialias:false,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.outputColorSpace=THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);
scene.add(new THREE.AmbientLight(0xffffff,2));
const light=new THREE.DirectionalLight(0xffffff,2);light.position.set(4,8,5);scene.add(light);
const pivot=new THREE.Group();scene.add(pivot);
let model=null,drag=false,lastX=0,targetY=0,distance=5;
try{
 status.textContent="Đang tải texture và dựng Skeleton...";
 const textureUrl = new URL("../textures/skeleton.png", import.meta.url).href;
 const texture=await loadMobTexture(textureUrl);
 model=createSkeletonModel(texture);pivot.add(model);
 status.textContent="Đã tải Skeleton — kéo để xoay, lăn chuột để zoom.";
}catch(e){console.error(e);status.textContent="Lỗi: "+e.message;}
renderer.domElement.addEventListener("pointerdown",e=>{drag=true;lastX=e.clientX;renderer.domElement.setPointerCapture(e.pointerId);});
renderer.domElement.addEventListener("pointermove",e=>{if(!drag)return;targetY+=(e.clientX-lastX)*0.01;lastX=e.clientX;});
renderer.domElement.addEventListener("pointerup",()=>drag=false);
renderer.domElement.addEventListener("pointercancel",()=>drag=false);
renderer.domElement.addEventListener("wheel",e=>{e.preventDefault();distance=THREE.MathUtils.clamp(distance+e.deltaY*.005,2.5,10);},{passive:false});
function resize(){const w=container.clientWidth,h=container.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);}
window.addEventListener("resize",resize);resize();
function animate(){requestAnimationFrame(animate);if(model&&!drag)targetY+=.002;pivot.rotation.y+=(targetY-pivot.rotation.y)*.1;camera.position.set(distance*.6,2,distance*.8);camera.lookAt(0,.75,0);renderer.render(scene,camera);}animate();
