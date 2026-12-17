import * as THREE from "three";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xb7cbd0);
scene.fog = new THREE.Fog(0xb7cbd0, 38, 105);

const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 180);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.querySelector("#game").prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xf4f1ff, 0x66765b, 2.15));
const sun = new THREE.DirectionalLight(0xffdfbd, 2.65);
sun.position.set(-18, 30, 14);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -35; sun.shadow.camera.right = 35;
sun.shadow.camera.top = 35; sun.shadow.camera.bottom = -35;
scene.add(sun);

const colliders=[];
const mat = (color, roughness=1) => new THREE.MeshStandardMaterial({ color, roughness, flatShading:true });
const grassMat = mat(0x75ad78), sandMat = mat(0xd8c18e), rockMat = mat(0x788b8d);
const waterMat = new THREE.MeshStandardMaterial({color:0x368eaa, roughness:.38, metalness:.08});
const water = new THREE.Mesh(new THREE.CircleGeometry(75, 80), waterMat);
water.rotation.x = -Math.PI/2; water.position.y = -1.35; scene.add(water);

const island = new THREE.Group(); scene.add(island);
const ground = new THREE.Mesh(new THREE.CylinderGeometry(22, 23, 2.2, 9, 1), grassMat);
ground.position.y = -0.35; ground.receiveShadow = true; ground.castShadow = true; island.add(ground);
const beach = new THREE.Mesh(new THREE.CylinderGeometry(22.8, 23.1, .55, 9), sandMat);
beach.position.y = -1.02; island.add(beach);

// Soft rolling hills
for (let i=0;i<7;i++) {
  const a = i/7*Math.PI*2, r=11+(i%3)*2;
  const hill = new THREE.Mesh(new THREE.IcosahedronGeometry(4+(i%2),1), grassMat);
  hill.position.set(Math.cos(a)*r, .7, Math.sin(a)*r);
  hill.scale.y=.48; hill.castShadow=true; hill.receiveShadow=true; island.add(hill);
}

// Low-poly trees
function tree(x,z,s=1) {
  const g=new THREE.Group();
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.18*s,.28*s,1.8*s,5),mat(0x79543a));
  trunk.position.y=.9*s; trunk.castShadow=true; g.add(trunk);
  const crown=new THREE.Mesh(new THREE.ConeGeometry(1.15*s,2.5*s,6),mat([0x32775a,0x3d865d,0x4d9465][Math.floor(Math.random()*3)]));
  crown.position.y=2.35*s; crown.castShadow=true; g.add(crown);
  const crown2=new THREE.Mesh(new THREE.ConeGeometry(.82*s,1.9*s,6),mat(0x5a9c68));
  crown2.position.y=3.15*s; crown2.castShadow=true; g.add(crown2);
  g.position.set(x,0,z); island.add(g); colliders.push({x,z,r:.72*s});
}
for(let i=0;i<26;i++){
  const a=i*2.399, r=8+(i%5)*2.3;
  const x=Math.cos(a)*r,z=Math.sin(a)*r;
  if(Math.hypot(x+3,z-2)>4 && Math.hypot(x,z)>5) tree(x,z,.75+(i%4)*.12);
}

// Rocks
for(let i=0;i<17;i++){
  const a=i*2.1, r=7+(i%4)*3;
  const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.55+(i%3)*.22,0),rockMat);
  rock.position.set(Math.cos(a)*r,.15,Math.sin(a)*r); rock.rotation.set(i,i*.7,0);
  rock.scale.y=.65; rock.castShadow=true; island.add(rock); colliders.push({x:Math.cos(a)*r,z:Math.sin(a)*r,r:.78});
}

// Small cabin
const cabin=new THREE.Group();
const cabinBase=new THREE.Mesh(new THREE.BoxGeometry(3.2,2.2,2.8),mat(0xb77e55));
cabinBase.position.y=1.1; cabinBase.castShadow=true; cabin.add(cabinBase);
const roof=new THREE.Mesh(new THREE.ConeGeometry(2.55,1.8,4),mat(0x6a4850));
roof.position.y=3; roof.rotation.y=Math.PI/4; roof.scale.z=.8; roof.castShadow=true; cabin.add(roof);
const door=new THREE.Mesh(new THREE.BoxGeometry(.75,1.35,.08),mat(0x49362e));
door.position.set(0,.68,1.44); cabin.add(door);
cabin.position.set(-3,0,2); cabin.rotation.y=.45; island.add(cabin); colliders.push({x:-3,z:2,r:2.35});

