import * as THREE from "three";

const $ = (s) => document.querySelector(s);
const mount = $("#scene");
const startButton = $("#open-flower");
const musicButton = $("#music-toggle");
const instruction = $("#instruction-text");
const letter = $("#letter");
const audio = $("#background-music");
const small = matchMedia("(max-width:700px)").matches;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

const letterData = {
 title: "Para Eimmy 💗",
 message: "Como Rauw dice, me hicieron para ti, y a ti solo para mí, y este es un momento mágico. Siempre cada momento contigo es algo mágico, algo indescriptible, hermoso y lleno de amor. Te amo, mi vida. Hoy te dejo una florecita, y yo deseo estar contigo siempre, mi vida, y como una flor, vivir pegada a la tierra contigo, amor. Tú eres mi polo, y así mismo agradezco no poderme despegar porque si lo hago mi vida se va. No puedo vivir, y entraría en un estado muy críticooo, amorrr. Pero en fin, solo quiero darte este regalito. Hoy te amooo, mi vidaaa, siempreee, y deseo que Diosito nos permita estar siempre juntos, los 3 💗",
 signature: "Con mucho amor 💗 tu esposo"
};
$("#letter-title").textContent = letterData.title;
$("#letter-message").textContent = letterData.message;
$("#letter-signature").textContent = letterData.signature;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05030d);
scene.fog = new THREE.FogExp2(0x090512, 0.012);
const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, .1, 100);
camera.position.set(0, 2.5, 12.5);
camera.lookAt(0, 2.5, 0);
const renderer = new THREE.WebGLRenderer({ antialias: !small, alpha: false, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.35 : 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
mount.appendChild(renderer.domElement);

scene.add(new THREE.AmbientLight(0x6d456f, 1.15));
const pinkLight = new THREE.PointLight(0xff55b8, 30, 18, 2);
pinkLight.position.set(0, 2.5, 2);
scene.add(pinkLight);
const warmLight = new THREE.PointLight(0xffc6e8, 12, 12, 2);
warmLight.position.set(-3, 4, 3);
scene.add(warmLight);

const starsGeo = new THREE.BufferGeometry();
const starPositions = [];
for (let i = 0; i < 900; i++) {
 starPositions.push((Math.random() - .5) * 34, Math.random() * 18 - 4, (Math.random() - .5) * 38 - 4);
}
starsGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPositions, 3));
const stars = new THREE.Points(starsGeo, new THREE.PointsMaterial({ color: 0xffd8f0, size: .035, transparent: true, opacity: .9 }));
scene.add(stars);

const glow = new THREE.Mesh(new THREE.SphereGeometry(.18, 24, 20), new THREE.MeshBasicMaterial({ color: 0xff69c8, transparent: true, opacity: 0, blending: THREE.AdditiveBlending }));
glow.position.set(0, 2.55, .1);
scene.add(glow);
const coreLight = new THREE.PointLight(0xff55bd, 0, 9, 2);
coreLight.position.copy(glow.position);
scene.add(coreLight);

function wordTexture(label, color) {
 const canvas = document.createElement("canvas");
 canvas.width = 512; canvas.height = 128;
 const ctx = canvas.getContext("2d");
 ctx.clearRect(0, 0, 512, 128);
 ctx.font = "bold  fiftypx Georgia";
 ctx.font = "bold 52px Georgia";
 ctx.textAlign = "center"; ctx.textBaseline = "middle";
 ctx.shadowColor = color; ctx.shadowBlur = 24; ctx.fillStyle = color;
 ctx.fillText(label, 256, 64);
 ctx.shadowBlur = 4; ctx.fillStyle = "#fff0fa";
 ctx.fillText(label, 256, 64);
 const texture = new THREE.CanvasTexture(canvas);
 texture.colorSpace = THREE.SRGBColorSpace;
 return texture;
}
const phrases = ["TE AMO", "EIMMY", "MI VIDA", "ALGO MÁGICO", "CONTIGO", "SIEMPRE", "MI AMOR", "MI FLORECITA", "TÚ Y YO", "💗", "QUÉ BONITO", "JUNTOS"];
const textures = phrases.map((p, i) => wordTexture(p, ["#ff75c5", "#ff9cda", "#f6b5ed", "#ffd2ed"][i % 4]));
const rose = new THREE.Group();
scene.add(rose);
const roseWords = [];
const roseMats = [];
let wordIndex = 0;

