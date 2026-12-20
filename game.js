import * as THREE from "three";

const $=s=>document.querySelector(s);
const mount=$("#scene"),startButton=$("#start"),resetButton=$("#reset"),musicButton=$("#music"),audio=$("#song"),status=$("#status");
const small=matchMedia("(max-width:700px)").matches;
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x080414);
scene.fog=new THREE.FogExp2(0x0b071b,.012);
const camera=new THREE.PerspectiveCamera(42,innerWidth/innerHeight,.1,100);
camera.position.set(0,0,10.8);
const renderer=new THREE.WebGLRenderer({antialias:!small,powerPreference:"high-performance",alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,small?1.35:1.8));
renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.35;
mount.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0xb68bcf,1.6));
const pink=new THREE.PointLight(0xff8acb,35,24,2);pink.position.set(-2,3,4);scene.add(pink);
const lilac=new THREE.PointLight(0xb9a0ff,24,25,2);lilac.position.set(4,-2,-3);scene.add(lilac);

const starsGeo=new THREE.BufferGeometry(),starPos=[];
for(let i=0;i<1500;i++)starPos.push((Math.random()-.5)*38,(Math.random()-.5)*27,(Math.random()-.5)*35-5);
starsGeo.setAttribute("position",new THREE.Float32BufferAttribute(starPos,3));
const stars=new THREE.Points(starsGeo,new THREE.PointsMaterial({color:0xffe5f7,size:.035,transparent:true,opacity:.85}));
scene.add(stars);

function textureFor(word,color="#ffb5df"){
 const c=document.createElement("canvas");c.width=512;c.height=128;
 const g=c.getContext("2d");g.clearRect(0,0,512,128);
 g.font="bold 52px Georgia";g.textAlign="center";g.textBaseline="middle";
 g.shadowColor=color;g.shadowBlur=24;g.fillStyle=color;g.fillText(word,256,64);
 g.shadowBlur=3;g.fillStyle="#fffaff";g.fillText(word,256,64);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}
const phrases=["EIMMY","TE AMO","MI VIDA","ALGO MÁGICO","CONTIGO","SIEMPRE","MI CIELO","MI PERSONA FAVORITA","TÚ Y YO","QUÉ BONITO","AMOR","MI FLORECITA","MI LUGAR FAVORITO","ERES MAGIA","💗","PARA TI","JUNTOS","MI ALEGRÍA"];
const colors=["#ff9bd2","#f8b5f0","#d7b5ff","#ffc8e9","#ffd3a8"];
const maps=phrases.map((w,i)=>textureFor(w,colors[i%colors.length]));
const world=new THREE.Group();scene.add(world);
const kitty=new THREE.Group();world.add(kitty);
const words=[];

