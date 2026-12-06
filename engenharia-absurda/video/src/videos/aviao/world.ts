// 008 — mundo do "Por que o avião não cai": PISTA (o jato do Blender decola), ASA (perfil com linhas de ar: o ar de
// cima chega antes e o de trás sai para baixo), CARRO (a mão na janela) e CEU (flaps, planeio e a esteira de ar).
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "./build";
import { ctex, cloudHD } from "./paint";
import { LIGHTS, LOOK } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { FPS, W, PISTA, ASA, CARRO, CEU, SHOTS, shotOf, keyed, clamp01, pr, jatoPista } from "./story";

const pistaTex = () => ctex("pistaAviao", 1024, 256, (g) => {
  g.fillStyle = "#55565d"; g.fillRect(0, 0, 1024, 256);
  g.fillStyle = "#f2efe6"; for (let x = 0; x < 1024; x += 128) g.fillRect(x + 20, 122, 70, 12);
  g.fillRect(0, 10, 1024, 6); g.fillRect(0, 240, 1024, 6);
});
const marTex = () => ctex("marNuvens", 1024, 1024, (g, r) => {
  g.fillStyle = "#eef3f8"; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) { g.fillStyle = r() > 0.5 ? "rgba(200,212,228,.55)" : "rgba(255,255,255,.8)"; g.beginPath(); g.ellipse(r() * 1024, r() * 1024, 30 + r() * 90, 18 + r() * 40, 0, 0, 7); g.fill(); }
});

/** linha de corrente aproximada em volta do perfil (corda 6 m, bordo de ataque em x = 0, fuga em x = −6):
 *  sobe e acelera por cima, e depois da asa desce (o ar empurrado para baixo) */
const linha = (y0: number, x: number) => {
  const cima = y0 > 0, d = Math.abs(y0);
  let y = y0 + (cima ? 0.75 : -0.18) * Math.exp(-(((x + 2.4) / 2.6) ** 2)) / (1 + 0.7 * d);
  if (x < -2) y -= 0.16 * (-2 - x) / (1 + 0.35 * d);
  return y;
};

export class World {
  root = new THREE.Group();
  private sets: Record<string, THREE.Group> = {};
  private jato?: THREE.Object3D; private jatoCeu?: THREE.Object3D; private flaps: THREE.Object3D[] = []; private trem?: THREE.Object3D;
  private aerofolio?: THREE.Object3D; private particulas: THREE.Mesh[] = []; private marcadas: THREE.Mesh[] = []; private esteira: THREE.Mesh[] = [];
  private mao = new THREE.Group(); private faixas: THREE.Mesh[] = []; private mar!: THREE.Mesh;
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial; private fog = new THREE.Fog("#b8d0ec", 300, 2200);
  private clouds: THREE.Mesh[] = [];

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
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(3500, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6); this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    const maps = [0, 1, 2, 3].map((q) => cloudHD(q, LOOK.day.cloud));
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: maps[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      m.layers.set(NOINK); this.clouds.push(m); R.add(m);
    }

    // ---- PISTA ----
    { const g = new THREE.Group(), b = new Batch(), [ox, , oz] = PISTA;
      b.add(boxGeo(V(ox - 2000, -0.5, oz - 2000), V(ox + 3000, -0.05, oz + 2000), 0), lam("gramaAeroporto", () => ({ color: "#8fbf5a" })));
      const pista = new THREE.Mesh(new THREE.PlaneGeometry(3200, 60), twoTone(new THREE.MeshLambertMaterial({ map: (() => { const t = pistaTex(); t.wrapS = THREE.RepeatWrapping; t.repeat.set(25, 1); return t; })() })));
      pista.rotation.x = -Math.PI / 2; pista.position.set(ox + 900, 0, oz); g.add(pista);
      b.add(boxGeo(V(ox - 200, 0, oz - 260), V(ox + 120, 22, oz - 200)), lam("terminal", () => ({ color: "#d9dde2" })));
      b.add(boxGeo(V(ox - 200, 22, oz - 262), V(ox + 120, 24, oz - 198)), lam("terminalTeto", () => ({ color: "#8a8f99" })));
      b.add(boxGeo(V(ox + 260, 0, oz - 240), V(ox + 270, 45, oz - 230)), lam("torreControle", () => ({ color: "#e8e6df" })));
      b.add(boxGeo(V(ox + 255, 45, oz - 245), V(ox + 275, 52, oz - 225)), lam("torreVidro", () => ({ color: "#3b5a7a" })));
      b.build(g); this.sets.pista = g; R.add(g);
    }