// Detalles del entorno: flores, faroles y bancos.
const flowerColors=[0xf5b6ca,0xf6df9e,0xffffff,0xb9a8e8];
for(let i=0;i<44;i++){
 const a=i*2.399,r=5.8+(i%6)*2.1,x=Math.cos(a)*r,z=Math.sin(a)*r;
 if(Math.hypot(x+3,z-2)<3.5)continue;
 const flower=new THREE.Group();
 const stem=new THREE.Mesh(new THREE.CylinderGeometry(.025,.035,.42,5),mat(0x39744f));stem.position.y=.21;flower.add(stem);
 const bloom=new THREE.Mesh(new THREE.SphereGeometry(.14,7,6),mat(flowerColors[i%flowerColors.length]));bloom.position.y=.45;flower.add(bloom);
 flower.position.set(x,0,z);island.add(flower);
}
function makeLamp(x,z){
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,2.1,7),mat(0x51444b));pole.position.set(x,1.05,z);pole.castShadow=true;scene.add(pole);
 const glow=new THREE.Mesh(new THREE.SphereGeometry(.22,8,7),new THREE.MeshStandardMaterial({color:0xffe7ad,emissive:0xffc86c,emissiveIntensity:1.2}));glow.position.set(x,2.18,z);scene.add(glow);
}
[[-5,7],[5,8],[8,-4],[-8,-8]].forEach(p=>makeLamp(p[0],p[1]));

/* Camino de piedra, pequeños detalles y ambiente de cuento. */
const pathMat=mat(0xd7c6ae), pathEdge=mat(0xb9a68f);
for(let i=0;i<11;i++){
 const t=i/10,x=-.25-2.55*t,z=8-5.4*t;
 const stone=new THREE.Mesh(new THREE.CylinderGeometry(.48,.55,.12,7),i%2?pathMat:pathEdge);
 stone.position.set(x,.78,z);stone.rotation.y=i*.37;stone.receiveShadow=true;island.add(stone);
}
function makeBench(x,z,rot=0){
 const bench=new THREE.Group(),wood=mat(0x8b5d50),dark=mat(0x57404a);
 const seat=new THREE.Mesh(new THREE.BoxGeometry(1.8,.16,.55),wood);seat.position.y=.72;seat.castShadow=true;bench.add(seat);
 const back=new THREE.Mesh(new THREE.BoxGeometry(1.8,.72,.13),wood);back.position.set(0,1.12,-.22);back.castShadow=true;bench.add(back);
 for(const sx of [-.68,.68]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.13,.7,.13),dark);leg.position.set(sx,.36,0);bench.add(leg);}
 bench.position.set(x,0,z);bench.rotation.y=rot;island.add(bench);
}
makeBench(5,-2,-.55);makeBench(-9,-2,.7);
function makeMushroom(x,z,s=1){
 const stem=new THREE.Mesh(new THREE.CylinderGeometry(.09*s,.13*s,.38*s,7),mat(0xf3e5d6));stem.position.set(x,.19*s,z);island.add(stem);
 const cap=new THREE.Mesh(new THREE.SphereGeometry(.32*s,9,7),mat(0xd9869a));cap.scale.y=.55;cap.position.set(x,.42*s,z);island.add(cap);
}
[[-6,6],[-8,5],[7,5],[9,2],[4,-8],[-11,-5]].forEach((p,i)=>makeMushroom(p[0],p[1],.7+(i%3)*.12));
/* Nubes suaves alrededor del horizonte. */
const cloudMat=new THREE.MeshStandardMaterial({color:0xf5e9e2,roughness:1,transparent:true,opacity:.72});
for(let i=0;i<9;i++){
 const cloud=new THREE.Group();
 for(let j=0;j<4;j++){const puff=new THREE.Mesh(new THREE.SphereGeometry(1.15+(j%2)*.25,9,7),cloudMat);puff.position.set(j*.9,Math.sin(j*1.7)*.22,0);puff.scale.y=.55;cloud.add(puff);}
 const a=i/9*Math.PI*2;cloud.position.set(Math.cos(a)*31,8+(i%3)*1.4,Math.sin(a)*31);cloud.rotation.y=-a;scene.add(cloud);
}
/* Luciérnagas alrededor del jardín. */
const fireflyCount=46,fireflyPositions=new Float32Array(fireflyCount*3),fireflyPhases=[];
for(let i=0;i<fireflyCount;i++){const a=i*2.4,r=4+(i%7)*1.9;fireflyPositions[i*3]=Math.cos(a)*r;fireflyPositions[i*3+1]=.7+(i%5)*.42;fireflyPositions[i*3+2]=Math.sin(a)*r;fireflyPhases.push(i*.73);}
const fireflyGeometry=new THREE.BufferGeometry();fireflyGeometry.setAttribute("position",new THREE.BufferAttribute(fireflyPositions,3));
const fireflies=new THREE.Points(fireflyGeometry,new THREE.PointsMaterial({color:0xffe5a5,size:.13,transparent:true,opacity:.9,sizeAttenuation:true}));scene.add(fireflies);


