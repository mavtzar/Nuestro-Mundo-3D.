import * as THREE from "three";

const $=s=>document.querySelector(s);
const mount=$("#scene"),openButton=$("#open-flower"),instruction=$("#instruction-text");
const letter=$("#letter"),customizer=$("#customizer"),audio=$("#background-music");
const musicButton=$("#music-toggle");
let musicStarted=false;
const defaults={
 title:"Algo que quería decirte",
 message:"A veces, los detalles más pequeños guardan los sentimientos más bonitos. Esta flor es una pequeña forma de decirte que hay personas que hacen más especial cualquier día. Gracias por estar aquí.",
 signature:"Con mucho cariño ♡"
};
const params=new URLSearchParams(location.search);
const letterData={
 title:params.get("titulo")||defaults.title,
 message:params.get("carta")||defaults.message,
 signature:params.get("firma")||defaults.signature
};
function paintLetter(){
 $("#letter-title").textContent=letterData.title;
 $("#letter-message").textContent=letterData.message;
 $("#letter-signature").textContent=letterData.signature;
}
paintLetter();

const small=matchMedia("(max-width:700px)").matches;
const scene=new THREE.Scene();
scene.fog=new THREE.FogExp2(0x21172a,.027);
const camera=new THREE.PerspectiveCamera(38,innerWidth/innerHeight,.1,100);
camera.position.set(0,3.1,10.8);camera.lookAt(0,2.05,0);
const renderer=new THREE.WebGLRenderer({alpha:true,antialias:!small,powerPreference:"high-performance"});
renderer.setPixelRatio(Math.min(devicePixelRatio,small?1.35:1.7));
renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
mount.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffe9ef,0x33243b,2));
const keyLight=new THREE.DirectionalLight(0xffe0d2,3.2);keyLight.position.set(-4,8,6);scene.add(keyLight);
const rimLight=new THREE.PointLight(0xe99aba,27,14,2);rimLight.position.set(3,3.5,-2);scene.add(rimLight);
const glowLight=new THREE.PointLight(0xffd69a,11,7,2);glowLight.position.set(0,2.2,0);scene.add(glowLight);

const mat=(color,roughness=.48,extra={})=>new THREE.MeshPhysicalMaterial({color,roughness,clearcoat:.22,clearcoatRoughness:.38,side:THREE.DoubleSide,...extra});
const flower=new THREE.Group();scene.add(flower);
const stem=new THREE.Mesh(new THREE.CylinderGeometry(.065,.105,2.35,16),mat(0x426b50,.7));
stem.position.y=.82;flower.add(stem);
function makeLeaf(angle,tilt){
 const g=new THREE.Group();
 const shape=new THREE.Shape();shape.moveTo(0,0);shape.bezierCurveTo(.25,.43,.82,.45,1.12,.18);shape.bezierCurveTo(.8,-.04,.32,-.14,0,0);
 const leaf=new THREE.Mesh(new THREE.ShapeGeometry(shape,24),mat(0x638b60,.68));
 leaf.rotation.x=-.16;g.add(leaf);
 const vein=new THREE.Mesh(new THREE.CylinderGeometry(.008,.012,1,7),mat(0xa5bd83,.55));
 vein.rotation.z=Math.PI/2;vein.position.set(.53,.09,.018);g.add(vein);
 g.position.set(0,.72,0);g.rotation.y=angle;g.rotation.z=tilt;flower.add(g);
}
makeLeaf(.18,-.46);makeLeaf(Math.PI-.2,.4);

