import * as THREE from "three";

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xb9d4d8);
scene.fog = new THREE.Fog(0xb9d4d8, 42, 100);

const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 160);
const isSmallDevice = matchMedia("(max-width: 760px)").matches;
const renderer = new THREE.WebGLRenderer({ antialias: !isSmallDevice, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, isSmallDevice ? 1.2 : 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = !isSmallDevice;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
document.querySelector("#game").prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xeaf8ff, 0x53634d, 2.05));
const sun = new THREE.DirectionalLight(0xffe5c7, 3.1);
sun.position.set(-16, 28, 18);
sun.castShadow = true;
sun.shadow.mapSize.set(isSmallDevice ? 512 : 1024, isSmallDevice ? 512 : 1024);
sun.shadow.camera.left = -29; sun.shadow.camera.right = 29;
sun.shadow.camera.top = 29; sun.shadow.camera.bottom = -29;
sun.shadow.bias = -0.00025;
scene.add(sun);

const mat = (color, roughness=0.88, extra={}) => new THREE.MeshStandardMaterial({color, roughness, ...extra});
const grass = mat(0x79aa79), sand = mat(0xe4cda2), darkWood = mat(0x65483d);
const colliders = [];
// Senderos estrechos desde el punto de inicio hacia los cuatro regalos.
const giftPaths=[[0,8,8,3],[0,8,10,-8],[0,8,-11,-8],[0,8,4,-13]];
function isOnGiftPath(x,z){
 for(const [ax,az,bx,bz] of giftPaths){
  const dx=bx-ax,dz=bz-az,len=dx*dx+dz*dz;
  const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/len));
  const px=ax+t*dx,pz=az+t*dz;
  if((x-px)*(x-px)+(z-pz)*(z-pz)<1.35*1.35)return true;
 }
 return false;
}
const water = new THREE.Mesh(new THREE.CircleGeometry(90, 96), mat(0x438fa7,.3,{metalness:.08}));
water.rotation.x = -Math.PI/2; water.position.y = -1.5; scene.add(water);

const island = new THREE.Group(); scene.add(island);
const ground = new THREE.Mesh(new THREE.CylinderGeometry(21.5,22.6,2.2,64), grass);
ground.position.y = -.35; ground.receiveShadow = true; ground.castShadow = true; island.add(ground);
const beach = new THREE.Mesh(new THREE.CylinderGeometry(22.1,22.9,.55,64), sand);
beach.position.y = -1.02; island.add(beach);
const shoreLine = new THREE.Mesh(new THREE.TorusGeometry(21.85,.12,5,96),mat(0xf2dfb7));
shoreLine.rotation.x = Math.PI/2; shoreLine.position.y = -.08; island.add(shoreLine);

// Gentle hills are solid obstacles, not walk-through scenery.
for(let i=0;i<6;i++){
 const a=i/6*Math.PI*2, r=12+(i%2)*2.1, size=3.2+(i%3)*.45;
 const hill=new THREE.Mesh(new THREE.IcosahedronGeometry(size,2),mat([0x80b27e,0x8ab782,0x75a875][i%3]));
 hill.position.set(Math.cos(a)*r,.15,Math.sin(a)*r);
 hill.scale.y=.48; hill.castShadow=true; hill.receiveShadow=true; island.add(hill);
 colliders.push({x:hill.position.x,z:hill.position.z,r:size*.78});
}

// Detailed trees with a wide collision radius for their full canopy.
function makeTree(x,z,s=1,variant=0){
 const g=new THREE.Group();
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.2*s,.32*s,2*s,9),mat(0x80563d));
 trunk.position.y=s; trunk.castShadow=true; g.add(trunk);
 for(let j=0;j<3;j++){
  const crown=new THREE.Mesh(new THREE.IcosahedronGeometry((1.12-j*.13)*s,1),mat([0x367b5b,0x478b62,0x5a9868][(variant+j)%3]));
  crown.position.set((j-1)*.25*s,(2.05+j*.57)*s,0);
  crown.scale.set(1.05,.92,1); crown.castShadow=true; crown.receiveShadow=true; g.add(crown);
 }
 g.position.set(x,0,z); island.add(g);
 colliders.push({x,z,r:1.12*s+.48});
}
for(let i=0;i<(isSmallDevice?17:24);i++){
 const a=i*2.399, r=8.3+(i%5)*2.1, x=Math.cos(a)*r,z=Math.sin(a)*r;
 if(Math.hypot(x+4,z-1.5)>4.8 && Math.hypot(x,z-8)>3.2 && !isOnGiftPath(x,z)) makeTree(x,z,.78+(i%4)*.11,i);
}

// Rock clusters.
for(let i=0;i<13;i++){
 const a=i*2.17,r=7.5+(i%4)*3.05,x=Math.cos(a)*r,z=Math.sin(a)*r;
 if(isOnGiftPath(x,z))continue;
 const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.48+(i%3)*.2,1),mat(0x899394));
 rock.position.set(x,.95,z);rock.rotation.set(i*.3,i*.8,i*.2);rock.scale.y=.7;
 rock.castShadow=true;island.add(rock);colliders.push({x,z,r:.95});
}

