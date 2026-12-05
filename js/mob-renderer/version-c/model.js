import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.182.0/build/three.module.js";
import { ZOMBIE_UV } from "./uv-atlas.js";
import { makeBox } from "./box-uv.js";
function part(parent,name,size,center,uvKey,texture){
  const pivot=new THREE.Group(); pivot.name=name+"Pivot"; pivot.position.set(...center);
  const mesh=makeBox(size,ZOMBIE_UV[uvKey],texture); mesh.name=name;
  mesh.position.y=-size[1]/2; pivot.add(mesh); parent.add(pivot); return pivot;
}
export function createZombieModel(texture){
  const root=new THREE.Group();
  const headPivot=new THREE.Group(); headPivot.name="headPivot"; headPivot.position.set(0,24,0);
  const head=makeBox([8,8,8],ZOMBIE_UV.head,texture);head.name="head";head.position.y=4;headPivot.add(head);root.add(headPivot);
  const body=makeBox([8,12,4],ZOMBIE_UV.body,texture);body.name="body";body.position.set(0,18,0);root.add(body);
  const rightArm=part(root,"rightArm",[4,12,4],[-6,24,0],"arm",texture);
  const leftArm=part(root,"leftArm",[4,12,4],[6,24,0],"arm",texture);
  const rightLeg=part(root,"rightLeg",[4,12,4],[-2,12,0],"leg",texture);
  const leftLeg=part(root,"leftLeg",[4,12,4],[2,12,0],"leg",texture);
  root.userData.joints={head:headPivot,rightArm,leftArm,rightLeg,leftLeg};
  root.scale.setScalar(1/16); return root;
}
