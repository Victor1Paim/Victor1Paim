// 002 — mundo: rua de Indianápolis (1930) com a central da Indiana Bell sobre rolos, e o escritório das telefonistas
// (montado longe, em SALA, com a rua pintada deslizando na janela). update(f) posa tudo a partir do quadro.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, house } from "./build";
import { ctex, planksHD, beamHD, stoneHD, cobbleHD, facadeHD, cloudHD } from "./paint";
import { LIGHTS, LOOK } from "./lights";
import { TONE, CHAR, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, Stage, begin, person, blob, lidAt, viewOf, hh } from "./atores";
import { Expr, Outfit, INK } from "../../lib/toon";
import { ELENCO } from "../../lib/elenco";
import { FPS, W, LEAD, SALA, shotAt, camAt, pose, progresso, clamp01 } from "./story";

const cast = (id: string) => ELENCO.find((c) => c.id === id)!;
const BW = 28, BD = 20, BH = 30, LIFT = 0.6; // prédio: largura (x), profundidade (z), altura; erguido sobre os rolos

// ---------------- texturas pintadas ----------------
const placaTex = () => ctex("placaIB", 1024, 160, (g) => {
  g.fillStyle = "#1f2a44"; g.fillRect(0, 0, 1024, 160);
  g.strokeStyle = "#e8c45a"; g.lineWidth = 10; g.strokeRect(10, 10, 1004, 140);
  g.fillStyle = "#e8c45a"; g.font = "bold 92px serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("INDIANA BELL", 512, 84);
});
/** a rua vista da janela do escritório (rola na textura quando o prédio anda) */
const ruaJanelaTex = () => {
  const t = ctex("ruaJanela", 2048, 512, (g, r) => {
    const ceu = g.createLinearGradient(0, 0, 0, 300); ceu.addColorStop(0, "#7fb2e8"); ceu.addColorStop(1, "#cfe2f5");
    g.fillStyle = ceu; g.fillRect(0, 0, 2048, 512);
    let x = 0;
    while (x < 2048) {
      const w = 140 + r() * 160, h = 180 + r() * 220, cor = ["#b5553a", "#c98a5a", "#8c3b4a", "#d8b48a", "#7a6a5a"][Math.floor(r() * 5)];
      g.fillStyle = cor; g.fillRect(x, 512 - h - 60, w, h);
      g.strokeStyle = "#141217"; g.lineWidth = 6; g.strokeRect(x, 512 - h - 60, w, h);
      g.fillStyle = "#2c3a55";
      for (let yy = 512 - h - 40; yy < 512 - 90; yy += 46) for (let xx = x + 16; xx < x + w - 24; xx += 36) g.fillRect(xx, yy, 18, 26);
      x += w + 8;
    }
    g.fillStyle = "#6e6a66"; g.fillRect(0, 452, 2048, 60);
    g.fillStyle = "#f2e6c8"; for (let xx = 0; xx < 2048; xx += 120) g.fillRect(xx, 478, 60, 8);
  });
  t.wrapS = THREE.RepeatWrapping; return t;
};
const painelTex = () => ctex("painelTel", 512, 256, (g) => {
  g.fillStyle = "#3a2a20"; g.fillRect(0, 0, 512, 256);
  for (let y = 30; y < 230; y += 34) for (let x = 30; x < 490; x += 34) { g.fillStyle = "#141217"; g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); g.fillStyle = "#e8c45a"; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
});

const cyl = (r0: number, r1: number, h: number, a: THREE.Vector3, b: THREE.Vector3, seg = 10) => {
  const g = new THREE.CylinderGeometry(r1, r0, h, seg); g.translate(0, h / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())); g.translate(a.x, a.y, a.z);
  return g;
};
const quadUp = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y: number) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(Array(6).fill([0, 1, 0]).flat(), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
};

