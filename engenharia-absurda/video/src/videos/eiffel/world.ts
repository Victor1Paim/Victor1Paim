// 006 — mundo do vídeo da Torre Eiffel: PARIS (a torre do Blender no Champ de Mars, o Sena, quarteirões, árvores;
// inverno ↔ verão no mesmo cenário), VIGA (close numa viga rebitada que esquenta e estica) e OFICINA (1889: forja e
// rebitadores). update(f) posa tudo pelo quadro. Exageros didáticos (inclinação, curva do topo) são rotulados na tela.
import * as THREE from "three";
import { Batch, boxGeo, V, lam, house } from "./build";
import { ctex, planksHD, stoneHD, cloudHD, grassHD } from "./paint";
import { LIGHTS, LOOK } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, Stage, begin, person, blob, lidAt } from "./atores";
import { Expr, Outfit } from "../../lib/toon";
import { FPS, W, PARIS, VIGA, OFICINA, SHOTS, shotOf, keyed, clamp01, estacao, diaSol, Shot, pr } from "./story";

const cyl = (r0: number, r1: number, h: number, a: THREE.Vector3, b: THREE.Vector3, seg = 14) => {
  const g = new THREE.CylinderGeometry(r1, r0, h, seg); g.translate(0, h / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize())); g.translate(a.x, a.y, a.z);
  return g;
};
const ferroTex = () => ctex("ferroViga", 1024, 512, (g, r) => {
  g.fillStyle = "#7a5f45"; g.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 1600; i++) { g.fillStyle = ["#735a41", "#806549", "#6d553e", "#86694b"][Math.floor(r() * 4)]; g.globalAlpha = 0.5; g.fillRect(r() * 1024, r() * 512, 4 + r() * 18, 2 + r() * 5); }
  g.globalAlpha = 1;
});
const reguaTex = () => ctex("reguaViga", 1024, 64, (g) => {
  g.fillStyle = "#f4ecd2"; g.fillRect(0, 0, 1024, 64); g.fillStyle = "#141217";
  for (let i = 0; i <= 100; i++) { const x = 4 + i * 10.16, h = i % 10 === 0 ? 40 : i % 5 === 0 ? 28 : 16; g.fillRect(x, 0, 3, h); }
  g.strokeStyle = "#141217"; g.lineWidth = 6; g.strokeRect(3, 3, 1018, 58);
});
const sacoTex = () => ctex("tijoloOficina", 512, 512, (g, r) => {
  g.fillStyle = "#8c5a44"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) for (let x = (y / 32) % 2 ? -32 : 0; x < 512; x += 64) {
    g.fillStyle = ["#9a6249", "#a36a50", "#874f3b", "#955c45"][Math.floor(r() * 4)]; g.fillRect(x + 2, y + 2, 60, 28);
  }
});

// ---------------- elenco ----------------
const TURISTA: Outfit[] = [
  { jacket: "#5bc0de", pants: "#2b2f3d", boots: "#3a2a20", hat: "hair", hair: "#3a2a20" },
  { jacket: "#f2efe6", pants: "#45403a", boots: "#3a2a20", hat: "hair", hair: "#b07a3a", dress: "#d9534f" },
  { jacket: "#f0ad4e", pants: "#2b2f3d", boots: "#141217", hat: "cap", cap: "#2f5f8a" },
  { jacket: "#7b5ac9", pants: "#3b3f52", boots: "#5a3b2a", hat: "hair", hair: "#1e1a18" },
  { jacket: "#3d6b3a", pants: "#2b2f3d", boots: "#141217", hat: "hair", hair: "#d9b26a", dress: "#e8b830" },
];
const INVERNO: Outfit[] = [
  { jacket: "#c0353a", pants: "#2b2f3d", boots: "#141217", hat: "cap", cap: "#f2efe6" },
  { jacket: "#2f5f8a", pants: "#3b3f52", boots: "#3a2a20", hat: "cap", cap: "#c0353a" },
];
const REBITADOR: Outfit[] = [
  { jacket: "#5a4a3a", pants: "#3b3f52", boots: "#2a201a", hat: "cap", cap: "#2b2f3d", moustache: "#3a2a20" },
  { jacket: "#7a6a52", pants: "#2b2f3d", boots: "#2a201a", hat: "cap", cap: "#4a3a2a" },
  { jacket: "#4a5a6a", pants: "#3b3f52", boots: "#2a201a", hat: "hair", hair: "#2a201a", moustache: "#2a201a" },
  { jacket: "#6a4a3a", pants: "#2b2f3d", boots: "#2a201a", hat: "cap", cap: "#2b2f3d" },
];

