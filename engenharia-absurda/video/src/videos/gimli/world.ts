// 004 — mundo: o céu com mar de nuvens 3D (a câmera atravessa uma nuvem para trocar de cena), o 767, o pátio com o
// caminhão-tanque, a cabine e o autódromo de Gimli (pista com guard-rail, carrinhos, plateia).
// Lições da bíblia: cascas em DoubleSide, teto sem sombra, nada coplanar, câmera longe de arestas finas.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "./build";
import { ctex, planksHD, stoneHD, grassHD, cloudHD } from "./paint";
import { LIGHTS, LOOK } from "./lights";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, Stage, begin, person, blob, lidAt, hh } from "./atores";
import { Expr, Outfit } from "../../lib/toon";
import { tremor } from "../../lib/montagem";
import { FPS, W, LEAD, PATIO, CABINE, PISTA, REL, CAMS, keyedCam, shotAt, aviao, clamp01, F, V3 } from "./story";

const BRANCO = "#f4f2ec", VERMELHO = "#c8343a", CINZA = "#9aa0aa";
const cyl = (r0: number, r1: number, h: number, a: THREE.Vector3, b: THREE.Vector3, seg = 16) => {
  const g = new THREE.CylinderGeometry(r1, r0, h, seg); g.translate(0, h / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())); g.translate(a.x, a.y, a.z);
  return g;
};
const asfaltoTex = () => ctex("asfalto", 1024, 1024, (g, r) => {
  g.fillStyle = "#55565c"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 4000; i++) { g.fillStyle = r() > 0.5 ? "rgba(255,255,255,.05)" : "rgba(0,0,0,.07)"; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 3, 2 + r() * 3); }
  for (let i = 0; i < 12; i++) { g.strokeStyle = "rgba(20,18,23,.25)"; g.lineWidth = 3; g.beginPath(); let x = r() * 1024, y = r() * 1024; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 120; y += (r() - 0.5) * 120; g.lineTo(x, y); } g.stroke(); }
});
const painelTex = (ligado: boolean) => ctex("painel767" + ligado, 1024, 256, (g) => {
  g.fillStyle = "#2a2d34"; g.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 6; i++) {
    const x = 40 + i * 165; g.fillStyle = ligado ? "#0b1a2c" : "#050507"; g.fillRect(x, 40, 140, 140);
    g.strokeStyle = "#141217"; g.lineWidth = 8; g.strokeRect(x, 40, 140, 140);
    if (ligado) { g.strokeStyle = i % 2 ? "#5dff9a" : "#ffd36a"; g.lineWidth = 5; g.beginPath(); g.arc(x + 70, 110, 45, Math.PI * 0.8, Math.PI * (0.8 + 1.4 * ((i * 37) % 10) / 10)); g.stroke(); g.fillStyle = "#8fd0ff"; g.fillRect(x + 20, 150, 100, 8); }
  }
});
const placaTex = (txt: string, fundo: string) => ctex("placa" + txt, 512, 128, (g) => {
  g.fillStyle = fundo; g.fillRect(0, 0, 512, 128); g.strokeStyle = "#141217"; g.lineWidth = 10; g.strokeRect(5, 5, 502, 118);
  g.fillStyle = "#ffffff"; g.font = "bold 64px Montserrat, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, 256, 68);
});

// ---------------- elenco ----------------
const COMANDANTE: Outfit = { jacket: "#1f2a44", pants: "#1f2a44", boots: "#141217", hat: "cap", cap: "#1f2a44", moustache: "#5a3b2a", buttons: "#e8c45a" };
const COPILOTO: Outfit = { jacket: "#1f2a44", pants: "#1f2a44", boots: "#141217", hat: "cap", cap: "#1f2a44", buttons: "#e8c45a" };
const FRENTISTA: Outfit = { jacket: "#e07a2a", pants: "#3b3f52", boots: "#3a2a20", hat: "cap", cap: "#3b3f52" };
const PUBLICO: Outfit[] = [
  { jacket: "#d9534f", pants: "#3b3f52", boots: "#3a2a20", hat: "hair", hair: "#5a3b2a" },
  { jacket: "#5bc0de", pants: "#2b2f3d", boots: "#3a2a20", hat: "cap", cap: "#f0ad4e" },
  { jacket: "#f2efe6", pants: "#45403a", boots: "#3a2a20", hat: "hair", hair: "#b07a3a", dress: "#5cb85c" },
  { jacket: "#f0ad4e", pants: "#2b2f3d", boots: "#141217", hat: "hair", hair: "#1e1a18" },
];
const KART: Outfit = { jacket: "#c8343a", pants: "#2b2f3d", boots: "#141217", hat: "cap", cap: "#ffffff" };