    // ---- ASA (o perfil entra em usarModelos) com as partículas de ar ----
    { const g = new THREE.Group();
      const branco = new THREE.MeshBasicMaterial({ color: "#ffffff" });
      for (let li = 0; li < 10; li++) for (let p = 0; p < 40; p++) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), branco); m.layers.set(NOINK);
        m.userData = { y0: [-2.2, -1.5, -0.9, -0.45, 0.45, 0.9, 1.4, 1.9, 2.5, 3.1][li], fase: p / 40 };
        this.particulas.push(m); g.add(m);
      }
      for (const cor of ["#ffc21a", "#5bc0de"]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), new THREE.MeshBasicMaterial({ color: cor })); m.layers.set(NOINK); this.marcadas.push(m); g.add(m); }
      this.sets.asa = g; R.add(g);
    }

    // ---- CARRO: a mão para fora da janela, estrada correndo ----
    { const g = new THREE.Group(), b = new Batch(), [ox, , oz] = CARRO;
      b.add(boxGeo(V(ox - 400, -0.2, oz - 60), V(ox + 400, -0.02, oz + 60), 0), lam("gramaEstrada", () => ({ color: "#8fbf5a" })));
      b.add(boxGeo(V(ox - 400, -0.02, oz - 4), V(ox + 400, 0, oz + 4), 0), lam("asfaltoEstrada", () => ({ color: "#55565d" })));
      const carro = lam("carroAzul", () => ({ color: "#2f5f8a" }));
      b.add(boxGeo(V(ox - 2.2, 0.35, oz - 1.6), V(ox + 2.2, 1.1, oz + 0.6)), carro);
      b.add(boxGeo(V(ox - 1.2, 1.1, oz - 1.5), V(ox + 0.8, 1.32, oz + 0.5)), carro);                   // até a base da janela
      b.add(boxGeo(V(ox - 1.2, 1.75, oz - 1.5), V(ox + 0.8, 1.85, oz + 0.5)), carro);                  // teto
      for (const x of [-1.2, 0.8]) b.add(boxGeo(V(ox + x - 0.06, 1.32, oz + 0.42), V(ox + x + 0.06, 1.75, oz + 0.5)), carro);
      b.build(g);
      const pele = twoTone(new THREE.MeshLambertMaterial({ color: "#e0ac7e" })), manga = twoTone(new THREE.MeshLambertMaterial({ color: "#f0ad4e" }));
      const braco = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.55, 10), manga); braco.rotation.x = Math.PI / 2; braco.position.set(0, 0, -0.2);
      const palma = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.035, 0.12), pele); palma.position.set(0, 0, 0.14);
      const dedos = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.1), pele); dedos.position.set(0.15, 0, 0.14);
      this.mao.add(braco, palma, dedos); this.mao.scale.setScalar(1.4); this.mao.position.set(ox - 0.2, 1.45, oz + 0.75); g.add(this.mao);
      const tinta = new THREE.MeshBasicMaterial({ color: "#f2efe6" });
      for (let i = 0; i < 30; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(3, 0.02, 0.15), tinta); f.position.set(ox - 60 + i * 8, 0.01, oz + 1.8); this.faixas.push(f); g.add(f); }
      for (let i = 0; i < 18; i++) { const poste = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.2, 0.15), twoTone(new THREE.MeshLambertMaterial({ color: "#d9dde2" }))); poste.position.set(ox - 60 + i * 14, 0.6, oz + 6); this.faixas.push(poste); g.add(poste); }
      this.sets.carro = g; R.add(g);
    }

    // ---- CEU: mar de nuvens embaixo e a esteira de ar (traços) ----
    { const g = new THREE.Group(), [ox, oy, oz] = CEU;
      const t = marTex(); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 8);
      this.mar = new THREE.Mesh(new THREE.PlaneGeometry(8000, 8000), new THREE.MeshBasicMaterial({ map: t, fog: true }));
      this.mar.rotation.x = -Math.PI / 2; this.mar.position.set(ox, oy - 420, oz); this.mar.layers.set(NOINK); g.add(this.mar);
      const ar = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.85 });
      for (let i = 0; i < 70; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(5, 0.25, 0.25), ar); d.layers.set(NOINK); d.userData = { z: -28 + (i % 14) * 4.3, fase: (i * 0.137) % 1 }; this.esteira.push(d); g.add(d); }
      this.sets.ceu = g; R.add(g);
    }

    R.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    this.sky.castShadow = false; this.mar.castShadow = false;
  }

  private converter(o: THREE.Object3D) {
    const cache = new Map<THREE.Material, THREE.Material>();
    o.traverse((c) => {
      const m = c as THREE.Mesh;
      if (!m.isMesh) return;
      const src = m.material as THREE.MeshStandardMaterial;
      if (!cache.has(src)) cache.set(src, twoTone(new THREE.MeshLambertMaterial({ map: src.map ?? null, color: src.color ?? new THREE.Color("#ffffff"), side: THREE.DoubleSide })));
      m.material = cache.get(src)!; m.castShadow = true; m.receiveShadow = true;
    });
  }

  usarModelos(cena: THREE.Object3D) {
    this.converter(cena);
    const jato = cena.getObjectByName("jato"), af = cena.getObjectByName("aerofolio");
    if (jato) {
      this.jato = jato; this.sets.pista.add(jato);
      this.jatoCeu = jato.clone(true); this.jatoCeu.position.set(...CEU); this.sets.ceu.add(this.jatoCeu);
      this.jatoCeu.traverse((o) => { if (/^flap_[ed]$/.test(o.name)) this.flaps.push(o); if (o.name === "trem") o.visible = false; });
      this.trem = jato.getObjectByName("trem");
    }
    if (af) { this.aerofolio = af; af.position.set(...ASA); af.rotation.set(0, 0, 0.1); this.sets.asa.add(af); }
  }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotOf(SHOTS, f);
    const luz = s.luz, L = LIGHTS[luz], K = LOOK[luz];
    for (const [nome, g] of Object.entries(this.sets)) g.visible = nome === s.lugar;
    // PISTA: o jato corre e decola
    const jp = jatoPista(t);
    if (this.jato) { this.jato.position.set(PISTA[0] + jp.x, PISTA[1] + jp.y, PISTA[2]); this.jato.rotation.set(0, 0, jp.pitch); if (this.trem) this.trem.visible = jp.y < 12; }
    // ASA: partículas nas linhas de corrente (as de cima andam mais rápido) + duas marcadas na corrida do mito
    const [ax, ay, az] = ASA;
    this.particulas.forEach((m) => {
      const { y0, fase } = m.userData as { y0: number; fase: number };
      const vel = y0 > 0 ? 1.35 : 1.0, u = (fase + t * 0.12 * vel) % 1, x = 9 - 26 * u;
      m.position.set(ax + x, ay + linha(y0, x), az + 1.7);
    });
    const corrida = s.id === "4" ? clamp01((t - 21.6) / 4.2) : 0;
    this.marcadas.forEach((m, i) => {
      m.visible = s.id === "4";
      const xx = 3.2 - 12 * clamp01(corrida * (i === 0 ? 1.0 : 0.74));   // a de cima (amarela) chega antes
      m.position.set(ax + xx, ay + linha(i === 0 ? 0.45 : -0.45, xx), az + 1.75);
    });
    // CARRO: a estrada corre; a mão inclina e sobe
    const [cx, , cz] = CARRO;
    this.faixas.forEach((o, i) => { const span = i < 30 ? 240 : 252, base = i < 30 ? cx - 60 + i * 8 : cx - 60 + (i - 30) * 14; o.position.x = cx - 120 + ((((base - (cx - 120)) - t * 22) % span) + span) % span; });
    const inc = pr(t, W.inclina - 0.1, W.inclina + 0.6, "pico_suave"), sobe = pr(t, W.sobe - 0.3, W.sobe + 0.5, "pico_suave");
    this.mao.rotation.set(0, 0, 0.32 * inc); this.mao.position.y = 1.45 + 0.28 * sobe + 0.015 * Math.sin(t * 13);
    // CEU: flaps estendendo (shot 6), planeio descendo (shot 7), esteira empurrada para baixo (shot 8)
    const kf = s.id === "6" ? pr(t, W.flaps - 0.3, W.flaps + 1.2, "pico_suave") : 0;
    this.flaps.forEach((fl) => { fl.rotation.set(0, 0, 0.42 * kf); });
    if (this.jatoCeu) {
      const plan = s.id === "7" ? clamp01((t - 41.8) / 8.7) : 0;
      this.jatoCeu.position.set(CEU[0], CEU[1] - 8 * plan + 0.4 * Math.sin(t * 0.9), CEU[2]);
      this.jatoCeu.rotation.set(0, 0, s.id === "7" ? -0.04 : s.id === "8" ? 0.09 : 0);
    }
    const tm = this.mar.material as THREE.MeshBasicMaterial; if (tm.map) tm.map.offset.x = -t * 0.035;
    this.esteira.forEach((d) => {
      const { z, fase } = d.userData as { z: number; fase: number };
      const u = (fase + t * 0.6) % 1;
      d.visible = s.id === "8";
      d.position.set(CEU[0] - 8 - 70 * u, CEU[1] + 3 - 32 * u * u - Math.abs(z) * 0.05, CEU[2] + z);
      d.rotation.set(0, 0, 0.25 + 0.5 * u);
    });

    const c = keyed(s.cam, f);
    if (s.id === "2" && this.jato) { c.look = [PISTA[0] + jp.x + 12, 6 + jp.y * 0.8, 0]; }
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look);
    cam.fov = c.fov; cam.near = s.lugar === "carro" || s.lugar === "asa" ? 0.05 : 0.5; cam.far = 9000; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const focus = V(...c.look);

    const c0 = keyed(s.cam, s.a), fw = V(c0.look[0] - c0.pos[0], 0, c0.look[2] - c0.pos[2]).normalize(), right = V(-fw.z, 0, fw.x);
    const az2 = THREE.MathUtils.degToRad(L.az), el = THREE.MathUtils.degToRad(L.el);
    const sunDir = fw.clone().multiplyScalar(Math.cos(az2)).addScaledVector(right, Math.sin(az2)).multiplyScalar(Math.cos(el)).add(V(0, Math.sin(el), 0)).normalize();
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = s.lugar === "pista" ? 180 : s.lugar === "ceu" ? 90 : s.lugar === "asa" ? 14 : 8;
    this.sun.position.copy(focus).addScaledVector(sunDir, 800); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 50; sc.far = 2000; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((d) => THREE.MathUtils.degToRad(d)); su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(cam.position);
    this.clouds.forEach((m, i) => { const a = (i / 12) * Math.PI * 2 + 0.5, d = s.lugar === "ceu" ? 900 : 2400; m.position.set(cam.position.x + Math.cos(a) * d, (s.lugar === "ceu" ? CEU[1] - 60 : 500) + (i % 4) * 70, cam.position.z + Math.sin(a) * d); const w = 500 + (i % 4) * 140; m.scale.set(w, w / 2, 1); m.lookAt(cam.position.x, m.position.y, cam.position.z); m.visible = s.lugar !== "asa"; });
    if (s.lugar === "asa") { untone("#cfe3f2", this.fog.color); this.fog.near = 60; this.fog.far = 400; scene.background = new THREE.Color("#bcd6ec"); }
    else { untone(L.fog, this.fog.color); this.fog.near = 600; this.fog.far = 4200; scene.background = null; }
    this.sky.visible = s.lugar !== "asa";
    scene.fog = this.fog;
    return focus;
  }
}