// Fuente ornamental central con estanque, pedestal, varios niveles y chorros de agua.
const fountain=new THREE.Group();
const stone=mat(0xd8c9bb),stoneDark=mat(0x9f8f86),waterMat=new THREE.MeshPhysicalMaterial({color:0x77cde0,transparent:true,opacity:.78,roughness:.16,metalness:.08});
const pool=new THREE.Mesh(new THREE.CylinderGeometry(1.85,1.95,.32,48),stone);pool.position.y=.16;pool.castShadow=true;pool.receiveShadow=true;fountain.add(pool);
const poolWater=new THREE.Mesh(new THREE.CylinderGeometry(1.62,1.68,.055,48),waterMat);poolWater.position.y=.34;fountain.add(poolWater);
const rim=new THREE.Mesh(new THREE.TorusGeometry(1.78,.13,10,48),stoneDark);rim.rotation.x=Math.PI/2;rim.position.y=.36;fountain.add(rim);
const pedestal=new THREE.Mesh(new THREE.CylinderGeometry(.42,.62,1.05,20),stoneDark);pedestal.position.y=.88;pedestal.castShadow=true;fountain.add(pedestal);
const lowerBowl=new THREE.Mesh(new THREE.CylinderGeometry(1.08,.48,.25,32),stone);lowerBowl.position.y=1.48;lowerBowl.castShadow=true;fountain.add(lowerBowl);
const lowerWater=new THREE.Mesh(new THREE.CylinderGeometry(.91,.48,.045,32),waterMat);lowerWater.position.y=1.62;fountain.add(lowerWater);
const upperStem=new THREE.Mesh(new THREE.CylinderGeometry(.18,.27,.72,16),stoneDark);upperStem.position.y=1.95;fountain.add(upperStem);
const upperBowl=new THREE.Mesh(new THREE.CylinderGeometry(.62,.22,.18,28),stone);upperBowl.position.y=2.38;upperBowl.castShadow=true;fountain.add(upperBowl);
const topWater=new THREE.Mesh(new THREE.CylinderGeometry(.48,.2,.035,28),waterMat);topWater.position.y=2.49;fountain.add(topWater);
const finial=new THREE.Mesh(new THREE.SphereGeometry(.19,14,12),stoneDark);finial.position.y=2.68;fountain.add(finial);
const fountainJets=[];
for(let i=0;i<8;i++){const a=i*Math.PI/4;const jet=new THREE.Mesh(new THREE.CylinderGeometry(.025,.045,.72,7),waterMat);jet.position.set(Math.cos(a)*.65,1.96,Math.sin(a)*.65);jet.rotation.z=Math.cos(a)*-.42;jet.rotation.x=Math.sin(a)*.42;fountain.add(jet);fountainJets.push(jet);}
fountain.position.set(-4,0,1.5);fountain.rotation.y=.12;island.add(fountain);
colliders.push({x:-4,z:1.5,r:2.05});

// Flower patches, lanterns and benches make the island feel inhabited.
const flowerColors=[0xf2b5c8,0xf3d68f,0xfff4e8,0xc5b2e8,0xe89b8c];
for(let i=0;i<(isSmallDevice?36:56);i++){
 const a=i*2.399,r=5.6+(i%7)*2.0,x=Math.cos(a)*r,z=Math.sin(a)*r;
 if(Math.hypot(x+4,z-1.5)<2.35 || isOnGiftPath(x,z))continue;
 const stem=new THREE.Mesh(new THREE.CylinderGeometry(.018,.03,.38,5),mat(0x47784c));stem.position.set(x,.94,z);island.add(stem);
 const bloom=new THREE.Mesh(new THREE.SphereGeometry(.13,8,7),mat(flowerColors[i%flowerColors.length]));bloom.position.set(x,1.17,z);bloom.scale.y=.72;island.add(bloom);
 for(let p=0;p<3;p++){const petal=new THREE.Mesh(new THREE.SphereGeometry(.075,7,6),mat(flowerColors[i%flowerColors.length]));const a2=p*Math.PI*2/3;petal.position.set(x+Math.cos(a2)*.12,1.17,z+Math.sin(a2)*.12);island.add(petal);}
}
// Detalles románticos extra: mariposas animadas, setas, corazones y pequeñas piedras decorativas.
const butterflies=[];
const butterflyColors=[0xffb7d5,0xffe29a,0xcbb8ff,0x9fe3d2];
for(let i=0;i<(isSmallDevice?5:9);i++){
 const g=new THREE.Group(),wingMat=mat(butterflyColors[i%butterflyColors.length],.5,{emissive:butterflyColors[i%butterflyColors.length],emissiveIntensity:.12});
 const body=new THREE.Mesh(new THREE.SphereGeometry(.045,7,6),mat(0x57465c));body.scale.set(.65,1,1.8);g.add(body);
 const wings=[];
 for(const side of [-1,1]){
  const wing=new THREE.Mesh(new THREE.SphereGeometry(.14,8,7),wingMat);
  wing.scale.set(1.25,.18,1.65);wing.position.set(side*.12,.035,0);g.add(wing);wings.push(wing);
 }
 const a=i*2.4,r=6.5+(i%4)*2.25;
 g.position.set(Math.cos(a)*r,1.9+(i%3)*.42,Math.sin(a)*r);
 island.add(g);butterflies.push({group:g,wings,phase:i*1.7,baseY:g.position.y});
}
const mushrooms=[];
for(let i=0;i<(isSmallDevice?5:9);i++){
 const g=new THREE.Group(),stem=new THREE.Mesh(new THREE.CylinderGeometry(.09,.12,.3,8),mat(0xfff0d9));
 stem.position.y=.15;g.add(stem);
 const cap=new THREE.Mesh(new THREE.SphereGeometry(.23,10,7),mat([0xe88c91,0xdba6c9,0xe7b66e][i%3]));
 cap.scale.y=.55;cap.position.y=.34;g.add(cap);
 for(let d=0;d<3;d++){const dot=new THREE.Mesh(new THREE.SphereGeometry(.035,6,5),mat(0xfff6e9));dot.position.set((d-1)*.1,.43,.13);g.add(dot);}
 const a=i*2.1,r=7+(i%3)*3.1,mx=Math.cos(a)*r,mz=Math.sin(a)*r;if(isOnGiftPath(mx,mz))continue;g.position.set(mx,0,mz);island.add(g);mushrooms.push(g);
}
const heartShape=new THREE.Shape();
heartShape.moveTo(0,.12);heartShape.bezierCurveTo(-.42,.48,-.72,.05,0,-.42);heartShape.bezierCurveTo(.72,.05,.42,.48,0,.12);
const heartGeo=new THREE.ShapeGeometry(heartShape);
const floatingHearts=[];
for(let i=0;i<7;i++){
 const heart=new THREE.Mesh(heartGeo,mat([0xf3a9c2,0xf6d1df,0xe8b5d1][i%3],.55,{side:THREE.DoubleSide,emissive:0x4b2035,emissiveIntensity:.08}));
 heart.scale.setScalar(.28+(i%3)*.07);
 heart.position.set(-4+Math.cos(i*2.4)*3.2,2.8+(i%3)*.55,1.5+Math.sin(i*2.4)*3.2);
 heart.lookAt(0,heart.position.y+1,0);island.add(heart);floatingHearts.push({mesh:heart,phase:i*.9,baseY:heart.position.y});
}
// Pequeños grupos de flores junto a los bancos y el camino.
for(const [x,z] of [[4,-3],[6,-3],[-9,-3],[-11,-4],[1,7],[-2,6],[3,4],[-7,5]]){
 if(isOnGiftPath(x,z))continue;
 for(let j=0;j<3;j++){
  const a=j*Math.PI*2/3,px=x+Math.cos(a)*.22,pz=z+Math.sin(a)*.22;
  const petal=new THREE.Mesh(new THREE.SphereGeometry(.12,7,6),mat(flowerColors[(j+Math.round(x+z)+20)%flowerColors.length]));
  petal.position.set(px,1.12,pz);petal.scale.y=.72;island.add(petal);
 }
}
function makeLamp(x,z){
 const pole=new THREE.Mesh(new THREE.CylinderGeometry(.065,.1,2.05,8),mat(0x554653));pole.position.set(x,1.02,z);pole.castShadow=true;island.add(pole);
 const cap=new THREE.Mesh(new THREE.ConeGeometry(.28,.3,8),mat(0x554653));cap.position.set(x,2.2,z);island.add(cap);
 const bulb=new THREE.Mesh(new THREE.SphereGeometry(.16,10,8),mat(0xffe7b4,.3,{emissive:0xffc96e,emissiveIntensity:1.5}));bulb.position.set(x,2.02,z);island.add(bulb);
 const light=new THREE.PointLight(0xffd79b,.8,5,2);light.position.set(x,1.95,z);island.add(light);colliders.push({x,z,r:.38});
}
[[-6,7],[5,8],[8,-5],[-9,-7]].forEach(p=>makeLamp(p[0],p[1]));
function makeBench(x,z,rot){
 const b=new THREE.Group();
 const seat=new THREE.Mesh(new THREE.BoxGeometry(1.8,.16,.52),mat(0x93664f));seat.position.y=.88;b.add(seat);
 const back=new THREE.Mesh(new THREE.BoxGeometry(1.8,.65,.13),mat(0xa7775e));back.position.set(0,1.26,-.2);b.add(back);
 for(const sx of [-.68,.68]){const leg=new THREE.Mesh(new THREE.BoxGeometry(.12,.7,.12),darkWood);leg.position.set(sx,.35,0);b.add(leg);}
 b.position.set(x,0,z);b.rotation.y=rot;island.add(b);colliders.push({x,z,r:1.12});
}
makeBench(5,-2,-.5);makeBench(-10,-2,.7);