export class World {
  root = new THREE.Group();
  private sets: Record<string, THREE.Group> = {};
  private torre = new THREE.Group(); private torreBase = new THREE.Group();
  private gramado!: THREE.MeshLambertMaterial; private chao!: THREE.MeshLambertMaterial; private copas!: THREE.MeshLambertMaterial; private telhados: THREE.MeshLambertMaterial[] = [];
  private copasMesh: THREE.Group = new THREE.Group(); private sol!: THREE.Mesh; private curvaPts: THREE.Mesh[] = [];
  private viga = new THREE.Group(); private vigaMat!: THREE.MeshLambertMaterial; private regua!: THREE.Mesh;
  private brasa!: THREE.Mesh; private rebiteVoa!: THREE.Mesh;
  private pool = new Pool(); private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial; private fog = new THREE.Fog("#b8d0ec", 300, 2200);
  private clouds: THREE.Mesh[] = [];
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();
  private cVerde = new THREE.Color("#8fbf5a"); private cNeve = new THREE.Color("#eef2f6"); private cCopa = new THREE.Color("#4f8f3a"); private cGalho = new THREE.Color("#7a6a5a");

  constructor() {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() }, neve: { value: 0 } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; uniform float neve; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el));
          vec3 cinza = vec3(dot(c, vec3(0.3, 0.59, 0.11))) * vec3(0.92, 0.95, 1.02) + 0.08;
          gl_FragColor = vec4(mix(c, cinza, neve * 0.85), 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(2400, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6); this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    const maps = [0, 1, 2, 3].map((q) => cloudHD(q, LOOK.day.cloud));
    for (let i = 0; i < 10; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: maps[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      m.layers.set(NOINK); this.clouds.push(m); R.add(m);
    }

    // ---- PARIS ----
    { const g = new THREE.Group(), b = new Batch(), [ox, , oz] = PARIS;
      this.gramado = lam("gramadoChamp", () => ({ color: "#8fbf5a" })) as THREE.MeshLambertMaterial;
      this.chao = lam("chaoParis", () => ({ color: "#c9c2b4" })) as THREE.MeshLambertMaterial;
      const saibro = lam("saibroChamp", () => ({ color: "#d9c9a3" }));
      const asfalto = lam("asfaltoParis", () => ({ color: "#5a5b62" }));
      const pedra = lam("caisParis", () => ({ map: stoneHD("caisParis", ["#d8cdb8", "#cfc3ad", "#ddd2be", "#c8bca6"], "#a8997f") }));
      b.add(boxGeo(V(ox - 1600, -0.6, oz - 1600), V(ox + 1600, -0.3, oz + 1600), 0), this.chao);           // a cidade (base)
      b.add(boxGeo(V(ox - 90, -0.3, oz + 75), V(ox + 90, -0.1, oz + 900), 0), saibro);                      // aleias do Champ de Mars
      for (const s of [-1, 1]) b.add(boxGeo(V(ox + s * 70 - 22, -0.1, oz + 90), V(ox + s * 70 + 22, 0.0, oz + 880), 0), this.gramado); // gramados
      b.add(boxGeo(V(ox - 25, -0.1, oz + 90), V(ox + 25, 0.0, oz + 880), 0), this.gramado);
      b.add(boxGeo(V(ox - 85, -0.3, oz - 85), V(ox + 85, -0.05, oz + 85), 0), saibro);                     // esplanada sob a torre
      b.add(boxGeo(V(ox - 1600, -0.3, oz - 150), V(ox + 1600, -0.2, oz - 100), 0), asfalto);                // cais
      b.add(boxGeo(V(ox - 1600, -0.3, oz - 300), V(ox + 1600, -0.2, oz - 255), 0), asfalto);
      const agua = new THREE.Mesh(new THREE.PlaneGeometry(3200, 150), lam("senaParis", () => ({ color: "#5f8fb0" })));
      agua.rotation.x = -Math.PI / 2; agua.position.set(ox, -2.2, oz - 177); g.add(agua);                     // o Sena
      for (const s of [-1, 1]) b.add(boxGeo(V(ox - 1600, -3, oz + (s > 0 ? -103 : -255)), V(ox + 1600, -0.2, oz + (s > 0 ? -100 : -252)), 20), pedra);
      b.add(boxGeo(V(ox - 18, -1.2, oz - 255), V(ox + 18, 0.2, oz - 100), 10), pedra);                        // ponte em frente à torre
      for (const x of [-12, 12]) for (let z = -250; z <= -105; z += 16) b.add(boxGeo(V(ox + x - 0.4, 0.2, oz + z), V(ox + x + 0.4, 1.2, oz + z + 0.8)), pedra);
      // quarteirões de prédios parisienses (6–7 andares) em volta, fora do Champ de Mars
      let si = 0;
      for (let x = -1050; x <= 1050; x += 70) for (let z = -1050; z <= 1050; z += 70) {
        const dentroChamp = Math.abs(x) < 130 && z > -95 && z < 950, rio = z > -330 && z < -80, perto = Math.hypot(x, z) < 160;
        if (dentroChamp || rio || perto || Math.hypot(x, z) > 1080) continue;
        if (((x * 7 + z * 13) / 70) % 5 === 0) continue;                                                      // praças
        house(b, ox + x, oz + z, (si % 4) * (Math.PI / 2), 34, 28, 20 + (si % 2) * 3, si % 3); si++;           // 6 fachadas reaproveitadas
      }
      // fileiras de árvores ao longo do Champ de Mars (copas mudam com a estação)
      this.copas = lam("copasParis", () => ({ color: "#4f8f3a" })) as THREE.MeshLambertMaterial;
      const tronco = lam("troncoParis", () => ({ color: "#5a4636" }));
      const cb = new Batch();
      for (const s of [-1, 1]) for (const xo of [96, 112]) for (let z = 110; z <= 880; z += 18) {
        b.add(cyl(0.45, 0.35, 5, V(ox + s * xo, 0, oz + z), V(ox + s * xo, 5, oz + z), 6), tronco);
        cb.add(new THREE.SphereGeometry(4.2, 10, 8).scale(1, 1.15, 1).translate(ox + s * xo, 8, oz + z), this.copas);
      }
      b.build(g); cb.build(this.copasMesh); g.add(this.copasMesh);
      // a torre (o modelo entra em usarTorre); pivô na base para a inclinação didática
      this.torreBase.position.set(ox, 0, oz); this.torreBase.add(this.torre); g.add(this.torreBase);
      // o sol do time-lapse (disco no céu) e a curva do topo (traços)
      this.sol = new THREE.Mesh(new THREE.CircleGeometry(60, 40), new THREE.MeshBasicMaterial({ color: "#fff4c2", fog: false }));
      this.sol.layers.set(NOINK); this.sol.visible = false; g.add(this.sol);
      const traco = new THREE.MeshBasicMaterial({ color: "#e8c45a", fog: false });
      for (let i = 0; i < 48; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.35, 0.35), traco); d.layers.set(NOINK); this.curvaPts.push(d); g.add(d); }
      this.sets.paris = g; R.add(g);
    }

    // ---- VIGA (close): duas cantoneiras + alma rebitada, com régua embaixo ----
    { const g = new THREE.Group(), [ox, , oz] = VIGA;
      this.vigaMat = new THREE.MeshLambertMaterial({ map: ferroTex(), color: "#ffffff" });
      const mat = twoTone(this.vigaMat);
      const b = new Batch();
      b.add(boxGeo(V(-3, 0.0, -0.12), V(5, 0.6, 0.0)), mat);                     // alma
      b.add(boxGeo(V(-3, 0.0, 0.0), V(5, 0.08, 0.22)), mat);                     // cantoneira de baixo
      b.add(boxGeo(V(-3, 0.52, 0.0), V(5, 0.6, 0.22)), mat);                     // cantoneira de cima
      for (let x = -2.8; x <= 4.8; x += 0.32) for (const y of [0.16, 0.44]) b.add(new THREE.SphereGeometry(0.035, 10, 6).scale(1, 1, 0.55).translate(x, y, 0.0), mat); // rebites
      for (let x = -2.6; x <= 4.8; x += 1.6) b.add(cyl(0.05, 0.05, 2.2, V(x, 0.6, -0.1), V(x + 0.9, 2.6, -0.6), 6), mat);          // diagonais da treliça
      b.build(this.viga); this.viga.position.set(ox - 1, 0, oz); g.add(this.viga);
      this.regua = new THREE.Mesh(new THREE.PlaneGeometry(4, 0.2), new THREE.MeshBasicMaterial({ map: reguaTex() }));
      this.regua.position.set(ox + 2, -0.2, oz + 0.25); g.add(this.regua);
      this.sets.viga = g; R.add(g);
    }

    // ---- OFICINA (1889) ----
    { const g = new THREE.Group(), b = new Batch(), tb = new Batch(), [ox, , oz] = OFICINA;
      const piso = lam("pisoOficina", () => ({ map: planksHD(), color: "#8a6a4a", side: THREE.DoubleSide }));
      const tijolo = lam("tijoloOficina", () => ({ map: sacoTex(), side: THREE.DoubleSide }));
      const ferro = lam("ferroOficina", () => ({ map: ferroTex() }));
      const escuro = lam("escuroOficina", () => ({ color: "#2b2622" }));
      const madeira = lam("madeiraOficina", () => ({ color: "#8a6a4a" }));
      b.add(boxGeo(V(ox - 8, -0.1, oz - 4), V(ox + 8, 0, oz + 9)), piso);
      b.add(boxGeo(V(ox - 8, 0, oz - 4.2), V(ox + 8, 6, oz - 4)), tijolo);
      for (const s of [-1, 1]) b.add(boxGeo(V(ox + s * 8 - 0.1, 0, oz - 4.2), V(ox + s * 8 + 0.1, 6, oz + 9)), tijolo);
      tb.add(boxGeo(V(ox - 8.2, 6, oz - 4.4), V(ox + 8.2, 6.2, oz + 9)), madeira);
      // forja: base de tijolo, braseiro e coifa
      b.add(boxGeo(V(ox - 4.2, 0, oz - 1.4), V(ox - 2.6, 0.9, oz - 0.2)), tijolo);
      b.add(boxGeo(V(ox - 4.0, 2.4, oz - 1.4), V(ox - 2.8, 3.2, oz - 0.4)), escuro);
      b.add(cyl(0.25, 0.25, 3, V(ox - 3.4, 3.2, oz - 0.9), V(ox - 3.4, 6, oz - 0.9), 10), escuro);
      // viga sobre cavaletes (onde o rebite é batido)
      for (const x of [-0.2, 2.6]) { b.add(boxGeo(V(ox + x - 0.1, 0, oz - 0.5), V(ox + x + 0.1, 0.9, oz - 0.3)), madeira); b.add(boxGeo(V(ox + x - 0.1, 0, oz + 0.3), V(ox + x + 0.1, 0.9, oz + 0.5)), madeira); }
      b.add(boxGeo(V(ox - 0.8, 0.9, oz - 0.4), V(ox + 3.4, 1.2, oz + 0.4)), ferro);
      for (let x = -0.6; x <= 3.2; x += 0.3) b.add(new THREE.SphereGeometry(0.04, 8, 6).translate(ox + x, 1.2, oz + 0.2), escuro);
      // peças de ferro empilhadas (as 18 mil peças)
      for (let i = 0; i < 8; i++) b.add(boxGeo(V(ox + 4.5, i * 0.18, oz - 2.6 + (i % 2) * 0.1), V(ox + 7.5, i * 0.18 + 0.16, oz - 1.8 + (i % 2) * 0.1)), ferro);
      b.add(boxGeo(V(ox + 0.8, 0, oz - 2.2), V(ox + 1.4, 0.7, oz - 1.6)), escuro);                                   // bigorna
      b.build(g); const teto = new THREE.Group(); tb.build(teto); teto.traverse((o) => { o.castShadow = false; }); g.add(teto);
      this.brasa = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 10).scale(1.3, 0.35, 1), new THREE.MeshBasicMaterial({ color: "#ff7a2a" }));
      this.brasa.position.set(ox - 3.4, 0.95, oz - 0.8); this.brasa.layers.set(NOINK); g.add(this.brasa);
      this.rebiteVoa = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffb347" }));
      this.rebiteVoa.layers.set(NOINK); g.add(this.rebiteVoa);
      this.sets.oficina = g; R.add(g);
    }

    R.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    this.sky.castShadow = false;
  }

  /** a torre do Blender (glTF) → sombreamento de dois tons da casa; farol emissivo */
  usarTorre(modelo: THREE.Object3D) {
    modelo.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const src = m.material as THREE.MeshStandardMaterial;
      m.material = /lamp/i.test(src.name) ? new THREE.MeshBasicMaterial({ color: "#fff1b8" })
        : twoTone(new THREE.MeshLambertMaterial({ map: src.map ?? null, color: src.color ?? new THREE.Color("#ffffff"), side: THREE.DoubleSide }));
      m.castShadow = true; m.receiveShadow = true;
    });
    this.torre.add(modelo);
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotOf(SHOTS, f);
    const luz = s.luz, L = LIGHTS[luz], K = LOOK[luz];
    for (const [nome, g] of Object.entries(this.sets)) g.visible = nome === s.lugar;
    // estação: neve no chão, copas sem folha e céu acinzentado no inverno
    const est = estacao(f);
    this.gramado.color.copy(this.cNeve).lerp(this.cVerde, est);
    this.chao.color.set("#e9edf1").lerp(new THREE.Color("#c9c2b4"), est);
    this.copas.color.copy(this.cGalho).lerp(this.cCopa, est);
    this.copasMesh.scale.set(1, 1, 1);
    this.skyMat.uniforms.neve.value = 1 - est;
    // inclinação didática (shot 6): a torre se inclina para longe do sol (exagerada ~1,2°)
    const dia = diaSol(f), inc = s.id === "6" ? pr(t, W.inclina - 0.4, W.longe + 0.6, "pico_suave") : 0;
    this.torreBase.rotation.set(0, 0, s.id === "6" ? THREE.MathUtils.degToRad(1.2) * inc * (dia < 0.5 ? -1 : 1) * Math.min(1, Math.abs(dia - 0.5) * 4) : 0);
    // sol do time-lapse
    this.sol.visible = s.id === "6";
    const angSol = Math.PI * (0.08 + 0.84 * dia);
    if (this.sol.visible) { this.sol.position.set(Math.cos(angSol) * -380, 520 + Math.sin(angSol) * 260, -1500); this.sol.lookAt(cam.position); }   // dentro do quadro, por trás da torre
    // curva tracejada do topo (shot 7): exagerada (raio 7 m), desenhada ao longo da palavra "curva"
    const curvaK = s.id === "7" ? clamp01((t - (W.curva - 0.3)) / 2.2) : 0;
    this.curvaPts.forEach((d, i) => {
      const a = (i / this.curvaPts.length) * Math.PI * 2, on = i / this.curvaPts.length < curvaK && i % 2 === 0;
      d.visible = on; d.position.set(PARIS[0] + Math.cos(a) * 7, 301, PARIS[2] + Math.sin(a) * 7 * 0.8); d.rotation.set(0, -a, 0);
    });
    // viga: esquenta (cor) e estica (escala) — tudo exagerado para ver
    const quente = s.lugar === "viga" ? pr(t, W.calor - 0.2, W.dilata + 0.6, "pico_suave") : 0;
    this.vigaMat.color.setRGB(1 + 0.55 * quente, 1 + 0.12 * quente, 1 - 0.25 * quente);
    const estica = s.id === "4" ? pr(t, W.estica - 0.2, W.tres + 0.5, "pico_suave") : 0;
    this.viga.scale.set(1 + 0.06 * estica, 1, 1);
    // forja: brasa pulsando e o rebite em brasa voando da forja até a viga (ciclo de 1,6 s)
    (this.brasa.material as THREE.MeshBasicMaterial).color.setHSL(0.06, 1, 0.55 + 0.08 * Math.sin(t * 9));
    const cic = ((t - 39.2) % 1.6) / 1.6, [ox, , oz] = OFICINA;
    this.rebiteVoa.visible = s.lugar === "oficina" && cic < 0.55;
    this.rebiteVoa.position.set(ox - 3.2 + 4.0 * (cic / 0.55), 1.4 + 2.2 * Math.sin(Math.PI * (cic / 0.55)), oz + 0.2);

    const c = keyed(s.cam, f);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look);
    cam.fov = c.fov; cam.near = s.lugar === "paris" ? 0.5 : 0.05; cam.far = 6000; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const focus = V(...c.look);

    const c0 = keyed(s.cam, s.a), fw = V(c0.look[0] - c0.pos[0], 0, c0.look[2] - c0.pos[2]).normalize(), right = V(-fw.z, 0, fw.x);
    const interior = s.lugar === "oficina";
    let sunDir: THREE.Vector3;
    if (s.id === "6") sunDir = V(Math.cos(angSol) * -1, Math.max(0.25, Math.sin(angSol)), -0.9).normalize();
    else {
      const az = THREE.MathUtils.degToRad(interior ? 150 : L.az), el = THREE.MathUtils.degToRad(interior ? 60 : L.el);
      sunDir = fw.clone().multiplyScalar(Math.cos(az)).addScaledVector(right, Math.sin(az)).multiplyScalar(Math.cos(el)).add(V(0, Math.sin(el), 0)).normalize();
    }
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI * (1 + 0.25 * (1 - est));
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI * (0.7 + 0.3 * est);
    const Rr = s.lugar === "paris" ? (s.id === "7" ? 60 : 420) : interior ? 12 : 6;
    const alvoSombra = s.lugar === "paris" && s.id !== "7" ? V(PARIS[0], 120, PARIS[2]) : focus;
    this.sun.position.copy(alvoSombra).addScaledVector(sunDir, 900); this.sun.target.position.copy(alvoSombra);
    const sc = this.sun.shadow.camera; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 50; sc.far = 2000; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat * (0.85 + 0.15 * est);
    if (interior) { TONE.uShadeCol.value.set(0.5, 0.4, 0.32); TONE.uShadeLift.value.set(0.07, 0.05, 0.03); }
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((d) => THREE.MathUtils.degToRad(d)); su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position); this.sky.visible = !interior;
    this.clouds.forEach((m, i) => { const a = (i / 10) * Math.PI * 2 + 0.5, d = 1800; m.position.set(cam.position.x + Math.cos(a) * d, 420 + (i % 4) * 90, cam.position.z + Math.sin(a) * d); const w = 520 + (i % 4) * 120; m.scale.set(w, w / 2, 1); m.lookAt(cam.position.x, m.position.y, cam.position.z); m.visible = !interior; (m.material as THREE.MeshBasicMaterial).color.setScalar(1.1 - 0.15 * (1 - est)); });
    if (interior) { untone("#3a3028", this.fog.color); this.fog.near = 20; this.fog.far = 90; }
    else if (s.lugar === "viga") { untone(L.fog, this.fog.color); this.fog.near = 30; this.fog.far = 400; }
    else { untone(est < 0.5 ? "#d9dee6" : L.fog, this.fog.color); this.fog.near = 500; this.fog.far = 3200; }
    scene.fog = this.fog; scene.background = interior ? new THREE.Color("#141217") : null;

    // ---- elenco ----
    const camInfo = { pos: cam.position, right: V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), sun: sunDir };
    begin(luz, camInfo);
    const st: Stage = { places: [], fx: [] };
    this.stage(t, s, est, camInfo, st);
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

  private stage(t: number, s: Shot, est: number, cam: { pos: THREE.Vector3; right: THREE.Vector3; sun: THREE.Vector3 }, out: Stage) {
    const id = s.id;
    const p = (i: number, o: Outfit, key: string, x: number, y: number, z: number, expr: Expr, extra: object = {}, sc = 1) => {
      out.places.push(person(cam, { i, o, okey: key }, x, y, z, { side: false, mirror: false }, { expr, mode: "stand", blink: lidAt(t, i), ...extra }, { expr }, sc));
      blob(out, x, y, z, sc);
    };
    if (s.lugar === "paris") {
      const roupa = (i: number) => (est < 0.5 ? INVERNO[i % 2] : TURISTA[i % TURISTA.length]);
      const rk = (i: number) => (est < 0.5 ? `inv${i % 2}` : `tur${i % TURISTA.length}`);
      // turistas no Champ de Mars, de frente para a torre (o gancho e as vistas de longe)
      if (id === "1" || id === "5" || id === "6" || id === "10" || id === "2") {
        const zc = id === "1" ? 600 : id === "6" ? 740 : id === "10" ? 470 : id === "2" ? 380 : 300;
        const xc = id === "5" ? 300 : id === "10" ? -48 : id === "2" ? -235 : id === "6" ? 0 : 40;
        for (let i = 0; i < 6; i++) {
          const x = xc + (i - 2.5) * 3.2 + (i % 2) * 0.8, z = zc - (i % 3) * 2.5;
          const olhar = id === "6" && t > W.inclina - 0.1 ? "shock" : id === "1" && t > W.sozinha - 0.1 ? "shock" : i % 2 ? "smile" : "neutral";
          p(200 + i, roupa(i), rk(i), PARIS[0] + x, 0, PARIS[2] + z, olhar as Expr, { look: 0 });
        }
      }
      if (id === "9") for (let i = 0; i < 4; i++) p(220 + i, TURISTA[i], `tur${i}`, PARIS[0] - 8 + i * 5, 0, PARIS[2] + 12 + (i % 2) * 3, t > W.mexe ? "shock" : "neutral", { look: 0 });
    }
    if (s.lugar === "oficina") {
      const [ox, , oz] = OFICINA, bate = Math.sin(t * 9);
      p(240, REBITADOR[0], "reb0", ox - 3.4, 0, oz + 0.6, "stern", { look: 1 });                                         // o foguista na forja
      p(241, REBITADOR[1], "reb1", ox + 0.6, 0, oz + 1.3, "nervous", { look: -1 });                                      // o que pega o rebite
      p(242, REBITADOR[2], "reb2", ox + 1.8, 0, oz + 1.1, "stern", { look: -1, prop: ["hammer", bate > 0 ? -60 : 25] }); // o que martela
      p(243, REBITADOR[3], "reb3", ox + 3.0, 0, oz + 1.4, t > W.rebites - 0.1 ? "grin" : "neutral", { look: -1 });
    }
  }
}
