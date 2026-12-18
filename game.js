import * as THREE from "three";

const $=s=>document.querySelector(s);
const mount=$("#scene"),openButton=$("#open-flower"),instruction=$("#instruction-text");
const letter=$("#letter"),customizer=$("#customizer"),audio=$("#background-music");
const musicButton=$("#music-toggle");
let musicStarted=false;
const defaults={
 title:"Para Eimmy 💗",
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

let small=matchMedia("(max-width:700px)").matches;
const reduceMotion=matchMedia("(prefers-reduced-motion: reduce)").matches;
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
const stem=new THREE.Mesh(new THREE.CylinderGeometry(.065,.105,2.35,24),mat(0x426b50,.48,{clearcoat:.48}));
stem.position.y=.82;flower.add(stem);
for(let i=0;i<3;i++){
 const a=i*Math.PI*2/3,pts=[];
 for(let k=0;k<=12;k++){const y=-.28+k/12*2.15;pts.push(new THREE.Vector3(Math.cos(a)*(.073-.012*k/12),y,Math.sin(a)*(.073-.012*k/12)));}
 const rib=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),32,.006,5,false),mat(0x91a879,.5));
 rib.position.y=.82;flower.add(rib);
}
[.12,.82,1.42].forEach((y,i)=>{
 const node=new THREE.Mesh(new THREE.TorusGeometry(.076-i*.006,.012,6,24),mat(0x78956a,.55));
 node.rotation.x=Math.PI/2;node.position.set(0,y,0);flower.add(node);
});
function makeLeaf(angle,tilt){
 const g=new THREE.Group();
 const shape=new THREE.Shape();shape.moveTo(0,0);shape.bezierCurveTo(.25,.43,.82,.45,1.12,.18);shape.bezierCurveTo(.8,-.04,.32,-.14,0,0);
 const leaf=new THREE.Mesh(new THREE.ShapeGeometry(shape,24),mat(0x638b60,.68));
 leaf.rotation.x=-.16;g.add(leaf);
 const vein=new THREE.Mesh(new THREE.CylinderGeometry(.008,.012,1,7),mat(0xb7c98e,.42));
 vein.rotation.z=Math.PI/2;vein.position.set(.53,.09,.025);g.add(vein);
 for(let side of [-1,1])for(let n=0;n<3;n++){
  const x=.2+n*.18,y=.16-n*.035;
  const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(x*.45,y*.5,.027),new THREE.Vector3(x,y+.1,.032),new THREE.Vector3(x+.18,y+.04,.025)]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve,12,.004,4,false),mat(0xa9bd85,.55)));
 }
 const edgePts=[];
 for(let k=0;k<=12;k++){const t=.08+k/12*.82;edgePts.push(new THREE.Vector3(1.12*t,.18*Math.sin(t*Math.PI),.012));}
 g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edgePts),24,.006,4,false),mat(0xa8bd88,.55)));
 g.position.set(0,.72,0);g.rotation.y=angle;g.rotation.z=tilt;flower.add(g);
}
makeLeaf(.18,-.46);makeLeaf(Math.PI-.2,.4);