// Avatar único: personaje femenino estilizado.
const player=new THREE.Group(); scene.add(player);
const skin=mat(0xf0c6a2), outfit=mat(0x9b5876), hairMat=mat(0x49342f), shoeMat=mat(0x493b46);
const body=new THREE.Mesh(new THREE.CapsuleGeometry(.39,.78,5,9),outfit);
body.position.y=1.03; body.castShadow=true; player.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.34,12,9),skin);
head.position.y=1.82; head.castShadow=true; player.add(head);
const hair=new THREE.Mesh(new THREE.SphereGeometry(.37,12,9,0,Math.PI*2,0,Math.PI*.72),hairMat);
hair.position.y=1.94; player.add(hair);
const hairBack=new THREE.Mesh(new THREE.CapsuleGeometry(.22,.55,4,7),hairMat);
hairBack.position.set(0,1.48,-.22); player.add(hairBack);
const skirt=new THREE.Mesh(new THREE.CylinderGeometry(.48,.58,.42,10),mat(0xc77c9b));
skirt.position.y=.68; skirt.castShadow=true; player.add(skirt);
const bow=new THREE.Group();
const bowA=new THREE.Mesh(new THREE.SphereGeometry(.13,8,6),mat(0xf4c6d7));bowA.scale.set(1,.55,.6);bowA.position.x=-.12;bow.add(bowA);
const bowB=bowA.clone();bowB.position.x=.12;bow.add(bowB);bow.position.set(.23,2.16,0);player.add(bow);
for(const x of [-.16,.16]){const shoe=new THREE.Mesh(new THREE.SphereGeometry(.16,8,6),shoeMat);shoe.scale.set(1,.65,1.4);shoe.position.set(x,.12,.04);player.add(shoe);}
const limbs=[];
for(const x of [-.47,.47]){
 const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.48,4,7),skin);arm.position.set(x,1.12,0);arm.rotation.z=x<0?-.18:.18;arm.castShadow=true;player.add(arm);limbs.push(arm);
}
const faceMat=new THREE.MeshStandardMaterial({color:0x3c3037,roughness:1});
for(const x of [-.12,.12]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.035,7,6),faceMat);eye.position.set(x,1.84,.30);player.add(eye);}
const cheekMat=new THREE.MeshStandardMaterial({color:0xe99eaa,roughness:1});
for(const x of [-.2,.2]){const cheek=new THREE.Mesh(new THREE.SphereGeometry(.055,7,6),cheekMat);cheek.position.set(x,1.72,.27);player.add(cheek);}
player.position.set(0,0,8);