// ---------------- elenco ----------------
const TELEFONISTA: Outfit[] = [
  { jacket: "#f2efe6", pants: "#2b2f3d", boots: "#3a2a20", hat: "hair", hair: "#5a3b2a", dress: "#2f5f8a" },
  { jacket: "#f2efe6", pants: "#2b2f3d", boots: "#3a2a20", hat: "hair", hair: "#2a201a", dress: "#8c3b4a" },
  { jacket: "#e8e2d2", pants: "#2b2f3d", boots: "#3a2a20", hat: "hair", hair: "#b07a3a", dress: "#3d6b3a" },
];
const ARQUITETO: Outfit = { jacket: "#4a4a5a", pants: "#2b2b33", boots: "#141217", hat: "felt", cap: "#3a2f2a", moustache: "#3a2a20", buttons: "#d9dde0", build: "stout" };
const OPERARIO: Outfit[] = [
  { jacket: "#3f6fb5", pants: "#3b3f52", boots: "#3a2a20", hat: "cap", cap: "#5a4a3a" },
  { jacket: "#b5653f", pants: "#3b3f52", boots: "#3a2a20", hat: "cap", cap: "#2f5f6a" },
];
const PASSANTE: Outfit[] = [cast("cidadao").o, cast("cidada").o, { ...cast("cidadao").o, jacket: "#5d7a3a" }, { ...cast("cidada").o, dress: "#d9a441" }];