const head=new THREE.Group();head.position.set(0,2.22,0);flower.add(head);
const center=new THREE.Mesh(new THREE.SphereGeometry(.27,32,24),mat(0x8e45b8,.38,{emissive:0x321044,emissiveIntensity:.3}));
center.scale.set(.82,.52,.7);center.position.set(0,-.02,.02);head.add(center);
const lip=new THREE.Mesh(new THREE.SphereGeometry(.24,28,20),mat(0xc34dba,.34,{emissive:0x4b174f,emissiveIntensity:.22}));
lip.scale.set(1.05,.48,1.45);lip.position.set(0,-.19,.22);head.add(lip);
const throat=new THREE.Mesh(new THREE.SphereGeometry(.075,16,12),mat(0xffd77a,.3,{emissive:0x8b5522,emissiveIntensity:.3}));
throat.scale.set(1,.7,.65);throat.position.set(0,-.19,.49);head.add(throat);
function makePetalGeometry(length,width){
 const positions=[],colors=[],indices=[],segments=36,across=14;
 const bottom=new THREE.Color(0x71319d),top=new THREE.Color(0xd9b5ff),light=new THREE.Color(0xf4dfff);
 for(let i=0;i<=segments;i++){
  const t=i/segments;
  for(let j=0;j<=across;j++){
   const u=j/across*2-1;
   const edge=Math.pow(Math.abs(u),1.7);
   const w=Math.pow(Math.sin(Math.PI*t),.72)*width*(.24+.76*(1-edge));
   const cup=.19*Math.sin(Math.PI*t)*(1-u*u);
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
function addPetalDetails(pivot,length,width){
 const veinMat=new THREE.MeshBasicMaterial({color:0xf4d9ff,transparent:true,opacity:.34});
 [-.48,0,.48].forEach((offset,index)=>{
  const pts=[];
  for(let k=0;k<=12;k++){
   const t=.12+k/12*.78;
   const u=offset*(.35+.65*Math.sin(Math.PI*t));
   const edge=Math.pow(Math.abs(u),1.7);
   const w=Math.pow(Math.sin(Math.PI*t),.72)*width*(.24+.76*(1-edge));
   pts.push(new THREE.Vector3(u*w,t*length,.19*Math.sin(Math.PI*t)*(1-u*u)+.075));
  }
  const curve=new THREE.CatmullRomCurve3(pts);
  const vein=new THREE.Mesh(new THREE.TubeGeometry(curve,28,index===1?.008:.005,5,false),veinMat);
  pivot.add(vein);
 });
 const dewMat=new THREE.MeshBasicMaterial({color:0xffe7ff,transparent:true,opacity:.72});
 for(let k=0;k<3;k++){
  const t=.48+k*.13;
  const dew=new THREE.Mesh(new THREE.SphereGeometry(.018,8,8),dewMat);
  dew.position.set((k-1)*.09,t*length,.13);
  pivot.add(dew);
 }
}
const outerGeo=makePetalGeometry(1.62,.48),innerGeo=makePetalGeometry(1.42,.56);
const petals=[];
/* Cinco pétalos en abanico frontal para enmarcar el corazón de la flor. */
const petalAngles=[-1.28,-.66,0,.66,1.28];
for(let i=0;i<5;i++){
 const pivot=new THREE.Group(),spread=petalAngles[i];
 pivot.rotation.z=spread;pivot.rotation.x=-.1;
 const isInner=i===1||i===3,length=isInner?1.48:1.68,width=isInner?.53:.49;
 const geo=isInner?innerGeo:outerGeo;
 const mesh=new THREE.Mesh(geo,mat(0xffffff,isInner?.37:.4,{vertexColors:true,side:THREE.DoubleSide}));
 mesh.position.set(0,isInner?.045:.015,isInner?.025:0);mesh.frustumCulled=false;pivot.add(mesh);
 addPetalDetails(pivot,length,width);
 head.add(pivot);petals.push({pivot,closed:-.1,open:.18,delay:i*.105,spread});
}
const sepalMat=mat(0x557e59,.7);
for(let i=0;i<3;i++){
 const s=new THREE.Mesh(new THREE.ConeGeometry(.12,.38,10),sepalMat);
 s.position.set(Math.cos(i*Math.PI*2/3)*.2,-.12,Math.sin(i*Math.PI*2/3)*.2-.12);
 s.rotation.z=Math.PI+.3;s.rotation.y=i*Math.PI*2/3;head.add(s);
}

/* Una pequeña carta tridimensional que emerge del corazón de la orquídea */
const letterToken=new THREE.Group();letterToken.visible=false;flower.add(letterToken);
function roundedCardShape(w,h,r){
 const sh=new THREE.Shape();
 sh.moveTo(-w/2+r,-h/2);sh.lineTo(w/2-r,-h/2);sh.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);
 sh.lineTo(w/2,h/2-r);sh.quadraticCurveTo(w/2,h/2,w/2-r,h/2);
 sh.lineTo(-w/2+r,h/2);sh.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);
 sh.lineTo(-w/2,-h/2+r);sh.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);return sh;
}
const cardBack=new THREE.Mesh(new THREE.ShapeGeometry(roundedCardShape(.94,1.2,.07)),mat(0x9b668d,.42));
cardBack.position.z=-.025;letterToken.add(cardBack);
const cardFace=new THREE.Mesh(new THREE.ShapeGeometry(roundedCardShape(.9,1.16,.065)),mat(0xfff4e8,.36,{emissive:0x4a2738,emissiveIntensity:.08}));
letterToken.add(cardFace);
const cardEdge=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.ShapeGeometry(roundedCardShape(.86,1.12,.055))),new THREE.LineBasicMaterial({color:0xd6a6b8,transparent:true,opacity:.8}));
cardEdge.position.z=.012;letterToken.add(cardEdge);
const cardHeartShape=new THREE.Shape();
cardHeartShape.moveTo(0,-.08);cardHeartShape.bezierCurveTo(-.28,.12,-.2,.32,0,.18);cardHeartShape.bezierCurveTo(.2,.32,.28,.12,0,-.08);
const cardHeart=new THREE.Mesh(new THREE.ShapeGeometry(cardHeartShape),new THREE.MeshBasicMaterial({color:0xc16b9d}));
cardHeart.position.set(0,.31,.02);cardHeart.scale.set(.48,.48,1);letterToken.add(cardHeart);
const cardLineMat=new THREE.MeshBasicMaterial({color:0xc8a9b0});
for(let n=0;n<3;n++){
 const line=new THREE.Mesh(new THREE.PlaneGeometry(.48-(n===2?.12:0),.012),cardLineMat);
 line.position.set(0,.02-n*.095,.02);letterToken.add(line);
}
const cardSeal=new THREE.Mesh(new THREE.CircleGeometry(.055,20),new THREE.MeshBasicMaterial({color:0xd6ad70}));
cardSeal.position.set(0,-.42,.025);letterToken.add(cardSeal);
letterToken.position.set(0,2.18,.72);letterToken.rotation.z=-.08;letterToken.scale.setScalar(.01);
const innerGlow=new THREE.PointLight(0xd98aff,0,5,2);innerGlow.position.set(0,2.35,.55);flower.add(innerGlow);
const heartGlow=new THREE.Mesh(new THREE.SphereGeometry(.34,24,18),new THREE.MeshBasicMaterial({color:0xd58cff,transparent:true,opacity:.0,blending:THREE.AdditiveBlending,depthWrite:false}));
heartGlow.position.set(0,2.22,.12);flower.add(heartGlow);