// Recuerdos interactivos: acércate y pulsa E para descubrir cada mensaje.
const defaultGifts = [
 {x:-7,z:3,title:"Nuestro refugio",message:"Este lugar es nuestro pequeño refugio. Aquí siempre habrá espacio para nosotros."},
 {x:9,z:4,title:"Un jardín de momentos",message:"Como estas flores, los momentos bonitos crecen cuando los cuidamos."},
 {x:-10,z:-7,title:"Un deseo",message:"Que nunca nos falten razones para descubrir algo nuevo juntos."},
 {x:3,z:-12,title:"Una promesa",message:"Este mundo es una pequeña forma de guardar todo lo especial."}
];
let memories;
try { const savedGifts=JSON.parse(localStorage.getItem("nuestro-mundo-gifts")||"null"); memories=Array.isArray(savedGifts)&&savedGifts.length===defaultGifts.length?savedGifts:defaultGifts.map(g=>({...g})); }
catch { memories=defaultGifts.map(g=>({...g})); }
const memoryObjects=[];
memories.forEach((m,i)=>{
 const marker=new THREE.Group();
 const plinth=new THREE.Mesh(new THREE.CylinderGeometry(.48,.58,.22,8),mat(0xe7c6b7));plinth.position.y=.12;plinth.castShadow=true;marker.add(plinth);
 const box=new THREE.Mesh(new THREE.BoxGeometry(.62,.58,.62),mat([0xc97991,0x789d91,0x9b85b4,0xd6a66f][i]));box.position.y=.52;box.castShadow=true;marker.add(box);
 const ribbon=new THREE.Mesh(new THREE.BoxGeometry(.13,.62,.66),mat(0xffe7c8));ribbon.position.set(0,.52,0);marker.add(ribbon);
 const ribbonTop=new THREE.Mesh(new THREE.BoxGeometry(.66,.12,.13),mat(0xffe7c8));ribbonTop.position.y=.83;marker.add(ribbonTop);
 const bowLoop=new THREE.Mesh(new THREE.TorusGeometry(.16,.045,5,12),mat(0xffe7c8));bowLoop.position.set(-.12,.94,0);bowLoop.rotation.y=.4;marker.add(bowLoop);
 const bowLoop2=bowLoop.clone();bowLoop2.position.x=.12;marker.add(bowLoop2);
 const halo=new THREE.Mesh(new THREE.TorusGeometry(.72,.025,6,32),new THREE.MeshBasicMaterial({color:0xffe4ef,transparent:true,opacity:.7}));halo.rotation.x=Math.PI/2;halo.position.y=.25;marker.add(halo);
 marker.position.set(m.x,0,m.z); scene.add(marker);
 memoryObjects.push({marker,data:m,index:i});
});
const interactionHint=document.querySelector("#interaction-hint");
let nearbyMemory=null;
function interactWithMemory(){
 if(nearbyMemory){showMessage(nearbyMemory.data.title+": "+nearbyMemory.data.message);return true;}
 return false;
}
// Editor sencillo para personalizar los cuatro regalos.
const editor=document.querySelector("#gift-editor");
const giftSelect=document.querySelector("#gift-select");
const giftTitle=document.querySelector("#gift-title");
const giftMessage=document.querySelector("#gift-message");
const giftStatus=document.querySelector("#gift-status");
function loadGiftForm(){
 giftSelect.innerHTML="";
 memories.forEach((g,i)=>{const option=document.createElement("option");option.value=String(i);option.textContent="Regalo "+(i+1)+" — "+g.title;giftSelect.append(option);});
 const g=memories[Number(giftSelect.value)||0];giftTitle.value=g.title;giftMessage.value=g.message;
}
giftSelect.addEventListener("change",()=>{const g=memories[Number(giftSelect.value)];giftTitle.value=g.title;giftMessage.value=g.message;});
document.querySelector("#open-gifts").addEventListener("click",()=>{loadGiftForm();editor.classList.add("open");editor.setAttribute("aria-hidden","false");});
function closeGiftEditor(){editor.classList.remove("open");editor.setAttribute("aria-hidden","true");}
document.querySelector("#close-gifts").addEventListener("click",closeGiftEditor);
document.querySelector("#save-gift").addEventListener("click",()=>{
 const i=Number(giftSelect.value);memories[i].title=giftTitle.value.trim()||"Un detalle especial";memories[i].message=giftMessage.value.trim()||"Un mensaje para recordar.";
 try{localStorage.setItem("nuestro-mundo-gifts",JSON.stringify(memories));}
 catch{giftStatus.textContent="No se pudo guardar. Revisa el almacenamiento del navegador.";return;}
 giftStatus.textContent="¡Regalo guardado! Acércate a su esfera para verlo.";
 const option=giftSelect.options[i];option.textContent="Regalo "+(i+1)+" — "+memories[i].title;
 memoryObjects[i].data=memories[i];showMessage("Tus cambios se guardaron."); 
});
editor.addEventListener("click",e=>{if(e.target===editor)closeGiftEditor();});
document.querySelector("#interact-button").addEventListener("click",interactWithMemory);


