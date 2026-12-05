import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.182.0/build/three.module.js";
import { ZOMBIE_UV, SKELETON_UV } from "../uv-atlas.js";

function makeCustomBox(size, regions, texture, atlasSize=[64,64]) {
  const [w,h,d]=size.map(v=>v/2);
  const faces=[
    {key:"right",p:[[w,-h,-d],[w,-h,d],[w,h,-d],[w,h,d]]},
    {key:"left",p:[[-w,-h,d],[-w,-h,-d],[-w,h,d],[-w,h,-d]]},
    {key:"top",p:[[-w,h,-d],[w,h,-d],[-w,h,d],[w,h,d]]},
    {key:"bottom",p:[[-w,-h,d],[w,-h,d],[-w,-h,-d],[w,-h,-d]]},
    {key:"front",p:[[-w,-h,d],[w,-h,d],[-w,h,d],[w,h,d]]},
    {key:"back",p:[[w,-h,-d],[-w,-h,-d],[w,h,-d],[-w,h,-d]]}
  ];
  const positions=[], uvs=[], indices=[];
  for(const f of faces){
    const r=regions[f.key], [tw,th]=atlasSize;
    const u0=r.x/tw+0.25/tw,u1=(r.x+r.width)/tw-0.25/tw;
    const v0=1-(r.y+r.height)/th+0.25/th,v1=1-r.y/th-0.25/th;
    const base=positions.length/3;
    for(const p of f.p) positions.push(...p);
    uvs.push(u0,v0,u1,v0,u0,v1,u1,v1);
    indices.push(base,base+1,base+2,base+1,base+3,base+2);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
  g.setAttribute("uv",new THREE.Float32BufferAttribute(uvs,2));
  g.setIndex(indices); g.computeVertexNormals();
  const mesh=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:texture,roughness:1,side:THREE.DoubleSide}));
  mesh.castShadow=true; mesh.receiveShadow=true; return mesh;
}
function createHumanoid(texture, uv, armWidth, legWidth, atlasSize) {
  const root=new THREE.Group();
  const parts=[
    ["head",[8,8,8],[0,28,0],"head"],["body",[8,12,4],[0,18,0],"body"],
    ["rightArm",[armWidth,12,4],[-4-armWidth/2,18,0],"arm"],
    ["leftArm",[armWidth,12,4],[4+armWidth/2,18,0],"arm"],
    ["rightLeg",[legWidth,12,4],[-legWidth/2,6,0],"leg"],
    ["leftLeg",[legWidth,12,4],[legWidth/2,6,0],"leg"]
  ];
  for(const [name,size,pos,key] of parts){const m=makeCustomBox(size,uv[key],texture,atlasSize);m.name=name;m.position.set(...pos);root.add(m);}
  root.scale.setScalar(1/16); return root;
}
export function createZombieModel(texture){ return createHumanoid(texture,ZOMBIE_UV,4,4,[64,64]); }
export function createSkeletonModel(texture){ return createHumanoid(texture,SKELETON_UV,2,2,[64,32]); }