const halo=new THREE.Mesh(new THREE.TorusGeometry(1.4,.012,8,100),new THREE.MeshBasicMaterial({color:0xe8b7c6,transparent:true,opacity:.32}));
halo.rotation.x=Math.PI/2;halo.position.y=.02;flower.add(halo);
const sparkles=[],sparkleMat=new THREE.MeshBasicMaterial({color:0xffdfad,transparent:true});
for(let i=0;i<(small?22:38);i++){
 const dot=new THREE.Mesh(new THREE.SphereGeometry(.018+(i%3)*.008,8,7),sparkleMat.clone());
 const a=i*2.399,r=1.8+(i%5)*.35;
 dot.position.set(Math.cos(a)*r,.45+(i%7)*.48,Math.sin(a)*r);
 scene.add(dot);sparkles.push({mesh:dot,phase:i*.7,baseY:dot.position.y});
}
const clock=new THREE.Clock();let opening=false,opened=false,progress=0,letterEmerging=false;
const ease=t=>t*t*(3-2*t);
function beginOpening(){
 if(opening||opened)return;
 opening=true;progress=0;openButton.disabled=true;
 letterToken.visible=false;letterToken.scale.setScalar(.01);
 openButton.innerHTML="<span>✧</span> La magia está floreciendo";
 instruction.textContent="La orquídea despierta...";
}
function closeOverlay(el){el.classList.remove("visible");el.setAttribute("aria-hidden","true");}
function openOverlay(el){el.classList.add("visible");el.setAttribute("aria-hidden","false");}
letter.addEventListener("click",e=>{if(e.target===letter)closeOverlay(letter);});
customizer.addEventListener("click",e=>{if(e.target===customizer)closeOverlay(customizer);});
addEventListener("keydown",e=>{if(e.key==="Escape"){closeOverlay(letter);closeOverlay(customizer);}});
openButton.addEventListener("click",()=>{
 if(opened){openOverlay(letter);}
 else beginOpening();
});
$("#close-letter").addEventListener("click",()=>closeOverlay(letter));
$("#customize-toggle").addEventListener("click",()=>{
 $("#custom-title").value=letterData.title;$("#custom-message").value=letterData.message;$("#custom-signature").value=letterData.signature;
 $("#share-status").textContent="El enlace llevará tu carta personalizada.";
 openOverlay(customizer);
});
$("#cancel-customize").addEventListener("click",()=>closeOverlay(customizer));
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
audio.addEventListener("error",()=>{musicButton.title="No se pudo cargar el archivo de música.";musicButton.innerHTML="♫ <span>Música no disponible</span>";});
window.addEventListener("load",()=>{tryStartMusic();},{once:true});
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04),time=clock.elapsedTime;
 if(opening){
  progress=Math.min(1,progress+dt/(reduceMotion?1.5:6.2));
  // La flor se inclina suavemente hacia quien la contempla.
  const lean=ease(THREE.MathUtils.clamp(progress/.34,0,1));
  head.rotation.x=.34*lean;
  head.rotation.z=-.055*lean;
  // Los cinco pétalos se despliegan uno tras otro, como una orquídea real.
  petals.forEach(p=>{
   const local=THREE.MathUtils.clamp((progress-(.08+p.delay))/.48,0,1);
   const wave=ease(local);
   p.pivot.rotation.x=THREE.MathUtils.lerp(p.closed,p.open,wave);
   p.pivot.rotation.z=p.spread+(1-wave)*.025;
  });
  // La luz aparece cuando el corazón queda despejado; después emerge la carta.
  const glowIn=ease(THREE.MathUtils.clamp((progress-.53)/.2,0,1));
  innerGlow.intensity=glowIn*(28+Math.sin(time*8)*4);
  heartGlow.material.opacity=glowIn*(.22+.3*(.5+.5*Math.sin(time*5)));
  heartGlow.scale.setScalar(.8+.32*Math.sin(time*4));
  const emerge=ease(THREE.MathUtils.clamp((progress-.72)/.28,0,1));
  letterToken.visible=emerge>.015;
  letterToken.position.y=2.08+emerge*.38;
  letterToken.position.z=.72+emerge*.48;
  letterToken.scale.setScalar(.01+emerge*.94);
  letterToken.rotation.x=-.12*(1-emerge);
  letterToken.rotation.z=-.12+emerge*.12;
  head.rotation.y=.08*Math.sin(progress*Math.PI);
  if(progress>=1){
   opening=false;opened=true;letterEmerging=true;
   petals.forEach(p=>{p.pivot.rotation.x=p.open;p.pivot.rotation.z=p.spread;});
   innerGlow.intensity=34;heartGlow.material.opacity=.48;
   letterToken.visible=true;letterToken.position.set(0,2.46,1.2);letterToken.scale.setScalar(.94);
   letterToken.rotation.set(-.04,0,-.02);
   openButton.disabled=false;openButton.innerHTML="<span>✉</span> Leer la cartica";
   instruction.textContent="Una carta iluminada en el corazón de la flor";
  }
 }else if(!opened){
  head.rotation.y=Math.sin(time*.55)*.04;
  petals.forEach(p=>{p.pivot.rotation.z=p.spread+Math.sin(time*.65+p.delay)*.008;});
 }
 flower.position.y=Math.sin(time*.8)*.04;halo.rotation.z=time*.07;
 sparkles.forEach(s=>{s.mesh.position.y=s.baseY+Math.sin(time*1.2+s.phase)*.15;s.mesh.material.opacity=.35+.55*(.5+.5*Math.sin(time*2+s.phase));s.mesh.scale.setScalar(.7+.5*(.5+.5*Math.sin(time*2.4+s.phase)));});
 glowLight.intensity=opening?19+Math.sin(time*10)*2:opened?18+Math.sin(time*1.5)*1.2:9+Math.sin(time*1.5);
 if(!opening&&!opened)innerGlow.intensity=0;
 if(opened&&letterToken.visible){
  letterToken.position.y=2.46+Math.sin(time*1.3)*.018;
  letterToken.rotation.y=Math.sin(time*.8)*.018;
  head.rotation.x=.18+Math.sin(time*.8)*.006;
  innerGlow.intensity=32+Math.sin(time*2)*2;
  heartGlow.material.opacity=.42+.06*Math.sin(time*2.4);
 }
 renderer.render(scene,camera);
}
animate();
addEventListener("resize",()=>{
 small=matchMedia("(max-width:700px)").matches;
 camera.aspect=innerWidth/innerHeight;camera.position.z=small?11.6:10.8;camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,small?1.35:1.7));
});