// Cada capa forma cinco pétalos curvos hechos únicamente de palabras.
for (let layer = 0; layer < 4; layer++) {
 const petalCount = layer === 0 ? 5 : layer === 1 ? 5 : layer === 2 ? 7 : 9;
 const radiusBase = [.22, .52, .86, 1.12][layer];
 const length = [.78, .88, .94, .86][layer];
 const width = [.43, .5, .55, .47][layer];
 for (let p = 0; p < petalCount; p++) {
  const angle = p / petalCount * Math.PI * 2 + layer * .29;
  for (let row = 0; row < 8; row++) {
   const t = .12 + row / 8 * .82;
   for (let col = -2; col <= 2; col++) {
    const u = col / 2;
    const spread = Math.sin(Math.PI * t) * width;
    const across = u * spread;
    const radial = radiusBase + t * length;
    const x = Math.cos(angle) * radial - Math.sin(angle) * across;
    const y = 2.55 + Math.sin(angle) * radial + Math.cos(angle) * across;
    const z = .2 + layer * .075 + .1 * Math.sin(t * Math.PI);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
     map: textures[(wordIndex * 7 + p + row) % textures.length],
     transparent: true, opacity: 0, depthWrite: false,
     blending: THREE.AdditiveBlending, rotation: angle + u * .24
    }));
    const size = .17 + ((row + p + layer) % 3) * .035;
    sprite.scale.set(size * 2.25, size * .56, 1);
    sprite.position.set(x, y, z);
    rose.add(sprite);
    roseWords.push({ sprite, delay: layer * .11 + row * .018 + p * .009 + Math.abs(col) * .006 });
    roseMats.push(sprite.material);
    wordIndex++;
   }
  }
 }
}

// Centro luminoso y pequeños pétalos de luz alrededor del corazón.
const heart = new THREE.Mesh(new THREE.SphereGeometry(.22, 24, 18), new THREE.MeshBasicMaterial({ color: 0xff8ed6, transparent: true, opacity: .0 }));
heart.position.set(0, 2.55, .55);
rose.add(heart);
for (let i = 0; i < 36; i++) {
 const a = i / 36 * Math.PI * 2;
 const bead = new THREE.Mesh(new THREE.SphereGeometry(.018, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffd4f0, transparent: true, opacity: .0 }));
 bead.position.set(Math.cos(a) * .3, 2.55 + Math.sin(a) * .3, .5);
 rose.add(bead);
 roseWords.push({ sprite: bead, delay: .22 + (i % 8) * .025 });
}

// Tallo luminoso y hojas: sencillos para que la rosa de palabras sea la protagonista.
const stemCurve = new THREE.CatmullRomCurve3([
 new THREE.Vector3(0, 2.25, -.08), new THREE.Vector3(.08, 1.55, -.1),
 new THREE.Vector3(-.06, .72, -.12), new THREE.Vector3(.02, -.15, -.15)
]);
const stem = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 48, .045, 8, false), new THREE.MeshStandardMaterial({ color: 0x477c55, emissive: 0x183c27, emissiveIntensity: .8, roughness: .4 }));
rose.add(stem);
function leaf(side, y, z) {
 const group = new THREE.Group();
 const shape = new THREE.Shape();
 shape.moveTo(0, 0); shape.quadraticCurveTo(.35, .42, .9, .24); shape.quadraticCurveTo(.55, -.12, 0, 0);
 const mesh = new THREE.Mesh(new THREE.ShapeGeometry(shape, 18), new THREE.MeshBasicMaterial({ color: 0x4d9b69, side: THREE.DoubleSide, transparent: true, opacity: .88 }));
 group.add(mesh);
 const vein = new THREE.Mesh(new THREE.CylinderGeometry(.006, .009, .82, 6), new THREE.MeshBasicMaterial({ color: 0xb2e4a6 }));
 vein.rotation.z = Math.PI / 2; vein.position.set(.42, .12, .015); group.add(vein);
 group.position.set(0, y, z); group.rotation.z = side * .45; group.scale.set(side, side, 1);
 rose.add(group);
}
leaf(1, 1.15, -.12); leaf(-1, .35, -.1);

// Túnel de palabras que envuelve la cámara durante el acercamiento.
const tunnel = new THREE.Group();
scene.add(tunnel);
tunnel.visible = false;
const tunnelItems = [];
const tunnelMaterials = [];
const ringTotal = small ? 12 : 17;
const around = small ? 18 : 28;
for (let r = 0; r < ringTotal; r++) {
 const z = 9 - r * 1.05;
 const radius = 2.55 + .16 * Math.sin(r * .8);
 for (let j = 0; j < around; j++) {
  const angle = j / around * Math.PI * 2 + r * .18;
  const material = new THREE.SpriteMaterial({
   map: textures[(r * 5 + j * 3) % textures.length],
   transparent: true, opacity: 0, depthWrite: false,
   blending: THREE.AdditiveBlending, rotation: angle + Math.PI / 2
  });
  const sprite = new THREE.Sprite(material);
  sprite.position.set(Math.cos(angle) * radius, 2.55 + Math.sin(angle) * radius, z);
  sprite.scale.set(.82 + (j % 4) * .13, .18 + (j % 3) * .035, 1);
  tunnel.add(sprite);
  tunnelItems.push({ sprite, material, delay: r * .025 + j * .001 });
  tunnelMaterials.push(material);
 }
}