// A winding stepping-stone path leads from the beach to the cottage.
for(let i=0;i<13;i++){
 const t=i/12,x=.3-3.65*t,z=8-4.7*t;
 const stone=new THREE.Mesh(new THREE.CylinderGeometry(.43,.5,.13,8),mat(i%2?0xd9c7ae:0xe9d9c5));
 stone.position.set(x,.78,z);stone.rotation.y=i*.47;stone.receiveShadow=true;island.add(stone);
}

// Gift boxes with real geometry, layered ribbons and decorative seals.
const defaultGifts=[
 {x:8,z:3,title:"Nuestro refugio",message:"Este lugar es nuestro pequeño refugio. Aquí siempre habrá espacio para nosotros."},
 {x:10,z:-8,title:"Un jardín de momentos",message:"Como estas flores, los momentos bonitos crecen cuando los cuidamos."},
 {x:-11,z:-8,title:"Un deseo",message:"Que nunca nos falten razones para descubrir algo nuevo juntos."},
 {x:4,z:-13,title:"Una promesa",message:"Este mundo es una pequeña forma de guardar todo lo especial."}
];
let memories;
try{const saved=JSON.parse(localStorage.getItem("nuestro-mundo-gifts")||"null");memories=Array.isArray(saved)&&saved.length===4?saved:defaultGifts.map(g=>({...g}));}
catch{memories=defaultGifts.map(g=>({...g}));}
const memoryObjects=[];
const giftColors=[0xc87591,0x739b8b,0x9881b3,0xd4a66d];
memories.forEach((m,i)=>{
 const group=new THREE.Group();
 const pedestal=new THREE.Mesh(new THREE.CylinderGeometry(.65,.75,.2,12),mat(0xe8d6c8));pedestal.position.y=.12;pedestal.castShadow=true;group.add(pedestal);
 const box=new THREE.Mesh(new THREE.BoxGeometry(.82,.72,.82),mat(giftColors[i]));box.position.y=.62;box.castShadow=true;box.receiveShadow=true;group.add(box);
 const lid=new THREE.Mesh(new THREE.BoxGeometry(.94,.16,.94),mat(giftColors[i]).clone());lid.position.y=1.06;lid.castShadow=true;group.add(lid);
 const ribbonMat=mat(0xffe9c9,.45,{metalness:.12});
 const bandA=new THREE.Mesh(new THREE.BoxGeometry(.15,.82,.85),ribbonMat);bandA.position.set(0,.64,0);group.add(bandA);
 const bandB=new THREE.Mesh(new THREE.BoxGeometry(.85,.82,.15),ribbonMat);bandB.position.set(0,.64,0);group.add(bandB);
 const topBand=new THREE.Mesh(new THREE.BoxGeometry(.16,.08,.96),ribbonMat);topBand.position.y=1.16;group.add(topBand);
 const loop1=new THREE.Mesh(new THREE.TorusGeometry(.19,.055,7,16),ribbonMat);loop1.position.set(-.16,1.3,0);loop1.rotation.y=.45;group.add(loop1);
 const loop2=loop1.clone();loop2.position.x=.16;loop2.rotation.y=-.45;group.add(loop2);
 const seal=new THREE.Mesh(new THREE.SphereGeometry(.095,10,8),mat(0xffe7b9,.35,{emissive:0xd8a86a,emissiveIntensity:.25}));seal.position.set(0,1.31,.1);group.add(seal);
 const halo=new THREE.Mesh(new THREE.TorusGeometry(.88,.025,6,40),new THREE.MeshBasicMaterial({color:0xffe6d6,transparent:true,opacity:.8}));halo.rotation.x=Math.PI/2;halo.position.y=.22;group.add(halo);
 group.position.set(m.x,.75,m.z);scene.add(group);
 memoryObjects.push({marker:group,data:m,index:i});
 colliders.push({x:m.x,z:m.z,r:.68});
});

