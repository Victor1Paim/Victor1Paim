// 005 — mundo da série do Banco Central: a avenida com o banco e a casa da "grama sintética", o terreno em corte
// (avenida em cima, túnel embaixo, cofre no fim), o interior do túnel, o cofre, o quarto com o buraco e a estrada da
// blitz em Minas. update(f, parte) posa tudo pelo quadro. Lições da bíblia: cascas em DoubleSide, tetos sem sombra,
// nada coplanar, câmera longe de arestas.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, house } from "./build";
import { ctex, planksHD, stoneHD, beamHD, cobbleHD, facadeHD, cloudHD } from "./paint";
import { LIGHTS, LOOK } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, Stage, begin, person, blob, lidAt, hh } from "./atores";
import { Expr, Outfit, fxPuff } from "../../lib/toon";
import { FPS, W1, W2, RUA, BC_X, CASA_X, TUNEL, COFRE, QUARTO, ESTRADA, CORTE_O, PROF, SHOTS1, SHOTS2, shotOf, keyed, clamp01, F, V3, Shot } from "./story";

const cyl = (r0: number, r1: number, h: number, a: THREE.Vector3, b: THREE.Vector3, seg = 14) => {
  const g = new THREE.CylinderGeometry(r1, r0, h, seg); g.translate(0, h / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())); g.translate(a.x, a.y, a.z);
  return g;
};
const terraTex = () => ctex("terraCorte", 1024, 1024, (g, r) => {
  g.fillStyle = "#8a5a36"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) { g.fillStyle = ["#7a4c2c", "#9a6a42", "#6e4428", "#a57650"][Math.floor(r() * 4)]; g.globalAlpha = 0.5; g.beginPath(); g.arc(r() * 1024, r() * 1024, 2 + r() * 9, 0, 7); g.fill(); }
  g.globalAlpha = 1; for (let i = 0; i < 40; i++) { g.fillStyle = "#b8a48a"; g.strokeStyle = "rgba(20,18,23,.6)"; g.lineWidth = 3; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 6 + r() * 14, 4 + r() * 9, r() * 3, 0, 7); g.fill(); g.stroke(); }
});
const asfaltoTex = () => ctex("asfaltoBC", 1024, 1024, (g, r) => {
  g.fillStyle = "#4f5057"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 3000; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.07)"; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 3, 2 + r() * 3); }
});
const placa = (key: string, txt: string, fundo: string, cor = "#ffffff", w = 1024, h = 192, fs = 96) => ctex(key, w, h, (g) => {
  g.fillStyle = fundo; g.fillRect(0, 0, w, h); g.strokeStyle = "#141217"; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12);
  g.fillStyle = cor; g.font = `bold ${fs}px Montserrat, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, w / 2, h / 2 + 4);
});
const notaTex = () => ctex("pacoteNotas", 256, 128, (g) => { // maço genérico (não reproduz cédula real)
  g.fillStyle = "#c9a05a"; g.fillRect(0, 0, 256, 128);
  for (let y = 6; y < 128; y += 10) { g.fillStyle = y % 20 ? "#d7b26c" : "#b88f4c"; g.fillRect(0, y, 256, 4); }
  g.fillStyle = "#e8e2cf"; g.fillRect(100, 0, 56, 128); g.strokeStyle = "#141217"; g.lineWidth = 6; g.strokeRect(3, 3, 250, 122);
});
const digitalTex = () => ctex("digital", 256, 256, (g) => {
  g.strokeStyle = "rgba(40,30,25,.85)"; g.lineWidth = 5;
  for (let r = 14; r < 110; r += 11) { g.beginPath(); g.ellipse(128, 132, r * 0.78, r, 0, Math.PI * 1.05, Math.PI * 2.95); g.stroke(); }
});

// ---------------- elenco ----------------
const CAVADOR: Outfit[] = [
  { jacket: "#8d6e52", pants: "#3b3f52", boots: "#3a2a20", hat: "cap", cap: "#3a3f4a" },
  { jacket: "#6a7a5a", pants: "#2b2f3d", boots: "#3a2a20", hat: "hair", hair: "#2a201a" },
  { jacket: "#a3643f", pants: "#3b3f52", boots: "#141217", hat: "cap", cap: "#7a2f2f" },
];
const VIZINHO: Outfit[] = [
  { jacket: "#5bc0de", pants: "#2b2f3d", boots: "#3a2a20", hat: "hair", hair: "#3a2a20" },
  { jacket: "#f2efe6", pants: "#45403a", boots: "#3a2a20", hat: "hair", hair: "#b07a3a", dress: "#d9534f" },
  { jacket: "#f0ad4e", pants: "#2b2f3d", boots: "#141217", hat: "cap", cap: "#2f5f8a" },
];
const PM: Outfit = { jacket: "#4b5a44", pants: "#3b4636", boots: "#141217", hat: "cap", cap: "#3b4636", buttons: "#e8c45a" };
const ELETRICISTA: Outfit = { jacket: "#e07a2a", pants: "#2b2f3d", boots: "#3a2a20", hat: "cap", cap: "#f2efe6" };
const FISCAL: Outfit = { jacket: "#f2efe6", pants: "#2b2f3d", boots: "#141217", hat: "hair", hair: "#5a3b2a", moustache: "#5a3b2a", buttons: "#d9dde0" };
const BANCARIO: Outfit[] = [
  { jacket: "#2b3550", pants: "#2b2f3d", boots: "#141217", hat: "hair", hair: "#1e1a18", buttons: "#d9dde0" },
  { jacket: "#f2efe6", pants: "#2b2f3d", boots: "#141217", hat: "hair", hair: "#7a5434", dress: "#2f5f8a" },
];
const PF: Outfit = { jacket: "#1d1d24", pants: "#1d1d24", boots: "#141217", hat: "cap", cap: "#1d1d24", buttons: "#e8c45a" };
const PRF: Outfit = { jacket: "#e8c45a", pants: "#2b3550", boots: "#141217", hat: "cap", cap: "#2b3550" };

export class World {
  root = new THREE.Group();
  private sets: Record<string, THREE.Group> = {};
  private carros: THREE.Group[] = []; private dinheiroCofre = new THREE.Group(); private buracoCofre = new THREE.Group();
  private tampaCofre = new THREE.Group(); private casaCodigo = new THREE.Group(); private cegonhaCodigo = new THREE.Group(); private digitalQuarto!: THREE.Mesh;
  private sacosQuarto = new THREE.Group(); private dinheiroCorte = new THREE.Group(); private faisca!: THREE.Mesh; private digital!: THREE.Mesh;
  private pool = new Pool(); private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial; private fog = new THREE.Fog("#b8d0ec", 60, 600);
  private clouds: THREE.Mesh[] = [];
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor() {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el)); gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6); this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    const maps = [0, 1, 2, 3].map((q) => cloudHD(q, LOOK.day.cloud));
    for (let i = 0; i < 10; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: maps[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      m.layers.set(NOINK); this.clouds.push(m); R.add(m);
    }
    const madeira = lam("madeiraEscora", () => ({ map: beamHD(), color: "#b88a5a", side: THREE.DoubleSide }));
    const terra = lam("terraCorte", () => ({ map: terraTex(), side: THREE.DoubleSide }));
    const asfalto = lam("asfaltoBC", () => ({ map: asfaltoTex() }));
    const calcada = lam("calcadaBC", () => ({ map: stoneHD("calcadaBC", ["#cfc8bb", "#c6bfb2", "#d6cfc3", "#bdb6a9"], "#9a9384") }));
    const concreto = lam("concretoCofre", () => ({ map: stoneHD("concretoCofre", ["#9ea1a6", "#979a9f", "#a6a9ae", "#909398"], "#7c7f84"), side: THREE.DoubleSide }));
    const aco = lam("acoCofre", () => ({ color: "#7f8792", side: THREE.DoubleSide }));
    const preto = lam("pretoBC", () => ({ color: "#1d1d24" }));
    const verdeGrama = lam("gramaSint", () => ({ color: "#4caf50", side: THREE.DoubleSide }));
    const notas = lam("pacoteNotas", () => ({ map: notaTex() }));
    const saco = lam("sacoAzul", () => ({ color: "#2f5f8a" }));
    const lampada = new THREE.MeshBasicMaterial({ color: "#fff1b8" });
    const carro = (b: Batch, x: number, z: number, cor: string, yaw = 0) => {
      const m = lam("carro" + cor, () => ({ color: cor }));
      const ca = Math.cos(yaw), sa = Math.sin(yaw), rot = (dx: number, dz: number) => [x + dx * ca - dz * sa, z + dx * sa + dz * ca];
      const g1 = boxGeo(V(-2.1, 0.5, -0.85), V(2.1, 1.3, 0.85)), g2 = boxGeo(V(-1.0, 1.3, -0.78), V(1.0, 2.0, 0.78));
      for (const g of [g1, g2]) { g.rotateY(-yaw); g.translate(x, 0, z); b.add(g, m); }
      for (const [dx, dz] of [[-1.4, -0.9], [1.4, -0.9], [-1.4, 0.9], [1.4, 0.9]]) { const [px, pz] = rot(dx, dz); b.add(cyl(0.42, 0.42, 0.24, V(px, 0.42, pz - 0.12), V(px, 0.42, pz + 0.12), 12), preto); }
    };

    // ---- RUA: avenida, Banco Central, casa da grama sintética ----
    { const g = new THREE.Group(), b = new Batch(), [ox] = RUA;
      b.add(boxGeo(V(ox - 220, -0.2, -10), V(ox + 220, 0, 10), 40), asfalto);
      for (const [z0, z1] of [[-16, -10], [10, 16]]) b.add(boxGeo(V(ox - 220, 0, z0), V(ox + 220, 0.15, z1), 40), calcada);
      b.add(boxGeo(V(ox - 220, -0.2, -120), V(ox + 220, 0, -16), 40), calcada); b.add(boxGeo(V(ox - 220, -0.2, 16), V(ox + 220, 0, 120), 40), calcada);
      const faixa = lam("faixaBC", () => ({ color: "#f2e6c8" }));
      for (let x = -210; x <= 210; x += 8) b.add(boxGeo(V(ox + x, 0, -0.15), V(ox + x + 4, 0.02, 0.15)), faixa);
      // Banco Central: prédio genérico moderno (sem logotipo real)
      const fach = lam("bcFachada", () => ({ map: facadeHD("bcFachada", 60, 24, { wall: "#c9ccd2", shutter: "#3b5a7a" }) }));
      b.add(boxGeo(V(ox + BC_X - 30, 0, -56), V(ox + BC_X + 30, 24, -26)), fach);
      b.add(boxGeo(V(ox + BC_X - 31, 24, -57), V(ox + BC_X + 31, 25, -25)), concreto);
      b.add(boxGeo(V(ox + BC_X - 6, 0, -26.05), V(ox + BC_X + 6, 4, -25.9)), preto); // entrada
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(22, 2.6), lam("placaBC", () => ({ map: placa("placaBC", "BANCO CENTRAL", "#1f2a44", "#e8c45a") })));
      pl.position.set(ox + BC_X, 6, -25.8); g.add(pl);
      // casa da grama sintética (frente para a avenida, −z) — grupo próprio: o modelo do Blender a substitui
      const bcasa = new Batch(); { const b = bcasa;
      const parede = lam("casaParede", () => ({ map: stoneHD("casaParede", ["#e8d9b0", "#e2d2a6", "#eddfba", "#dccb9c"], "#c9b789"), side: THREE.DoubleSide }));
      b.add(boxGeo(V(ox + CASA_X - 6, 0, 22), V(ox + CASA_X + 6, 4.2, 32)), parede);
      b.add(boxGeo(V(ox + CASA_X - 6.5, 4.2, 21.5), V(ox + CASA_X + 6.5, 4.6, 32.5)), lam("telhaCasa", () => ({ color: "#b5553a" })));
      b.add(boxGeo(V(ox + CASA_X - 1.2, 0, 21.9), V(ox + CASA_X + 1.2, 2.6, 22.0)), lam("portaCasa", () => ({ color: "#5a3b2a" })));
      for (const x of [-4, 3]) b.add(boxGeo(V(ox + CASA_X + x - 1, 1.2, 21.9), V(ox + CASA_X + x + 1, 2.6, 22.0)), lam("janelaCasa", () => ({ color: "#3b5a7a" })));
      const pc = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.4), lam("placaGrama", () => ({ map: placa("placaGrama", "GRAMA SINTÉTICA", "#2f7d32") })));
      pc.position.set(ox + CASA_X, 3.4, 21.85); pc.rotation.y = Math.PI; this.casaCodigo.add(pc);
      for (let i = 0; i < 6; i++) b.add(cyl(0.38, 0.38, 1.6, V(ox + CASA_X + 2 + (i % 3) * 0.85, 0.53 + Math.floor(i / 3) * 0.7, 19.6), V(ox + CASA_X + 2 + (i % 3) * 0.85, 0.53 + Math.floor(i / 3) * 0.7, 21.2), 16), verdeGrama); // rolos de grama na calçada, na frente da casa
      } bcasa.build(this.casaCodigo); g.add(this.casaCodigo);
      // vizinhança
      for (let i = 0; i < 12; i++) { const x = -150 + i * 26; if (Math.abs(x - CASA_X) > 14) house(b, ox + x, 30, Math.PI, 11, 10, 7 + (i % 3) * 3, i, 0); }
      for (let i = 0; i < 8; i++) { const x = -160 + i * 40; if (Math.abs(x - BC_X) > 40) house(b, ox + x, -40, 0, 16, 14, 14 + (i % 3) * 5, i + 3, 0); }
      b.build(g); this.sets.rua = g; R.add(g);
      // carros que passam na avenida (movidos em update)
      for (let i = 0; i < 8; i++) { const cg = new THREE.Group(), cb = new Batch(); carro(cb, 0, 0, ["#c8343a", "#2f5f8a", "#e8b830", "#f2efe6", "#3d6b3a", "#1d1d24", "#8c3b4a", "#5bc0de"][i]); cb.build(cg); this.carros.push(cg); R.add(cg); }
    }

    // ---- CORTE: terreno em corte (vista de lado), avenida em cima, túnel embaixo, cofre no fim ----
    { const g = new THREE.Group(), b = new Batch(), [ox] = CORTE_O, ty0 = -PROF - 0.9, ty1 = -PROF + 0.9;
      // terra: acima e abaixo do túnel (face da frente em z 0), e o fundo do túnel
      b.add(boxGeo(V(ox - 80, ty1, -12), V(ox + 110, 0, 0)), terra);
      b.add(boxGeo(V(ox - 80, -16, -12), V(ox + 110, ty0, 0)), terra);
      b.add(boxGeo(V(ox - 80, ty0, -12), V(ox - 18, ty1, 0)), terra); b.add(boxGeo(V(ox + 76, ty0, -12), V(ox + 110, ty1, 0)), terra);
      b.add(boxGeo(V(ox - 18, ty0, -12), V(ox + 76, ty1, -2.2)), terra);           // parede do fundo do túnel
      for (let x = -16; x <= 74; x += 2.2) { // escoras de madeira (quadros) vistas de lado
        b.add(boxGeo(V(ox + x - 0.08, ty0, -2.2), V(ox + x + 0.08, ty1, -1.9)), madeira);
        b.add(boxGeo(V(ox + x - 0.6, ty1 - 0.14, -2.2), V(ox + x + 0.6, ty1, -0.2)), madeira);
      }
      for (let x = -14; x <= 74; x += 6) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), lampada); l.position.set(ox + x, ty1 - 0.35, -1.2); l.layers.set(NOINK); g.add(l); }
      // avenida em cima (asfalto + calçadas) e a casa no começo (x 70); o cofre no fim (x −10), meio enterrado
      b.add(boxGeo(V(ox - 80, 0, -12), V(ox + 110, 0.2, 0.4)), asfalto);
      b.add(boxGeo(V(ox - 80, -0.6, -40), V(ox + 110, 0, -12)), calcada);
      b.add(boxGeo(V(ox + 62, 0.2, -10), V(ox + 78, 5, -2)), lam("casaParede", () => ({ color: "#e8d9b0", side: THREE.DoubleSide })));
      b.add(boxGeo(V(ox + 61.5, 5, -10.5), V(ox + 78.5, 5.4, -1.5)), lam("telhaCasa", () => ({ color: "#b5553a" })));
      b.add(boxGeo(V(ox + 66, ty0, -2.2), V(ox + 70, 0, -1.4)), terra); // poço da casa até o túnel
      // o cofre: caixa de concreto com face aberta, acima do fim do túnel
      b.add(boxGeo(V(ox - 18, -4.2, -11), V(ox - 2, -4.0, -0.4)), concreto);           // piso do cofre
      b.add(boxGeo(V(ox - 18.2, -4.2, -11.2), V(ox - 18, 0, -0.4)), aco); b.add(boxGeo(V(ox - 2, -4.2, -11.2), V(ox - 1.8, 0, -0.4)), aco);
      b.add(boxGeo(V(ox - 18, -4.2, -11.2), V(ox - 2, 0, -11)), aco);
      b.add(boxGeo(V(ox - 30, 0, -40), V(ox + 10, 24, -12)), lam("bcFachada", () => ({ map: facadeHD("bcFachada", 60, 24, { wall: "#c9ccd2", shutter: "#3b5a7a" }) }))); // o banco em cima
      b.build(g);
      // dinheiro no cofre (some na parte 2)
      const db = new Batch();
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) db.add(boxGeo(V(ox - 16 + i * 2.2, -4.0 + j * 0.5, -8), V(ox - 14.4 + i * 2.2, -3.55 + j * 0.5, -3)), notas);
      db.build(this.dinheiroCorte); g.add(this.dinheiroCorte);
      this.sets.corte = g; R.add(g);
    }

    // ---- TÚNEL por dentro (corredor no eixo x, de 0 a 80; câmera olha para −x, rumo ao cofre) ----
    { const g = new THREE.Group(), b = new Batch(), [ox] = TUNEL;
      b.add(boxGeo(V(ox - 1, -0.1, -0.95), V(ox + 82, 0, 0.95), 20), terra);
      for (const s of [-1, 1]) b.add(boxGeo(V(ox - 1, 0, s * 0.95 - (s > 0 ? 0 : 0.1)), V(ox + 82, 1.9, s * 0.95 + (s > 0 ? 0.1 : 0)), 20), terra);
      const tt = new Batch(); tt.add(boxGeo(V(ox - 1, 1.9, -1.05), V(ox + 82, 2.1, 1.05), 20), terra);
      for (let x = 0.5; x <= 80; x += 1.6) {
        for (const s of [-1, 1]) b.add(boxGeo(V(ox + x - 0.07, 0, s * 0.86 - 0.07), V(ox + x + 0.07, 1.82, s * 0.86 + 0.07)), madeira);
        b.add(boxGeo(V(ox + x - 0.08, 1.74, -0.92), V(ox + x + 0.08, 1.88, 0.92)), madeira);
      }
      for (let x = 2; x <= 80; x += 4) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), lampada); l.position.set(ox + x, 1.68, 0); l.layers.set(NOINK); g.add(l); }
      b.add(cyl(0.012, 0.012, 80, V(ox, 1.76, 0), V(ox + 80, 1.76, 0), 4), preto); // fio
      // ar-condicionado na parede (perto da casa) e o fim de concreto (cofre)
      b.add(boxGeo(V(ox + 58, 1.1, -0.86), V(ox + 59.2, 1.6, -0.7)), lam("arCond", () => ({ color: "#eceae4" })));
      b.add(boxGeo(V(ox + 58.05, 1.15, -0.7), V(ox + 59.15, 1.25, -0.69)), preto);
      b.add(boxGeo(V(ox - 1.2, 0, -1), V(ox - 0.9, 2.0, 1)), concreto);
      // faíscas da broca (parte 2)
      this.faisca = new THREE.Mesh(new THREE.CircleGeometry(0.35, 16), new THREE.MeshBasicMaterial({ color: "#ffd36a", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
      this.faisca.position.set(ox - 0.85, 1.75, 0); this.faisca.rotation.y = Math.PI / 2; this.faisca.layers.set(NOINK); g.add(this.faisca);
      // digital na parede perto do fim (fecho da parte 2)
      this.digital = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.35), new THREE.MeshBasicMaterial({ map: digitalTex(), transparent: true, depthWrite: false }));
      this.digital.position.set(ox + 66, 1.2, 0.84); this.digital.rotation.y = Math.PI; this.digital.layers.set(NOINK); g.add(this.digital);
      b.build(g); const teto = new THREE.Group(); tt.build(teto); teto.traverse((o) => { o.castShadow = false; }); g.add(teto);
      this.sets.tunel = g; R.add(g);
    }

    // ---- COFRE (sala) ----
    { const g = new THREE.Group(), b = new Batch(), tb = new Batch(), [ox] = COFRE;
      b.add(boxGeo(V(ox - 6, -0.2, -5), V(ox + 6, 0, 5), 4), concreto);
      for (const s of [-1, 1]) b.add(boxGeo(V(ox + s * 6 - 0.15, 0, -5), V(ox + s * 6 + 0.15, 4, 5)), aco);
      b.add(boxGeo(V(ox - 6, 0, -5.15), V(ox + 6, 4, -4.85)), aco);
      tb.add(boxGeo(V(ox - 6.2, 4, -5.2), V(ox + 6.2, 4.2, 6)), concreto);
      for (let x = -5; x <= 5; x += 2.5) b.add(boxGeo(V(ox + x - 0.04, 0, -4.84), V(ox + x + 0.04, 4, -4.8)), preto); // juntas de aço
      b.build(g); const teto = new THREE.Group(); tb.build(teto); teto.traverse((o) => { o.castShadow = false; }); g.add(teto);
      const db = new Batch();
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { db.add(boxGeo(V(ox - 4.6 + i * 2.4, 0, -4.1 + j * 1.4), V(ox - 2.9 + i * 2.4, 0.12, -3.1 + j * 1.4)), lam("paleteBC", () => ({ color: "#8a6a4a" }))); for (let a = 0; a < 3; a++) for (let c = 0; c < 4; c++) for (let h = 0; h < 5; h++) db.add(boxGeo(V(ox - 4.5 + i * 2.4 + a * 0.52, 0.12 + h * 0.14, -4.0 + j * 1.4 + c * 0.22), V(ox - 4.02 + i * 2.4 + a * 0.52, 0.25 + h * 0.14, -3.8 + j * 1.4 + c * 0.22)), notas); }
      db.build(this.dinheiroCofre); g.add(this.dinheiroCofre);
      // o buraco no piso (parte 2): disco escuro + borda de entulho
      const bb = new Batch();
      bb.add(new THREE.CylinderGeometry(0.75, 0.75, 0.04, 28).translate(ox, 0.005, 0), preto);
      for (let i = 0; i < 14; i++) { const a = (i / 14) * Math.PI * 2; bb.add(new THREE.DodecahedronGeometry(0.12 + hh(i, 2) * 0.08).translate(ox + Math.cos(a) * 0.95, 0.08, Math.sin(a) * 0.95), concreto); }
      bb.build(this.buracoCofre); g.add(this.buracoCofre);
      this.sets.cofre = g; R.add(g);
    }

    // ---- QUARTO da casa (o buraco no chão) ----
    { const g = new THREE.Group(), b = new Batch(), tb = new Batch(), [ox] = QUARTO;
      const piso = lam("pisoQuarto", () => ({ map: planksHD(), color: "#b07a4a", side: THREE.DoubleSide }));
      const parede = lam("paredeQuarto", () => ({ map: stoneHD("paredeQuarto", ["#e8d9b0", "#e2d2a6", "#eddfba", "#dccb9c"], "#c9b789"), side: THREE.DoubleSide }));
      b.add(boxGeo(V(ox - 4, -0.1, -2), V(ox + 4, 0, 5)), piso);
      b.add(boxGeo(V(ox - 4, 0, -2.2), V(ox + 4, 3, -2)), parede);
      for (const s of [-1, 1]) b.add(boxGeo(V(ox + s * 4 - 0.1, 0, -2.2), V(ox + s * 4 + 0.1, 3, 5)), parede);
      tb.add(boxGeo(V(ox - 4.2, 3, -2.3), V(ox + 4.2, 3.2, 6)), parede);
      b.add(new THREE.CylinderGeometry(0.8, 0.8, 0.03, 28).translate(ox, 0.005, 0), preto);             // o buraco
      for (let i = 0; i < 10; i++) b.add(new THREE.SphereGeometry(0.3 + hh(i, 3) * 0.3, 10, 8).scale(1, 0.55, 1).translate(ox - 2.2 + hh(i, 4) * 1.2, 0.1, -1 + hh(i, 5) * 1.4), terra); // monte de terra
      b.add(cyl(0.03, 0.03, 1.3, V(ox + 1.3, 0, 0.9), V(ox + 1.6, 1.25, 0.7), 8), madeira);             // pá encostada
      b.add(boxGeo(V(ox + 1.18, 0, 0.82), V(ox + 1.42, 0.32, 1.0)), lam("laminaPa", () => ({ color: "#8a8f99" })));
      b.build(g); const teto = new THREE.Group(); tb.build(teto); teto.traverse((o) => { o.castShadow = false; }); g.add(teto);
      const sb = new Batch();
      for (let i = 0; i < 14; i++) sb.add(new THREE.SphereGeometry(0.42, 12, 10).scale(1, 0.8, 0.8).translate(ox + 1.5 + (i % 5) * 0.7, 0.3 + Math.floor(i / 5) * 0.5, -1.2 + (i % 2) * 0.5), saco);
      sb.build(this.sacosQuarto); g.add(this.sacosQuarto);
      const dg = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: digitalTex(), transparent: true, depthWrite: false }));
      dg.position.set(ox + 1.8, 1.4, -1.98); dg.layers.set(NOINK); g.add(dg); this.digitalQuarto = dg;
      this.sets.quarto = g; R.add(g);
    }

    // ---- ESTRADA em Minas: a blitz do caminhão-cegonha ----
    { const g = new THREE.Group(), b = new Batch(), [ox] = ESTRADA;
      b.add(boxGeo(V(ox - 200, -0.2, -6), V(ox + 200, 0, 6), 40), asfalto);
      b.add(boxGeo(V(ox - 200, -0.3, -200), V(ox + 200, -0.05, 200), 40), lam("campoMinas", () => ({ color: "#8fbf5a" })));
      // cegonha: cabine + duas plataformas com carros — grupo próprio: o modelo do Blender a substitui
      const bceg = new Batch(); { const b = bceg;
      const vermelho = lam("cabineCegonha", () => ({ color: "#c8343a" })), metalC = lam("metalCegonha", () => ({ color: "#8a8f99" }));
      b.add(boxGeo(V(ox + 10, 0.8, -1.3), V(ox + 13, 3.6, 1.3)), vermelho);
      b.add(boxGeo(V(ox - 12, 0.9, -1.3), V(ox + 10, 1.1, 1.3)), metalC); b.add(boxGeo(V(ox - 12, 3.0, -1.3), V(ox + 8, 3.2, 1.3)), metalC);
      for (const x of [-11.5, -2, 7.5]) for (const s of [-1, 1]) b.add(boxGeo(V(ox + x - 0.1, 1.1, s * 1.3 - 0.1), V(ox + x + 0.1, 3.2, s * 1.3 + 0.1)), metalC);
      for (const x of [-12, -4, 4, 11]) for (const s of [-1, 1]) b.add(cyl(0.5, 0.5, 0.3, V(ox + x, 0.5, s * 1.25 - 0.15), V(ox + x, 0.5, s * 1.25 + 0.15), 14), preto);
      const cb2 = new Batch(); for (const [x, y] of [[-8, 1.1], [0, 1.1], [-8, 3.2], [0, 3.2]]) { const gg = new Batch(); carro(gg, 0, 0, "#f2efe6"); }
      for (const [x, y, c] of [[-8, 1.1, "#f2efe6"], [0, 1.1, "#2f5f8a"], [-8, 3.2, "#e8b830"], [0, 3.2, "#3d6b3a"]] as const) {
        const m = lam("carro" + c, () => ({ color: c }));
        b.add(boxGeo(V(ox + x - 2.1, y + 0.5, -0.85), V(ox + x + 2.1, y + 1.3, 0.85)), m); b.add(boxGeo(V(ox + x - 1.0, y + 1.3, -0.78), V(ox + x + 1.0, y + 2.0, 0.78)), m);
      }
      void cb2;
      // carro parado na frente com o porta-malas aberto e o fundo falso com dinheiro
      carro(b, ox + 4, 3.2, "#5a5a66");
      b.add(boxGeo(V(ox + 5.9, 0.9, 2.5), V(ox + 6.6, 1.3, 3.9)), notas);
      b.add(boxGeo(V(ox + 6.0, 1.5, 2.4), V(ox + 6.15, 2.4, 4.0)), lam("tampaMala", () => ({ color: "#5a5a66" })));
      } bceg.build(this.cegonhaCodigo); g.add(this.cegonhaCodigo);
      // viatura
      carro(b, ox - 20, 3.5, "#f2efe6", 0.3);
      b.add(boxGeo(V(ox - 20.6, 2.0, 3.0), V(ox - 19.4, 2.25, 4.0)), lam("giroflex", () => ({ color: "#d9534f" })));
      b.build(g); this.sets.estrada = g; R.add(g);
    }

    R.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    this.sky.castShadow = false;
  }

  /** materiais do glTF -> sombreamento de dois tons da casa (lâmpadas viram emissivas, sem contorno) */
  private converter(modelo: THREE.Object3D, extra?: (m: THREE.Mesh, src: THREE.MeshStandardMaterial) => THREE.Material | null) {
    const cache = new Map<THREE.Material, THREE.Material>();
    modelo.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const src = m.material as THREE.MeshStandardMaterial;
      const ex = extra ? extra(m, src) : null;
      if (ex) { m.material = ex; return; }
      if (!cache.has(src)) {
        const emissivo = src.emissive && src.emissive.getHex() > 0 && /lamp/i.test(src.name);
        cache.set(src, emissivo ? new THREE.MeshBasicMaterial({ color: "#fff1b8" }) : twoTone(new THREE.MeshLambertMaterial({ map: src.map ?? null, color: src.color ?? new THREE.Color("#ffffff"), side: THREE.DoubleSide })));
      }
      m.material = cache.get(src)!; m.castShadow = true; m.receiveShadow = true;
      if (/lamp/i.test(src.name)) { m.layers.set(NOINK); m.castShadow = false; }
    });
  }

  private semSombra(o: THREE.Object3D | undefined) { o?.traverse((c) => { c.castShadow = false; }); }

  /** troca cofre, casa (fachada + quarto) e cegonha feitos por código pelos modelos do Blender (public/modelos/*.glb) */
  usarModelos(m: { cofre?: THREE.Object3D; casa?: THREE.Object3D; cegonha?: THREE.Object3D }) {
    if (m.cofre) {
      const g = this.sets.cofre, mod = m.cofre;
      for (const c of [...g.children]) c.visible = false;
      this.converter(mod); mod.position.set(COFRE[0], 0, 0); g.add(mod);
      this.semSombra(mod.getObjectByName("teto"));
      this.dinheiroCofre = (mod.getObjectByName("dinheiro") as THREE.Group) ?? this.dinheiroCofre;
      this.buracoCofre = (mod.getObjectByName("buraco") as THREE.Group) ?? this.buracoCofre;
      this.tampaCofre = (mod.getObjectByName("tampa_buraco") as THREE.Group) ?? this.tampaCofre;
    }
    if (m.casa) {
      const casa = m.casa.getObjectByName("casa"), quarto = m.casa.getObjectByName("quarto");
      // UV do glTF: V já vem invertido e a face é vista de −Z (U cresce para a esquerda): gira a textura 180°
      const placaMat = lam("placaGramaGlb", () => { const t = placa("placaGramaGlb", "GRAMA SINTÉTICA", "#2f7d32", "#ffffff", 2048, 182, 120); t.flipY = false; t.wrapS = THREE.RepeatWrapping; t.repeat.x = -1; t.needsUpdate = true; return { map: t }; });
      this.converter(m.casa, (mesh) => (mesh.name === "placa_face" ? placaMat : null));
      if (casa) { this.casaCodigo.visible = false; casa.position.set(RUA[0] + CASA_X, 0, 27); this.sets.rua.add(casa); }
      if (quarto) {
        const g = this.sets.quarto;
        for (const c of [...g.children]) if (c !== this.digitalQuarto) c.visible = false;
        quarto.position.set(QUARTO[0], 0, 0); g.add(quarto);
        this.semSombra(quarto.getObjectByName("quarto_teto"));
        this.sacosQuarto = (quarto.getObjectByName("sacos") as THREE.Group) ?? this.sacosQuarto;
      }
    }
    if (m.cegonha) {
      this.cegonhaCodigo.visible = false; this.converter(m.cegonha);
      m.cegonha.position.set(ESTRADA[0], 0, 0); this.sets.estrada.add(m.cegonha);
    }
  }

  /** troca o túnel feito por código pelo modelo do Blender (glTF): cópias de 12 m ao longo do eixo x, materiais
   *  convertidos para o sombreamento de dois tons da casa (o contorno vem do InkPass) */
  usarTunelGlb(modelo: THREE.Object3D) {
    const g = this.sets.tunel, manter = new Set<THREE.Object3D>([this.faisca, this.digital]);
    for (const c of [...g.children]) if (!manter.has(c)) c.visible = false;
    const cache = new Map<THREE.Material, THREE.Material>();
    modelo.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const src = m.material as THREE.MeshStandardMaterial;
      if (!cache.has(src)) {
        const emissivo = src.emissive && src.emissive.getHex() > 0 && /lamp/i.test(src.name);
        cache.set(src, emissivo ? new THREE.MeshBasicMaterial({ color: "#fff1b8" }) : twoTone(new THREE.MeshLambertMaterial({ map: src.map ?? null, color: src.color ?? new THREE.Color("#ffffff"), side: THREE.DoubleSide })));
      }
      m.material = cache.get(src)!; m.castShadow = true; m.receiveShadow = true;
    });
    const tamanho = new THREE.Box3().setFromObject(modelo).getSize(new THREE.Vector3()).x || 12;
    for (let x = -1; x < 82; x += tamanho) { const c = modelo.clone(true); c.position.set(TUNEL[0] + x, 0, 0); g.add(c); }
    // a parede de concreto do fim (o piso do cofre fica em cima dela)
    const pb = new Batch(); pb.add(boxGeo(V(TUNEL[0] - 1.6, 0, -1.2), V(TUNEL[0] - 1.0, 2.2, 1.2)), lam("concretoCofre", () => ({ color: "#9ea1a6" }))); const pg = new THREE.Group(); pb.build(pg); g.add(pg);
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, parte: 1 | 2, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, shots = parte === 1 ? SHOTS1 : SHOTS2, s = shotOf(shots, f);
    const luz = s.luz, L = LIGHTS[luz], K = LOOK[luz];
    for (const [nome, g] of Object.entries(this.sets)) g.visible = nome === s.lugar;
    for (const c of this.carros) c.visible = s.lugar === "rua";
    // carros passando na avenida (dois sentidos)
    this.carros.forEach((c, i) => { const dir = i % 2 ? 1 : -1, v = 9 + (i % 3) * 2, x = (((t * v + i * 57) % 440) - 220) * dir; c.position.set(RUA[0] + x, 0, dir * 4.2); c.rotation.y = dir > 0 ? 0 : Math.PI; });
    // dinheiro: no cofre só na parte 1; buraco no piso só na parte 2; sacos no quarto só na parte 2
    this.dinheiroCofre.visible = parte === 1; this.buracoCofre.visible = parte === 2; this.tampaCofre.visible = parte === 1;
    this.dinheiroCorte.visible = parte === 1; this.sacosQuarto.visible = parte === 2 && s.id === "3";
    (this.faisca.material as THREE.MeshBasicMaterial).opacity = parte === 2 && s.id === "1" ? 0.5 + 0.5 * Math.abs(Math.sin(t * 37)) : 0;
    this.digital.visible = parte === 2 && s.id === "13";
    if (this.digital.visible) (this.digital.material as THREE.MeshBasicMaterial).opacity = clamp01((t - (W2.dedo - 0.2)) / 0.5);

    const c = keyed(s.cam, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look);
    if (s.lugar === "tunel") cam.position.y += 0.015 * Math.sin(t * 5.3); // leve balanço de quem anda abaixado
    cam.fov = c.fov; cam.near = 0.05; cam.far = 2500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const focus = V(...c.look);

    const c0 = keyed(s.cam, s.a), fw = V(c0.look[0] - c0.pos[0], 0, c0.look[2] - c0.pos[2]).normalize(), right = V(-fw.z, 0, fw.x);
    const interior = s.lugar === "tunel" || s.lugar === "cofre" || s.lugar === "quarto";
    const az = THREE.MathUtils.degToRad(interior ? 150 : s.lugar === "corte" ? 40 : L.az), el = THREE.MathUtils.degToRad(interior ? 65 : s.lugar === "corte" ? 50 : L.el);
    const sunDir = fw.clone().multiplyScalar(Math.cos(az)).addScaledVector(right, Math.sin(az)).multiplyScalar(Math.cos(el)).add(V(0, Math.sin(el), 0)).normalize();
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = s.lugar === "rua" ? 60 : s.lugar === "corte" ? 70 : s.lugar === "estrada" ? 40 : 8;
    this.sun.position.copy(focus).addScaledVector(sunDir, 200); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 500; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    // no corte, a terra da frente não pode fazer sombra no próprio corte: luz vinda da frente (az 40) resolve
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((d) => THREE.MathUtils.degToRad(d)); su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position); this.sky.visible = !interior;
    this.clouds.forEach((m, i) => { const a = (i / 10) * Math.PI * 2 + 0.5, d = 900; m.position.set(cam.position.x + Math.cos(a) * d, 160 + (i % 4) * 40, cam.position.z + Math.sin(a) * d); const w = 260 + (i % 4) * 60; m.scale.set(w, w / 2, 1); m.lookAt(cam.position.x, m.position.y, cam.position.z); m.visible = !interior; });
    if (s.lugar === "tunel") { untone("#2a1a10", this.fog.color); this.fog.near = 6; this.fog.far = 60; }
    else if (interior) { untone("#3a3a40", this.fog.color); this.fog.near = 20; this.fog.far = 80; }
    else { untone(L.fog, this.fog.color); this.fog.near = 80; this.fog.far = 700; }
    scene.fog = this.fog; scene.background = interior ? new THREE.Color("#141217") : null;

    // ---- elenco ----
    const camInfo = { pos: cam.position, right: V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), sun: sunDir };
    begin(luz, camInfo);
    const st: Stage = { places: [], fx: [] };
    this.stage(t, parte, s, camInfo, st);
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++), [w, h, q] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, q, p.draw);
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

  private stage(t: number, parte: 1 | 2, s: Shot, cam: { pos: THREE.Vector3; right: THREE.Vector3; sun: THREE.Vector3 }, out: Stage) {
    const lead = 2 / FPS, id = s.id;
    const p = (i: number, o: Outfit, key: string, x: number, y: number, z: number, expr: Expr, extra: object = {}, sc = 1) => {
      out.places.push(person(cam, { i, o, okey: key }, x, y, z, { side: false, mirror: false }, { expr, mode: "stand", blink: lidAt(t, i), ...extra }, { expr }, sc));
      blob(out, x, y, z, sc);
    };
    if (s.lugar === "rua") {
      // vizinhos passando na calçada da casa, sem olhar
      for (let i = 0; i < 5; i++) { const x = RUA[0] + CASA_X - 20 + ((t * 1.3 + i * 9) % 40); p(100 + i, VIZINHO[i % 3], `viz${i % 3}`, x, 0.15, 12.5 + (i % 2) * 1.6, i % 2 ? "whistle" : "neutral", { look: 1 }); }
      if (parte === 2 && id === "8") { // as três visitas à porta da casa
        const quem: [number, Outfit, string][] = [[W2.pm, PM, "pm"], [W2.energia, ELETRICISTA, "elet"], [W2.vigilancia, FISCAL, "fisc"]];
        quem.forEach(([tq, o, k], i) => { if (t > tq - 0.6 && t < tq + 2.6) p(110 + i, o, k, RUA[0] + CASA_X - 2.45 + i * 0.05, 0.15, 20.9, t > W2.ninguem - lead ? "smile" : "neutral", { look: 0 }); });
        p(115, CAVADOR[0], "dono", RUA[0] + CASA_X - 1.35, 0.15, 21.25, t > W2.ninguem - lead ? "smug" : "smile", { look: -1 });
      }
      if (parte === 2 && (id === "4" || id === "11")) for (let i = 0; i < 4; i++) p(120 + i, BANCARIO[i % 2], `banc${i % 2}`, RUA[0] + BC_X - 6 + i * 3.6, 0.15, -21, "neutral");
    }
    if (s.lugar === "quarto") {
      if (parte === 1) p(130, CAVADOR[0], "cav0", QUARTO[0] - 0.2, 0, -1.2, t > W1.pa - lead ? "stern" : "suspicious", { look: 1 });
      else if (id === "3") { p(131, CAVADOR[1], "cav1", QUARTO[0] - 0.7, 0, 1.6, "grin"); p(132, CAVADOR[2], "cav2", QUARTO[0] + 0.5, 0, 1.75, "laugh"); }
    }
    if (s.lugar === "tunel") {
      const ox = TUNEL[0];
      if (parte === 1 && id === "7") for (let i = 0; i < 3; i++) p(140 + i, CAVADOR[i % 3], `cav${i}`, ox + 30 + i * 6, 0, (i % 2 ? 0.35 : -0.35), "stern", { look: i % 2 ? -1 : 1 }, 0.92);
      if (parte === 1 && id === "12") for (let i = 0; i < 3; i++) p(143 + i, CAVADOR[i % 3], `cav${i}`, ox + 1.6 + i * 1.1, 0, (i - 1) * 0.4, t > W1.semana - lead ? "smug" : "suspicious", { look: 0 }, 0.92);
      if (parte === 2 && id === "1") p(146, CAVADOR[2], "cav2", ox + 0.15, 0, 0.3, "stern", {}, 0.92);
      if (parte === 2 && id === "2") for (let i = 0; i < 6; i++) p(150 + i, CAVADOR[i % 3], `cav${i % 3}`, ox + 14 + i * 4.5, 0, (i % 2 ? 0.3 : -0.3), i % 3 ? "grin" : "stern", { look: -1, wave: 0.4 + 0.3 * Math.sin(t * 6 + i) }, 0.92);
      if (parte === 2 && id === "6") for (let i = 0; i < 2; i++) p(160 + i, PF, "pf", ox + 6 - i * 1.6 + (t - 18.2) * 2.38, 0, (i ? 0.3 : 0.36), "suspicious", { look: -1 }, 0.92);
    }
    if (s.lugar === "cofre") {
      if (parte === 2 && id === "5") for (let i = 0; i < 3; i++) p(170 + i, BANCARIO[i % 2], `banc${i % 2}`, COFRE[0] + [-2.7, 2.4, 1.5][i], 0, [1.3, 1.7, 3.4][i], t > W2.buraco - lead ? (i % 2 ? "shock" : "nervous") : "neutral", { look: 0 });
      if (parte === 2 && id === "12") for (let i = 0; i < 2; i++) p(175 + i, PF, "pf", COFRE[0] + (i ? 2.2 : -2.3), 0, i ? 2.6 : 3.0, "stern");
    }
    if (s.lugar === "estrada") {
      p(180, PRF, "prf", ESTRADA[0] + 7.2, 0, 3.0, t > W2.tres - lead ? "shock" : "suspicious", { look: -1 });
      p(181, PRF, "prf", ESTRADA[0] - 16, 0, 4.6, "stern", { look: 1 });
      p(182, CAVADOR[1], "mot", ESTRADA[0] + 9.5, 0, 2.6, t > W2.tres - lead ? "nervous" : "whistle", { look: -1 });
    }
    if (s.lugar === "corte") {
      // cavadores dentro do túnel em corte (pequenos), e no fim (parte 1, plano 10) olhando para cima
      const ox = CORTE_O[0], y = -PROF - 0.9;
      const n = id === "6" || id === "1b" ? 4 : 2;
      for (let i = 0; i < n; i++) p(190 + i, CAVADOR[i % 3], `cav${i % 3}`, ox + (id === "10" || id === "13" || id === "14" ? -14 + i * 1.4 : 10 + i * 14), y, -1.1, id === "10" ? "suspicious" : "stern", { look: 1 }, 0.9);
      if (id === "6") for (let i = 0; i < 3; i++) out.fx.push({ key: `puff${(Math.round(((t * 0.8 + i * 0.3) % 1) * 30)) / 30}`, cw: 300, ch: 300, draw: (pp) => fxPuff(pp, Math.round(((t * 0.8 + i * 0.3) % 1) * 30) / 30), x: ox + 6 + i * 14, y: y + 0.6, z: -0.6, w: 1.4, h: 1.4, soft: true });
    }
  }
}
