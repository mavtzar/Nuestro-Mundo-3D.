import * as THREE from "three";

const $ = (s) => document.querySelector(s);
const mount = $("#scene");
const startButton = $("#start");
const musicButton = $("#music");
const audio = $("#song");
const status = $("#status");
const isSmall = matchMedia("(max-width:700px)").matches;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x070411);
scene.fog = new THREE.FogExp2(0x0b071b, 0.009);
const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, .1, 100);
camera.position.set(0, 2.7, 13);
camera.lookAt(0, 2.7, 0);
const renderer = new THREE.WebGLRenderer({ antialias: !isSmall, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, isSmall ? 1.35 : 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
mount.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0x9b6bba, 1.25));
const pinkLight = new THREE.PointLight(0xff8acb, 28, 24, 2);
pinkLight.position.set(0, 3, 2);
scene.add(pinkLight);
const lilacLight = new THREE.PointLight(0xb9a0ff, 14, 22, 2);
lilacLight.position.set(-4, 5, -2);
scene.add(lilacLight);

const starGeometry = new THREE.BufferGeometry();
const starPositions = [];
for (let i = 0; i < 1100; i++) starPositions.push((Math.random()-.5)*42, Math.random()*24-6, (Math.random()-.5)*48-5);
starGeometry.setAttribute("position", new THREE.Float32BufferAttribute(starPositions,3));
const stars = new THREE.Points(starGeometry,new THREE.PointsMaterial({color:0xffe5f7,size:.035,transparent:true,opacity:.9}));
scene.add(stars);

function makeTextTexture(text,color="#ffb9e2",ink="#fff8ff"){
 const canvas=document.createElement("canvas");canvas.width=512;canvas.height=128;
 const ctx=canvas.getContext("2d");ctx.font="bold 48px Georgia";ctx.textAlign="center";ctx.textBaseline="middle";
 ctx.shadowColor=color;ctx.shadowBlur=22;ctx.fillStyle=color;ctx.fillText(text,256,64);
 ctx.shadowBlur=3;ctx.fillStyle=ink;ctx.fillText(text,256,64);
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;
}
const words=["EIMMY","TE AMO","MI VIDA","ALGO MÁGICO","CONTIGO","SIEMPRE","MI CIELO","💗","MI PERSONA FAVORITA","TÚ Y YO","QUÉ BONITO","AMOR"];
const textures=words.map((w,i)=>makeTextTexture(w,["#ff9bd2","#f8b5f0","#d7b5ff","#ffc8e9"][i%4]));
const universe=new THREE.Group();scene.add(universe);
const kitty=new THREE.Group();universe.add(kitty);
const faceWords=[];
const centerY=2.85;

function insidePolygon(x,y,poly){
 let inside=false;
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const xi=poly[i][0],yi=poly[i][1],xj=poly[j][0],yj=poly[j][1];
  const hit=((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi);
  if(hit)inside=!inside;
 }
 return inside;
}
// Silueta de cabecita felina con orejas puntiagudas redondeadas, construida con palabras.
const outline=[[-1.52,-.05],[-1.68,.55],[-1.56,1.32],[-1.18,1.23],[-.72,1.48],[0,1.52],[.72,1.48],[1.18,1.23],[1.56,1.32],[1.68,.55],[1.52,-.05],[1.28,-.72],[.78,-1.13],[0,-1.28],[-.78,-1.13],[-1.28,-.72]];
let n=0;
for(let y=-1.16;y<=1.45;y+=.16){
 for(let x=-1.58;x<=1.58;x+=.2){
  if(!insidePolygon(x,y,outline))continue;
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:textures[(n*7+Math.floor((x+2)*5))%textures.length],transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));
  const size=.15+((n*3)%4)*.018;
  sprite.scale.set(size*2.2,size*.62,1);
  sprite.position.set(x,centerY+y,.18+Math.sin(n*.7)*.025);
  sprite.material.rotation=(Math.sin(n*4.2))*.07;
  kitty.add(sprite);faceWords.push({sprite,delay:(Math.abs(x)*.07+(y+1.2)*.035)+(n%5)*.012});n++;
 }
}
// Orejas y lazo rosa característico, también formados por palabras.
const bowWords=[];
function addBowPetal(cx,cy,rx,ry,rotation){
 for(let i=0;i<30;i++){
  const a=i/30*Math.PI*2;
  const x=Math.cos(a)*rx,y=Math.sin(a)*ry;
  const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:textures[(i+3)%textures.length],transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));
  sprite.scale.set(.42,.12,1);sprite.position.set(cx+x*Math.cos(rotation)-y*Math.sin(rotation),cy+x*Math.sin(rotation)+y*Math.cos(rotation),.43);
  kitty.add(sprite);bowWords.push(sprite);
 }
}
addBowPetal(-1.08,centerY+1.2,.48,.3,-.35);
addBowPetal(-.47,centerY+1.2,.48,.3,.35);
const bowKnot=new THREE.Mesh(new THREE.SphereGeometry(.16,18,14),new THREE.MeshBasicMaterial({color:0xff72bb,transparent:true,opacity:0}));
bowKnot.position.set(-.78,centerY+1.2,.5);kitty.add(bowKnot);