// Character built from separate pieces, with a readable silhouette and walk animation.
const player=new THREE.Group();scene.add(player);
const skin=mat(0xf0c7a8),hairMat=mat(0x49352f),dressMat=mat(0x8e5878),skirtMat=mat(0xc77e9c),shoeMat=mat(0x51404a);
const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.3,.55,6,10),dressMat);torso.position.y=1.22;torso.castShadow=true;player.add(torso);
const collar=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),mat(0xffe6df));collar.scale.set(1,.45,.7);collar.position.set(0,1.48,.02);player.add(collar);
const skirt=new THREE.Mesh(new THREE.CylinderGeometry(.34,.62,.58,12),skirtMat);skirt.position.y=.78;skirt.castShadow=true;player.add(skirt);
const head=new THREE.Mesh(new THREE.SphereGeometry(.34,16,12),skin);head.position.y=1.92;head.castShadow=true;player.add(head);
const hairCap=new THREE.Mesh(new THREE.SphereGeometry(.365,16,12,0,Math.PI*2,0,Math.PI*.72),hairMat);hairCap.position.set(0,2.04,-.015);player.add(hairCap);
const hairBack=new THREE.Mesh(new THREE.CapsuleGeometry(.22,.58,5,8),hairMat);hairBack.position.set(0,1.56,-.23);player.add(hairBack);
const fringe=new THREE.Mesh(new THREE.SphereGeometry(.22,12,8),hairMat);fringe.scale.set(1,.38,.7);fringe.position.set(0,2.08,.25);player.add(fringe);
const bowGroup=new THREE.Group();
for(const side of [-1,1]){const loop=new THREE.Mesh(new THREE.SphereGeometry(.15,9,7),mat(0xf3c5d3));loop.scale.set(1,.5,.6);loop.position.x=side*.13;bowGroup.add(loop);}
const knot=new THREE.Mesh(new THREE.SphereGeometry(.075,8,7),mat(0xffe4d8));bowGroup.add(knot);bowGroup.position.set(.23,2.32,-.04);player.add(bowGroup);
// Ojos expresivos con blanco, iris, pupila, brillo y cejas.
const eyeWhite=mat(0xfff8f1), irisMat=mat(0x76506a), pupilMat=mat(0x292331), browMat=mat(0x49352f);
for(const x of [-.12,.12]){
 const white=new THREE.Mesh(new THREE.SphereGeometry(1,14,10),eyeWhite);
 white.scale.set(.067,.092,.035);white.position.set(x,1.94,.315);player.add(white);
 const iris=new THREE.Mesh(new THREE.SphereGeometry(1,12,9),irisMat);
 iris.scale.set(.039,.057,.022);iris.position.set(x,1.936,.345);player.add(iris);
 const pupil=new THREE.Mesh(new THREE.SphereGeometry(1,10,8),pupilMat);
 pupil.scale.set(.022,.038,.014);pupil.position.set(x,1.934,.363);player.add(pupil);
 const shine=new THREE.Mesh(new THREE.SphereGeometry(.012,8,6),mat(0xffffff));
 shine.position.set(x-.012,1.958,.378);player.add(shine);
 const brow=new THREE.Mesh(new THREE.CapsuleGeometry(.018,.075,3,6),browMat);
 brow.position.set(x,2.055,.313);brow.rotation.z=x<0?-.12:.12;player.add(brow);
}
const blushMat=mat(0xe99aa7);
for(const x of [-.21,.21]){const blush=new THREE.Mesh(new THREE.SphereGeometry(.055,8,6),blushMat);blush.position.set(x,1.82,.27);player.add(blush);}
const arms=[],legs=[];
for(const x of [-.39,.39]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.095,.48,5,8),skin);arm.position.set(x,1.18,0);arm.rotation.z=x<0?-.18:.18;arm.castShadow=true;player.add(arm);arms.push(arm);}
for(const x of [-.19,.19]){const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.095,.42,5,8),skin);leg.position.set(x,.34,0);leg.castShadow=true;player.add(leg);legs.push(leg);const shoe=new THREE.Mesh(new THREE.SphereGeometry(.15,9,7),shoeMat);shoe.scale.set(1,.65,1.4);shoe.position.set(x,.12,.08);player.add(shoe);}
player.position.set(0,.75,8);
let dancing=false;