const head=new THREE.Group();head.position.set(0,2.22,0);flower.add(head);
const center=new THREE.Mesh(new THREE.SphereGeometry(.27,32,24),mat(0xd79a54,.4,{emissive:0x6e3b22,emissiveIntensity:.2}));
center.scale.set(1,.68,1);head.add(center);
function makePetalGeometry(length,width){
 const positions=[],colors=[],indices=[],segments=36,across=14;
 const bottom=new THREE.Color(0xb94f78),top=new THREE.Color(0xffd1d7),light=new THREE.Color(0xf5a9bd);
 for(let i=0;i<=segments;i++){
  const t=i/segments;
  for(let j=0;j<=across;j++){
   const u=j/across*2-1;
   const edge=Math.pow(Math.abs(u),1.7);
   const w=Math.sin(Math.PI*t)*width*(.16+.84*(1-edge));
   const cup=.26*Math.sin(Math.PI*t)*(1-u*u);
   positions.push(u*w,t*length,cup+.06*Math.sin(t*Math.PI*2));
   const c=bottom.clone().lerp(top,t*.78).lerp(light,(1-edge)*.18);
   colors.push(c.r,c.g,c.b);
  }
 }
 for(let i=0;i<segments;i++)for(let j=0;j<across;j++){
  const a=i*(across+1)+j,b=a+across+1;
  indices.push(a,b,a+1,b,b+1,a+1);
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
 geo.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));
 geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();
 return geo;
}
const outerGeo=makePetalGeometry(1.5,.44),innerGeo=makePetalGeometry(1.12,.34);
const petals=[];
for(let i=0;i<10;i++){
 const pivot=new THREE.Group();pivot.rotation.y=i/10*Math.PI*2;pivot.rotation.x=-.12;
 const mesh=new THREE.Mesh(outerGeo,mat(0xffffff,.43,{vertexColors:true,side:THREE.DoubleSide}));
 mesh.position.y=.015;mesh.castShadow=false;mesh.frustumCulled=false;pivot.add(mesh);
 head.add(pivot);petals.push({pivot,closed:-.12,open:1.16,delay:i*.045});
}
for(let i=0;i<8;i++){
 const pivot=new THREE.Group();pivot.rotation.y=i/8*Math.PI*2+.19;pivot.rotation.x=-.16;
 const mesh=new THREE.Mesh(innerGeo,mat(0xffffff,.42,{vertexColors:true,side:THREE.DoubleSide}));
 mesh.position.set(0,.045,.012);mesh.scale.setScalar(.87);mesh.frustumCulled=false;pivot.add(mesh);
 head.add(pivot);petals.push({pivot,closed:-.16,open:.94,delay:.24+i*.035});
}
const sepalMat=mat(0x557e59,.7);
for(let i=0;i<6;i++){
 const s=new THREE.Mesh(new THREE.ConeGeometry(.15,.52,10),sepalMat);
 s.position.set(Math.cos(i*Math.PI/3)*.22,1.97,Math.sin(i*Math.PI/3)*.22);
 s.rotation.z=Math.PI+.42;s.rotation.y=i*Math.PI/3;head.add(s);
}
const halo=new THREE.Mesh(new THREE.TorusGeometry(1.4,.012,8,100),new THREE.MeshBasicMaterial({color:0xe8b7c6,transparent:true,opacity:.32}));
halo.rotation.x=Math.PI/2;halo.position.y=.02;flower.add(halo);
const sparkles=[],sparkleMat=new THREE.MeshBasicMaterial({color:0xffdfad,transparent:true});
for(let i=0;i<(small?22:38);i++){
 const dot=new THREE.Mesh(new THREE.SphereGeometry(.018+(i%3)*.008,8,7),sparkleMat.clone());
 const a=i*2.399,r=1.8+(i%5)*.35;
 dot.position.set(Math.cos(a)*r,.45+(i%7)*.48,Math.sin(a)*r);
 scene.add(dot);sparkles.push({mesh:dot,phase:i*.7,baseY:dot.position.y});
}
const clock=new THREE.Clock();let opening=false,opened=false,progress=0;
const ease=t=>t*t*(3-2*t);
function beginOpening(){
 if(opening||opened)return;
 opening=true;openButton.disabled=true;
 openButton.innerHTML="<span>✧</span> La magia está floreciendo";
 instruction.textContent="Mira cómo se abre...";
}
openButton.addEventListener("click",()=>{
 if(opened){letter.classList.add("visible");letter.setAttribute("aria-hidden","false");}
 else beginOpening();
});
$("#close-letter").addEventListener("click",()=>{letter.classList.remove("visible");letter.setAttribute("aria-hidden","true");});
$("#customize-toggle").addEventListener("click",()=>{
 $("#custom-title").value=letterData.title;$("#custom-message").value=letterData.message;$("#custom-signature").value=letterData.signature;
 $("#share-status").textContent="El enlace llevará tu carta personalizada.";
 customizer.classList.add("visible");customizer.setAttribute("aria-hidden","false");
});
$("#cancel-customize").addEventListener("click",()=>{customizer.classList.remove("visible");customizer.setAttribute("aria-hidden","true");});
$("#custom-form").addEventListener("submit",async e=>{
 e.preventDefault();
 const next={title:$("#custom-title").value.trim()||defaults.title,message:$("#custom-message").value.trim()||defaults.message,signature:$("#custom-signature").value.trim()||defaults.signature};
 letterData.title=next.title;letterData.message=next.message;letterData.signature=next.signature;paintLetter();
 const url=new URL(location.href);
 url.searchParams.set("titulo",next.title);url.searchParams.set("carta",next.message);url.searchParams.set("firma",next.signature);
 $("#share-status").textContent="Preparando enlace...";
 try{
  await navigator.clipboard.writeText(url.toString());
  $("#share-status").textContent="¡Enlace copiado! Envíalo para compartir la carta personalizada.";
 }catch{
  $("#share-status").textContent="Copia este enlace desde la barra del navegador después de abrirlo: "+url.toString();
  window.prompt("Copia tu enlace personalizado:",url.toString());
 }
});
function syncMusicButton(){
 if(!audio.paused){musicButton.innerHTML="Ⅱ <span>Pausar música</span>";musicButton.setAttribute("aria-label","Pausar música");}
 else{musicButton.innerHTML="♫ <span>Reproducir música</span>";musicButton.setAttribute("aria-label","Reproducir música");}
}
async function tryStartMusic(){
 if(musicStarted||!audio.getAttribute("src"))return;
 try{await audio.play();musicStarted=true;syncMusicButton();}
 catch{
  musicButton.innerHTML="♫ <span>Toca para escuchar</span>";
  musicButton.setAttribute("aria-label","Toca para iniciar la música");
 }
}
musicButton.addEventListener("click",async()=>{
 if(audio.paused){
  try{await audio.play();musicStarted=true;syncMusicButton();}
  catch{musicButton.innerHTML="♫ <span>No se pudo cargar la música</span>";}
 }else{audio.pause();syncMusicButton();}
});
audio.addEventListener("play",syncMusicButton);
audio.addEventListener("pause",syncMusicButton);
audio.addEventListener("ended",syncMusicButton);
audio.addEventListener("error",()=>{musicButton.title="Comprueba que music/tema.mp3 exista y sea un audio autorizado para compartir.";musicButton.innerHTML="♫ <span>Música no disponible</span>";});
window.addEventListener("load",()=>{tryStartMusic();},{once:true});
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04),time=clock.elapsedTime;
 if(opening){
  progress=Math.min(1,progress+dt/3.25);
  petals.forEach(p=>{const t=THREE.MathUtils.clamp((progress-p.delay)/(1-p.delay),0,1);p.pivot.rotation.x=THREE.MathUtils.lerp(p.closed,p.open,ease(t));});
  head.rotation.y=Math.sin(progress*Math.PI)*.1;
  if(progress>=1){opening=false;opened=true;openButton.disabled=false;openButton.innerHTML="<span>✉</span> Leer la cartica";instruction.textContent="Dentro de la flor hay algo para ti";}
 }else if(!opened){
  head.rotation.y=Math.sin(time*.55)*.04;
  petals.forEach((p,i)=>{p.pivot.rotation.z=Math.sin(time*.65+i)*.009;});
 }
 flower.position.y=Math.sin(time*.8)*.04;halo.rotation.z=time*.07;
 sparkles.forEach(s=>{s.mesh.position.y=s.baseY+Math.sin(time*1.2+s.phase)*.15;s.mesh.material.opacity=.35+.55*(.5+.5*Math.sin(time*2+s.phase));s.mesh.scale.setScalar(.7+.5*(.5+.5*Math.sin(time*2.4+s.phase)));});
 glowLight.intensity=opening?14+Math.sin(time*10)*1.5:10+Math.sin(time*1.5);
 renderer.render(scene,camera);
}
animate();
addEventListener("resize",()=>{
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,small?1.35:1.7));
});
