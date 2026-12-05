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
export function createZombieModel(texture) {
  const group=new THREE.Group();
  const parts=[
    ["head",[8,8,8],[0,28,0],"head"],
    ["body",[8,12,4],[0,18,0],"body"],
    ["rightArm",[4,12,4],[-6,18,0],"arm"],
    ["leftArm",[4,12,4],[6,18,0],"arm"],
    ["rightLeg",[4,12,4],[-2,6,0],"leg"],
    ["leftLeg",[4,12,4],[2,6,0],"leg"]
  ];
  for(const [name,size,pos,uvKey] of parts){
    const mesh=makeBox(size, ZOMBIE_UV[uvKey], texture);
    mesh.name=name; mesh.position.set(...pos); group.add(mesh);
  }
  group.scale.setScalar(1/16);
  return group;
}