// Editor of the four personal gifts.
const editor=document.querySelector("#gift-editor"),giftSelect=document.querySelector("#gift-select"),giftTitle=document.querySelector("#gift-title"),giftMessage=document.querySelector("#gift-message"),giftStatus=document.querySelector("#gift-status");
function loadGiftForm(){
 giftSelect.innerHTML="";
 memories.forEach((g,i)=>{const option=document.createElement("option");option.value=String(i);option.textContent="Regalo "+(i+1)+" — "+g.title;giftSelect.append(option);});
 const g=memories[0];giftTitle.value=g.title;giftMessage.value=g.message;
}
giftSelect.addEventListener("change",()=>{const g=memories[Number(giftSelect.value)];giftTitle.value=g.title;giftMessage.value=g.message;});
document.querySelector("#open-gifts").addEventListener("click",()=>{loadGiftForm();editor.classList.add("open");editor.setAttribute("aria-hidden","false");});
function closeGiftEditor(){editor.classList.remove("open");editor.setAttribute("aria-hidden","true");}
document.querySelector("#close-gifts").addEventListener("click",closeGiftEditor);
document.querySelector("#save-gift").addEventListener("click",()=>{
 const i=Number(giftSelect.value);memories[i].title=giftTitle.value.trim()||"Un detalle especial";memories[i].message=giftMessage.value.trim()||"Un mensaje para recordar.";
 try{localStorage.setItem("nuestro-mundo-gifts",JSON.stringify(memories));}
 catch{giftStatus.textContent="No se pudo guardar en este navegador.";return;}
 giftStatus.textContent="Regalo guardado en este dispositivo.";
 giftSelect.options[i].textContent="Regalo "+(i+1)+" — "+memories[i].title;
 memoryObjects[i].data=memories[i];showMessage("Tu regalo se ha actualizado.");
});
editor.addEventListener("click",e=>{if(e.target===editor)closeGiftEditor();});
document.querySelector("#interact-button").addEventListener("click",()=>interactWithMemory());

const interactionHint=document.querySelector("#interaction-hint");
const interactButton=document.querySelector("#interact-button");
const musicInput=document.querySelector("#music-file"), musicAudio=document.querySelector("#background-music");
const musicStatus=document.querySelector("#music-status"),saveMusicButton=document.querySelector("#save-music"),playMusicButton=document.querySelector("#play-music");
let musicObjectUrl=null,pendingMusicFile=null;
const MUSIC_DB="nuestro-mundo-media",MUSIC_STORE="audio",MUSIC_KEY="selected-song";
musicAudio.controls=true;
musicAudio.loop=true;
musicAudio.preload="auto";
musicAudio.volume=.85;
function openMusicDB(){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open(MUSIC_DB,1);
  request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains(MUSIC_STORE))db.createObjectStore(MUSIC_STORE);};
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error||new Error("No se pudo abrir la base de datos."));
 });
}
async function saveMusicFile(file){
 const db=await openMusicDB();
 try{
  await new Promise((resolve,reject)=>{
   const tx=db.transaction(MUSIC_STORE,"readwrite");
   tx.objectStore(MUSIC_STORE).put({blob:file,name:file.name,type:file.type||"audio/mpeg"},MUSIC_KEY);
   tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error("Guardado cancelado."));
  });
 }finally{db.close();}
}
async function loadSavedMusic(){
 try{
  const db=await openMusicDB();
  let saved;
  try{
   saved=await new Promise((resolve,reject)=>{
    const tx=db.transaction(MUSIC_STORE,"readonly"),request=tx.objectStore(MUSIC_STORE).get(MUSIC_KEY);
    request.onsuccess=()=>resolve(request.result||null);
    request.onerror=()=>reject(request.error);
   });
  }finally{db.close();}
  if(saved?.blob){
   if(musicObjectUrl)URL.revokeObjectURL(musicObjectUrl);
   musicObjectUrl=URL.createObjectURL(saved.blob);
   musicAudio.pause();musicAudio.src=musicObjectUrl;musicAudio.load();
   musicStatus.textContent="♫ Canción lista: "+saved.name+" · Toca Reproducir";
   playMusicButton.disabled=false;
  }else{musicStatus.textContent="Elige y guarda una canción en este dispositivo.";}
 }catch(error){musicStatus.textContent="No se pudo recuperar la canción guardada. Vuelve a seleccionarla.";}
}
document.querySelector("#choose-music").addEventListener("click",()=>musicInput.click());
musicInput.addEventListener("change",()=>{
 const file=musicInput.files?.[0];if(!file)return;
 if(!file.type.startsWith("audio/")&&!/\\.(mp3|m4a|aac|ogg|wav|opus)$/i.test(file.name)){
  musicStatus.textContent="Ese archivo no parece ser audio.";return;
 }
 pendingMusicFile=file;musicStatus.textContent="Seleccionada: "+file.name+" · Pulsa Guardar";
 saveMusicButton.disabled=false;
});
saveMusicButton.addEventListener("click",async()=>{
 if(!pendingMusicFile){musicStatus.textContent="Primero elige una canción.";return;}
 const file=pendingMusicFile;saveMusicButton.disabled=true;musicStatus.textContent="Guardando canción…";
 try{
  await saveMusicFile(file);
  if(musicObjectUrl)URL.revokeObjectURL(musicObjectUrl);
  musicObjectUrl=URL.createObjectURL(file);
  musicAudio.pause();musicAudio.src=musicObjectUrl;musicAudio.load();
  pendingMusicFile=null;musicInput.value="";playMusicButton.disabled=false;
  musicStatus.textContent="Canción guardada: "+file.name+" · Ahora toca Reproducir";
 }catch(error){
  saveMusicButton.disabled=false;
  musicStatus.textContent="No se pudo guardar el audio. Prueba con un MP3 más pequeño.";
 }
});
playMusicButton.addEventListener("click",async()=>{
 if(!musicAudio.src){musicStatus.textContent="Primero elige y guarda una canción.";return;}
 try{
  musicAudio.muted=false;musicAudio.volume=.85;
  if(musicAudio.paused){
   if(musicAudio.readyState===0)musicAudio.load();
   await musicAudio.play();
  }else musicAudio.pause();
 }catch(error){
  musicStatus.textContent=error?.name==="NotAllowedError"
   ?"El navegador bloqueó el sonido. Toca Reproducir otra vez y comprueba el volumen del teléfono."
   :"No se pudo reproducir este audio. Vuelve a elegirlo en MP3 o M4A.";
 }
});
musicAudio.addEventListener("play",()=>{playMusicButton.textContent="Ⅱ Pausar";musicStatus.textContent="♪ Música en reproducción";});
musicAudio.addEventListener("pause",()=>{playMusicButton.textContent="▶ Reproducir";});
musicAudio.addEventListener("ended",()=>{playMusicButton.textContent="▶ Reproducir";});
musicAudio.addEventListener("canplay",()=>{if(musicAudio.src)playMusicButton.disabled=false;});
musicAudio.addEventListener("error",()=>{
 playMusicButton.textContent="▶ Reproducir";
 musicStatus.textContent="El navegador no pudo leer este audio. Prueba otro MP3 o M4A.";
});
const sharedSongButton=document.querySelector("#shared-song-toggle");
const sharedSongPanel=document.querySelector("#shared-song-panel");
const sharedSongFrame=document.querySelector("#shared-song-frame");
const SHARED_SONG_EMBED="https://www.youtube-nocookie.com/embed/MwrAE1hFNWo?autoplay=1&controls=1&playsinline=1&rel=0";
let sharedSongPlaying=false;
sharedSongButton.addEventListener("click",()=>{
 if(!sharedSongPlaying){
  sharedSongPanel.hidden=false;
  sharedSongFrame.src=SHARED_SONG_EMBED;
  sharedSongButton.textContent="Ⅱ Pausar canción";
  sharedSongButton.setAttribute("aria-expanded","true");
  musicStatus.textContent="♫ Nuestra canción · Si no inicia, pulsa reproducir en el video.";
  sharedSongPlaying=true;
 }else{
  sharedSongFrame.src="";
  sharedSongPanel.hidden=true;
  sharedSongButton.textContent="♫ Nuestra canción";
  sharedSongButton.setAttribute("aria-expanded","false");
  musicStatus.textContent="Canción pausada.";
  sharedSongPlaying=false;
 }
});
loadSavedMusic();
let nearbyMemory=null;
function showMessage(message){
 const el=document.querySelector("#message");el.textContent=message;el.classList.add("show");
 clearTimeout(showMessage.timer);showMessage.timer=setTimeout(()=>el.classList.remove("show"),4200);
}
function interactWithMemory(){if(nearbyMemory)showMessage(nearbyMemory.data.title+" — "+nearbyMemory.data.message);}
const keys={};
addEventListener("keydown",e=>{keys[e.key.toLowerCase()]=true;if(e.key.toLowerCase()==="e")interactWithMemory();if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"," "].includes(e.key))e.preventDefault();});
addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
document.querySelectorAll(".dpad button").forEach(btn=>{
 const key=btn.dataset.key.toLowerCase();
 const down=e=>{e.preventDefault();keys[key]=true;},up=e=>{e.preventDefault();keys[key]=false;};
 btn.addEventListener("pointerdown",down);btn.addEventListener("pointerup",up);btn.addEventListener("pointerleave",up);btn.addEventListener("pointercancel",up);
});
let yaw=0,pitch=.25,dragging=false,lastX=0,lastY=0;
renderer.domElement.addEventListener("pointerdown",e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);});
renderer.domElement.addEventListener("pointermove",e=>{if(!dragging)return;yaw-=(e.clientX-lastX)*.005;pitch=Math.max(-.05,Math.min(.85,pitch+(e.clientY-lastY)*.003));lastX=e.clientX;lastY=e.clientY;});
renderer.domElement.addEventListener("pointerup",()=>dragging=false);
renderer.domElement.addEventListener("pointercancel",()=>dragging=false);
document.querySelector("#dismiss-help").addEventListener("click",()=>document.querySelector("#help").style.display="none");

