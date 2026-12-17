import * as THREE from "three";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bd5df);
scene.fog = new THREE.Fog(0x9bd5df, 32, 100);

const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 180);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.querySelector("#game").prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdff7ff, 0x53664a, 2.0));
const sun = new THREE.DirectionalLight(0xfff1cf, 2.2);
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
player.position.set(0,0,8);


// Recuerdos interactivos: acércate y pulsa E para descubrir cada mensaje.
const defaultGifts = [
 {x:-3,z:2,title:"Nuestro refugio",message:"Este lugar es nuestro pequeño refugio. Aquí siempre habrá espacio para nosotros."},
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
 const orb=new THREE.Mesh(new THREE.SphereGeometry(.38,10,8),new THREE.MeshStandardMaterial({color:0xffc6dc,emissive:0xc45b8a,emissiveIntensity:.65,roughness:.3}));
 orb.position.y=1.15; marker.add(orb);
 const ring=new THREE.Mesh(new THREE.TorusGeometry(.62,.035,6,24),new THREE.MeshBasicMaterial({color:0xffe4ef,transparent:true,opacity:.8}));
 ring.rotation.x=Math.PI/2; ring.position.y=.55; marker.add(ring);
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


// Collectible crystals
const crystalMat=new THREE.MeshStandardMaterial({color:0x8ffff0,emissive:0x2ad9bd,emissiveIntensity:.8,roughness:.25,metalness:.25});
const crystals=[];
for(let i=0;i<8;i++){
  const a=i/8*Math.PI*2+.35, r=7.5+(i%3)*3.2;
  const group=new THREE.Group();
  const gem=new THREE.Mesh(new THREE.OctahedronGeometry(.58,0),crystalMat);
  gem.scale.set(.72,1.35,.72); gem.castShadow=true; group.add(gem);
  const halo=new THREE.Mesh(new THREE.TorusGeometry(.72,.035,6,20),new THREE.MeshBasicMaterial({color:0xbafff0,transparent:true,opacity:.65}));
  halo.rotation.x=Math.PI/2; halo.position.y=-.38; group.add(halo);
  group.position.set(Math.cos(a)*r,.95,Math.sin(a)*r);
  scene.add(group); crystals.push({group,active:true});
}

const saved=JSON.parse(localStorage.getItem("nuestro-mundo-crystals")||"[]");
let found=new Set(saved.filter(n=>Number.isInteger(n)&&n>=0&&n<8));
crystals.forEach((c,i)=>{if(found.has(i)){c.active=false;c.group.visible=false;}});
const countEl=document.querySelector("#crystal-count");
const fill=document.querySelector("#progress-fill");
function updateCount(){countEl.textContent=found.size;fill.style.width=(found.size/8*100)+"%";}
updateCount();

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
 // Detecta el recuerdo más cercano para mostrar la indicación.
 nearbyMemory=null; let nearest=3.0;
 memoryObjects.forEach((o)=>{o.marker.rotation.y+=dt*.45; o.marker.children[0].position.y=1.15+Math.sin(clock.elapsedTime*2+o.index)*.12; const d=Math.hypot(player.position.x-o.data.x,player.position.z-o.data.z); if(d<nearest){nearest=d;nearbyMemory=o;}});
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