let yaw=0, pitch=.24, dragging=false, lastX=0,lastY=0;
let messageTimer;
function showMessage(t){
 const el=document.querySelector("#message"); el.textContent=t; el.classList.add("show");
 clearTimeout(messageTimer); messageTimer=setTimeout(()=>el.classList.remove("show"),2200);
}
const keys={};
addEventListener("keydown",e=>{keys[e.key.toLowerCase()]=true; if(e.key.toLowerCase()==="e")interactWithMemory(); if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();});
addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
document.querySelectorAll(".dpad button").forEach(btn=>{
 const k=btn.dataset.key.toLowerCase();
 const on=e=>{e.preventDefault();keys[k]=true;};
 const off=e=>{e.preventDefault();keys[k]=false;};
 btn.addEventListener("pointerdown",on); btn.addEventListener("pointerup",off);
 btn.addEventListener("pointerleave",off); btn.addEventListener("pointercancel",off);
});
renderer.domElement.addEventListener("pointerdown",e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);});
renderer.domElement.addEventListener("pointermove",e=>{
 if(!dragging)return;
 yaw-=(e.clientX-lastX)*.005;
 pitch=Math.max(-.05,Math.min(.85,pitch+(e.clientY-lastY)*.003));
 lastX=e.clientX;lastY=e.clientY;
});
renderer.domElement.addEventListener("pointerup",()=>dragging=false);
renderer.domElement.addEventListener("pointercancel",()=>dragging=false);
document.querySelector("#dismiss-help").addEventListener("click",()=>document.querySelector("#help").style.display="none");

const clock=new THREE.Clock();
const forward=new THREE.Vector3(), right=new THREE.Vector3(), desired=new THREE.Vector3();
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04);
 const f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0);
 const side=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
 forward.set(-Math.sin(yaw),0,-Math.cos(yaw));
 right.set(Math.cos(yaw),0,-Math.sin(yaw));
 desired.set(0,0,0).addScaledVector(forward,f).addScaledVector(right,side);
 if(desired.lengthSq()>0){
  desired.normalize();
  const nextX=player.position.x+desired.x*dt*5.2;
  const nextZ=player.position.z+desired.z*dt*5.2;
  // Colisiones circulares: bloquean árboles, rocas y la cabaña.
  const blocked=(x,z)=>colliders.some(o=>Math.hypot(x-o.x,z-o.z)<o.r+.48);
  if(!blocked(nextX,player.position.z))player.position.x=nextX;
  if(!blocked(player.position.x,nextZ))player.position.z=nextZ;
  player.rotation.y=Math.atan2(desired.x,desired.z);
 }
 // Movimiento suave del personaje y brillo ambiental.
 const walking=desired.lengthSq()>0;
 limbs.forEach((arm,i)=>{arm.rotation.x=walking?Math.sin(clock.elapsedTime*10+i*Math.PI)*.42:0;});
 player.position.y=walking?Math.abs(Math.sin(clock.elapsedTime*10))*.035:0;
 const fp=fireflyGeometry.attributes.position;
 for(let i=0;i<fireflyCount;i++)fp.array[i*3+1]=.72+(i%5)*.42+Math.sin(clock.elapsedTime*1.8+fireflyPhases[i])*.24;
 fp.needsUpdate=true;fireflies.material.opacity=.62+Math.sin(clock.elapsedTime*2.2)*.2;
 // Detecta el recuerdo más cercano para mostrar la indicación.
 nearbyMemory=null; let nearest=3.0;
 memoryObjects.forEach((o)=>{o.marker.rotation.y+=dt*.45; o.marker.children[1].position.y=.52+Math.sin(clock.elapsedTime*2+o.index)*.09; const d=Math.hypot(player.position.x-o.data.x,player.position.z-o.data.z); if(d<nearest){nearest=d;nearbyMemory=o;}});
 interactionHint.classList.toggle("visible",!!nearbyMemory);
 document.querySelector("#interact-button").classList.toggle("visible",!!nearbyMemory);
 if(nearbyMemory) interactionHint.textContent="Pulsa E para descubrir: "+nearbyMemory.data.title;
 const radius=Math.hypot(player.position.x,player.position.z);
 if(radius>19.1){player.position.x*=19.1/radius;player.position.z*=19.1/radius;}
 const target=new THREE.Vector3(player.position.x,player.position.y+1.25,player.position.z);
 const distance=7.5;
 const offset=new THREE.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch)+.22,Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(distance);
 camera.position.lerp(target.clone().add(offset),1-Math.pow(.001,dt));
 camera.lookAt(target);
 water.position.y=-1.35+Math.sin(clock.elapsedTime*.5)*.035;
 renderer.render(scene,camera);
}
animate();

addEventListener("resize",()=>{
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2));
});