export class World {
  root = new THREE.Group();
  private aviao = new THREE.Group(); private nuvens = new THREE.Group(); private lugares: Record<string, THREE.Group> = {};
  private painel!: THREE.Mesh; private texOn!: THREE.Texture; private texOff!: THREE.Texture;
  private pool = new Pool(); private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial; private fog = new THREE.Fog("#b8d0ec", 60, 900);
  private longe: THREE.Mesh[] = [];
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
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(3000, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6); this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    // nuvens pintadas no horizonte (todas as cenas externas)
    const maps = [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud));
    for (let i = 0; i < 14; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: maps[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      m.layers.set(NOINK); this.longe.push(m); R.add(m);
    }

    // ---- mar de nuvens 3D (céu): bolhas brancas com contorno; a câmera atravessa uma no fim do plano 1 ----
    const nb = new Batch();
    const nuvemM = lam("nuvem3d", () => ({ color: "#ffffff" }));
    for (let i = 0; i < 150; i++) {
      const cx = (hh(i, 1) - 0.5) * 900, cz = (hh(i, 2) - 0.5) * 900 - 100, cy = -48 - hh(i, 3) * 14, s = 9 + hh(i, 4) * 16;
      for (let k = 0; k < 5; k++) {
        const g = new THREE.SphereGeometry(s * (0.6 + 0.5 * hh(i * 7 + k, 5)), 14, 10); g.scale(1, 0.62, 1);
        g.translate(cx + (hh(i * 7 + k, 6) - 0.5) * s * 2.2, cy + hh(i * 7 + k, 7) * s * 0.35, cz + (hh(i * 7 + k, 8) - 0.5) * s * 2.2);
        nb.add(g, nuvemM);
      }
    }
    nb.build(this.nuvens); R.add(this.nuvens);

    // ---- o 767 (nariz para +x), genérico branco e vermelho ----
    const ab = new Batch();
    const branco = lam("aviaoBranco", () => ({ color: BRANCO, side: THREE.DoubleSide }));
    const vermelho = lam("aviaoVermelho", () => ({ color: VERMELHO, side: THREE.DoubleSide }));
    const cinza = lam("aviaoCinza", () => ({ color: CINZA, side: THREE.DoubleSide }));
    const vidro = lam("aviaoVidro", () => ({ color: "#1f2a44" }));
    const perfil: THREE.Vector2[] = [];
    for (let i = 0; i <= 40; i++) { // raio ao longo do comprimento (x de −24 a +24)
      const u = i / 40, x = -24 + 48 * u;
      const r = u < 0.12 ? 2.6 * Math.sqrt(u / 0.12) * (0.25 + 0.75 * u / 0.12) : u > 0.86 ? 2.6 * Math.sqrt(Math.max(0, (1 - u) / 0.14)) : 2.6;
      perfil.push(new THREE.Vector2(Math.max(0.05, r * (u < 0.12 ? 0.55 + 0.45 * (u / 0.12) : 1)), x));
    }
    const fus = new THREE.LatheGeometry(perfil, 40); fus.rotateZ(-Math.PI / 2); // eixo y → x
    ab.add(fus, branco);
    ab.add(boxGeo(V(-20, -0.35, 2.48), V(19.5, 0.15, 2.62)), vermelho);   // faixa lateral
    ab.add(boxGeo(V(-20, -0.35, -2.62), V(19.5, 0.15, -2.48)), vermelho);
    for (let x = -17; x <= 16; x += 1.15) for (const s of [-1, 1]) ab.add(boxGeo(V(x - 0.18, 0.55, s * 2.56 - 0.07), V(x + 0.18, 0.95, s * 2.56 + 0.07)), vidro); // janelas
    ab.add(boxGeo(V(21.2, 0.6, -1.0), V(22.3, 1.15, 1.0)), vidro);       // para-brisa
    const asa = (s: number) => { // asa enflechada: quatro cantos
      const g = new THREE.BufferGeometry(), raiz = [V(4, -1.2, 0), V(-4, -1.2, 0)], ponta = [V(-6, -0.4, s * 24), V(-9, -0.4, s * 24)];
      const p = [raiz[0], raiz[1], ponta[1], raiz[0], ponta[1], ponta[0]];
      const top = p.map((q) => q.clone()), bot = p.map((q) => q.clone().add(V(0, -0.35, 0)));
      const all = s > 0 ? [...top, ...bot.reverse()] : [...top.reverse(), ...bot];
      g.setAttribute("position", new THREE.Float32BufferAttribute(all.flatMap((q) => [q.x, q.y, q.z]), 3)); g.computeVertexNormals();
      return g;
    };
    for (const s of [-1, 1]) {
      ab.add(asa(s), cinza);
      ab.add(cyl(1.15, 1.05, 4.6, V(4.6, -2.6, s * 8.5), V(0, -2.6, s * 8.5), 20), branco); // motor
      ab.add(cyl(0.95, 0.95, 0.1, V(4.62, -2.6, s * 8.5), V(4.72, -2.6, s * 8.5), 20), vidro); // boca do motor
      ab.add(boxGeo(V(0.5, -2.0, s * 8.5 - 0.18), V(3.2, -1.3, s * 8.5 + 0.18)), cinza);     // pilone
      // estabilizador horizontal
      const g = new THREE.BufferGeometry(), q = [V(-17, 0.8, 0), V(-21.5, 0.8, 0), V(-23.5, 1.1, s * 9), V(-21.5, 1.1, s * 9)];
      const tri = [q[0], q[1], q[2], q[0], q[2], q[3]];
      g.setAttribute("position", new THREE.Float32BufferAttribute((s > 0 ? tri : tri.reverse()).flatMap((p) => [p.x, p.y, p.z]), 3)); g.computeVertexNormals();
      ab.add(g, cinza);
    }
    { // leme (deriva) vermelho
      const g = new THREE.BufferGeometry(), q = [V(-15, 2.2, 0), V(-23.6, 2.2, 0), V(-24.6, 11, 0), V(-20.5, 11, 0)];
      const t1 = [q[0], q[1], q[2], q[0], q[2], q[3]], t2 = [...t1].reverse();
      g.setAttribute("position", new THREE.Float32BufferAttribute([...t1, ...t2].flatMap((p) => [p.x, p.y + 0, p.z]), 3)); g.computeVertexNormals();
      ab.add(g, vermelho);
    }
    // trem de pouso (só em solo; ver update)
    ab.build(this.aviao);
    const trem = new THREE.Group(), tb = new Batch(), pneu = lam("pneu", () => ({ color: "#1d1d24" }));
    for (const [x, z] of [[-2, -3.2], [-2, 3.2]]) { tb.add(boxGeo(V(x - 0.15, -4.2, z - 0.15), V(x + 0.15, -2.4, z + 0.15)), cinza); tb.add(cyl(0.7, 0.7, 1.2, V(x, -4.0, z - 0.6), V(x, -4.0, z + 0.6), 18), pneu); }
    tb.build(trem); trem.name = "trem"; this.aviao.add(trem);
    R.add(this.aviao);

    // ---- pátio do aeroporto (1983) ----
    const pa = new THREE.Group(), pb = new Batch(), [px, , pz] = PATIO;
    const concreto = lam("concretoPatio", () => ({ map: stoneHD("concretoPatio", ["#b8b6b0", "#b0aea8", "#c0beb8", "#a9a7a1"], "#8f8d87") }));
    pb.add(boxGeo(V(px - 300, -0.2, pz - 300), V(px + 300, 0, pz + 300), 30), concreto);
    // terminal ao fundo
    const terminal = lam("terminal", () => ({ color: "#d8d2c4" }));
    pb.add(boxGeo(V(px - 120, 0, pz - 90), V(px + 120, 14, pz - 60)), terminal);
    for (let x = -110; x <= 110; x += 8) pb.add(boxGeo(V(px + x - 2.6, 5, pz - 59.95), V(px + x + 2.6, 11, pz - 59.9)), lam("vidroTerminal", () => ({ color: "#5b7ea6" })));
    // caminhão-tanque: cabine + tanque + mangueira até a asa
    const amarelo = lam("tanqueAmarelo", () => ({ color: "#e8b830", side: THREE.DoubleSide }));
    const tx = px + 10, tz = pz + 16;
    pb.add(boxGeo(V(tx + 4, 0.6, tz - 1.3), V(tx + 7, 3.4, tz + 1.3)), lam("cabineCaminhao", () => ({ color: "#d9534f" })));
    pb.add(cyl(1.4, 1.4, 8, V(tx - 4.5, 2.4, tz), V(tx + 3.6, 2.4, tz), 24), amarelo);
    for (const [x, z] of [[-3, -1.2], [-3, 1.2], [5.5, -1.2], [5.5, 1.2]]) pb.add(cyl(0.6, 0.6, 0.4, V(tx + x, 0.6, tz + z - 0.2), V(tx + x, 0.6, tz + z + 0.2), 14), pneu);
    const mang = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(tx - 4.5, 1.6, tz), V(tx - 6, 0.3, tz - 3), V(px + 1, 0.4, pz + 6), V(px + 0.5, 2.6, pz + 9)]), 40, 0.12, 8, false);
    pb.add(mang, pneu);
    pb.build(pa); this.lugares.patio = pa; R.add(pa);

    // ---- cabine (vista de frente para os pilotos) ----
    const cab = new THREE.Group(), cb = new Batch(), tb2 = new Batch(), [cx0, , cz0] = CABINE;
    const forro = lam("forroCabine", () => ({ color: "#c9c4b8", side: THREE.DoubleSide }));
    cb.add(boxGeo(V(cx0 - 1.6, 0, cz0 - 2.4), V(cx0 + 1.6, 0.05, cz0 + 2.4)), lam("pisoCabine", () => ({ color: "#4a4d56" })));
    cb.add(boxGeo(V(cx0 - 1.6, 0, cz0 - 2.0), V(cx0 + 1.6, 2.4, cz0 - 1.9)), forro);                 // parede de trás
    for (const s of [-1, 1]) cb.add(boxGeo(V(cx0 + s * 1.6 - 0.05, 0, cz0 - 2.0), V(cx0 + s * 1.6 + 0.05, 2.4, cz0 + 2.4)), forro);
    tb2.add(boxGeo(V(cx0 - 1.7, 2.35, cz0 - 2.1), V(cx0 + 1.7, 2.5, cz0 + 2.4)), forro);
    for (const s of [-1, 1]) { // poltronas
      cb.add(boxGeo(V(cx0 + s * 0.45 - 0.32, 0.4, cz0 - 1.2), V(cx0 + s * 0.45 + 0.32, 0.55, cz0 - 0.6)), lam("poltrona", () => ({ color: "#3b4a6b" })));
      cb.add(boxGeo(V(cx0 + s * 0.45 - 0.32, 0.55, cz0 - 1.25), V(cx0 + s * 0.45 + 0.32, 1.55, cz0 - 1.1)), lam("poltrona", () => ({ color: "#3b4a6b" })));
    }
    // janelas laterais com céu
    const ceuJ = ctex("ceuJanela", 256, 256, (g) => { const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#5e93d9"); gr.addColorStop(1, "#dbe8f7"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
    for (const s of [-1, 1]) { const j = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.6), new THREE.MeshBasicMaterial({ map: ceuJ, fog: false })); j.position.set(cx0 + s * 1.54, 1.45, cz0 - 0.4); j.rotation.y = -s * Math.PI / 2; j.layers.set(NOINK); cab.add(j); }
    // painel em primeiro plano (entre a câmera e os pilotos), telas que apagam
    cb.add(boxGeo(V(cx0 - 1.5, 0, cz0 + 0.9), V(cx0 + 1.5, 0.95, cz0 + 1.05)), lam("painelCorpo", () => ({ color: "#2a2d34" })));
    this.texOn = painelTex(true); this.texOff = painelTex(false);
    this.painel = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.7), new THREE.MeshBasicMaterial({ map: this.texOn, fog: false }));
    this.painel.position.set(cx0, 0.6, cz0 + 0.89); this.painel.rotation.y = Math.PI; this.painel.layers.set(NOINK); cab.add(this.painel);
    cb.build(cab); const teto = new THREE.Group(); tb2.build(teto); teto.traverse((o) => { o.castShadow = false; }); cab.add(teto);
    this.lugares.cabine = cab; R.add(cab);

    // ---- Gimli: a pista virou autódromo ----
    const pi = new THREE.Group(), gb = new Batch(), [gx, , gz] = PISTA;
    const asfalto = lam("asfaltoPista", () => ({ map: asfaltoTex() }));
    const grama = lam("gramaGimli", () => ({ map: grassHD() }));
    gb.add(boxGeo(V(gx - 900, -0.3, gz - 600), V(gx + 900, -0.05, gz + 600), 60), grama);
    gb.add(boxGeo(V(gx - 900, -0.05, gz - 23), V(gx + 900, 0, gz + 23), 40), asfalto);
    const faixa = lam("faixaBranca", () => ({ color: "#f2f0e8" }));
    for (let x = -880; x <= 880; x += 30) for (const zz of [-18, 18]) gb.add(boxGeo(V(gx + x, 0, gz + zz - 0.25), V(gx + x + 14, 0.02, gz + zz + 0.25)), faixa);
    // guard-rail no meio da pista (o nariz do avião arrasta ao lado dele)
    const metal = lam("guardrail", () => ({ color: "#c9ccd6" }));
    gb.add(boxGeo(V(gx - 400, 0.45, gz - 0.12), V(gx + 260, 0.85, gz + 0.12)), metal);
    for (let x = -400; x <= 260; x += 4) gb.add(boxGeo(V(gx + x - 0.08, 0, gz - 0.08), V(gx + x + 0.08, 0.6, gz + 0.08)), metal);
    // arquibancada e barracas da corrida (lado −z)
    const madeira = lam("arquibancada", () => ({ map: planksHD(), color: "#b08a5a" }));
    for (let k = 0; k < 4; k++) gb.add(boxGeo(V(gx + 120, k * 0.8, gz - 34 - k * 1.6), V(gx + 260, k * 0.8 + 0.8, gz - 32.4 - k * 1.6)), madeira);
    for (let i = 0; i < 6; i++) { const bx = gx + 60 + i * 26; gb.add(boxGeo(V(bx - 4, 0, gz - 52), V(bx + 4, 3.2, gz - 46)), lam("barraca" + (i % 3), () => ({ color: ["#d9534f", "#5bc0de", "#f0ad4e"][i % 3] }))); }
    // carrinhos (karts) na pista, mais à frente
    for (let i = 0; i < 6; i++) {
      const kx = gx + 196 + (i % 3) * 7, kz = gz + 6 + Math.floor(i / 3) * 6 - 9;
      gb.add(boxGeo(V(kx - 1.0, 0.25, kz - 0.6), V(kx + 1.0, 0.55, kz + 0.6)), lam("kart" + (i % 3), () => ({ color: ["#c8343a", "#2f5f8a", "#e8b830"][i % 3] })));
      for (const [dx, dz] of [[-0.7, -0.6], [0.7, -0.6], [-0.7, 0.6], [0.7, 0.6]]) gb.add(cyl(0.25, 0.25, 0.2, V(kx + dx, 0.25, kz + dz - 0.1), V(kx + dx, 0.25, kz + dz + 0.1), 12), pneu);
    }
    const placa = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.5), new THREE.MeshBasicMaterial({ map: placaTex("GIMLI RACEWAY", "#2f6f4f"), fog: false }));
    placa.position.set(gx + 200, 7, gz - 56); placa.layers.set(NOINK); pi.add(placa);
    gb.add(boxGeo(V(gx + 192.5, 0, gz - 56.3), V(gx + 193.2, 5.3, gz - 55.8)), metal); gb.add(boxGeo(V(gx + 206.8, 0, gz - 56.3), V(gx + 207.5, 5.3, gz - 55.8)), metal);
    gb.build(pi); this.lugares.pista = pi; R.add(pi);

    R.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    this.nuvens.traverse((o) => { o.receiveShadow = false; });
    this.sky.castShadow = false;
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotAt(f), L = LIGHTS.day, K = LOOK.day;
    // lugares visíveis
    this.nuvens.visible = s.lugar === "ceu";
    this.lugares.patio.visible = s.lugar === "patio";
    this.lugares.cabine.visible = s.lugar === "cabine";
    this.lugares.pista.visible = s.lugar === "pista" || s.id === 7;
    // o avião
    let av = aviao(t, f);
    if (s.id === 6) av = { pos: [PISTA[0] - 250 + (t - 36.3) * 80, 95, PISTA[2] + 20], yaw: 0, roll: 0, pitch: -0.04, motor: 0, onde: "pista" }; // a sombra passa
    this.aviao.visible = s.lugar !== "cabine";
    this.aviao.position.set(...av.pos); this.aviao.rotation.set(av.roll, av.yaw, av.pitch, "YXZ");
    this.aviao.rotation.order = "YZX"; this.aviao.rotation.set(av.roll, av.yaw, av.pitch);
    (this.aviao.getObjectByName("trem") as THREE.Object3D).visible = s.lugar === "patio" || s.id >= 7;
    if (s.lugar === "patio") this.aviao.position.y = 4.4;
    if (s.id === 8 || s.id === 9) this.aviao.position.y += 4.4;
    this.aviao.updateMatrixWorld(true);
    // painel: apaga em "o painel apagou"
    (this.painel.material as THREE.MeshBasicMaterial).map = t > W.painel - LEAD / FPS ? this.texOff : this.texOn;

    // câmera: relativa ao avião (1, 4, 7) ou fixa no mundo
    let c: { pos: V3; look: V3; fov: number; roll: number };
    if (REL[s.id]) {
      const r = keyedCam(REL[s.id], f), o = av.pos;
      c = { ...r, pos: [o[0] + r.pos[0], o[1] + r.pos[1], o[2] + r.pos[2]], look: [o[0] + r.look[0], o[1] + r.look[1], o[2] + r.look[2]] };
      if (s.id === 4) c = { ...r, pos: [r.pos[0], r.pos[1], r.pos[2]], look: [av.pos[0], av.pos[1], av.pos[2]] }; // câmera parada, o avião passa
    } else c = keyedCam(CAMS[s.id], f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    if (s.id === 5) { const tr = tremor(f, F(W.painel) - LEAD, 0.03, 3, 8); cam.position.x += tr.dx; cam.position.y += tr.dy; cam.rotateZ(tr.roll); }
    if (s.id === 8) { const tr = tremor(f, F(48.4), 0.12, 3, 9); cam.position.x += tr.dx; cam.position.y += tr.dy; }
    cam.fov = c.fov; cam.near = 0.05; cam.far = 4000; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const focus = V(...c.look);

    // sol relativo à câmera de abertura do plano
    const c0 = REL[s.id] ? c : keyedCam(CAMS[s.id], s.a);
    const fw = V(c0.look[0] - c0.pos[0], 0, c0.look[2] - c0.pos[2]).normalize(), right = V(-fw.z, 0, fw.x);
    const az = THREE.MathUtils.degToRad(s.lugar === "cabine" ? 160 : L.az), el = THREE.MathUtils.degToRad(s.lugar === "cabine" ? 60 : L.el);
    const sunDir = fw.clone().multiplyScalar(Math.cos(az)).addScaledVector(right, Math.sin(az)).multiplyScalar(Math.cos(el)).add(V(0, Math.sin(el), 0)).normalize();
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = s.lugar === "cabine" ? 4 : s.id === 6 ? 160 : 60;
    const alvo = s.id === 6 ? V(PISTA[0] + 40, 0, PISTA[2]) : focus;
    this.sun.position.copy(alvo).addScaledVector(sunDir, 400); this.sun.target.position.copy(alvo);
    const sc = this.sun.shadow.camera; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 900; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((d) => THREE.MathUtils.degToRad(d)); su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    for (let i = 0; i < this.longe.length; i++) {
      const m = this.longe[i], a = (i / this.longe.length) * Math.PI * 2 + 0.3, d = 1400 + (i % 3) * 200, w = 380 + (i % 4) * 90;
      m.position.set(cam.position.x + Math.cos(a) * d, (s.lugar === "ceu" ? -80 : 160) + (i % 4) * 40, cam.position.z + Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.lookAt(cam.position.x, m.position.y, cam.position.z); m.visible = s.lugar !== "cabine";
    }
    // névoa: no céu, branca e densa quando a câmera entra na nuvem (fim do 1) e ao abrir o pátio (início do 2)
    untone(L.fog, this.fog.color); this.fog.near = 120; this.fog.far = 1600;
    if (s.id === 1) { const k = clamp01((cam.position.y - av.pos[1] + 30) / -14); if (k > 0) { untone("#ffffff", this.fog.color); this.fog.near = 2 + 100 * (1 - k); this.fog.far = 6 + 1500 * (1 - k); } }
    if (s.id === 2) { const k = 1 - clamp01((f - s.a) / 18); if (k > 0) { untone("#ffffff", this.fog.color); this.fog.near = 2 + 200 * (1 - k); this.fog.far = 10 + 1600 * (1 - k); } }
    scene.fog = s.lugar === "cabine" ? null : this.fog; scene.background = null;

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
    if (id === 2 || id === 3) {
      // o frentista com o papel da conta; o comandante conferindo
      p(1, FRENTISTA, "frent", PATIO[0] + 8, 0, PATIO[2] + 21.5, t > W.libras2 - lead ? "smug" : "neutral", { wave: t > W.conta - lead && t < W.decolaram ? 0.6 : undefined, look: 1 });
      p(2, COMANDANTE, "cmd", PATIO[0] + 5.4, 0, PATIO[2] + 22.2, t > W.decolaram - lead ? "smile" : "neutral", { look: -1 });
    }
    if (id === 5) {
      // os pilotos sentados, de frente; o painel apaga; o comandante fica sereno ("planador"), o copiloto aponta
      const [cx0, , cz0] = CABINE;
      const susto = t > W.painel - lead && t < W.mas;
      p(10, COMANDANTE, "cmd", cx0 - 0.45, 0.35, cz0 - 0.75, susto ? "shock" : t > W.planador - lead ? "smug" : "stern", { look: 0.3 }, "sit");
      p(11, COPILOTO, "cop", cx0 + 0.45, 0.35, cz0 - 0.75, susto ? "nervous" : t > W.gimli - lead ? "grin" : t > W.copiloto - lead ? "suspicious" : "neutral", { look: -0.3, wave: t > W.copiloto - lead ? 0.8 : undefined }, "sit");
    }
    if (id === 6 || id === 8 || id === 9) {
      // plateia na arquibancada e na grade; no plano 6 olham para cima (a sombra); no 8, susto e depois alívio
      for (let i = 0; i < 40; i++) {
        const k = i % 20, fila = Math.floor(i / 20), x = PISTA[0] + 124 + k * 6.8 + (hh(i, 2) - 0.5) * 2, z = PISTA[2] - 33.6 - fila * 1.6, y = 0.8 + fila * 0.8;
        const ex: Expr = id === 6 ? (t > W.corrida - 0.6 ? (i % 2 ? "shock" : "nervous") : i % 3 ? "smile" : "grin") : id === 8 ? (t > W.vivo - 0.4 ? (i % 2 ? "laugh" : "relief_open") : "shock") : i % 2 ? "laugh" : "grin";
        p(20 + i, PUBLICO[i % 4], `pub${i % 4}`, x, y, z, ex, { wave: (id === 9 || (id === 8 && t > W.vivo - 0.4)) && i % 3 !== 2 ? 0.5 + 0.5 * Math.sin(t * 7 + i) : undefined, look: 0 });
      }
      // pilotos de kart ao lado dos carrinhos
      for (let i = 0; i < 4; i++) p(70 + i, KART, "kart", PISTA[0] + 194 + i * 7, 0, PISTA[2] - 12, id === 8 && t < W.vivo ? "shock" : "relief_open", { look: -1 });
      if (id === 9) { // passageiros e pilotos saindo
        p(80, COMANDANTE, "cmd", PISTA[0] + 150, 0, PISTA[2] + 14, "smile", { wave: 0.6 });
        p(81, COPILOTO, "cop", PISTA[0] + 154, 0, PISTA[2] + 15, "grin");
        for (let i = 0; i < 6; i++) p(82 + i, PUBLICO[(i + 1) % 4], `pass${i % 4}`, PISTA[0] + 158 + i * 3, 0, PISTA[2] + 16 + (i % 2), i % 2 ? "relief_open" : "laugh");
      }
    }
  }
}