// Circular collision resolution with sliding, including trees, rocks, hills, house, benches and gifts.
function isBlocked(x,z){
 for(const obstacle of colliders){const dx=x-obstacle.x,dz=z-obstacle.z,min=obstacle.r+.34;if(dx*dx+dz*dz<min*min)return true;}
 return Math.hypot(x,z)>20.2;
}
const clock=new THREE.Clock(),forward=new THREE.Vector3(),right=new THREE.Vector3(),move=new THREE.Vector3(),target=new THREE.Vector3(),cameraOffset=new THREE.Vector3();

// Pastel tridimensional en el claro central, con velitas que se pueden apagar.
const cakeGroup=new THREE.Group();
const cakeBase=new THREE.Mesh(new THREE.CylinderGeometry(1.02,1.08,.22,32),mat(0xe8c6b8));cakeBase.position.y=.12;cakeGroup.add(cakeBase);
const cakeBottom=new THREE.Mesh(new THREE.CylinderGeometry(.88,.92,.62,32),mat(0xf0b9c9));cakeBottom.position.y=.52;cakeGroup.add(cakeBottom);
const cakeTop=new THREE.Mesh(new THREE.CylinderGeometry(.68,.72,.48,32),mat(0xffe5d8));cakeTop.position.y=1.05;cakeGroup.add(cakeTop);
const cakeIcing=new THREE.Mesh(new THREE.TorusGeometry(.68,.075,8,32),mat(0xffffff));cakeIcing.rotation.x=Math.PI/2;cakeIcing.position.y=1.27;cakeGroup.add(cakeIcing);
const cakeFlames=[];
for(let i=0;i<5;i++){
 const a=i/5*Math.PI*2,x=Math.cos(a)*.4,z=Math.sin(a)*.4;
 const candle=new THREE.Mesh(new THREE.CylinderGeometry(.045,.05,.34,8),mat([0xc98ca5,0x88a99c,0xd8b777,0xa89bc7,0xe49a8b][i]));candle.position.set(x,1.48,z);cakeGroup.add(candle);
 const flame=new THREE.Mesh(new THREE.SphereGeometry(.075,8,7),new THREE.MeshBasicMaterial({color:0xffb84d}));flame.scale.set(.72,1.45,.72);flame.position.set(x,1.7,z);cakeGroup.add(flame);cakeFlames.push(flame);
}
cakeGroup.position.set(0,.75,-5);scene.add(cakeGroup);colliders.push({x:0,z:-5,r:1.12});
/* Experiencias inspiradas en la sala de recuerdos: galería, preguntas, retos, cartas, quiz y pastel. */
const featurePanel=document.querySelector("#experience-panel");
const featureTitle=document.querySelector("#experience-title");
const featureContent=document.querySelector("#experience-content");
const photoFiles=document.querySelector("#photo-files");
let galleryUrls=[];
const questions=[
 "¿Cuál fue el momento en que más te has reído conmigo?",
 "¿Qué lugar te gustaría conocer juntos?",
 "¿Qué pequeño detalle mío te alegra el día?",
 "¿Qué canción te recuerda a nosotros?",
 "¿Qué recuerdo nuestro guardarías para siempre?"
];
const challenges=[
 "Digan tres cosas que admiran del otro.",
 "Recreen una foto bonita que tengan juntos.",
 "Elijan una canción y bailen una canción completa.",
 "Cada uno cuente un recuerdo que nunca quiere olvidar.",
 "Inventen un nombre para este rincón de su mundo."
];
const letters=[
 "Si pudiera guardar un instante en una cajita, elegiría uno en el que estemos riéndonos sin preocuparnos por nada.",
 "No hace falta que cada día sea extraordinario. Me basta con que sigamos encontrando cosas bonitas en los días normales.",
 "Este pequeño mundo es una forma de decirte que los recuerdos más valiosos son los que construimos con cariño."
];
let questionIndex=0,challengeIndex=0,letterIndex=0,quizScore=0,quizIndex=0;
const quizQuestions=[
 {q:"¿Qué plan disfrutarían más?",a:["Una aventura espontánea","Una tarde tranquila juntos"],correct:0},
 {q:"¿Qué recuerdo prefieren crear?",a:["Uno lleno de risas","Uno lleno de detalles"],correct:1},
 {q:"¿Qué es lo más importante al trabajar en equipo?",a:["Escucharse y apoyarse","Tener siempre la razón"],correct:0},
 {q:"¿Cómo cuidarían un día difícil?",a:["Con paciencia y conversación","Ignorando lo que pasa"],correct:0},
 {q:"¿Qué hace especial este mundo?",a:["Los objetos","Las historias que comparten"],correct:1}
];
function openExperience(title,html){
 featureTitle.textContent=title;featureContent.innerHTML=html;
 featurePanel.classList.add("open");featurePanel.setAttribute("aria-hidden","false");
}
function closeExperience(){featurePanel.classList.remove("open");featurePanel.setAttribute("aria-hidden","true");}
document.querySelector("#close-experience").addEventListener("click",closeExperience);
featurePanel.addEventListener("click",e=>{if(e.target===featurePanel)closeExperience();});
document.querySelectorAll("[data-feature]").forEach(btn=>btn.addEventListener("click",()=>{
 const feature=btn.dataset.feature;
 if(feature==="gallery"){
  openExperience("Nuestra galería",'<p class="feature-copy">Añade fotos para verlas aquí durante esta visita.</p><button class="feature-action" id="add-photos">＋ Añadir fotos</button><div class="photo-grid" id="photo-grid"></div>');
  const grid=document.querySelector("#photo-grid");
  galleryUrls.forEach(url=>{const img=document.createElement("img");img.src=url;grid.append(img);});
  document.querySelector("#add-photos").addEventListener("click",()=>photoFiles.click());
 }else if(feature==="questions"){
  openExperience("Preguntas para conocernos",'<p class="feature-copy" id="question-text"></p><button class="feature-action" id="next-question">Otra pregunta</button>');
  document.querySelector("#question-text").textContent=questions[questionIndex%questions.length];
  document.querySelector("#next-question").addEventListener("click",()=>{questionIndex++;document.querySelector("#question-text").textContent=questions[questionIndex%questions.length];});
 }else if(feature==="challenges"){
  openExperience("Un reto para los dos",'<p class="feature-copy" id="challenge-text"></p><button class="feature-action" id="next-challenge">Nuevo reto</button>');
  document.querySelector("#challenge-text").textContent=challenges[challengeIndex%challenges.length];
  document.querySelector("#next-challenge").addEventListener("click",()=>{challengeIndex++;document.querySelector("#challenge-text").textContent=challenges[challengeIndex%challenges.length];});
 }else if(feature==="letters"){
  openExperience("Cartas para guardar",'<article class="love-letter" id="letter-text"></article><button class="feature-action" id="next-letter">Leer otra carta</button>');
  document.querySelector("#letter-text").textContent=letters[letterIndex%letters.length];
  document.querySelector("#next-letter").addEventListener("click",()=>{letterIndex++;document.querySelector("#letter-text").textContent=letters[letterIndex%letters.length];});
 }else if(feature==="quiz"){startQuiz();}
 else if(feature==="cake"){openExperience("Un deseo para nosotros",'<div class="cake-emoji">🎂</div><p class="feature-copy">Pide un deseo y apaga las velitas.</p><button class="feature-action" id="blow-candles">Apagar las velitas ✨</button>');document.querySelector("#blow-candles").addEventListener("click",()=>{cakeFlames.forEach(flame=>flame.visible=false);document.querySelector("#blow-candles").textContent="¡Deseo guardado en el corazón! ♥";showMessage("Un deseo bonito para los dos. ✨");});}
}));
function startQuiz(){
 quizIndex=0;quizScore=0;renderQuizQuestion();
}
function renderQuizQuestion(){
 if(quizIndex>=quizQuestions.length){openExperience("Resultado del test",'<div class="quiz-result">♥ 5 / 5</div><p class="feature-copy">¡Compatibilidad perfecta! Este resultado es un detalle especial del juego; lo más importante es escucharse, respetarse y seguir creando recuerdos.</p><button class="feature-action" id="restart-quiz">Repetir test</button>');document.querySelector("#restart-quiz").addEventListener("click",startQuiz);return;}
 const q=quizQuestions[quizIndex];
 openExperience("Test de compatibilidad · "+(quizIndex+1)+"/"+quizQuestions.length,'<p class="feature-copy">'+q.q+'</p><div class="quiz-options">'+q.a.map((a,i)=>'<button class="feature-action" data-answer="'+i+'">'+a+'</button>').join("")+'</div>');
 featureContent.querySelectorAll("[data-answer]").forEach(b=>b.addEventListener("click",()=>{if(Number(b.dataset.answer)===q.correct)quizScore++;quizIndex++;renderQuizQuestion();}));
}
photoFiles.addEventListener("change",()=>{
 const files=Array.from(photoFiles.files||[]).filter(f=>f.type.startsWith("image/")).slice(0,12);
 files.forEach(file=>{const url=URL.createObjectURL(file);galleryUrls.push(url);});
 const grid=document.querySelector("#photo-grid");
 if(grid){grid.innerHTML="";galleryUrls.forEach(url=>{const img=document.createElement("img");img.src=url;grid.append(img);});}
 photoFiles.value="";
});
document.querySelector("#dance-toggle").addEventListener("click",e=>{
 dancing=!dancing;e.currentTarget.classList.toggle("active",dancing);
 e.currentTarget.querySelector("span").textContent=dancing?"Dejar de bailar":"Bailar";
 if(dancing)showMessage("¡Que suene nuestra canción! ♫");else showMessage("Guardemos este baile como otro recuerdo.");
});