// Ojos, nariz y bigotes sencillos para que la silueta se lea como una gatita.
const faceDetails=[];
function detail(geometry,material,x,y,z){
 const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);kitty.add(m);faceDetails.push(m);return m;
}
const darkMat=new THREE.MeshBasicMaterial({color:0x302238,transparent:true,opacity:0});
detail(new THREE.SphereGeometry(.075,16,12),darkMat,-.52,centerY-.08,.56).scale.set(.72,1.45,.55);
detail(new THREE.SphereGeometry(.075,16,12),darkMat,.52,centerY-.08,.56).scale.set(.72,1.45,.55);
const noseMat=new THREE.MeshBasicMaterial({color:0xffc94e,transparent:true,opacity:0});
detail(new THREE.SphereGeometry(.07,16,12),noseMat,0,centerY-.32,.58).scale.set(1.25,.82,.55);
const whiskerMat=new THREE.LineBasicMaterial({color:0xf9d7ec,transparent:true,opacity:0});
for(const side of [-1,1])for(let k=0;k<3;k++){
 const y=centerY-.22-k*.13;
 const pts=[new THREE.Vector3(side*.48,y,.53),new THREE.Vector3(side*(.95+(k===1?.1:0)),y+(k-1)*.12,.53)];
 const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),whiskerMat);kitty.add(line);faceDetails.push(line);
}

const halo=new THREE.Mesh(new THREE.SphereGeometry(.24,24,18),new THREE.MeshBasicMaterial({color:0xffa8dd,transparent:true,opacity:0,blending:THREE.AdditiveBlending}));
halo.position.set(0,centerY,.1);scene.add(halo);
const haloLight=new THREE.PointLight(0xff8bcf,0,12,2);haloLight.position.copy(halo.position);scene.add(haloLight);

// Anillos de frases: un túnel que envuelve la cámara.
const tunnel=new THREE.Group();scene.add(tunnel);tunnel.visible=false;
const tunnelWords=[];
const rings=isSmall?12:16,around=isSmall?20:28;
for(let r=0;r<rings;r++){
 const z=9-r*1.12,rad=2.7+.12*Math.sin(r*.7);
 for(let j=0;j<around;j++){
  const a=j/around*Math.PI*2+r*.16;
  const material=new THREE.SpriteMaterial({map:textures[(r*3+j*5)%textures.length],transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,rotation:a+Math.PI/2});
  const s=new THREE.Sprite(material);s.position.set(Math.cos(a)*rad,centerY+Math.sin(a)*rad,z);
  s.scale.set(.78+(j%4)*.12,.17+(j%3)*.025,1);tunnel.add(s);
  tunnelWords.push({material,delay:r*.025+j*.001});
 }
}
let state="idle",progress=0;
const clock=new THREE.Clock(),ease=t=>t*t*(3-2*t);
function start(){
 if(state!=="idle")return;
 state="forming";progress=0;startButton.disabled=true;
 startButton.textContent="✧ El universo está despertando";
 status.textContent="Miles de palabras están formando una sorpresa...";
}
startButton.addEventListener("click",start);
function syncMusic(){musicButton.textContent=audio.paused?"♫ Escuchar música":"Ⅱ Pausar música";}
async function playMusic(){try{await audio.play();syncMusic();}catch{musicButton.textContent="♫ Toca para escuchar";}}
musicButton.addEventListener("click",()=>audio.paused?playMusic():(audio.pause(),syncMusic()));
audio.addEventListener("play",syncMusic);audio.addEventListener("pause",syncMusic);
audio.addEventListener("error",()=>musicButton.textContent="♫ Música no disponible");
window.addEventListener("load",playMusic,{once:true});

