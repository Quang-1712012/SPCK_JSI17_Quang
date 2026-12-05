import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.182.0/build/three.module.js";
import { ZOMBIE_UV } from "../uv-atlas.js";
const FACE_ORDER = ["right","left","top","bottom","front","back"];
export function makeBox(size, regions, texture) {
  const geometry = new THREE.BoxGeometry(...size);
  const uv = geometry.getAttribute("uv");
  for (let faceIndex=0; faceIndex<6; faceIndex++) {
    const r = regions[FACE_ORDER[faceIndex]];
    const u0=r.x/64+0.25/64, u1=(r.x+r.width)/64-0.25/64;
    const v1=1-r.y/64-0.25/64, v0=1-(r.y+r.height)/64+0.25/64;
    const i=faceIndex*4;
    uv.setXY(i,u0,v0); uv.setXY(i+1,u1,v0);
    uv.setXY(i+2,u0,v1); uv.setXY(i+3,u1,v1);
  }
  uv.needsUpdate=true;
  const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({map:texture,roughness:1,metalness:0}));
  mesh.castShadow=true; mesh.receiveShadow=true;
  return mesh;
}