let phase = "idle";
let progress = 0;
let opened = false;
let musicStarted = false;
const clock = new THREE.Clock();
const ease = (t) => t * t * (3 - 2 * t);
function beginExperience() {
 if (phase !== "idle") return;
 phase = "bloom"; progress = 0;
 startButton.disabled = true;
 startButton.innerHTML = "✧ La rosa está despertando";
 instruction.textContent = "Una luz, miles de palabras y todo mi amor...";
}
function showLetter() {
 letter.classList.add("visible");
 letter.setAttribute("aria-hidden", "false");
}
function hideLetter() {
 letter.classList.remove("visible");
 letter.setAttribute("aria-hidden", "true");
}
startButton.addEventListener("click", () => {
 if (opened) showLetter();
 else beginExperience();
});
$("#close-letter").addEventListener("click", hideLetter);
letter.addEventListener("click", (event) => { if (event.target === letter) hideLetter(); });
addEventListener("keydown", (event) => { if (event.key === "Escape") hideLetter(); });

function syncMusic() {
 const playing = !audio.paused;
 musicButton.innerHTML = playing ? "Ⅱ <span>Pausar música</span>" : "♫ <span>Reproducir música</span>";
}
async function playMusic() {
 try { await audio.play(); musicStarted = true; syncMusic(); }
 catch { musicButton.innerHTML = "♫ <span>Toca para escuchar</span>"; }
}
musicButton.addEventListener("click", () => {
 if (audio.paused) playMusic();
 else { audio.pause(); syncMusic(); }
});
audio.addEventListener("play", syncMusic);
audio.addEventListener("pause", syncMusic);
audio.addEventListener("error", () => { musicButton.innerHTML = "♫ <span>Música no disponible</span>"; });
window.addEventListener("load", () => { if (!musicStarted) playMusic(); }, { once: true });

function animate() {
 requestAnimationFrame(animate);
 const dt = Math.min(clock.getDelta(), .04);
 const time = clock.elapsedTime;
 if (phase === "bloom") {
  progress = Math.min(1, progress + dt / (reduced ? 2.2 : 5.8));
  const bloom = ease(Math.min(1, progress / .62));
  rose.scale.setScalar(.08 + bloom * .92);
  roseWords.forEach(({ sprite, delay }) => {
   const local = THREE.MathUtils.clamp((progress - delay) / .5, 0, 1);
   sprite.material.opacity = ease(local) * (.82 + .18 * Math.sin(time * 2.2 + delay * 20));
  });
  glow.material.opacity = .15 + bloom * .8;
  glow.scale.setScalar(.7 + .35 * Math.sin(time * 3));
  coreLight.intensity = 12 + bloom * 24;
  heart.material.opacity = bloom;
  tunnel.visible = progress > .38 && progress < .9;
  const zoomIn = ease(THREE.MathUtils.clamp((progress - .38) / .24, 0, 1));
  const zoomOut = ease(THREE.MathUtils.clamp((progress - .72) / .18, 0, 1));
  const cameraZ = THREE.MathUtils.lerp(12.5, -4.2, zoomIn);
  camera.position.set(0, 2.55, THREE.MathUtils.lerp(cameraZ, 12.5, zoomOut));
  camera.lookAt(0, 2.55, 0);
  tunnel.rotation.z = time * .12;
  tunnelItems.forEach(({ material, delay }) => {
   material.opacity = tunnel.visible ? .92 * ease(THREE.MathUtils.clamp((progress - .38 - delay) / .16, 0, 1)) : 0;
  });
  if (progress >= 1) {
   phase = "done"; opened = true;
   tunnel.visible = false;
   camera.position.set(0, 2.55, small ? 13.8 : 12.5);
   camera.lookAt(0, 2.45, 0);
   rose.scale.setScalar(1);
   roseWords.forEach(({ sprite }) => { sprite.material.opacity = .92; });
   startButton.disabled = false;
   startButton.innerHTML = "✉ Leer mi carta";
   instruction.textContent = "Cada palabra florece por ti, Eimmy 💗";
  }
 } else {
  camera.lookAt(0, 2.45, 0);
  rose.rotation.y = Math.sin(time * .18) * .018;
  roseWords.forEach(({ sprite, delay }) => {
   if (phase === "idle") sprite.material.opacity = 0;
   else sprite.material.opacity = .88 + .12 * Math.sin(time * 2 + delay * 20);
  });
  glow.material.opacity = phase === "idle" ? .02 + .06 * (0.5 + .5 * Math.sin(time * 2)) : .78;
  coreLight.intensity = phase === "idle" ? 2 + Math.sin(time * 2) : 32;
  if (phase === "idle") rose.scale.setScalar(.08);
  else rose.scale.setScalar(1);
 }
 stars.rotation.y = time * .003;
 renderer.render(scene, camera);
}
animate();
addEventListener("resize", () => {
 camera.aspect = innerWidth / innerHeight;
 camera.updateProjectionMatrix();
 renderer.setSize(innerWidth, innerHeight);
 renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.35 : 1.8));
});
