// 003 — mundo: o espaço (Marte pintado, atmosfera, estrelas, a sonda, as rotas) e as duas salas de controle dos anos 90
// (A: a fabricante, cartaz "lb"; B: a navegação, cartaz "N"), montadas longe, em SALA_A / SALA_B.
// update(f) posa tudo a partir do quadro. Lições da bíblia: materiais de casca em DoubleSide, teto sem sombra,
// nada coplanar, câmera longe de cordas/arestas.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "./build";
import { ctex, rng, planksHD, stoneHD } from "./paint";
import { LIGHTS, LOOK } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, Stage, begin, person, blob, lidAt, hh } from "./atores";
import { Expr, Outfit, fxPuff } from "../../lib/toon";
import { tremor } from "../../lib/montagem";
import { FPS, W, LEAD, MARS, MARS_R, ATM, SALA_A, SALA_B, DISPAROS, shotAt, camAt, sonda, clamp01, F } from "./story";

// ---------------- texturas pintadas ----------------
const marteTex = () => ctex("marte", 2048, 1024, (g, r) => {
  g.fillStyle = "#c1623a"; g.fillRect(0, 0, 2048, 1024);
  for (let i = 0; i < 900; i++) { // manchas de poeira clara e escura
    const x = r() * 2048, y = r() * 1024, rad = 20 + r() * 140;
    g.fillStyle = ["#d07a4a", "#a9502f", "#b85c36", "#e09060", "#8f3f27"][Math.floor(r() * 5)];
    g.globalAlpha = 0.08 + r() * 0.12; g.beginPath(); g.ellipse(x, y, rad * (1.2 + r()), rad, r() * 3, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
  for (let i = 0; i < 160; i++) { // crateras com contorno
    const x = r() * 2048, y = 80 + r() * 860, rad = 6 + r() ** 2 * 50;
    g.fillStyle = "#a54d2c"; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
    g.strokeStyle = "rgba(20,18,23,.55)"; g.lineWidth = 2 + rad * 0.08; g.stroke();
    g.fillStyle = "rgba(255,200,160,.35)"; g.beginPath(); g.arc(x - rad * 0.25, y - rad * 0.25, rad * 0.55, 0, 7); g.fill();
  }
  g.fillStyle = "#f2e6dc"; g.fillRect(0, 0, 2048, 46); g.fillRect(0, 990, 2048, 34); // calotas polares
});
const estrelasTex = () => ctex("estrelas", 4096, 2048, (g, r) => {
  const gr = g.createLinearGradient(0, 0, 0, 2048); gr.addColorStop(0, "#05060f"); gr.addColorStop(0.5, "#0b1030"); gr.addColorStop(1, "#05060f");
  g.fillStyle = gr; g.fillRect(0, 0, 4096, 2048);
  for (let i = 0; i < 2600; i++) {
    const s = r() ** 4 * 1.6 + 0.35; g.fillStyle = r() > 0.85 ? "#ffe3b8" : "#e8eeff"; g.globalAlpha = 0.4 + r() * 0.6;
    g.beginPath(); g.arc(r() * 4096, r() * 2048, s, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
});
const ouroTex = () => ctex("mylar", 512, 512, (g, r) => { // manta térmica dourada amassada
  g.fillStyle = "#f0c254"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 200; i++) {
    const x = r() * 512, y = r() * 512;
    g.fillStyle = r() > 0.4 ? "rgba(255,240,180,.4)" : "rgba(170,110,30,.22)";
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 90, y + (r() - 0.5) * 90); g.lineTo(x + (r() - 0.5) * 90, y + (r() - 0.5) * 90); g.fill();
  }
  g.strokeStyle = "rgba(20,18,23,.5)"; g.lineWidth = 6; g.strokeRect(3, 3, 506, 506);
});
const painelTex = () => ctex("painelSolar", 1024, 256, (g) => {
  g.fillStyle = "#c9ccd6"; g.fillRect(0, 0, 1024, 256);
  for (let x = 12; x < 1012; x += 50) for (let y = 12; y < 244; y += 58) {
    g.fillStyle = "#24407e"; g.fillRect(x, y, 44, 52); g.fillStyle = "#3a5aa0"; g.fillRect(x + 4, y + 4, 18, 22);
  }
});
const cartazTex = (key: string, txt: string, cor: string) => ctex(key, 512, 640, (g) => {
  g.fillStyle = "#f4efe2"; g.fillRect(0, 0, 512, 640);
  g.strokeStyle = "#141217"; g.lineWidth = 16; g.strokeRect(8, 8, 496, 624);
  g.fillStyle = cor; g.font = "bold 330px Montserrat, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 256, 290);
  g.fillStyle = "#141217"; g.font = "bold 54px Montserrat, sans-serif"; g.fillText(txt === "lb" ? "LIBRAS" : "NEWTONS", 256, 560);
});
/** tela de monitor CRT: verde no escuro; kind = rota | onda | reta */
const telaTex = (kind: "rota" | "onda" | "reta") => ctex("tela" + kind, 512, 384, (g, r) => {
  g.fillStyle = "#0b1a12"; g.fillRect(0, 0, 512, 384);
  g.strokeStyle = "rgba(80,255,140,.18)"; g.lineWidth = 2;
  for (let x = 0; x < 512; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 384); g.stroke(); }
  for (let y = 0; y < 384; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); }
  g.strokeStyle = "#5dff9a"; g.lineWidth = 7; g.beginPath();
  if (kind === "rota") { g.arc(256, 420, 170, Math.PI, 2 * Math.PI); g.stroke(); g.setLineDash([16, 12]); g.beginPath(); g.moveTo(40, 40); g.quadraticCurveTo(220, 160, 470, 200); g.stroke(); g.setLineDash([]); g.fillStyle = "#5dff9a"; g.beginPath(); g.arc(300, 150, 10, 0, 7); g.fill(); }
  else if (kind === "onda") { g.moveTo(0, 192); for (let x = 0; x <= 512; x += 8) g.lineTo(x, 192 + Math.sin(x * 0.09) * 60 * (0.6 + 0.4 * Math.sin(x * 0.013 + r()))); g.stroke(); }
  else { g.moveTo(0, 192); g.lineTo(512, 192); g.stroke(); }
  g.fillStyle = "rgba(255,255,255,.06)"; for (let y = 0; y < 384; y += 4) g.fillRect(0, y, 512, 1); // linhas de varredura
});
const paredeTela = () => ctex("telaGrande", 1024, 512, (g) => {
  g.fillStyle = "#0a1428"; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = "#c1623a"; g.beginPath(); g.arc(512, 700, 330, 0, 7); g.fill();
  g.strokeStyle = "#ffd36a"; g.lineWidth = 8; g.setLineDash([22, 16]); g.beginPath(); g.moveTo(60, 60); g.quadraticCurveTo(420, 260, 980, 300); g.stroke();
  g.setLineDash([]); g.strokeStyle = "#ff5a4f"; g.beginPath(); g.moveTo(60, 60); g.quadraticCurveTo(420, 300, 760, 390); g.stroke();
  g.fillStyle = "#e8eeff"; g.font = "bold 40px Montserrat, sans-serif"; g.fillText("MARS CLIMATE ORBITER", 40, 480);
});