function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04),time=clock.elapsedTime;
 if(state==="forming"){
  progress=Math.min(1,progress+dt/(reducedMotion?2:6));
  const form=ease(Math.min(1,progress/.58));
  faceWords.forEach(({sprite,delay})=>{
   const t=ease(THREE.MathUtils.clamp((progress-delay)/.48,0,1));
   sprite.material.opacity=t*(.82+.18*Math.sin(time*2.4+delay*18));
  });
  bowWords.forEach((s,i)=>s.material.opacity=form*(.78+.22*Math.sin(time*3+i)));
  bowKnot.material.opacity=form;
  faceDetails.forEach(d=>{d.material.opacity=form;});
  halo.material.opacity=.08+form*.72;halo.scale.setScalar(.75+.28*Math.sin(time*3));
  haloLight.intensity=10+form*24;
  tunnel.visible=progress>.35&&progress<.9;
  const into=ease(THREE.MathUtils.clamp((progress-.35)/.25,0,1));
  const out=ease(THREE.MathUtils.clamp((progress-.72)/.18,0,1));
  const z=THREE.MathUtils.lerp(13,-4.5,into);
  camera.position.set(0,centerY,THREE.MathUtils.lerp(z,13,out));
  camera.lookAt(0,centerY,0);
  tunnel.rotation.z=time*.13;
  tunnelWords.forEach(({material,delay})=>material.opacity=tunnel.visible?.9*ease(THREE.MathUtils.clamp((progress-.35-delay)/.17,0,1)):0);
  if(progress>=1){
   state="complete";tunnel.visible=false;camera.position.set(0,2.7,13);camera.lookAt(0,centerY,0);
   faceWords.forEach(({sprite})=>sprite.material.opacity=.92);
   bowWords.forEach(s=>s.material.opacity=.95);bowKnot.material.opacity=1;
   faceDetails.forEach(d=>d.material.opacity=1);
   startButton.disabled=false;startButton.textContent="✧ Volver a recorrer el universo";
   status.textContent="Un universo de palabras para Eimmy 💗";
  }
 }else{
  if(state==="idle"){
   faceWords.forEach(({sprite})=>sprite.material.opacity=0);
   bowWords.forEach(s=>s.material.opacity=0);bowKnot.material.opacity=0;
   faceDetails.forEach(d=>d.material.opacity=0);
   halo.material.opacity=.03+.05*(.5+.5*Math.sin(time*2));haloLight.intensity=2;
   kitty.scale.setScalar(.08);
  }else{
   faceWords.forEach(({sprite,delay})=>sprite.material.opacity=.86+.12*Math.sin(time*2+delay*12));
   bowWords.forEach((s,i)=>s.material.opacity=.88+.12*Math.sin(time*2.5+i));
   halo.material.opacity=.72+.1*Math.sin(time*2);haloLight.intensity=30;
  }
  camera.lookAt(0,centerY,0);
 }
 if(state==="complete"&&startButton.textContent.includes("Volver")){
  // Reiniciar el recorrido sin borrar la forma final.
 }
 if(state==="complete"&&startButton.dataset.replay!=="yes"){
  startButton.dataset.replay="yes";
  startButton.addEventListener("click",()=>{state="forming";progress=0;startButton.disabled=true;startButton.textContent="✧ El universo está despertando";status.textContent="Las palabras vuelven a girar a tu alrededor...";},{once:true});
 }
 stars.rotation.y=time*.0025;
 renderer.render(scene,camera);
}
animate();
addEventListener("resize",()=>{
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,isSmall?1.35:1.8));
});