// Luciérnagas luminosas decorativas que flotan sin ocupar el camino.
const fireflies=[];
for(let i=0;i<(isSmallDevice?7:12);i++){
 const glow=new THREE.Mesh(new THREE.SphereGeometry(.055,7,6),new THREE.MeshBasicMaterial({color:0xffefb0}));
 const halo=new THREE.PointLight(0xffdf9a,.22,2.1,2);const group=new THREE.Group();group.add(glow,halo);
 const a=i*2.399,r=14+(i%4)*1.3;group.position.set(Math.cos(a)*r,1.5+(i%4)*.55,Math.sin(a)*r);
 island.add(group);fireflies.push({group,phase:i*1.3,baseY:group.position.y});
}
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04),time=clock.elapsedTime;
 fireflies.forEach(f=>{f.group.position.y=f.baseY+Math.sin(time*1.6+f.phase)*.3;f.group.position.x+=Math.sin(time*.7+f.phase)*dt*.1;});
 butterflies.forEach((b)=>{b.group.position.y=b.baseY+Math.sin(time*2.2+b.phase)*.18;b.group.position.x+=Math.sin(time*1.2+b.phase)*dt*.12;b.wings.forEach((w,i)=>{w.rotation.z=Math.sin(time*13+b.phase+i)*.62*(i===0?-1:1);});});
 floatingHearts.forEach((h)=>{h.mesh.position.y=h.baseY+Math.sin(time*1.35+h.phase)*.16;h.mesh.rotation.y=Math.sin(time*.7+h.phase)*.18;});
 mushrooms.forEach((m,i)=>{m.rotation.y=Math.sin(time*.35+i)*.04;});
 const f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0);
 const side=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
 forward.set(-Math.sin(yaw),0,-Math.cos(yaw));right.set(Math.cos(yaw),0,-Math.sin(yaw));
 move.set(0,0,0).addScaledVector(forward,f).addScaledVector(right,side);
 const walking=move.lengthSq()>0;
 if(walking){
  move.normalize();const speed=4.5*dt;
  const nx=player.position.x+move.x*speed,nz=player.position.z+move.z*speed;
  if(!isBlocked(nx,player.position.z))player.position.x=nx;
  if(!isBlocked(player.position.x,nz))player.position.z=nz;
  player.rotation.y=Math.atan2(move.x,move.z);
 }
 player.position.y=.75+(walking?Math.abs(Math.sin(time*10))*.035:dancing?Math.abs(Math.sin(time*5))*.07:0);
 if(dancing&&!walking)player.rotation.y+=Math.sin(time*2.2)*dt*.9;
 arms.forEach((arm,i)=>{arm.rotation.x=walking?Math.sin(time*9+i*Math.PI)*.48:dancing?Math.sin(time*5+i*Math.PI)*.8:0;});
 legs.forEach((leg,i)=>{leg.rotation.x=walking?Math.sin(time*9+i*Math.PI)*.5:dancing?Math.sin(time*5+i*Math.PI)*.35:0;});
 nearbyMemory=null;let nearest=2.25;
 memoryObjects.forEach(o=>{o.marker.rotation.y+=dt*.16;o.marker.children[1].position.y=.62+Math.sin(time*2+o.index)*.035;const d=Math.hypot(player.position.x-o.data.x,player.position.z-o.data.z);if(d<nearest){nearest=d;nearbyMemory=o;}});
 interactionHint.classList.toggle("visible",!!nearbyMemory);
 interactButton.classList.toggle("visible",!!nearbyMemory);
 if(nearbyMemory)interactionHint.textContent="Pulsa E para abrir: "+nearbyMemory.data.title;
 cameraOffset.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch)+.2,Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(7.2);
 target.set(player.position.x,player.position.y+1.15,player.position.z);
 camera.position.lerp(target.clone().add(cameraOffset),1-Math.pow(.001,dt));
 camera.lookAt(target);
 water.position.y=-1.5+Math.sin(time*.55)*.035;
 renderer.render(scene,camera);
}
animate();
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,isSmallDevice?1.2:1.5));});
