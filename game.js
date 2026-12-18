import * as THREE from "three";

const mount=document.querySelector("#scene");
const button=document.querySelector("#open-flower");
const instruction=document.querySelector("#instruction-text");
const letter=document.querySelector("#letter");
const closeLetter=document.querySelector("#close-letter");

const small=matchMedia("(max-width: 700px)").matches;
const scene=new THREE.Scene();
scene.fog=new THREE.FogExp2(0x21172a,.035);
const camera=new THREE.PerspectiveCamera(38,innerWidth/innerHeight,.1,100);
camera.position.set(0,3.15,10.8);
camera.lookAt(0,2.05,0);
const renderer=new THREE.WebGLRenderer({alpha:true,antialias:!small,powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(devicePixelRatio,small?1.35:1.8));
renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.12;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xffe9ef,0x33243b,2.1));
const keyLight=new THREE.DirectionalLight(0xffe0d2,3.1);
keyLight.position.set(-4,8,6);scene.add(keyLight);
const rimLight=new THREE.PointLight(0xe99aba,32,13,2);
rimLight.position.set(3,3.5,-2);scene.add(rimLight);
const glowLight=new THREE.PointLight(0xffd69a,14,7,2);
glowLight.position.set(0,2.2,0);scene.add(glowLight);

const standard=(color,roughness=.55,extra={})=>new THREE.MeshStandardMaterial({color,roughness,...extra});
const flower=new THREE.Group();scene.add(flower);
const stemMat=standard(0x426b50,.72);
const stem=new THREE.Mesh(new THREE.CylinderGeometry(.075,.11,2.35,12),stemMat);
stem.position.y=.85;flower.add(stem);
function makeLeaf(side,rotation){
 const leaf=new THREE.Group();
 const shape=new THREE.Shape();
 shape.moveTo(0,0);shape.quadraticCurveTo(.48,.42,1.05,.18);shape.quadraticCurveTo(.58,-.12,0,0);
 const geo=new THREE.ShapeGeometry(shape,16);
 const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:0x638b60,side:THREE.DoubleSide,roughness:.7}));
 mesh.rotation.x=-.18;leaf.add(mesh);
 const vein=new THREE.Mesh(new THREE.CylinderGeometry(.009,.012,1,5),standard(0xa5bd83));
 vein.rotation.z=Math.PI/2;vein.position.set(.5,.09,.012);leaf.add(vein);
 leaf.position.set(0,.75,0);leaf.rotation.y=side;leaf.rotation.z=rotation;flower.add(leaf);
}
makeLeaf(.15,-.48);makeLeaf(Math.PI-.2,.42);

const head=new THREE.Group();head.position.set(0,2.22,0);flower.add(head);
const center=new THREE.Mesh(new THREE.SphereGeometry(.28,24,18),standard(0xd79a54,.42,{emissive:0x6e3b22,emissiveIntensity:.18}));
center.scale.set(1,.65,1);head.add(center);
const petalMaterial=standard(0xd982a0,.43,{side:THREE.DoubleSide,metalness:.015});
const innerMaterial=standard(0xf0b3bf,.48,{side:THREE.DoubleSide});
function petalGeometry(length,width){
 const vertices=[],indices=[],segments=24,across=10;
 for(let i=0;i<=segments;i++){
  const t=i/segments;
  for(let j=0;j<=across;j++){
   const u=j/across*2-1;
   const w=Math.sin(Math.PI*t)*width*(.22+.78*(1-Math.pow(Math.abs(u),2)));
   vertices.push(u*w,t*length,.22*Math.sin(Math.PI*t)*(1-u*u));
  }
 }
 for(let i=0;i<segments;i++)for(let j=0;j<across;j++){
  const a=i*(across+1)+j,b=a+across+1;
  indices.push(a,b,a+1,b,b+1,a+1);
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));
 g.setIndex(indices);g.computeVertexNormals();return g;
}
const outerGeo=petalGeometry(1.55,.43),innerGeo=petalGeometry(1.12,.34);
const petals=[];
for(let i=0;i<9;i++){
 const pivot=new THREE.Group();pivot.rotation.y=i/9*Math.PI*2;pivot.rotation.x=-.12;
 const mesh=new THREE.Mesh(outerGeo,petalMaterial);mesh.position.y=.02;mesh.castShadow=true;pivot.add(mesh);
 head.add(pivot);petals.push({pivot,closed:-.12,open:1.19,delay:i*.055});
}
for(let i=0;i<7;i++){
 const pivot=new THREE.Group();pivot.rotation.y=i/7*Math.PI*2+.2;pivot.rotation.x=-.16;
 const mesh=new THREE.Mesh(innerGeo,innerMaterial);mesh.position.y=.05;mesh.scale.setScalar(.88);pivot.add(mesh);
 head.add(pivot);petals.push({pivot,closed:-.16,open:.96,delay:.28+i*.045});
}
const sepalMat=standard(0x557e59);
for(let i=0;i<6;i++){
 const s=new THREE.Mesh(new THREE.ConeGeometry(.16,.56,8),sepalMat);
 s.position.set(Math.cos(i*Math.PI/3)*.23,1.98,Math.sin(i*Math.PI/3)*.23);
 s.rotation.z=Math.PI+.45;s.rotation.y=i*Math.PI/3;head.add(s);
}