export class World {
  root = new THREE.Group();
  private predio = new THREE.Group(); private teto = new THREE.Group(); private fantasma = new THREE.Group(); private passarela = new THREE.Group();
  private janela!: THREE.Texture;
  private pool = new Pool(); private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial; private fog = new THREE.Fog("#b8d0ec", 40, 420);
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
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6); this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    const maps = [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud));
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.5, d = 560 + (i % 3) * 70;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: maps[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 140 + (i % 4) * 34; m.position.set(Math.cos(a) * d, 110 + (i % 4) * 36, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK); this.clouds.push(m); R.add(m);
    }

    // ---- rua, calçadas, terreno, vizinhança ----
    const b = new Batch();
    const cobble = lam("cobbleHD", () => ({ map: cobbleHD() }));
    const calcada = lam("calcadaHD", () => ({ map: stoneHD("calcadaHD", ["#cfc8bb", "#c6bfb2", "#d6cfc3", "#bdb6a9"], "#9a9384") }));
    const terra = lam("terreno", () => ({ map: stoneHD("terrenoHD", ["#a7a39b", "#9d998f", "#b0aca3", "#96928a"], "#7c786f") }));
    const madeira = lam("beamHD", () => ({ map: beamHD() }));
    b.add(quadUp(-200, 200, 24, 40, 100, 4, 0.0), cobble);                       // rua (eixo x) à frente do prédio
    b.add(quadUp(-200, 200, 20, 24, 100, 1, 0.02), calcada);                     // calçada do lado do prédio
    b.add(quadUp(-200, 200, 40, 44, 100, 1, 0.02), calcada);                     // calçada do outro lado
    b.add(quadUp(-200, 200, -60, 20, 50, 20, 0.01), terra);                      // terreno/lotes
    for (const s of [20, 44]) b.add(boxGeo(V(-200, 0, s - 0.15), V(200, 0.18, s + 0.15), 2), calcada); // meio-fio
    // vizinhança: casas do outro lado da rua (de frente para o prédio) e atrás
    const H: [number, number][] = [[-70, 12], [-56, 16], [-42, 11], [-28, 14], [-14, 18], [0, 12], [14, 15], [28, 11], [42, 17], [56, 13], [70, 12]];
    H.forEach(([x, h], k) => house(b, x, 50, Math.PI, 12, 10, h, k, 0));
    for (let x = -90; x <= 90; x += 15) if (Math.abs(x) > 45) house(b, x, -10, Math.PI, 13, 12, 12 + (Math.abs(x) % 4) * 2, Math.abs((x / 15) | 0), 0);
    // postes e fios de telefone na calçada (o telefone da cidade passa por aqui)
    const ferro = twoTone(new THREE.MeshPhongMaterial({ color: "#3d414c", specular: "#8a8a8a", shininess: 40 }), 0.15);
    const fio = lam("fio", () => ({ color: "#2a2a30" }));
    for (let x = -96; x <= 96; x += 16) {
      b.add(cyl(0.18, 0.14, 11, V(x, 0, 22.5), V(x, 11, 22.5)), madeira);
      b.add(boxGeo(V(x - 0.1, 9.6, 21.2), V(x + 0.1, 9.85, 23.8)), madeira);
      for (const dz of [-1.1, -0.4, 0.4, 1.1]) b.add(cyl(0.06, 0.06, 0.25, V(x, 9.85, 22.5 + dz), V(x, 10.1, 22.5 + dz), 6), ferro);
      if (x < 96) for (const dz of [-1.1, -0.4, 0.4, 1.1]) b.add(cyl(0.025, 0.025, 16, V(x, 10.05, 22.5 + dz), V(x + 16, 10.05, 22.5 + dz), 4), fio);
    }
    // carros da época estacionados (caixa + cabine + 4 rodas)
    const preto = lam("carroPreto", () => ({ color: "#1d1d24" }));
    const pneu = lam("pneu", () => ({ color: "#141217" }));
    for (const [x, z] of [[-40, 26.2], [22, 26.2], [48, 37.8]] as const) {
      b.add(boxGeo(V(x - 2.1, 0.55, z - 0.85), V(x + 2.1, 1.35, z + 0.85)), preto);
      b.add(boxGeo(V(x - 0.9, 1.35, z - 0.8), V(x + 1.1, 2.25, z + 0.8)), preto);
      for (const [dx, dz] of [[-1.4, -0.9], [1.4, -0.9], [-1.4, 0.9], [1.4, 0.9]]) b.add(cyl(0.45, 0.45, 0.25, V(x + dx, 0.45, z + dz - 0.12), V(x + dx, 0.45, z + dz + 0.12), 14), pneu);
    }
    b.build(R);

    // ---- a central da Indiana Bell (grupo que anda) ----
    const pb = new Batch();
    const STY = { wall: "#b5553a", shutter: "#2c2420", brick: true };
    const frente = lam("ibFrente", () => ({ map: facadeHD("ibFrente", BW, BH, { ...STY, door: true }) }));
    const lado = lam("ibLado", () => ({ map: facadeHD("ibLado", BD, BH, STY) }));
    const fundo = lam("ibFundo", () => ({ map: facadeHD("ibFundo", BW, BH, STY) }));
    const pedra = lam("ibPedra", () => ({ map: stoneHD("ibPedra", ["#e3d6c0", "#d8cab3", "#eadfcb", "#cfc0a8"], "#a89a84") }));
    const quad = (a: THREE.Vector3, bb: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3) => {
      const g = new THREE.BufferGeometry(), n = new THREE.Vector3().subVectors(bb, a).cross(new THREE.Vector3().subVectors(d, a)).normalize();
      g.setAttribute("position", new THREE.Float32BufferAttribute([a, bb, c, a, c, d].flatMap((p) => [p.x, p.y, p.z]), 3));
      g.setAttribute("normal", new THREE.Float32BufferAttribute(Array(6).fill([n.x, n.y, n.z]).flat(), 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2));
      return g;
    };
    const x0 = -BW / 2, x1 = BW / 2, z0 = -BD / 2, z1 = BD / 2, y0 = LIFT, y1 = LIFT + BH;
    pb.add(quad(V(x0, y0, z1), V(x1, y0, z1), V(x1, y1, z1), V(x0, y1, z1)), frente);
    pb.add(quad(V(x1, y0, z0), V(x0, y0, z0), V(x0, y1, z0), V(x1, y1, z0)), fundo);
    pb.add(quad(V(x1, y0, z1), V(x1, y0, z0), V(x1, y1, z0), V(x1, y1, z1)), lado);
    pb.add(quad(V(x0, y0, z0), V(x0, y0, z1), V(x0, y1, z1), V(x0, y1, z0)), lado);
    pb.add(boxGeo(V(x0, y1, z0), V(x1, y1 + 0.2, z1), 4), pedra);                                   // laje
    pb.add(boxGeo(V(x0 - 0.5, y1 - 1.2, z0 - 0.5), V(x1 + 0.5, y1 - 0.4, z1 + 0.5), 2), pedra);       // cornija
    pb.add(boxGeo(V(x0 - 0.3, y0, z0 - 0.3), V(x1 + 0.3, y0 + 3.2, z1 + 0.3), 2), pedra);             // embasamento
    pb.add(new THREE.PlaneGeometry(9, 1.4).translate(0, y0 + 4.2, z1 + 0.32), lam("placaIB", () => ({ map: placaTex() })));
    // vigas de apoio e rolos sob o prédio (o que o faz "andar")
    for (let z = z0 + 1; z <= z1 - 1; z += 3.2) pb.add(boxGeo(V(x0 - 1, 0.32, z - 0.35), V(x1 + 1, 0.6, z + 0.35), 2), madeira);
    for (let x = x0; x <= x1; x += 1.6) for (let z = z0 + 1; z <= z1 - 1; z += 3.2) pb.add(cyl(0.16, 0.16, 0.7, V(x, 0.16, z - 0.35), V(x, 0.16, z + 0.35), 10), ferro);
    for (let x = x0 + 2; x <= x1 - 2; x += 5) pb.add(boxGeo(V(x - 0.25, 0, z1 + 0.6), V(x + 0.25, 0.55, z1 + 1.1)), ferro); // macacos na frente
    pb.build(this.predio); R.add(this.predio);
    // passarela de madeira presa à porta (anda junto com o prédio)
    const pa = new Batch();
    pa.add(boxGeo(V(-1.6, 0.05, z1 + 0.3), V(1.6, 0.6, z1 + 7), 1), madeira);
    for (const s of [-1, 1]) {
      pa.add(boxGeo(V(s * 1.6 - 0.06, 1.55, z1 + 0.3), V(s * 1.6 + 0.06, 1.65, z1 + 7)), madeira);           // corrimão
      for (let zz = z1 + 0.5; zz <= z1 + 7; zz += 1.3) pa.add(boxGeo(V(s * 1.6 - 0.05, 0.6, zz - 0.05), V(s * 1.6 + 0.05, 1.6, zz + 0.05)), madeira);
    }
    pa.build(this.passarela); this.predio.add(this.passarela);
    // o "prédio novo" que a empresa queria: fantasma tracejado, maior, no mesmo terreno
    const fg = new THREE.BoxGeometry(BW + 8, 62, BD + 6).translate(0, 31, 0);
    const fm = new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.12, depthWrite: false }));
    const fl = new THREE.LineSegments(new THREE.EdgesGeometry(fg), new THREE.LineDashedMaterial({ color: "#ffffff", dashSize: 1.2, gapSize: 0.8 }));
    fl.computeLineDistances(); fm.layers.set(NOINK); fl.layers.set(NOINK);
    this.fantasma.add(fm, fl); this.fantasma.visible = false; R.add(this.fantasma);

    // ---- a sala das telefonistas (em SALA) ----
    const sb = new Batch(), [sx, , sz] = SALA;
    const piso = lam("pisoSala", () => ({ map: planksHD(), color: "#b07a4a", side: THREE.DoubleSide }));
    const parede = lam("paredeSala", () => ({ map: stoneHD("paredeSala", ["#efe3c8", "#e8dcc0", "#f2e8d0", "#e2d5b8"], "#d2c4a6"), side: THREE.DoubleSide }));
    const mesaM = lam("mesaSala", () => ({ map: beamHD(), color: "#8a5a34" }));
    sb.add(boxGeo(V(sx - 8, -0.1, sz - 4), V(sx + 8, 0, sz + 6), 2), piso);
    sb.add(boxGeo(V(sx - 8, 0, sz - 3.2), V(sx + 8, 3.6, sz - 3.0), 2), parede);                      // parede da janela
    for (const s of [-1, 1]) sb.add(boxGeo(V(sx + s * 8 - 0.1, 0, sz - 3.2), V(sx + s * 8 + 0.1, 3.6, sz + 6), 2), parede);
    const tb = new Batch(); tb.add(boxGeo(V(sx - 8.2, 3.55, sz - 3.4), V(sx + 8.2, 3.8, sz + 9), 2), parede); // teto (passa da câmera)
    tb.build(this.teto); R.add(this.teto);
    for (const s2 of [-1, 1]) sb.add(boxGeo(V(sx + s2 * 8 - 0.1, 0, sz + 6), V(sx + s2 * 8 + 0.1, 3.6, sz + 9), 2), parede);
    for (const zr of [-1.2, 0.9]) for (let x = -5.4; x <= 5.4; x += 2.7) {
      sb.add(boxGeo(V(sx + x - 1.1, 0.72, sz + zr - 0.45), V(sx + x + 1.1, 0.78, sz + zr + 0.45)), mesaM);
      for (const [dx, dz] of [[-1, -0.38], [1, -0.38], [-1, 0.38], [1, 0.38]]) sb.add(boxGeo(V(sx + x + dx - 0.04, 0, sz + zr + dz - 0.04), V(sx + x + dx + 0.04, 0.72, sz + zr + dz + 0.04)), mesaM);
      // telefone de castiçal: base redonda, haste, bocal; o fone pendurado ao lado
      sb.add(cyl(0.075, 0.06, 0.03, V(sx + x + 0.3, 0.78, sz + zr + 0.2), V(sx + x + 0.3, 0.81, sz + zr + 0.2), 16), preto);
      sb.add(cyl(0.018, 0.018, 0.26, V(sx + x + 0.3, 0.81, sz + zr + 0.2), V(sx + x + 0.3, 1.07, sz + zr + 0.2), 8), preto);
      sb.add(cyl(0.03, 0.045, 0.06, V(sx + x + 0.3, 1.07, sz + zr + 0.2), V(sx + x + 0.3, 1.1, sz + zr + 0.26), 12), preto);
      sb.add(cyl(0.022, 0.03, 0.12, V(sx + x + 0.37, 0.92, sz + zr + 0.2), V(sx + x + 0.37, 1.04, sz + zr + 0.2), 10), preto);
    }
    sb.add(new THREE.PlaneGeometry(4.2, 1.6).translate(sx + 5.6, 1.9, sz - 2.95), lam("painelTel", () => ({ map: painelTex() }))); // mesa de comutação na parede
    // xícara de café (plano 7) sobre a mesa da frente
    const louca = lam("louca", () => ({ color: "#f4f1ea" }));
    const cafe = lam("cafe", () => ({ color: "#5a3420" }));
    sb.add(cyl(0.035, 0.05, 0.08, V(sx - 0.5, 0.786, sz + 0.75), V(sx - 0.5, 0.866, sz + 0.75), 24), louca);
    sb.add(new THREE.TorusGeometry(0.022, 0.007, 8, 16).translate(sx - 0.5 + 0.055, 0.83, sz + 0.75), louca); // asa
    sb.add(new THREE.CircleGeometry(0.044, 24).rotateX(-Math.PI / 2).translate(sx - 0.5, 0.868, sz + 0.75), cafe); // café acima da tampa
    sb.add(new THREE.CylinderGeometry(0.09, 0.09, 0.008, 24).translate(sx - 0.5, 0.784, sz + 0.75), louca);
    sb.build(R);
    // janelas: a rua pintada, sem luz (MeshBasic), rolando quando o prédio anda
    this.janela = ruaJanelaTex();
    const jm = new THREE.MeshBasicMaterial({ map: this.janela, fog: false });
    for (const x of [-5.2, -1.75, 1.75, 5.2]) {
      const j = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.8), jm); j.position.set(sx + x, 1.95, sz - 2.98); j.layers.set(NOINK); R.add(j);
      const mold = new THREE.Mesh(boxGeo(V(-1.4, -1.0, -0.06), V(1.4, 1.0, 0.0)), mesaM); mold.position.copy(j.position).add(V(0, 0, -0.01)); R.add(mold);
    }
    R.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    this.sky.castShadow = false;
    this.teto.traverse((o) => { o.castShadow = false; }); // o teto não faz sombra: a luz "entra pela janela"
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotAt(f), L = LIGHTS.day, K = LOOK.day;
    const ps = pose(progresso(t, f));
    this.predio.position.set(ps.x, 0, ps.z); this.predio.rotation.set(0, ps.yaw, 0); this.predio.updateMatrixWorld(true);
    this.passarela.visible = s.id === 8;
    this.fantasma.visible = s.id === 2 && t > W.maior - LEAD / FPS;
    // a rua desliza na janela só no gancho (no resto o prédio está parado ou anda 40 cm/h)
    this.janela.offset.x = s.id === 1 ? t * 0.035 : 0.2;
    const c = camAt(f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.05; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const focus = V(...c.look);
    // sol relativo à câmera de abertura do plano; na sala, sol alto entrando "pela janela"
    const c0 = camAt(s.a), fw = V(c0.look[0] - c0.pos[0], 0, c0.look[2] - c0.pos[2]).normalize(), right = V(-fw.z, 0, fw.x);
    const az = THREE.MathUtils.degToRad(s.lugar === "sala" ? 160 : L.az), el = THREE.MathUtils.degToRad(s.lugar === "sala" ? 60 : L.el);
    const sunDir = fw.clone().multiplyScalar(Math.cos(az)).addScaledVector(right, Math.sin(az)).multiplyScalar(Math.cos(el)).add(V(0, Math.sin(el), 0)).normalize();
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = s.lugar === "sala" ? 10 : s.id === 6 || s.id === 10 || s.id === 5 ? 70 : 45;
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((d) => THREE.MathUtils.degToRad(d)); su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    untone(L.fog, this.fog.color); this.fog.near = 60; this.fog.far = 520; scene.fog = this.fog; scene.background = null;
    for (const m of this.clouds) m.lookAt(cam.position.x, m.position.y, cam.position.z);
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

  /** ponto no referencial do prédio → mundo */
  private noPredio(x: number, y: number, z: number) { return V(x, y, z).applyMatrix4(this.predio.matrixWorld); }

  private stage(t: number, id: number, cam: { pos: THREE.Vector3; right: THREE.Vector3; sun: THREE.Vector3 }, out: Stage) {
    const lead = LEAD / 30;
    const p = (i: number, o: Outfit, key: string, x: number, y: number, z: number, expr: Expr, extra: object = {}) => {
      out.places.push(person(cam, { i, o, okey: key }, x, y, z, { side: false, mirror: false }, { expr, mode: "stand", blink: lidAt(t, i), ...extra }, { expr }));
      blob(out, x, y, z);
    };
    if (id === 1 || id === 7 || id === 11 || id === 12) {
      // telefonistas sentadas atrás das mesas, de frente para a câmera; a supervisora em pé
      const [sx, , sz] = SALA;
      let i = 0;
      for (const zr of [-1.2, 0.9]) for (let x = -5.4; x <= 5.4; x += 2.7) {
        const calma = id === 1 ? (i % 3 === 0 ? "smile" : i % 3 === 1 ? "neutral" : "smile_closed") : id === 11 && t < W.mudaram ? (i % 2 ? "grin" : "smile") : "smile_closed";
        out.places.push(person(cam, { i, o: TELEFONISTA[i % 3], okey: `tel${i % 3}` }, sx + x, 0, sz + zr - 0.75, { side: false, mirror: false },
          { expr: calma as Expr, mode: "sit", blink: lidAt(t, i), look: i % 2 ? 0.6 : -0.6, wave: id === 11 && i === 3 && t < W.mudaram ? 0.6 : undefined }, { expr: calma as Expr }));
        i++;
      }
      p(40, PASSANTE[0], "sup", sx + 6.6, 0, sz + 2.2, id === 1 ? "whistle" : "smug");
    }
    if (id === 2 || id === 3) {
      // passantes na calçada; em "cortaria o telefone" todos ficam em choque
      for (let i = 0; i < 10; i++) {
        const x = -30 + i * 6.5 + (hh(i, 2) - 0.5) * 2, z = 21 + (i % 2) * 1.6;
        p(50 + i, PASSANTE[i % 4], `pa${i % 4}`, x, 0, z, id === 3 && t > W.cortaria - lead ? (i % 2 ? "shock" : "nervous") : (i % 3 ? "neutral" : "smile"));
      }
    }
    if (id === 4) {
      p(60, ARQUITETO, "arq", 1.2, 0, 18.5, t > W.muda - lead ? "grin" : t > W.nao - lead ? "smug" : "suspicious", { wave: t > W.nao - lead ? 0.9 : undefined, look: -1 });
      p(61, cast("cidadao").o, "exec", -1.6, 0, 17.6, t > W.muda - lead ? "shock" : "nervous", { look: 1 });
    }
    if (id === 5) {
      // operários empurrando junto aos macacos (de lado, empurrando o prédio)
      for (let i = 0; i < 6; i++) {
        const x = -11 + i * 4.4, wp = this.noPredio(x, 0, BD / 2 + 1.8);
        const ph = (t * 0.9 + i * 0.3) % 1;
        out.places.push(person(cam, { i: 70 + i, o: OPERARIO[i % 2], okey: `op${i % 2}` }, wp.x, 0, wp.z, { side: true, mirror: i % 2 === 1 },
          { expr: "pained" }, { expr: i % 2 ? "pained" : "stern", mode: "push", pose: 0.6 + 0.4 * Math.sin(ph * Math.PI * 2), seed: 70 + i }));
        blob(out, wp.x, 0, wp.z);
      }
    }
    if (id === 8) {
      // funcionário entrando pela passarela que anda com a porta
      const u = clamp01((t - W.passarela) / 3.6), wp = this.noPredio(0.2, 0.6, BD / 2 + 6.5 - 5.6 * u);
      const view = viewOf(cam, wp.x, wp.z, wp.x - this.noPredio(0, 0, BD / 2 + 7).x, wp.z - this.noPredio(0, 0, BD / 2 + 7).z);
      out.places.push(person(cam, { i: 90, o: PASSANTE[0], okey: "func" }, wp.x, wp.y, wp.z, { side: view.side, mirror: view.mirror },
        { expr: "whistle", mode: "march", phase: (t * 2) % 1 }, { expr: "whistle", mode: "march", phase: (t * 2) % 1, stride: view.fs }));
      blob(out, wp.x, wp.y, wp.z);
      for (let i = 0; i < 4; i++) { const wq = this.noPredio(-6 + i * 4, 0, BD / 2 + 9); p(91 + i, PASSANTE[(i + 1) % 4], `pb${i}`, wq.x, 0, wq.z, i % 2 ? "shock" : "smile", { look: 0 }); }
    }
  }
}