function inside(x,y,p){
 let yes=false;
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const [xi,yi]=p[i],[xj,yj]=p[j];
  if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))yes=!yes;
 }
 return yes;
}
// Silueta de cabeza: orejas redondeadas, mejillas amplias y barbilla suave.
const shape=[[-1.72,-.18],[-1.94,.25],[-2.00,.82],[-1.88,1.48],[-1.62,1.60],[-1.02,1.18],[-.55,1.47],[0,1.53],[.55,1.47],[1.02,1.18],[1.62,1.60],[1.88,1.48],[2.00,.82],[1.94,.25],[1.72,-.18],[1.48,-.78],[1.02,-1.25],[.48,-1.52],[0,-1.58],[-.48,-1.52],[-1.02,-1.25],[-1.48,-.78]];
let index=0;
for(let y=-1.43;y<=1.48;y+=.17){
 for(let x=-1.92;x<=1.92;x+=.205){
  if(!inside(x,y,shape))continue;
  const k=(index*7+Math.floor((x+2.1)*3)+Math.floor((y+2)*5))%phrases.length;
  const mat=new THREE.SpriteMaterial({map:maps[k],transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
  const s=new THREE.Sprite(mat);
  const w=.76+(index%4)*.055;
  s.scale.set(w,.19+(index%3)*.012,1);
  s.position.set(x+(Math.sin(index*12.3)*.025),y,(index%5)*.035-.06);
  kitty.add(s);words.push({sprite:s,delay:(index%19)*.012});index++;
 }
}

// Lazo: dos lóbulos completos hechos de pequeñas palabras, más el nudo.
const bowWords=[];
function fillBow(cx,cy,rx,ry,angle,offset){
 for(let y=-ry;y<=ry;y+=.105){
  for(let x=-rx;x<=rx;x+=.12){
   const nx=x/rx,ny=y/ry;
   if(nx*nx+ny*ny>1)continue;
   const xx=cx+x*Math.cos(angle)-y*Math.sin(angle);
   const yy=cy+x*Math.sin(angle)+y*Math.cos(angle);
   const n=bowWords.length;
   const mat=new THREE.SpriteMaterial({map:maps[(n+offset)%maps.length],transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
   const s=new THREE.Sprite(mat);s.scale.set(.48,.13,1);s.position.set(xx,yy,.38+(n%3)*.025);
   kitty.add(s);bowWords.push(s);
  }
 }
}
fillBow(-1.42,1.64,.55,.34,-.38,2);
fillBow(-.72,1.64,.55,.34,.38,8);
for(let i=0;i<10;i++){
 const mat=new THREE.SpriteMaterial({map:maps[(i+4)%maps.length],transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
 const s=new THREE.Sprite(mat);s.scale.set(.44,.16,1);s.position.set(-1.07+(i%2)*.08,1.62+Math.floor(i/2)*.035,.48);kitty.add(s);bowWords.push(s);
}

// Rasgos faciales y bigotes: no hay piezas sólidas, también son palabras.
const features=[];
function faceWord(word,x,y,w=.62,color=0){
 const mat=new THREE.SpriteMaterial({map:textureFor(word,colors[color%colors.length]),transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
 const s=new THREE.Sprite(mat);s.scale.set(w,.18,1);s.position.set(x,y,.66);kitty.add(s);features.push(s);return s;
}
faceWord("TE AMO",-.53,.02,.57,1);
faceWord("TE AMO",.53,.02,.57,1);
faceWord("💗",0,-.30,.36,3);
faceWord("MI AMOR",-0.02,-.72,.78,0);
for(const side of [-1,1]){
 for(let k=0;k<3;k++){
  const s=faceWord("CONTIGO",side*(1.15+.12*k),-.22+(k-1)*.2,.58,2);
  s.material.rotation=side*(k-1)*.09;
 }
}
// Borde luminoso de palabras pequeñas, siguiendo el contorno.
const rim=[];
for(let i=0;i<shape.length;i++){
 const a=shape[i],b=shape[(i+1)%shape.length],steps=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.17);
 for(let j=0;j<steps;j++){
  const t=j/steps,n=rim.length;
  const mat=new THREE.SpriteMaterial({map:maps[(n*3+5)%maps.length],transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
  const s=new THREE.Sprite(mat);s.scale.set(.42,.105,1);
  s.position.set(THREE.MathUtils.lerp(a[0],b[0],t),THREE.MathUtils.lerp(a[1],b[1],t),.24);
  kitty.add(s);rim.push(s);
 }
}

// Palabras flotantes alrededor: dan profundidad y hacen que el espacio también se pueda explorar.
const orbitWords=[];
for(let i=0;i<(small?36:58);i++){
 const mat=new THREE.SpriteMaterial({map:maps[(i*5+3)%maps.length],transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
 const s=new THREE.Sprite(mat);const a=i*2.399;
 const radius=2.55+(i%5)*.3;
 s.position.set(Math.cos(a)*radius,Math.sin(a*1.3)*2.15,Math.sin(a)*2.0-1.2);
 s.scale.set(.65+(i%3)*.12,.16,1);world.add(s);orbitWords.push({sprite:s,phase:a});
}

let reveal=0,dragging=false,lastX=0,lastY=0,autoRotate=true;
let targetRotX=0,targetRotY=0,zoom=10.8,pinchStart=0;
const clock=new THREE.Clock();
function revealAll(){reveal=1;words.forEach(o=>o.sprite.material.opacity=.96);bowWords.forEach(s=>s.material.opacity=.98);features.forEach(s=>s.material.opacity=1);rim.forEach(s=>s.material.opacity=.78);orbitWords.forEach(o=>o.sprite.material.opacity=.78);startButton.textContent="✧ Volver a revelar";status.textContent="Explora la gatita: arrastra, gira y acércate a cada palabra.";}
startButton.addEventListener("click",()=>{revealAll();});
resetButton.addEventListener("click",()=>{targetRotX=0;targetRotY=0;zoom=10.8;camera.position.set(0,0,zoom);status.textContent="Vista centrada · Arrastra para explorar";});
function pointerDown(e){dragging=true;autoRotate=false;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture?.(e.pointerId);}
function pointerMove(e){if(!dragging)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;targetRotY+=dx*.006;targetRotX=THREE.MathUtils.clamp(targetRotX+dy*.005,-.75,.75);}
function pointerUp(){dragging=false;}
renderer.domElement.addEventListener("pointerdown",pointerDown);
renderer.domElement.addEventListener("pointermove",pointerMove);
renderer.domElement.addEventListener("pointerup",pointerUp);
renderer.domElement.addEventListener("pointercancel",pointerUp);
renderer.domElement.addEventListener("wheel",e=>{e.preventDefault();zoom=THREE.MathUtils.clamp(zoom+e.deltaY*.008,6.2,15);},{passive:false});
renderer.domElement.addEventListener("dblclick",()=>{targetRotX=0;targetRotY=0;zoom=10.8;});
renderer.domElement.addEventListener("touchstart",e=>{if(e.touches.length===2)pinchStart=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);},{passive:true});
renderer.domElement.addEventListener("touchmove",e=>{if(e.touches.length===2){const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);zoom=THREE.MathUtils.clamp(zoom-(d-pinchStart)*.018,6.2,15);pinchStart=d;}},{passive:true});

function syncMusic(){musicButton.textContent=audio.paused?"♫ Escuchar música":"Ⅱ Pausar música";}
async function playMusic(){try{await audio.play();syncMusic();}catch{musicButton.textContent="♫ Toca para escuchar";}}
musicButton.addEventListener("click",()=>audio.paused?playMusic():(audio.pause(),syncMusic()));
audio.addEventListener("play",syncMusic);audio.addEventListener("pause",syncMusic);
audio.addEventListener("error",()=>musicButton.textContent="♫ Música no disponible");

function animate(){
 requestAnimationFrame(animate);
 const t=clock.getElapsedTime();
 if(!reduced&&autoRotate&&!dragging)targetRotY+=.00065;
 world.rotation.y+=(targetRotY-world.rotation.y)*.075;
 world.rotation.x+=(targetRotX-world.rotation.x)*.075;
 camera.position.z+=(zoom-camera.position.z)*.12;
 camera.lookAt(0,0,0);
 const intro=reveal?1:0.18+.08*Math.sin(t*1.5);
 words.forEach(({sprite,delay},i)=>{sprite.material.opacity=reveal?(.86+.12*Math.sin(t*1.8+i*.07)):0;});
 bowWords.forEach((s,i)=>s.material.opacity=reveal?(.9+.1*Math.sin(t*2+i*.2)):0);
 features.forEach(s=>s.material.opacity=reveal?1:0);
 rim.forEach(s=>s.material.opacity=reveal?.76:0);
 orbitWords.forEach(({sprite,phase},i)=>{sprite.material.opacity=reveal?.72+.18*Math.sin(t*2+phase):.12;s.position.y+=Math.sin(t*.6+phase)*.0005;});
 pink.intensity=31+5*Math.sin(t*2);
 stars.rotation.y=t*.004;
 renderer.render(scene,camera);
}
animate();
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,small?1.35:1.8));});
window.addEventListener("load",()=>{status.textContent="Arrastra para girar · Pellizca para acercar · Toca «Revelar universo»";},{once:true});