// ---------------- elenco (anos 90: camisa social, calça escura) ----------------
const ENG: Outfit[] = [
  { jacket: "#f2efe6", pants: "#2b2f3d", boots: "#3a2a20", hat: "hair", hair: "#3a2a20", buttons: "#d9dde0" },
  { jacket: "#bcd3ec", pants: "#3b3f52", boots: "#3a2a20", hat: "hair", hair: "#7a5434", buttons: "#d9dde0" },
  { jacket: "#e8e2d2", pants: "#2b2f3d", boots: "#141217", hat: "hair", hair: "#1e1a18", moustache: "#1e1a18", buttons: "#d9dde0" },
  { jacket: "#f2efe6", pants: "#45403a", boots: "#3a2a20", hat: "hair", hair: "#b07a3a", dress: "#2f5f8a" },
];
const NAVEGADOR: Outfit = { jacket: "#bcd3ec", pants: "#2b2f3d", boots: "#141217", hat: "hair", hair: "#5a3b2a", moustache: "#5a3b2a", buttons: "#d9dde0", build: "stout" };

const cyl = (r0: number, r1: number, h: number, a: THREE.Vector3, b: THREE.Vector3, seg = 12) => {
  const g = new THREE.CylinderGeometry(r1, r0, h, seg); g.translate(0, h / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())); g.translate(a.x, a.y, a.z);
  return g;
};

