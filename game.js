import * as THREE from "three";

const $=s=>document.querySelector(s);
const mount=$("#scene"),openButton=$("#open-flower"),instruction=$("#instruction-text");
const letter=$("#letter"),audio=$("#background-music");
const musicButton=$("#music-toggle");
let musicStarted=false;
const defaults={
 title:"Para Eimmy 💗",
 message:"Como Rauw dice, me hicieron para ti, y a ti solo para mí, y este es un momento mágico. Siempre cada momento contigo es algo mágico, algo indescriptible, hermoso y lleno de amor. Te amo, mi vida. Hoy te dejo una florecita, y yo deseo estar contigo siempre, mi vida, y como una flor, vivir pegada a la tierra contigo, amor. Tú eres mi polo, y así mismo agradezco no poderme despegar porque si lo hago mi vida se va. No puedo vivir, y entraría en un estado muy críticooo, amorrr. Pero en fin, solo quiero darte este regalito. Hoy te amooo, mi vidaaa, siempreee, y deseo que Diosito nos permita estar siempre juntos, los 3 💗",
 signature:"Con mucho amor 💗 tu esposo"
};
const letterData={...defaults};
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
 pivot.rotation.z=0;pivot.rotation.x=-.12;
 const isInner=i===1||i===3,length=isInner?1.48:1.68,width=isInner?.53:.49;
 const geo=isInner?innerGeo:outerGeo;
 const mesh=new THREE.Mesh(geo,mat(0xffffff,isInner?.37:.4,{vertexColors:true,side:THREE.DoubleSide}));
 mesh.position.set(0,isInner?.045:.015,isInner?.025:0);mesh.frustumCulled=false;pivot.add(mesh);
 addPetalDetails(pivot,length,width);
 head.add(pivot);petals.push({pivot,closed:-.12,open:.96,delay:i*.105,spread});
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

/* Rosa de palabras y túnel tipográfico inspirados en la referencia */
head.visible=false;
letterToken.visible=false;
const wordRose=new THREE.Group();scene.add(wordRose);
const phrasePool=["Te amo","Mi vida","Algo mágico","Eimmy","Contigo","Siempre","Mi amor","Qué bonito","Tú y yo","💗","Te amooo","Mi florecita"];
function makeWordTexture(text,color="#ff9bcf"){
 const c=document.createElement("canvas");c.width=512;c.height=128;
 const x=c.getContext("2d");x.clearRect(0,0,512,128);
 x.font="bold 54px Georgia";x.textAlign="center";x.textBaseline="middle";
 x.shadowColor=color;x.shadowBlur=22;x.fillStyle=color;x.fillText(text,256,64);
 x.shadowBlur=5;x.fillStyle="#ffe6f5";x.fillText(text,256,64);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
const wordTextures=phrasePool.map((p,i)=>makeWordTexture(p,i%3===0?"#ff72bb":i%3===1?"#f6a5df":"#ffc4e8"));
const wordMats=wordTextures.map(t=>new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
const roseWords=[];
const roseCount=small?230:420;
for(let i=0;i<roseCount;i++){
 const t=(i+.5)/roseCount,angle=i*2.399963;
 const radius=.12+1.12*Math.sqrt(t);
 const z=.16*Math.sin(angle*2)+.09*Math.cos(i*.31);
 const sprite=new THREE.Sprite(wordMats[i%wordMats.length]);
 const scale=.16+(i%5)*.025;
 sprite.scale.set(scale*2.8,scale,.01);
 sprite.position.set(Math.cos(angle)*radius,2.55+Math.sin(angle)*radius,z);
 wordRose.add(sprite);roseWords.push(sprite);
}
const roseCore=new THREE.Mesh(new THREE.SphereGeometry(.16,24,18),new THREE.MeshBasicMaterial({color:0xff78c8,transparent:true,opacity:.85}));
roseCore.position.set(0,2.55,.12);wordRose.add(roseCore);
const roseGlow=new THREE.PointLight(0xff55b8,20,6,2);roseGlow.position.set(0,2.55,1);scene.add(roseGlow);
const wordTunnel=new THREE.Group();scene.add(wordTunnel);wordTunnel.visible=false;
const tunnelMats=wordTextures.map(t=>new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.9}));
const ringCount=small?10:15,wordsPerRing=small?18:28;
for(let r=0;r<ringCount;r++){
 const z=5.5-r*.82,rad=2.05+(r%3)*.12;
 for(let j=0;j<wordsPerRing;j++){
  const a=j/wordsPerRing*Math.PI*2+r*.12;
  const sp=new THREE.Sprite(tunnelMats[(r*3+j)%tunnelMats.length]);
  sp.position.set(Math.cos(a)*rad,2.55+Math.sin(a)*rad,z);
  sp.scale.set(.62+(j%3)*.12,.16+(j%2)*.035,1);
  sp.material.rotation=a+Math.PI/2;
  wordTunnel.add(sp);
 }
}
const starField=new THREE.Group();scene.add(starField);
const starGeo=new THREE.BufferGeometry(),starPos=[];
for(let i=0;i<260;i++)starPos.push((Math.random()-.5)*18,Math.random()*10-.5,(Math.random()-.5)*24-5);
starGeo.setAttribute("position",new THREE.Float32BufferAttribute(starPos,3));
starField.add(new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xf9d9f2,size:.035,transparent:true,opacity:.9})));

