// 001 Vasa — mundo completo (cais, mar aberto, museu). Base: mundo do teste: céu, mar, cais de Estocolmo com casas, o navio (casco em tábuas, duas fileiras de portinholas,
// popa azul e dourada, mastros, cordame, bandeiras suecas) e o elenco em cartões. update(f) posa tudo a partir do quadro.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, house } from "./build";
import { ctex, rep, planksHD, beamHD, stoneHD, cobbleHD, waterNear, waterFar, cloudHD } from "./paint";
import { LIGHTS, LOOK } from "./lights";
import { TONE, CHAR, LFB, twoTone, untone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, Stage, begin, person, blob, lidAt, viewOf, hh } from "./atores";
import { Pen, Expr, Outfit, fxSplash, fxPuff, INK } from "../../lib/toon";
import { ELENCO } from "../../lib/elenco";
import { VASA_1628 } from "../../lib/paletas";
import { FPS, D0, DECK, QDECK, V3, W, LEAD, STOP, shotAt, camAt, navio, runU, runDir, clamp01, smooth } from "./story";

const C = VASA_1628.cores;

// ---------------- texturas pintadas do navio ----------------
/** popa: painel azul com volutas, leões e coroa dourados (pintado à mão em canvas, 1024 px) */
const sternTex = () => ctex("vasaStern", 1024, 1024, (g, r) => {
  g.fillStyle = "#1f4f9a"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2400; i++) { g.fillStyle = `rgba(10,30,80,${0.05 + r() * 0.06})`; g.fillRect(r() * 1024, r() * 1024, 2 + r() * 10, 1 + r() * 3); }
  const gold = (x: number, y: number, w: number, h: number) => { g.fillStyle = "#e8b93a"; g.fillRect(x, y, w, h); g.fillStyle = "#b8862a"; g.fillRect(x, y + h - 6, w, 6); };
  for (const y of [120, 470, 820]) gold(0, y, 1024, 26); // frisos
  for (let k = 0; k < 6; k++) { // pilastras com volutas
    const x = 40 + k * 190; gold(x, 146, 30, 324); gold(x, 496, 30, 324);
    g.strokeStyle = "#e8b93a"; g.lineWidth = 12;
    for (const y of [300, 650]) { g.beginPath(); g.arc(x + 15, y, 34, 0.2, Math.PI * 1.7); g.stroke(); }
  }
  // leões (silhueta simples) e coroa central
  g.fillStyle = "#e8b93a";
  for (const x of [230, 790]) { g.beginPath(); g.ellipse(x, 300, 70, 52, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.ellipse(x + 50, 250, 38, 38, 0, 0, Math.PI * 2); g.fill(); g.fillRect(x - 60, 330, 22, 70); g.fillRect(x + 30, 330, 22, 70); }
  g.beginPath(); g.moveTo(400, 640); g.lineTo(624, 640); g.lineTo(650, 540); g.lineTo(590, 590); g.lineTo(512, 520); g.lineTo(434, 590); g.lineTo(374, 540); g.closePath(); g.fill();
  g.fillStyle = "#d23b3b"; g.beginPath(); g.arc(512, 600, 16, 0, Math.PI * 2); g.fill();
  // janelas da popa
  g.fillStyle = "#2a1a10"; for (let k = 0; k < 4; k++) g.fillRect(300 + k * 120, 900, 70, 90);
});
const flagSE = () => ctex("flagSE", 320, 200, (g) => { g.fillStyle = "#1f5fae"; g.fillRect(0, 0, 320, 200); g.fillStyle = "#f2c230"; g.fillRect(100, 0, 40, 200); g.fillRect(0, 80, 320, 40); });
const sailTex = () => ctex("sail", 512, 512, (g, r) => {
  g.fillStyle = "#efe3c8"; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) { g.fillStyle = "rgba(120,100,70,0.18)"; g.fillRect(x, 0, 3, 512); }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(150,120,80,${r() * 0.06})`; g.fillRect(r() * 512, r() * 512, 1 + r() * 6, 1 + r() * 2); }
});

// ---------------- casco ----------------
/** estações do casco: [x, meia-boca no convés] (x = proa) */
const ST: [number, number][] = [[-24, 3.7], [-22, 4.4], [-18, 4.95], [-10, 5.25], [0, 5.25], [8, 5.05], [14, 4.35], [18, 3.25], [21, 1.9], [22.6, 0.45]];
const halfB = (x: number) => {
  for (let i = 0; i < ST.length - 1; i++) if (x <= ST[i + 1][0]) { const k = (x - ST[i][0]) / (ST[i + 1][0] - ST[i][0]); return ST[i][1] + (ST[i + 1][1] - ST[i][1]) * smooth(k); }
  return ST[ST.length - 1][1];
};
/** seção: [y, fator de boca] da quilha à borda (tumblehome: mais larga em y=2 que no convés) */
const SEC: [number, number][] = [[-4.4, 0.04], [-3.4, 0.42], [-2.0, 0.78], [0, 0.97], [2.0, 1.0], [DECK, 0.9], [DECK + 1.15, 0.86]];
const secK = (y: number) => {
  for (let i = 0; i < SEC.length - 1; i++) if (y <= SEC[i + 1][0]) { const k = (y - SEC[i][0]) / (SEC[i + 1][0] - SEC[i][0]); return SEC[i][1] + (SEC[i + 1][1] - SEC[i][1]) * k; }
  return SEC[SEC.length - 1][1];
};
/** faixa contínua colada no costado entre y0 e y1 (uma peça só: o contorno não desenha segmentos) */
const faixaGeo = (side: 1 | -1, y0: number, y1: number, x0 = -23.6, x1 = 22.2, off = 0.04) => {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const xs: number[] = []; for (let x = x0; x <= x1 + 1e-6; x += 0.4) xs.push(Math.min(x1, x));
  xs.forEach((x, i) => { for (const y of [y0, y1]) { pos.push(x, y, side * (halfB(x) * secK(y) + off)); uv.push(i / 4, y); } });
  for (let i = 0; i < xs.length - 1; i++) { const a = i * 2; if (side > 0) idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); else idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
};
/** sólido que segue a boca do casco (castelos): de x0 a x1, largura halfB(x)*k, de y0 a y1 */
const solidoCasco = (x0: number, x1: number, y0: number, y1: number, k: number) => {
  const xs: number[] = []; for (let x = x0; x <= x1 + 1e-6; x += 0.5) xs.push(Math.min(x1, x));
  const pos: number[] = [], idx: number[] = [];
  xs.forEach((x) => { const w = halfB(x) * k; pos.push(x, y0, -w, x, y1, -w, x, y1, w, x, y0, w); });
  for (let i = 0; i < xs.length - 1; i++) { const a = i * 4, b = a + 4; for (let j = 0; j < 3; j++) idx.push(a + j, b + j, a + j + 1, a + j + 1, b + j, b + j + 1); }
  const n = (xs.length - 1) * 4; idx.push(0, 1, 2, 0, 2, 3, n, n + 2, n + 1, n, n + 3, n + 2);
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const ng = g.toNonIndexed(); ng.computeVertexNormals();
  const p = ng.attributes.position as THREE.BufferAttribute, uvs: number[] = [];
  for (let i = 0; i < p.count; i++) uvs.push(p.getX(i) / 1.2, (p.getY(i) + p.getZ(i)) / 1.2);
  ng.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); return ng;
};
const hullGeo = (side: 1 | -1) => {
  const xs: number[] = []; for (let x = -24; x <= 22.6 + 1e-6; x += 0.6) xs.push(Math.min(22.6, x));
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  xs.forEach((x) => SEC.forEach(([y, k]) => { pos.push(x, y, side * halfB(x) * k); uv.push(y / 2.2, x / 2.2); }));
  const n = SEC.length;
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < n - 1; j++) {
    const a = i * n + j, b = a + 1, c = a + n, d = c + 1;
    if (side > 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
};
const cyl = (r0: number, r1: number, h: number, a: THREE.Vector3, b: THREE.Vector3, seg = 10) => {
  const g = new THREE.CylinderGeometry(r1, r0, h, seg); g.translate(0, h / 2, 0);
  const d = b.clone().sub(a).normalize();
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d)); g.translate(a.x, a.y, a.z);
  return g;
};
const rope = (a: THREE.Vector3, b: THREE.Vector3, r = 0.045) => cyl(r, r, a.distanceTo(b), a, b, 5);

// mastros: [x, altura acima do convés]
const MASTS: [number, number][] = [[12, 27], [0, 31], [-13.5, 19]];

// ---------------- água (shader do template) ----------------
const WATER_DECL = `#include <common>
varying vec3 vWP;
uniform vec3 wNearC, wMidC, wFarC, wCrest, wTrough, wGlint, wShade;
uniform sampler2D wNearTex, wFarTex;
uniform float wTime;`;
const WATER_COL = `
  vec3 wV = vWP - cameraPosition;
  float wd = length(wV);
  float wDep = asin(clamp(-wV.y / wd, 0.0, 1.0));
  float wf = 1.0 - smoothstep(0.0, 0.42, wDep);
  vec3 wc = mix(mix(wNearC, wMidC, smoothstep(0.0, 0.55, wf)), wFarC, smoothstep(0.55, 1.0, wf));
  vec2 wp = vWP.xz + vec2(0.12 * wTime, 0.05 * wTime);
  vec4 mk = mix(texture2D(wNearTex, wp / 8.0), texture2D(wFarTex, wp / 40.0 + 0.37), smoothstep(25.0, 90.0, wd));
  wc = mix(wc, wTrough, mk.g * 0.6);
  wc = mix(wc, wCrest, mk.r * 0.7);
  wc = mix(wc, wGlint, mk.b * (0.3 + 0.5 * wf));
  diffuseColor.rgb = wc;`;
const quadUp = (x0: number, x1: number, z0: number, z1: number, u: number, v: number, y: number) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x0, y, z1, x1, y, z1, x1, y, z0, x0, y, z1, x1, y, z0, x0, y, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(Array(6).fill([0, 1, 0]).flat(), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, u, 0, u, v, 0, 0, u, v, 0, v], 2));
  return g;
};

// ---------------- elenco ----------------
const cast = (id: string) => ELENCO.find((c) => c.id === id)!;
const SAILORS: Outfit[] = [
  cast("marinheiro").o, cast("marinheiro2").o,
  { ...cast("marinheiro").o, cap: "#3d6b3a", jacket: "#e4d6b6" }, { ...cast("marinheiro2").o, cap: "#7a3b6a", pants: "#3b3f52" },
];
const FOLK: Outfit[] = [cast("cidada").o, cast("cidadao").o, cast("crianca").o, cast("construtor").o,
  { ...cast("cidada").o, jacket: "#3f6fb5", dress: "#d9a441" }, { ...cast("cidadao").o, jacket: "#5d7a3a" }];
const ADM = cast("almirante");
const REI = cast("rei");
/** rajada de vento: três traços curvos brancos com contorno de tinta (cartão 600×200) */
const vento = (p: Pen, v: number) => {
  for (let i = 0; i < 3; i++) {
    const y = 50 + i * 50 + v * 8, pts: [number, number][] = [];
    for (let k = 0; k <= 16; k++) { const x = 30 + k * 34 - i * 25; pts.push([x, y + 14 * Math.sin(k * 0.55 + v + i)]); }
    p.stroke(pts, 16, INK); p.stroke(pts, 9, "#ffffff");
    const [ex, ey] = pts[pts.length - 1];
    if (i === 1) { p.stroke([[ex - 10, ey], [ex + 30, ey - 30], [ex + 10, ey - 60]], 16, INK); p.stroke([[ex - 10, ey], [ex + 30, ey - 30], [ex + 10, ey - 60]], 9, "#ffffff"); }
  }
};
/** 30 marinheiros: posição no navio (x) e fileira; z vem da corrida */
const CREW = Array.from({ length: 30 }, (_, i) => ({ i, x: -9.6 + (i % 10) * 0.95 + Math.floor(i / 10) * 0.33 + (hh(i, 1) - 0.5) * 0.3, lane: Math.floor(i / 10), lag: hh(i, 4) * 0.22 + Math.floor(i / 10) * 0.06 }));

export class World {
  root = new THREE.Group();
  ship = new THREE.Group();
  private sails = new THREE.Group(); private furled = new THREE.Group();
  private upper = new THREE.Group(); private goldG = new THREE.Group(); private goldMat!: THREE.MeshPhongMaterial;
  private cidade = new THREE.Group(); private museu = new THREE.Group(); private water!: THREE.Mesh;
  private pool = new Pool();
  private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#b8d0ec", 25, 300);
  private WU: Record<string, THREE.IUniform>;
  private clouds: THREE.Mesh[] = []; private cloudMaps: THREE.Texture[];
  private flags: THREE.Mesh[] = [];
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor() {
    const R = this.root;
    // ---- céu, luz, nuvens (template) ----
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
    this.cloudMaps = [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud));
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.5, d = 560 + (i % 3) * 70;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.cloudMaps[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      const w = 140 + (i % 4) * 34; m.position.set(Math.cos(a) * d, 110 + (i % 4) * 36, Math.sin(a) * d); m.scale.set(w, w / 2, 1);
      m.layers.set(NOINK); this.clouds.push(m); R.add(m);
    }

    // ---- mar ----
    const wNear = waterNear(), wFar = waterFar();
    for (const t of [wNear, wFar]) { t.colorSpace = THREE.NoColorSpace; t.anisotropy = 16; t.needsUpdate = true; }
    this.WU = {
      wNearC: { value: new THREE.Color() }, wMidC: { value: new THREE.Color() }, wFarC: { value: new THREE.Color() },
      wCrest: { value: new THREE.Color() }, wTrough: { value: new THREE.Color() }, wGlint: { value: new THREE.Color() },
      wShade: { value: new THREE.Vector3(0.5, 0.56, 0.72) }, wNearTex: { value: wNear }, wFarTex: { value: wFar }, wTime: { value: 0 },
    };
    const waterM = new THREE.MeshLambertMaterial({ color: 0xffffff });
    waterM.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, this.WU);
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWP;")
        .replace("#include <project_vertex>", "#include <project_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", WATER_DECL).replace("#include <map_fragment>", WATER_COL)
        .replace("#include <lights_fragment_begin>", "float sunVis = 1.0;\n" + LFB)
        .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n  reflectedLight.directDiffuse = diffuseColor.rgb * mix(wShade, vec3(1.0), sunVis);\n  reflectedLight.indirectDiffuse = vec3(0.0);");
    };
    waterM.customProgramCacheKey = () => "baltico1";
    const wm = new THREE.Mesh(quadUp(-900, 900, -900, 900, 1, 1, 0), waterM); wm.receiveShadow = true; R.add(wm); this.water = wm;

    // ---- cais e cidade ----
    const b = new Batch();
    const cobble = lam("cobbleHD", () => ({ map: cobbleHD(), color: "#a9a69f" }));
    const wall = lam("caisHD", () => ({ map: stoneHD("caisHD", ["#c9bcaa", "#bfb19f", "#d1c5b4", "#b8aa97"], "#958776") }));
    const timber = lam("beamHD", () => ({ map: beamHD() }));
    b.add(quadUp(-160, 160, 13, 60, 80, 23.5, D0 + 0.01), cobble);
    b.add(boxGeo(V(-160, -1.5, 12.4), V(160, D0, 13), 2), wall);
    for (let x = -60; x <= 60; x += 4.5) b.add(boxGeo(V(x - 0.18, -1.2, 12.0), V(x + 0.18, D0 + 0.9, 12.4), 0), timber); // estacas de atracação
    const H = [[-52, 8], [-43, 9.6], [-34, 7.8], [-25, 9], [-16, 8.4], [-7, 10], [2, 8], [11, 9.4], [20, 8.6], [29, 10], [38, 7.8], [47, 9.2], [56, 8.6]];
    H.forEach(([x, h], k) => house(b, x, 36 + (k % 2) * 1.5, Math.PI, 8.4, 9, h, k, D0));
    // margem oposta, ao fundo
    b.add(quadUp(-400, 400, -260, -150, 100, 14, D0), cobble);
    for (let x = -180; x <= 180; x += 11) house(b, x, -156, 0, 10, 9, 8 + (Math.abs(x) % 3) * 1.6, Math.abs(x / 11) | 0, D0);
    b.build(this.cidade); R.add(this.cidade);
    // ---- museu (galpão escuro em volta do navio; piso no nível da quilha) ----
    const mb = new Batch();
    const pisoM = lam("pisoMuseu", () => ({ map: planksHD(), color: "#7a5a44" }));
    const paredeM = lam("paredeMuseu", () => ({ map: beamHD(), color: "#4a4552" }));
    mb.add(boxGeo(V(-60, -5.0, -26), V(60, -4.6, 26), 3), pisoM);
    for (const zz of [-26, 26]) mb.add(boxGeo(V(-60, -4.6, zz - 0.6), V(60, 40, zz + 0.6), 4), paredeM);
    for (const xx of [-60, 60]) mb.add(boxGeo(V(xx - 0.6, -4.6, -26), V(xx + 0.6, 40, 26), 4), paredeM);
    for (let x = -50; x <= 50; x += 10) for (const zz of [-24, 24]) mb.add(boxGeo(V(x - 0.5, -4.6, zz - 0.5), V(x + 0.5, 40, zz + 0.5), 2), paredeM); // pilares
    // passarelas de visitação com guarda-corpo, nos dois lados
    for (const zz of [-11.5, 11.5]) { mb.add(boxGeo(V(-40, 1.0, zz - 1.4), V(40, 1.3, zz + 1.4), 2), pisoM); mb.add(boxGeo(V(-40, 1.3, zz - (zz > 0 ? 1.4 : -1.3) - 0.05), V(40, 2.4, zz - (zz > 0 ? 1.4 : -1.3) + 0.05), 1), paredeM); }
    mb.build(this.museu, false); this.museu.visible = false; R.add(this.museu);

    // ---- o navio ----
    const S = this.ship, sb = new Batch();
    const hullM = lam("hullHD", () => ({ map: planksHD(), color: "#d39a62", side: THREE.DoubleSide }));
    const deckM = lam("deckHD", () => ({ map: planksHD(), side: THREE.DoubleSide }));
    const darkWood = lam("darkWood", () => ({ map: beamHD(), color: "#c08a55", side: THREE.DoubleSide }));
    const red = lam("vasaRed", () => ({ color: C.vermelhoCasco, side: THREE.DoubleSide }));
    const black = lam("portDark", () => ({ color: "#1a120c" }));
    const gold = twoTone(new THREE.MeshPhongMaterial({ color: C.ouro, specular: "#fff1b0", shininess: 50, side: THREE.DoubleSide }), 0.15);
    const iron = twoTone(new THREE.MeshPhongMaterial({ color: "#3d414c", specular: "#8a8a8a", shininess: 60 }), 0.15);
    const blue = lam("sternHD", () => ({ map: sternTex() }));
    const canvasM = lam("lona", () => ({ map: sailTex(), side: THREE.DoubleSide }));
    const ropeM = lam("corda", () => ({ color: "#8a6a44" }));
    for (const s of [1, -1] as const) sb.add(hullGeo(s), hullM);
    // roda de proa e espelho de popa: fecham as pontas do casco (antes ficava uma fresta e a proa "sumia")
    sb.add(solidoCasco(22.0, 22.6, -4.4, DECK + 1.15, 1.02), hullM);
    sb.add(boxGeo(V(22.3, -4.4, -0.5), V(23.1, DECK + 1.5, 0.5)), darkWood);
    sb.add(solidoCasco(-24.0, -23.6, -4.4, DECK + 1.15, 1.0), hullM);
    // convés principal e tombadilho
    const deck = new THREE.BufferGeometry(), dp: number[] = [], du: number[] = [], di: number[] = [];
    const xs: number[] = []; for (let x = -24; x <= 22.6; x += 0.6) xs.push(Math.min(22.6, x));
    xs.forEach((x) => { const w = halfB(x) * 0.88; dp.push(x, DECK, -w, x, DECK, w); du.push(0, x / 2.4, w / 1.2, x / 2.4); });
    for (let i = 0; i < xs.length - 1; i++) { const a = i * 2; di.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    deck.setAttribute("position", new THREE.Float32BufferAttribute(dp, 3)); deck.setAttribute("uv", new THREE.Float32BufferAttribute(du, 2)); deck.setIndex(di); deck.computeVertexNormals();
    sb.add(deck, deckM);
    // borda interna (amurada) dos dois lados
    for (const s of [1, -1]) {
      const g = new THREE.BufferGeometry(), p: number[] = [], u: number[] = [], ii: number[] = [];
      xs.forEach((x) => { const w = halfB(x) * 0.86 - 0.12; p.push(x, DECK, s * w, x, DECK + 1.15, s * w); u.push(0, x / 2.2, 0.5, x / 2.2); });
      for (let i = 0; i < xs.length - 1; i++) { const a = i * 2; if (s > 0) ii.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); else ii.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
      g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ii); g.computeVertexNormals();
      sb.add(g, darkWood);
      // corrimão dourado no topo da amurada
      sb.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(xs.map((x) => V(x, DECK + 1.2, s * (halfB(x) * 0.87 - 0.06)))), 120, 0.08, 6, false), gold); // corrimão contínuo
    }
    // castelo de popa (tombadilho) e painel da popa
    const wq = halfB(-20) * 0.86;
    sb.add(boxGeo(V(-24.2, DECK, -wq), V(-15.5, QDECK - 0.06, wq), 1.2), darkWood); // abaixo do assoalho (sem z-fighting)
    sb.add(boxGeo(V(-24.3, QDECK - 0.05, -wq), V(-15.5, QDECK, wq), 2.4), deckM);
    const gb = new Batch(); // ouro da popa: grupo próprio para "aparecer" no plano 5
    gb.add(boxGeo(V(-24.6, 0.8, -3.6), V(-24.2, QDECK + 1.6, 3.6), 0), blue); // painel da popa (pintado)
    for (const s of [1, -1]) sb.add(boxGeo(V(-24.2, QDECK, s * wq - 0.12), V(-15.5, QDECK + 1.1, s * wq + 0.12), 1.2), darkWood);
    sb.add(boxGeo(V(-15.6, QDECK, -wq), V(-15.4, QDECK + 1.0, wq), 1.2), darkWood); // guarda do tombadilho
    gb.add(boxGeo(V(-24.7, QDECK + 1.6, -3.7), V(-24.1, QDECK + 2.0, 3.7)), gold);
    for (const s of [1, -1]) gb.add(boxGeo(V(-24.7, 0.6, s * 3.6 - 0.25), V(-23.9, QDECK + 2.0, s * 3.6 + 0.25)), gold); // quinas douradas
    // estátuas douradas no alto da popa (blocos-figura) e leão na proa
    for (let k = -2; k <= 2; k++) { gb.add(boxGeo(V(-24.9, QDECK + 2.0, k * 1.4 - 0.32), V(-24.3, QDECK + 3.3 + (k === 0 ? 0.8 : 0), k * 1.4 + 0.32)), gold); gb.add(new THREE.SphereGeometry(0.36, 10, 8).translate(-24.6, QDECK + 3.6 + (k === 0 ? 0.8 : 0), k * 1.4), gold); }
    gb.build(this.goldG); S.add(this.goldG); this.goldMat = gold as THREE.MeshPhongMaterial;
    // castelo de proa baixo + gurupés + figura de proa (leão dourado = bloco)
    sb.add(solidoCasco(15.5, 21, DECK, DECK + 1.6, 0.86), darkWood); // castelo de proa seguindo o casco
    sb.add(cyl(0.45, 0.22, 16, V(20.5, DECK + 1.2, 0), V(34, DECK + 7.5, 0)), darkWood);
    { // leão dourado da proa: corpo, cabeça, juba e patas
      const corpo = new THREE.CapsuleGeometry(0.55, 2.2, 6, 12); corpo.rotateZ(Math.PI / 2 - 0.5); corpo.translate(23.6, DECK - 0.4, 0); sb.add(corpo, gold);
      sb.add(new THREE.SphereGeometry(0.62, 16, 12).translate(25.0, DECK + 0.55, 0), gold);
      sb.add(new THREE.TorusGeometry(0.62, 0.26, 8, 18).rotateY(Math.PI / 2).translate(24.85, DECK + 0.55, 0), gold);
      for (const z of [-0.35, 0.35]) sb.add(new THREE.CapsuleGeometry(0.16, 0.7, 4, 8).rotateZ(-0.6).translate(24.7, DECK - 0.5, z), gold);
    }
    // portinholas: duas fileiras, tampas vermelhas abertas para cima, bocas de canhão
    const ub = new Batch(); // 2ª fileira: grupo próprio para "brotar" no plano 5
    for (const s of [1, -1]) for (const [y0, y1] of [[1.0, 1.75], [2.7, 3.45]]) for (let x = -13; x <= 13; x += 2.6) {
      const z = s * halfB(x) * (y0 < 2 ? 0.995 : 0.975), tb = y0 < 2 ? sb : ub;
      tb.add(boxGeo(V(x - 0.4, y0, z - 0.05), V(x + 0.4, y1, z + 0.05)), black);
      tb.add(boxGeo(V(x - 0.45, y1 + 0.02, z + s * 0.02 - 0.05), V(x + 0.45, y1 + 0.75, z + s * 0.02 + 0.05)), red);
      tb.add(cyl(0.17, 0.15, 0.9, V(x, (y0 + y1) / 2, z - s * 0.2), V(x, (y0 + y1) / 2, z + s * 0.7), 8), iron);
    }
    ub.build(this.upper); S.add(this.upper);
    // faixa dourada e vermelha no costado
    for (const s of [1, -1] as const) { sb.add(faixaGeo(s, 3.95, 4.25), gold); sb.add(faixaGeo(s, 0.22, 0.48), red); } // faixas contínuas
    // escotilhas, cabrestante, rolos de corda
    for (const x of [5]) { sb.add(boxGeo(V(x - 1.1, DECK, -1.0), V(x + 1.1, DECK + 0.35, 1.0), 0.6), darkWood); sb.add(boxGeo(V(x - 0.9, DECK + 0.35, -0.8), V(x + 0.9, DECK + 0.38, 0.8)), black); }
    sb.add(cyl(0.55, 0.45, 1.2, V(7, DECK, -3.3), V(7, DECK + 1.2, -3.3), 12), darkWood);
    for (const [x, z] of [[-11, -3.4], [8.5, 3.3], [2, -3.6]]) { const t = new THREE.TorusGeometry(0.42, 0.13, 6, 14); t.rotateX(Math.PI / 2); t.translate(x, DECK + 0.13, z); sb.add(t, ropeM); }
    // mastros, vergas, velas recolhidas, cordame (ovéns)
    const furl = new Batch(), set = new Batch();
    for (const [mx, mh] of MASTS) {
      const base = V(mx, DECK, 0), top = V(mx, DECK + mh, 0);
      sb.add(cyl(0.5, 0.3, mh, base, top), darkWood);
      sb.add(cyl(0.9, 0.9, 0.35, V(mx, DECK + mh * 0.62, 0), V(mx, DECK + mh * 0.62 + 0.35, 0), 12), darkWood); // cesto da gávea
      for (const [hy, len] of [[0.48, 0.5], [0.8, 0.34]] as const) {
        const y = DECK + mh * hy, L = mh * len;
        sb.add(cyl(0.22, 0.14, L, V(mx, y, -L / 2), V(mx, y, L / 2), 8), darkWood);
        furl.add(cyl(0.38, 0.3, L * 0.9, V(mx + 0.25, y - 0.2, -L * 0.45), V(mx + 0.25, y - 0.2, L * 0.45), 8), canvasM);
        // vela enfunada (plano 3): quadrilátero curvado abaixo da verga
        const sg = new THREE.PlaneGeometry(L * 0.92, mh * (hy === 0.48 ? 0.36 : 0.26), 10, 6), p = sg.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < p.count; i++) { const zz = p.getX(i), yy = p.getY(i), bw = 1 - (zz / (L * 0.46)) ** 2, bh = 1 - (yy / (mh * 0.18)) ** 2; p.setXYZ(i, 1.2 * Math.max(0, bw) * Math.max(0.2, bh), yy, zz); }
        sg.computeVertexNormals(); sg.translate(mx + 0.35, y - mh * (hy === 0.48 ? 0.18 : 0.13), 0);
        set.add(sg, canvasM);
      }
      for (const s of [1, -1]) for (let k = 0; k < 4; k++) {
        const bx = mx - 1.4 + k * 0.9, bz = s * halfB(bx) * 0.86;
        sb.add(rope(V(bx, DECK + 1.2, bz), V(mx, DECK + mh * 0.62, s * 0.7)), ropeM);
        sb.add(rope(V(mx, DECK + mh * 0.66, s * 0.6), V(mx - 0.6, DECK + mh * 0.95, 0)), ropeM);
      }
    }
    // estais entre mastros e para o gurupés
    sb.add(rope(V(12, DECK + 26, 0), V(33, DECK + 7.2, 0)), ropeM);
    sb.add(rope(V(0, DECK + 30, 0), V(12, DECK + 18, 0)), ropeM);
    sb.add(rope(V(-13.5, DECK + 18.5, 0), V(0, DECK + 14, 0)), ropeM);
    sb.build(S); furl.build(this.furled); set.build(this.sails);
    S.add(this.furled, this.sails);
    // bandeiras suecas (popa e mastros)
    const fm = new THREE.MeshLambertMaterial({ map: flagSE(), side: THREE.DoubleSide });
    for (const [x, y, w] of [[-24.6, QDECK + 5.5, 3.2], [12, DECK + 27.8, 2.4], [0, DECK + 31.8, 2.8], [-13.5, DECK + 19.8, 2.2]] as const) {
      const g = new THREE.PlaneGeometry(w, w * 0.62, 12, 1); g.translate(-w / 2, 0, 0); g.rotateY(Math.PI / 2);
      const m = new THREE.Mesh(g, fm); m.position.set(x, y, 0); m.rotation.y = -Math.PI / 2; m.castShadow = true;
      S.add(m); this.flags.push(m);
      S.add(new THREE.Mesh(cyl(0.06, 0.05, w * 0.9, V(x, y - w * 0.6, 0), V(x, y + w * 0.35, 0), 6), ropeM));
    }
    S.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    R.add(S);
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  /** posa tudo no quadro f; devolve o ponto de foco */
  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotAt(f), L = LIGHTS[s.light], K = LOOK[s.light];
    // ---- navio ----
    const nv = navio(t, f), roll = nv.roll;
    this.ship.position.set(...nv.pos); this.ship.rotation.set(roll, nv.yaw, 0, "YXZ"); this.ship.updateMatrixWorld(true);
    this.sails.visible = s.velas; this.furled.visible = !s.velas;
    // 2ª fileira cresce a partir da base (y = 2,7); ouro surge a partir da popa
    const k2 = Math.max(0.001, nv.linha2); this.upper.scale.set(1, k2, 1); this.upper.position.y = 2.7 * (1 - k2);
    const kg = Math.max(0.001, nv.ouro); this.goldG.scale.setScalar(kg); this.goldG.position.set(-24.4 * (1 - kg), QDECK * (1 - kg), 0);
    this.goldMat.emissive.setRGB(2.2 * nv.brilho, 1.5 * nv.brilho, 0.25 * nv.brilho);
    const museu = s.lugar === "museu";
    this.museu.visible = museu; this.water.visible = !museu; this.cidade.visible = !museu;
    for (const m of this.clouds) m.visible = !museu;
    // ---- câmera (plano 1 vai presa ao navio) ----
    const c = camAt(f);
    const P = V(...c.pos), Lk = V(...c.look), up = V(0, 1, 0);
    if (s.ride) { P.applyMatrix4(this.ship.matrixWorld); Lk.applyMatrix4(this.ship.matrixWorld); up.applyQuaternion(this.ship.quaternion); }
    cam.position.copy(P); cam.up.copy(up); cam.lookAt(Lk); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    // ---- sol: relativo à câmera de abertura do plano, congelado no plano ----
    const c0 = camAt(s.a), fw = V(c0.look[0] - c0.pos[0], 0, c0.look[2] - c0.pos[2]).normalize();
    const az = THREE.MathUtils.degToRad(L.az + (s.id === 3 ? -40 : 0)), el = THREE.MathUtils.degToRad(s.lugar === "museu" ? 72 : L.el);
    const right = V(-fw.z, 0, fw.x);
    const sunDir = fw.clone().multiplyScalar(Math.cos(az)).addScaledVector(right, Math.sin(az)).multiplyScalar(Math.cos(el)).add(V(0, Math.sin(el), 0)).normalize();
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = s.id === 1 ? 22 : s.id === 2 ? 40 : s.id === 6 || s.id === 10 ? 80 : 60;
    const focus = Lk.clone();
    this.sun.position.copy(focus).addScaledVector(sunDir, 220); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    // ---- céu, névoa, nuvens, mar ----
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((d) => THREE.MathUtils.degToRad(d)); su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    if (museu) { untone("#4a4050", this.fog.color); this.fog.near = 40; this.fog.far = 220; } else { untone(L.fog, this.fog.color); this.fog.near = 40; this.fog.far = 420; }
    scene.fog = this.fog; scene.background = null;
    for (const m of this.clouds) m.lookAt(cam.position.x, m.position.y, cam.position.z);
    const Wu = this.WU, wc = K.water;
    untone("#2f7fa8", Wu.wNearC.value); untone("#25679a", Wu.wMidC.value); untone("#7fa6c8", Wu.wFarC.value);
    untone(wc.crest, Wu.wCrest.value); untone("#123f66", Wu.wTrough.value); untone(wc.glint, Wu.wGlint.value);
    Wu.wShade.value.set(...wc.shade); Wu.wTime.value = t;
    for (const fl of this.flags) {
      const p = fl.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < p.count; i++) { const u = (i % 13) / 12; p.setX(i, 0.22 * u * Math.sin(t * 5 - u * 5 + fl.position.y)); }
      p.needsUpdate = true;
    }
    // ---- elenco ----
    const rightV = V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0);
    const camInfo = { pos: cam.position, right: rightV, sun: sunDir };
    begin(s.light, camInfo);
    const st: Stage = { places: [], fx: [] };
    this.stage(f, t, s.id, camInfo, st, roll);
    this.frustum.setFromProjectionMatrix(this.m4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    let ai = 0;
    for (const p of st.places) {
      const sc2 = p.scale ?? 1;
      if (!this.frustum.intersectsSphere(this.sph.set(this.v.set(p.x, p.y + 1.1 * sc2, p.z), 3.5))) continue;
      const a = this.actor(ai++);
      const [w, h, k] = p.size ?? [300, 500, 0.5];
      a.r = this.pool.req(p.key, w, h, k, p.draw);
      a.mesh.visible = true; a.mesh.position.set(p.x, p.y, p.z);
      a.mesh.rotation.set(0, p.yaw ?? Math.atan2(cam.position.x - p.x, cam.position.z - p.z), p.roll ?? 0);
      a.mesh.scale.set(p.mirror ? -sc2 : sc2, sc2, sc2);
      a.mesh.castShadow = L.actorShadow;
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

  /** ponto do convés (referencial do navio) para o mundo */
  private onShip(x: number, y: number, z: number) { return V(x, y, z).applyMatrix4(this.ship.matrixWorld); }

  private stage(f: number, t: number, id: number, cam: { pos: THREE.Vector3; right: THREE.Vector3; sun: THREE.Vector3 }, out: Stage, roll: number) {
    const lead = LEAD / FPS;
    if (id === 1 || id === 2) {
      const zAxis = V(0, 0, 1).applyQuaternion(this.ship.quaternion);
      for (const c of CREW) {
        const u = runU(t, c.lag), dir = runDir(t, c.lag), lanez = (c.lane - 1) * 0.55;
        const zl = u * (halfB(c.x) * 0.86 - 0.9) + lanez * (1 - Math.abs(u)) * 0.6;
        const wp = this.onShip(c.x, DECK, zl);
        const stopped = t >= STOP;
        const ph = ((t - c.lag) * 2.4 + hh(c.i, 6)) % 1;
        const view = dir === 0 ? { side: false, mirror: false, fs: 1 } : viewOf(cam, wp.x, wp.z, zAxis.x * dir, zAxis.z * dir);
        let expr: Expr = c.i % 3 === 0 ? "grin" : c.i % 3 === 1 ? "neutral" : "smile_closed";
        if (t > W.balancava - lead) expr = c.i % 2 ? "nervous" : "suspicious";
        if (stopped) expr = c.i % 3 === 2 ? "nervous" : "shock";
        const blink = lidAt(t, c.i, [W.balancava, STOP]);
        const pl = person(cam, { i: c.i, o: SAILORS[c.i % 4], okey: `m${c.i % 4}` }, wp.x, wp.y, wp.z, { side: view.side, mirror: view.mirror },
          { expr, mode: stopped || dir === 0 ? "stand" : "march", phase: ph, blink, look: stopped ? 0 : dir }, { expr, mode: "march", phase: ph, stride: 1.6 * view.fs, blink, stomp: 1.3 });
        out.places.push({ ...pl, roll });
        blob(out, wp.x, wp.y, wp.z);
      }
      // almirante no tombadilho
      const ap = this.onShip(-20.6, QDECK, 2.2);
      const angry = t > W.mandaram - lead;
      const raise = clamp01((t - (W.mandaram - lead)) / 0.25);
      out.places.push({ ...person(cam, { i: 99, o: ADM.o, okey: "adm" }, ap.x, ap.y, ap.z, { side: false, mirror: false },
        { expr: angry ? "angry" : t > W.balancava ? "suspicious" : "stern", mode: "stand", blink: lidAt(t, 99, [W.mandaram]), wave: angry ? raise : undefined, look: angry ? 1 : 0 }, { expr: "stern" }), roll });
      blob(out, ap.x, ap.y, ap.z);
    }
    const pop = (k: string, cw: number, ch: number, draw: (p: Pen) => void, x: number, y: number, z: number, w: number, h: number, soft = false) =>
      out.fx.push({ key: k, cw, ch, draw, x, y, z, w, h, soft });
    const q30 = (u: number) => Math.round(clamp01(u) * 30) / 30;
    // multidão no cais: n pessoas numa faixa; todos acenam (fase própria), metade pula
    const multidao = (n: number, x0: number, x1: number, z0: number, fileiras: number, base: number, ex: (i: number) => Expr, look = -1) => {
      const porFila = Math.ceil(n / fileiras);
      for (let i = 0; i < n; i++) {
        const x = x0 + ((i % porFila) + 0.5) * ((x1 - x0) / porFila) + (hh(i, 3) - 0.5) * 0.8, z = z0 + Math.floor(i / porFila) * 1.6 + (hh(i, 5) - 0.5) * 0.6;
        const wave = i % 4 === 3 ? undefined : 0.5 + 0.5 * Math.sin(t * (6 + (i % 3)) + i * 1.7);
        const jump = i % 2 === 0 ? 0.3 * Math.max(0, Math.sin(t * 8.5 + i * 0.9)) : 0;
        out.places.push(person(cam, { i: base + i, o: FOLK[i % 6], okey: `p${i % 6}` }, x, D0 + jump, z, { side: false, mirror: false },
          { expr: ex(i), mode: "stand", wave, blink: lidAt(t, base + i), look: i % 5 === 0 ? -look : look }, { expr: ex(i) }));
        blob(out, x, D0, z);
      }
    };
    const festa = (i: number): Expr => (["laugh", "grin", "relief_open", "smile_closed"] as Expr[])[i % 4];
    if (id === 3) {
      multidao(26, 4, 31, 14.2, 2, 200, festa);
      for (let i = 0; i < 8; i++) {
        const wp = this.onShip(-10 + i * 2.6, DECK, halfB(-10 + i * 2.6) * 0.8);
        out.places.push(person(cam, { i: 300 + i, o: SAILORS[i % 4], okey: `m${i % 4}` }, wp.x, wp.y, wp.z, { side: false, mirror: false }, { expr: "grin", mode: "stand", wave: 0.5 + 0.5 * Math.sin(t * 6 + i) }, { expr: "grin" }));
      }
    }
    if (id === 4 || id === 5) {
      // o rei: convencido; abre o braço para o navio em "orgulho"; ri em "muitos canhões"; sorrisão no ouro
      const [kx, kz] = id === 4 ? [3.4, 15.2] : [4.0, 19.5];
      const rex: Expr = id === 4 ? (t > W.orgulho - lead ? "grin" : "smug") : t > W.estatuas - lead ? "grin" : t > W.muitos - lead ? "laugh" : "smug";
      const wave = id === 4 ? clamp01((t - (W.orgulho - lead)) / 0.3) : 0.7 + 0.3 * Math.sin(t * 5);
      out.places.push(person(cam, { i: 400, o: REI.o, okey: "rei" }, kx, D0, kz, { side: false, mirror: false }, { expr: rex, mode: "stand", wave, blink: lidAt(t, 400, [W.orgulho, W.muitos, W.estatuas]), look: -1 }, { expr: rex }));
      blob(out, kx, D0, kz);
      multidao(14, 7, 24, 14.4, 2, 410, (i) => (i % 3 ? "smile" : "grin"));
    }
    if (id === 6) {
      multidao(72, -34, 34, 14.0, 4, 500, festa);
      // salva de canhões: fumaça saindo das portinholas de estibordo, em sequência da proa para a popa
      for (let k = 0; k < 11; k++) {
        const x = 13 - k * 2.6, t0 = W.estreia + 0.15 * k, u = (t - t0) / 1.6;
        if (u < 0 || u >= 1) continue;
        const wp = this.onShip(x, 1.4, halfB(x) + 0.6 + u * 2.2);
        pop(`puff${q30(u)}`, 300, 300, (pp) => fxPuff(pp, q30(u)), wp.x, wp.y + u * 1.2, wp.z, 3 + 2.5 * u, 3 + 2.5 * u, true);
      }
    }
    if (id === 7 || id === 8) {
      // rajadas de vento: traços brancos com contorno atravessando da esquerda para a direita
      for (const tv of [W.vento, W.segundo]) {
        const u = (t - (tv - 0.5)) / 1.6;
        if (u < 0 || u >= 1) continue;
        for (let k = 0; k < 5; k++) {
          const off = (k - 2) * 3.2, wp = this.onShip(-30 + 60 * u + k * 2, 8 + off + 2 * Math.sin(k), 9 + k * 1.5);
          pop(`vento${k % 3}`, 600, 200, (pp) => vento(pp, k % 3), wp.x, wp.y, wp.z, 9, 3);
        }
      }
    }
    if (id === 8 || id === 9) {
      // água entrando pelas portinholas de baixo (estibordo, o lado que deitou)
      if (t > W.agua - lead) for (let k = 0; k < 9; k++) {
        const x = -10.4 + k * 2.6, u = ((t - W.agua + k * 0.13) * 1.4) % 1;
        const wp = this.onShip(x, 1.6, halfB(x) + 0.2);
        pop(`spl${q30(u)}`, 800, 800, (pp) => fxSplash(pp, q30(u)), wp.x, Math.max(wp.y, 0.9), wp.z, 3.2, 3.2, true);
      }
    }
    if (id === 11) {
      // o casco sobe escorrendo: respingos na linha d'água
      if (t < W.fundo + 0.5) for (let k = 0; k < 7; k++) {
        const x = -18 + k * 6, u = ((t + k * 0.21) * 1.1) % 1;
        const wp = this.onShip(x, 0, halfB(x) + 0.4);
        pop(`spl${q30(u)}`, 800, 800, (pp) => fxSplash(pp, q30(u)), wp.x, 0.4, wp.z, 4, 4, true);
      }
    }
    if (id === 12 || id === 13) {
      // visitantes nas passarelas (y = 1,3) e no piso, olhando o navio
      for (let i = 0; i < 34; i++) {
        const lado = i % 2 ? 1 : -1, piso = i % 5 === 0;
        const x = -34 + (i * 2.1) % 68 + (hh(i, 7) - 0.5), y = piso ? -4.6 : 1.3, z = piso ? lado * 16 : lado * 11.9;
        const ex: Expr = i % 4 === 0 ? "shock" : i % 4 === 1 ? "smile" : i % 4 === 2 ? "smile_closed" : "neutral";
        out.places.push(person(cam, { i: 600 + i, o: FOLK[i % 6], okey: `p${i % 6}` }, x, y, z, { side: false, mirror: false }, { expr: ex, mode: "stand", blink: lidAt(t, 600 + i), look: lado > 0 ? -1 : 1 }, { expr: ex }));
        blob(out, x, y, z);
      }
    }
  }
}