export class World {
  root = new THREE.Group();
  private espaco = new THREE.Group(); private salas = new THREE.Group(); private tetos = new THREE.Group();
  private sonda = new THREE.Group(); private brilho!: THREE.Mesh; private cauda!: THREE.Mesh;
  private rotaPlan!: THREE.Mesh; private rotaReal!: THREE.Mesh; private rotas = new THREE.Group();
  private telaB!: THREE.Mesh; private texOnda!: THREE.Texture; private texReta!: THREE.Texture; private texRota!: THREE.Texture;
  private pool = new Pool(); private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private ceu: THREE.Mesh; private fog = new THREE.Fog("#b8d0ec", 40, 420);
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor() {
    const R = this.root;
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6); this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);

    // ---- espaço ----
    this.ceu = new THREE.Mesh(new THREE.SphereGeometry(4000, 48, 24), new THREE.MeshBasicMaterial({ map: estrelasTex(), side: THREE.BackSide, fog: false, depthWrite: false }));
    this.ceu.layers.set(NOINK); this.ceu.renderOrder = -1; this.ceu.frustumCulled = false; this.espaco.add(this.ceu);
    const marte = new THREE.Mesh(new THREE.SphereGeometry(MARS_R, 160, 80), lam("marte", () => ({ map: marteTex() })));
    marte.position.set(...MARS); marte.rotation.set(1.45, 0.8, 0.1); this.espaco.add(marte); // equador para cima: sem distorção do polo
    // atmosfera: casca com brilho na borda (fresnel), sem contorno
    const atm = new THREE.Mesh(new THREE.SphereGeometry(MARS_R + ATM, 160, 80), new THREE.ShaderMaterial({
      uniforms: { c: { value: new THREE.Color("#ffc08a") } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide,
      vertexShader: "varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }",
      fragmentShader: "uniform vec3 c; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 3.0); gl_FragColor = vec4(c * f * 1.4, f); }",
    }));
    atm.position.set(...MARS); atm.layers.set(NOINK); this.espaco.add(atm);
    // a sonda: corpo de manta dourada, painel solar de um lado só, antena, bocais
    const sb = new Batch();
    const ouro = lam("mylar", () => ({ map: ouroTex(), color: "#ffe6a0", side: THREE.DoubleSide }));
    const branco = lam("sondaBranca", () => ({ color: "#e9e6de", side: THREE.DoubleSide }));
    const metal = lam("sondaMetal", () => ({ color: "#5f6470", side: THREE.DoubleSide }));
    const painel = lam("painelSolar", () => ({ map: painelTex(), side: THREE.DoubleSide }));
    sb.add(boxGeo(V(-0.8, -0.9, -0.7), V(0.8, 0.9, 0.7)), ouro);
    sb.add(boxGeo(V(0.8, -0.04, -0.06), V(2.0, 0.04, 0.06)), metal);                 // braço do painel
    sb.add(boxGeo(V(2.0, -0.03, -0.9), V(7.4, 0.03, 0.9)), painel);                  // painel solar
    sb.add(cyl(0.05, 0.62, 0.32, V(-0.2, 0.9, 0), V(-0.2, 1.22, 0), 24), branco);    // antena
    sb.add(cyl(0.04, 0.04, 0.5, V(-0.2, 0.9, 0), V(-0.2, 1.4, 0), 8), metal);
    for (const [x, z] of [[-0.5, -0.4], [0.5, -0.4], [-0.5, 0.4], [0.5, 0.4]]) sb.add(cyl(0.16, 0.08, 0.28, V(x, -1.18, z), V(x, -0.9, z), 12), metal); // bocais
    sb.build(this.sonda);
    // brilho de atrito: disco quente atrás e uma cauda, sem contorno
    const glow = ctex("brilhoAtrito", 256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, "rgba(255,240,200,1)"); gr.addColorStop(0.35, "rgba(255,170,80,.75)"); gr.addColorStop(1, "rgba(255,90,30,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
    this.brilho = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.MeshBasicMaterial({ map: glow, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.cauda = new THREE.Mesh(new THREE.ConeGeometry(1.3, 9, 32, 1, true).rotateX(-Math.PI / 2).translate(0, 0, 4.5), new THREE.MeshBasicMaterial({ color: "#ff7a3a", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    this.brilho.layers.set(NOINK); this.cauda.layers.set(NOINK);
    this.espaco.add(this.sonda, this.brilho, this.cauda);
    // rotas (plano 6): planejada (tracejada, amarela) e real (vermelha, mergulha na atmosfera); tubos para ter espessura
    const rota = (rp: number) => {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 120; i++) {
        const u = -1.1 + (2.2 * i) / 120, ang = u * 1.15, rr = rp / Math.cos(Math.min(1.2, Math.abs(ang)) * 0.9) ** 0.55;
        pts.push(V(MARS[0] + Math.sin(ang) * rr, MARS[1], MARS[2] - Math.cos(ang) * rr * 0.98));
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 12, 8, false);
    };
    this.rotaPlan = new THREE.Mesh(rota(MARS_R + 110), new THREE.MeshBasicMaterial({ color: "#ffd36a", fog: false }));
    this.rotaReal = new THREE.Mesh(rota(MARS_R + 12), new THREE.MeshBasicMaterial({ color: "#ff5a4f", fog: false }));
    this.rotaPlan.layers.set(NOINK); this.rotaReal.layers.set(NOINK);
    this.rotas.add(this.rotaPlan, this.rotaReal); this.espaco.add(this.rotas);
    R.add(this.espaco);

    // ---- as duas salas de controle ----
    this.texOnda = telaTex("onda"); this.texReta = telaTex("reta"); this.texRota = telaTex("rota");
    this.sala(SALA_A, "A");
    this.sala(SALA_B, "B");
    R.add(this.salas, this.tetos);
    R.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    this.tetos.traverse((o) => { o.castShadow = false; });
    this.espaco.traverse((o) => { o.castShadow = false; o.receiveShadow = false; });
  }

  private sala(O: number[], qual: "A" | "B") {
    const [sx, , sz] = O, b = new Batch(), tb = new Batch();
    const piso = lam("pisoSala" + qual, () => ({ map: planksHD(), color: qual === "A" ? "#9a7a5a" : "#8a8a8a", side: THREE.DoubleSide }));
    const parede = lam("parede" + qual, () => ({ map: stoneHD("parede" + qual, qual === "A" ? ["#efe3c8", "#e8dcc0", "#f2e8d0", "#e2d5b8"] : ["#d6dde6", "#cdd5df", "#dde3ea", "#c6cfda"], qual === "A" ? "#d2c4a6" : "#aeb8c6"), side: THREE.DoubleSide }));
    const mesa = lam("mesaCinza", () => ({ color: "#8d8f96", side: THREE.DoubleSide }));
    const bege = lam("bege90", () => ({ color: "#d9d2bf", side: THREE.DoubleSide }));
    const preto = lam("teclado", () => ({ color: "#2a2a30" }));
    b.add(boxGeo(V(sx - 8, -0.1, sz - 4), V(sx + 8, 0, sz + 9), 2), piso);
    b.add(boxGeo(V(sx - 8, 0, sz - 3.4), V(sx + 8, 3.6, sz - 3.2), 2), parede);
    for (const s of [-1, 1]) b.add(boxGeo(V(sx + s * 8 - 0.1, 0, sz - 3.4), V(sx + s * 8 + 0.1, 3.6, sz + 9), 2), parede);
    tb.add(boxGeo(V(sx - 8.2, 3.55, sz - 3.6), V(sx + 8.2, 3.8, sz + 9), 2), parede);
    // fileiras de mesas com monitores CRT (de costas para a câmera) e teclados
    const telaM = new THREE.MeshBasicMaterial({ map: this.texRota, fog: false });
    for (const zr of [-1.9, 0.4]) for (let x = -5.6; x <= 5.6; x += 2.8) {
      if (qual === "B" && zr === -1.9 && Math.abs(x) < 0.1) continue; // vaga do monitor herói
      b.add(boxGeo(V(sx + x - 1.2, 0.72, sz + zr - 0.5), V(sx + x + 1.2, 0.78, sz + zr + 0.5)), mesa);
      for (const [dx, dz] of [[-1.1, -0.42], [1.1, -0.42], [-1.1, 0.42], [1.1, 0.42]]) b.add(boxGeo(V(sx + x + dx - 0.04, 0, sz + zr + dz - 0.04), V(sx + x + dx + 0.04, 0.72, sz + zr + dz + 0.04)), mesa);
      for (const m of [-0.5, 0.5]) {
        b.add(boxGeo(V(sx + x + m - 0.24, 0.78, sz + zr - 0.35), V(sx + x + m + 0.24, 1.18, sz + zr + 0.05)), bege);
        b.add(boxGeo(V(sx + x + m - 0.2, 0.78, sz + zr + 0.12), V(sx + x + m + 0.2, 0.81, sz + zr + 0.28)), preto);
        const tela = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.3), telaM); tela.position.set(sx + x + m, 1.0, sz + zr + 0.06); tela.layers.set(NOINK); this.salas.add(tela);
      }
    }
    // tela grande na parede do fundo + cartaz da unidade
    const tg = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.6), new THREE.MeshBasicMaterial({ map: paredeTela(), fog: false }));
    tg.position.set(sx + (qual === "A" ? -2.6 : 2.6), 2.05, sz - 3.18); tg.layers.set(NOINK); this.salas.add(tg);
    b.add(boxGeo(V(tg.position.x - 2.7, 0.7, sz - 3.2), V(tg.position.x + 2.7, 3.4, sz - 3.19)), preto);
    const cartaz = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.75), lam("cartaz" + qual, () => ({ map: cartazTex("cartaz" + qual, qual === "A" ? "lb" : "N", qual === "A" ? "#c0392b" : "#1d4f91") })));
    cartaz.position.set(sx + (qual === "A" ? 1.4 : -1.4), 1.95, sz - 3.17); this.salas.add(cartaz);
    if (qual === "B") {
      // monitor herói, virado para a câmera, sobre a mesa da frente (planos 4 e 11)
      b.add(boxGeo(V(sx - 0.9, 0.72, sz - 1.5), V(sx + 0.9, 0.78, sz - 0.9)), mesa);
      for (const dx of [-0.8, 0.8]) b.add(boxGeo(V(sx + dx - 0.04, 0, sz - 1.25), V(sx + dx + 0.04, 0.72, sz - 1.17)), mesa);
      b.add(boxGeo(V(sx + 0.15 - 0.27, 0.78, sz - 1.48), V(sx + 0.15 + 0.27, 1.24, sz - 1.22)), bege);
      this.telaB = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.33), new THREE.MeshBasicMaterial({ map: this.texRota, fog: false }));
      this.telaB.position.set(sx + 0.15, 1.02, sz - 1.215); this.telaB.layers.set(NOINK); this.salas.add(this.telaB);
    }
    b.build(this.salas); tb.build(this.tetos);
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotAt(f), L = LIGHTS.day, K = LOOK.day, noEspaco = s.lugar === "espaco";
    this.espaco.visible = noEspaco || s.lugar === "2d";
    // a sonda
    const sd = sonda(t, f);
    this.sonda.position.set(...sd.pos); this.sonda.rotation.set(0.15, sd.rot, -0.1);
    const bri = sd.brilho * (1 + 0.08 * Math.sin(t * 23));
    this.brilho.position.set(sd.pos[0], sd.pos[1] - 1.2, sd.pos[2] - 0.9); this.brilho.scale.setScalar(0.7 + 1.1 * bri);
    (this.brilho.material as THREE.MeshBasicMaterial).opacity = Math.min(0.85, bri);
    this.cauda.position.set(sd.pos[0], sd.pos[1] + 0.6, sd.pos[2] + 0.8); this.cauda.lookAt(sd.pos[0], sd.pos[1] + 4, sd.pos[2] + 9);
    (this.cauda.material as THREE.MeshBasicMaterial).opacity = 0; this.cauda.visible = false; // cone tirado: lia como holofote
    this.sonda.visible = s.id !== 6;
    this.brilho.visible = s.id !== 6 && sd.brilho > 0.3;
    // rotas: só no plano 6, desenhadas aos poucos
    this.rotas.visible = s.id === 6;
    if (s.id === 6) {
      const n = (m: THREE.Mesh) => (m.geometry.index ? m.geometry.index.count : 0);
      const kp = clamp01((t - 23.6) / 2.2), kr = clamp01((t - (W.erro - 0.1)) / (W.descendo2 + 0.6 - W.erro));
      this.rotaPlan.geometry.setDrawRange(0, Math.floor((n(this.rotaPlan) * kp) / 6) * 6);
      this.rotaReal.geometry.setDrawRange(0, Math.floor((n(this.rotaReal) * kr) / 6) * 6);
    }
    // o monitor herói: rota → onda → linha reta (plano 11, depois de "nunca")
    if (this.telaB) (this.telaB.material as THREE.MeshBasicMaterial).map = s.id === 11 ? (t > W.nunca + 0.25 ? this.texReta : this.texOnda) : this.texRota;

    const c = camAt(f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    // whip pan (3 → 4): giro rápido no fim do 3 e no começo do 4 (o borrão é aplicado em Sonda.tsx)
    const fw = F(14.45);
    if (f >= fw - 6 && f < fw + 6) {
      const u2 = f < fw ? ((f - (fw - 6)) / 6) ** 3 : 1 - ((f - fw) / 6) ** 0.5;
      cam.rotateY((f < fw ? -1 : 1) * 0.55 * u2);
    }
    // tremor de impacto: entrada na atmosfera (plano 10)
    if (s.id === 10) {
      const tr = tremor(f, F(W.dentro) - LEAD, 0.35, 3, 9);
      cam.position.addScaledVector(V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), tr.dx).add(V(0, tr.dy, 0)); cam.rotateZ(tr.roll);
    }
    cam.fov = c.fov; cam.near = s.id === 6 ? 2 : 0.05; cam.far = 9000; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    this.brilho.quaternion.copy(cam.quaternion); // o brilho sempre de frente
    const focus = V(...c.look);

    // luz: no espaço, sol forte de lado (lado noturno de Marte escuro); nas salas, luz alta "de dentro"
    const c0 = camAt(s.a), fwd = V(c0.look[0] - c0.pos[0], 0, c0.look[2] - c0.pos[2]).normalize(), right = V(-fwd.z, 0, fwd.x);
    const az = THREE.MathUtils.degToRad(noEspaco ? 70 : 160), el = THREE.MathUtils.degToRad(noEspaco ? 35 : 62);
    const sunDir = fwd.clone().multiplyScalar(Math.cos(az)).addScaledVector(right, Math.sin(az)).multiplyScalar(Math.cos(el)).add(V(0, Math.sin(el), 0)).normalize();
    this.hemi.color.set(noEspaco ? "#3a4a7a" : L.sky); this.hemi.groundColor.set(noEspaco ? "#2a1a1a" : L.ground); this.hemi.intensity = noEspaco ? 0.35 : L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = noEspaco ? 30 : 10;
    const alvo = s.id === 6 ? V(MARS[0], MARS[1] + MARS_R, MARS[2]) : focus, distSol = s.id === 6 ? 3000 : 220, Rs = s.id === 6 ? 700 : Rr;
    this.sun.position.copy(alvo).addScaledVector(sunDir, distSol); this.sun.target.position.copy(alvo);
    const sc = this.sun.shadow.camera; sc.left = -Rs; sc.right = Rs; sc.top = Rs; sc.bottom = -Rs; sc.near = 20; sc.far = distSol + 2000; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...(noEspaco ? ([0.34, 0.28, 0.36] as [number, number, number]) : L.shade)); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = noEspaco ? 0.35 : L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    this.ceu.position.copy(cam.position);
    if (noEspaco) scene.fog = null; else { untone("#cfd6e2", this.fog.color); this.fog.near = 30; this.fog.far = 200; scene.fog = this.fog; }
    scene.background = null;

    // ---- elenco ----
    const camInfo = { pos: cam.position, right: V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), sun: sunDir };
    begin("day", camInfo);
    const st: Stage = { places: [], fx: [] };
    this.stage(t, s.id, camInfo, st);
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++), [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true; a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2); a.mesh.castShadow = false;
    }
    for (let i = ai; i < this.actors.length; i++) this.actors[i].mesh.visible = false;
    let fi = 0;
    for (const p of st.fx) {
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw); e2.use(!!p.soft);
      e2.mesh.visible = true; e2.mesh.position.set(p.x, p.y, p.z);
      if (p.flat) e2.mesh.rotation.set(-Math.PI / 2, 0, p.rot ?? 0); else { e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0); }
      e2.mesh.scale.set(p.w, p.h, 1);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (let i = 0; i < ai; i++) this.actors[i].bind();
    for (let i = 0; i < fi; i++) this.fxs[i].bind();
    return focus;
  }

  private stage(t: number, id: number, cam: { pos: THREE.Vector3; right: THREE.Vector3; sun: THREE.Vector3 }, out: Stage) {
    const lead = LEAD / FPS;
    const p = (i: number, o: Outfit, key: string, x: number, y: number, z: number, expr: Expr, extra: object = {}, mode: "stand" | "sit" = "stand") => {
      out.places.push(person(cam, { i, o, okey: key }, x, y, z, { side: false, mirror: false }, { expr, mode, blink: lidAt(t, i), ...extra }, { expr }));
      if (mode === "stand") blob(out, x, y, z);
    };
    const equipe = (O: number[], base: number, ex: (i: number) => Expr) => {
      let i = 0;
      for (const zr of [-1.9, 0.4]) for (let x = -5.6; x <= 5.6; x += 2.8) {
        if (O === SALA_B && zr === -1.9 && Math.abs(x) < 0.1) { i++; continue; }
        if (hh(i, 4) < 0.25) { i++; continue; } // nem toda mesa ocupada
        const e = ex(i);
        out.places.push(person(cam, { i: base + i, o: ENG[(base + i) % 4], okey: `eng${(base + i) % 4}` }, O[0] + x + 0.5 * (i % 2 ? 1 : -1), 0, O[2] + zr - 0.95, { side: false, mirror: false },
          { expr: e, mode: "sit", blink: lidAt(t, base + i), look: i % 2 ? 0.5 : -0.5 }, { expr: e }));
        i++;
      }
    };
    if (id === 2 || id === 3) {
      equipe(SALA_A, 0, (i) => (i % 3 === 0 ? "smile" : i % 3 === 1 ? "neutral" : "smile_closed"));
      // o engenheiro de A, de pé junto ao cartaz "lb", confiante
      p(30, ENG[2], "engA", SALA_A[0] + 0.4, 0, SALA_A[2] - 1.0, t > W.libras - lead ? "smug" : "smile", { wave: t > W.libras - lead && t < W.libras + 1.2 ? 0.7 : undefined, look: 1 });
    }
    if (id === 4 || id === 7 || id === 11) {
      equipe(SALA_B, 10, (i) => (id === 7 && t > W.desconfiou ? (i % 2 ? "suspicious" : "neutral") : i % 3 ? "neutral" : "smile_closed"));
      // o engenheiro de B (lê em newtons); no "ninguém percebeu", assobia
      if (id === 4) p(31, ENG[1], "engB", SALA_B[0] - 0.4, 0, SALA_B[2] - 0.6, t > W.ninguem - lead ? "whistle" : "neutral", { look: -1 });
      if (id === 7) {
        const desconfia = t > W.desconfiou - lead, ombros = t > W.feita - lead;
        p(32, NAVEGADOR, "nav", SALA_B[0] + 0.9, 0, SALA_B[2] - 0.7, desconfia ? "suspicious" : "neutral", { look: 1 });
        p(33, ENG[0], "colega", SALA_B[0] + 1.9, 0, SALA_B[2] - 1.0, ombros ? "whistle" : t > W.manobra - lead ? "nervous" : "neutral", { look: -1 });
      }
    }
    if (id === 5) {
      // disparos do propulsor: fumacinhas saindo dos bocais
      for (const td of DISPAROS) {
        const u = (t - td) / 1.0;
        if (u < 0 || u >= 1) continue;
        const q = Math.round(u * 30) / 30;
        for (const [x, z] of [[-0.5, 0.4], [0.5, 0.4]]) {
          const wp = V(x, -1.3 - u * 1.4, z).applyEuler(this.sonda.rotation).add(this.sonda.position);
          out.fx.push({ key: `puff${q}`, cw: 300, ch: 300, draw: (pp) => fxPuff(pp, q), x: wp.x, y: wp.y, z: wp.z, w: 0.9 + 1.4 * u, h: 0.9 + 1.4 * u, soft: true });
        }
      }
    }
  }
}