const clock=new THREE.Clock();let opening=false,opened=false,progress=0,letterEmerging=false;
const ease=t=>t*t*(3-2*t);
function beginOpening(){
 if(opening||opened)return;
 opening=true;progress=0;openButton.disabled=true;
 letterToken.visible=false;letterToken.scale.setScalar(.01);
 openButton.innerHTML="<span>✧</span> La magia está floreciendo";
 instruction.textContent="Las palabras hacen florecer algo mágico...";
}
function closeOverlay(el){el.classList.remove("visible");el.setAttribute("aria-hidden","true");}
function openOverlay(el){el.classList.add("visible");el.setAttribute("aria-hidden","false");}
letter.addEventListener("click",e=>{if(e.target===letter)closeOverlay(letter);});

addEventListener("keydown",e=>{if(e.key==="Escape")closeOverlay(letter);});
openButton.addEventListener("click",()=>{
 if(opened){openOverlay(letter);}
 else beginOpening();
});
$("#close-letter").addEventListener("click",()=>closeOverlay(letter));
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
  wordTunnel.visible=progress>.16&&progress<.82;
  const travel=THREE.MathUtils.clamp((progress-.18)/.58,0,1);
  const zoom=ease(travel);
  camera.position.set(0,3.1,THREE.MathUtils.lerp(10.8,-3.2,zoom));
  camera.lookAt(0,2.55,0);
  wordTunnel.rotation.z=time*.025;
  roseWords.forEach((w,i)=>{w.material.opacity=.78+.22*Math.sin(time*2+i*.17);});
  progress=Math.min(1,progress+dt/(reduceMotion?1.5:6.2));
  // La flor permanece completamente recta; solo se despliegan los pétalos.
  head.rotation.set(0,0,0);
  // Los cinco pétalos se despliegan uno tras otro, como una orquídea real.
  petals.forEach(p=>{
   const local=THREE.MathUtils.clamp((progress-(.08+p.delay))/.48,0,1);
   const wave=ease(local);
   p.pivot.rotation.x=THREE.MathUtils.lerp(p.closed,p.open,wave);
   p.pivot.rotation.z=THREE.MathUtils.lerp(0,p.spread,wave);
  });
  // La luz aparece cuando el corazón queda despejado; después emerge la carta.
  const glowIn=ease(THREE.MathUtils.clamp((progress-.53)/.2,0,1));
  innerGlow.intensity=glowIn*(28+Math.sin(time*8)*4);
  heartGlow.material.opacity=glowIn*(.22+.3*(.5+.5*Math.sin(time*5)));
  heartGlow.scale.setScalar(.8+.32*Math.sin(time*4));
  const emerge=ease(THREE.MathUtils.clamp((progress-.72)/.28,0,1));
  letterToken.visible=emerge>.015;
  letterToken.position.y=2.22;
  letterToken.position.z=.72+emerge*.72;
  letterToken.scale.setScalar(.01+emerge*.94);
  letterToken.rotation.set(0,0,0);
  head.rotation.y=0;
  if(progress>=1){
   camera.position.set(0,3.1,10.8);camera.lookAt(0,2.05,0);wordTunnel.visible=false;
   opening=false;opened=true;letterEmerging=true;
   petals.forEach(p=>{p.pivot.rotation.x=p.open;p.pivot.rotation.z=p.spread;});
   innerGlow.intensity=34;heartGlow.material.opacity=.48;
   letterToken.visible=false;letterToken.position.set(0,2.22,1.44);letterToken.scale.setScalar(.94);
   letterToken.rotation.set(0,0,0);
   openButton.disabled=false;openButton.innerHTML="<span>✉</span> Leer la cartica";
   instruction.textContent="Un universo de palabras, hecho para ti";
  }
 }else if(!opened){
  wordTunnel.visible=false;camera.position.set(0,3.1,small?11.6:10.8);camera.lookAt(0,2.05,0);
  head.rotation.set(0,0,0);
  petals.forEach(p=>{p.pivot.rotation.x=p.closed;p.pivot.rotation.z=0;});
 }
 flower.position.y=0;halo.rotation.z=0;
 sparkles.forEach(s=>{s.mesh.position.y=s.baseY+Math.sin(time*1.2+s.phase)*.15;s.mesh.material.opacity=.35+.55*(.5+.5*Math.sin(time*2+s.phase));s.mesh.scale.setScalar(.7+.5*(.5+.5*Math.sin(time*2.4+s.phase)));});
 glowLight.intensity=opening?19+Math.sin(time*10)*2:opened?18+Math.sin(time*1.5)*1.2:9+Math.sin(time*1.5);
 if(!opening&&!opened)innerGlow.intensity=0;
 if(opened&&letterToken.visible){
  letterToken.position.y=2.22;
  letterToken.position.z=1.44;
  letterToken.rotation.set(0,0,0);
  head.rotation.set(0,0,0);
  innerGlow.intensity=32+Math.sin(time*2)*2;
  heartGlow.material.opacity=.42+.06*Math.sin(time*2.4);
 }
 roseGlow.intensity=18+Math.sin(time*2.2)*3;
 renderer.render(scene,camera);
}
animate();
addEventListener("resize",()=>{
 small=matchMedia("(max-width:700px)").matches;
 camera.aspect=innerWidth/innerHeight;if(!opening)camera.position.z=small?11.6:10.8;camera.updateProjectionMatrix();
 renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,small?1.35:1.7));
});