const ground=new THREE.Mesh(new THREE.CircleGeometry(5,64),new THREE.MeshBasicMaterial({color:0x21172a,transparent:true,opacity:.24}));
ground.rotation.x=-Math.PI/2;ground.position.y=-.35;scene.add(ground);
const halo=new THREE.Mesh(new THREE.TorusGeometry(1.45,.012,8,100),new THREE.MeshBasicMaterial({color:0xe8b7c6,transparent:true,opacity:.36}));
halo.rotation.x=Math.PI/2;halo.position.y=.02;flower.add(halo);

const sparkles=[];
const sparkleMat=new THREE.MeshBasicMaterial({color:0xffdfad});
for(let i=0;i<(small?24:42);i++){
 const dot=new THREE.Mesh(new THREE.SphereGeometry(.018+(i%3)*.009,7,6),sparkleMat);
 const a=i*2.399,r=1.7+(i%5)*.38;
 dot.position.set(Math.cos(a)*r,.5+(i%7)*.48,Math.sin(a)*r);
 scene.add(dot);sparkles.push({mesh:dot,phase:i*.7,baseY:dot.position.y,r,a});
}
const clock=new THREE.Clock();
let opening=false,opened=false,progress=0;
const ease=t=>t*t*(3-2*t);
function beginOpening(){
 if(opening||opened)return;
 opening=true;button.disabled=true;
 button.innerHTML="<span>✧</span> La magia está floreciendo";
 instruction.textContent="Mira cómo se abre...";
}
button.addEventListener("click",beginOpening);
closeLetter.addEventListener("click",()=>{letter.classList.remove("visible");letter.setAttribute("aria-hidden","true");});
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04),time=clock.elapsedTime;
 if(opening){
  progress=Math.min(1,progress+dt/3.1);
  petals.forEach(p=>{
   const t=THREE.MathUtils.clamp((progress-p.delay)/(1-p.delay),0,1);
   p.pivot.rotation.x=THREE.MathUtils.lerp(p.closed,p.open,ease(t));
  });
  head.rotation.y=Math.sin(progress*Math.PI)*.12;
  if(progress>=1){
   opening=false;opened=true;
   button.disabled=false;
   button.innerHTML="<span>✉</span> Leer la cartica";
   instruction.textContent="Dentro de la flor hay algo para ti";
   button.onclick=()=>{letter.classList.add("visible");letter.setAttribute("aria-hidden","false");};
  }
 }
 if(!opening&&!opened){
  head.rotation.y=Math.sin(time*.55)*.045;
  petals.forEach((p,i)=>{p.pivot.rotation.z=Math.sin(time*.65+i)*.012;});
 }
 flower.position.y=Math.sin(time*.8)*.045;
 halo.rotation.z=time*.08;
 sparkles.forEach(s=>{
  s.mesh.position.y=s.baseY+Math.sin(time*1.2+s.phase)*.16;
  s.mesh.material.opacity=.45+.45*(.5+.5*Math.sin(time*2+s.phase));
  s.mesh.scale.setScalar(.7+.5*(.5+.5*Math.sin(time*2.4+s.phase)));
 });
 glowLight.intensity=opening?14+Math.sin(time*12)*2:11+Math.sin(time*1.5)*1.4;
 renderer.render(scene,camera);
}
animate();
addEventListener("resize",()=>{
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);
 renderer.setPixelRatio(Math.min(devicePixelRatio,small?1.35:1.8));
});
