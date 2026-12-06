// 007 parte 1 — mundo: CIDADE (Lower Manhattan visto do Hudson, com as torres do Blender, aviões em silhueta e
// clima por plano), OBRA (a torre subindo, anos 60), DIAGRAMA (trecho em corte: tubo, núcleo, treliças; colunas
// cortadas e setas de carga) e ESCRITORIO (o engenheiro). Tom sério: nada de impacto, nenhuma vítima.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "./build";
import { ctex, cloudHD, planksHD } from "./paint";
import { LIGHTS, LOOK } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Actor, Fx, Stage, begin, person, blob, lidAt } from "./atores";
import { Expr, Outfit, fxPuff } from "../../lib/toon";
import { FPS, W, CIDADE, OBRA, DIAGRAMA, ESCRITORIO, NORTE, SUL, SHOTS, shotOf, keyed, clamp01, Shot, pr } from "./story";

const janelas = () => ctex("janelasNY", 512, 512, (g, r) => {
  g.fillStyle = "#b9b4aa"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) for (let x = 0; x < 512; x += 32) {
    g.fillStyle = r() < 0.15 ? "#e8d9a0" : ["#46505e", "#3d4654", "#525c6a"][Math.floor(r() * 3)]; g.fillRect(x + 6, y + 8, 20, 18);
  }
});
const pranchetaTex = () => ctex("pranchetaTorre", 512, 512, (g) => {
  g.fillStyle = "#eef1f5"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "#2f5f8a"; g.lineWidth = 3;
  for (let x = 0; x < 512; x += 32) { g.globalAlpha = 0.25; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 512); g.stroke(); g.beginPath(); g.moveTo(0, x); g.lineTo(512, x); g.stroke(); }
  g.globalAlpha = 1; g.lineWidth = 5; g.strokeRect(150, 40, 90, 430); g.strokeRect(280, 80, 90, 390);
  for (let y = 60; y < 470; y += 14) { g.beginPath(); g.moveTo(150, y); g.lineTo(240, y); g.stroke(); }
  g.fillStyle = "#c0353a"; g.font = "bold 44px Montserrat, sans-serif"; g.fillText("707?", 300, 70);
});

const OPERARIO: Outfit[] = [
  { jacket: "#4a5a6a", pants: "#2b2f3d", boots: "#2a201a", hat: "cap", cap: "#e8c45a" },
  { jacket: "#7a6a52", pants: "#3b3f52", boots: "#2a201a", hat: "cap", cap: "#e8c45a" },
];
const ENGENHEIRO: Outfit = { jacket: "#f2efe6", pants: "#2b2f3d", boots: "#141217", hat: "hair", hair: "#3a2a20", buttons: "#d9dde0" };
const COLEGA: Outfit = { jacket: "#8a9aa8", pants: "#2b2f3d", boots: "#141217", hat: "hair", hair: "#6a6a6a", moustache: "#6a6a6a" };

export class World {
  root = new THREE.Group();
  private sets: Record<string, THREE.Group> = {};
  private torres: THREE.Object3D[] = []; private a707?: THREE.Object3D; private a767: THREE.Object3D[] = [];
  private rombo = new THREE.Group(); private setas: THREE.Mesh[] = [];
  private pool = new Pool(); private actors: Actor[] = []; private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial; private fog = new THREE.Fog("#b8d0ec", 300, 2200);
  private clouds: THREE.Mesh[] = [];
  private frustum = new THREE.Frustum(); private m4 = new THREE.Matrix4(); private v = new THREE.Vector3(); private sph = new THREE.Sphere();

  constructor() {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() }, cinza: { value: 0 } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; uniform float cinza; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el));
          vec3 g = vec3(dot(c, vec3(0.3, 0.59, 0.11))) * vec3(0.95, 0.97, 1.0) + 0.05;
          gl_FragColor = vec4(mix(c, g, cinza), 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(3500, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1.1);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6); this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    const maps = [0, 1, 2, 3].map((q) => cloudHD(q, LOOK.day.cloud));
    for (let i = 0; i < 10; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: maps[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      m.layers.set(NOINK); this.clouds.push(m); R.add(m);
    }

    // ---- CIDADE: Lower Manhattan (quarteirões genéricos), o Hudson a oeste ----
    { const g = new THREE.Group(), b = new Batch(), [ox, , oz] = CIDADE;
      const chao = lam("chaoNY", () => ({ color: "#8e8b86" }));
      const agua = lam("hudson", () => ({ color: "#5d7f98" }));
      const tetos = lam("tetosNY", () => ({ color: "#6f727a" }));
      const fach = lam("fachNY", () => { const t = janelas(); t.wrapS = t.wrapT = THREE.RepeatWrapping; return { map: t }; });
      b.add(boxGeo(V(ox - 380, -0.5, oz - 1600), V(ox + 2000, 0, oz + 1600), 0), chao);
      const rio = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3600), agua as THREE.Material); rio.rotation.x = -Math.PI / 2; rio.position.set(ox - 1880, -2, oz); g.add(rio);
      let s = 7;
      const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
      for (let x = -330; x <= 1400; x += 55) for (let z = -1200; z <= 1200; z += 55) {
        const pertoTorre = Math.hypot(x - NORTE[0], z - NORTE[2]) < 70 || Math.hypot(x - SUL[0], z - SUL[2]) < 70;
        if (pertoTorre || rnd() < 0.15) continue;
        const dist = Math.hypot(x, z), alt = 25 + rnd() * (dist < 500 ? 190 : 110) * (x < -200 ? 0.5 : 1);
        const w = 22 + rnd() * 18, d = 22 + rnd() * 18;
        const geo = boxGeo(V(ox + x - w / 2, 0, oz + z - d / 2), V(ox + x + w / 2, alt, oz + z + d / 2));
        const uv = geo.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / 16, uv.getY(i) * alt / 16);
        b.add(geo, fach);
        b.add(boxGeo(V(ox + x - w / 2 + 1, alt, oz + z - d / 2 + 1), V(ox + x + w / 2 - 1, alt + 3, oz + z + d / 2 - 1)), tetos);
      }
      b.build(g); this.sets.cidade = g; R.add(g);
    }

    // ---- OBRA (anos 60): a estrutura subindo, guindastes no topo ----
    { const g = new THREE.Group(), b = new Batch(), [ox, , oz] = OBRA;
      b.add(boxGeo(V(ox - 300, -0.5, oz - 300), V(ox + 300, 0, oz + 300), 0), lam("terraObra", () => ({ color: "#9a8a72" })));
      const amarelo = lam("guindaste", () => ({ color: "#e8b830" }));
      for (const [x, z, h] of [[-8, 6, 150], [10, -10, 150]] as const) {
        b.add(boxGeo(V(ox + x - 1, 0, oz + z - 1), V(ox + x + 1, h, oz + z + 1)), amarelo);                 // torre do guindaste
        b.add(boxGeo(V(ox + x - 1, h, oz + z - 30), V(ox + x + 1, h + 2, oz + z + 12)), amarelo);           // lança
        b.add(boxGeo(V(ox + x - 3, h - 2, oz + z + 8), V(ox + x + 3, h + 4, oz + z + 13)), lam("contrapeso", () => ({ color: "#6a6a70" })));
      }
      b.build(g); this.sets.obra = g; R.add(g);
    }

    // ---- DIAGRAMA: o trecho em corte (entra em usarModelos), com o rombo e as setas de carga ----
    { const g = new THREE.Group(), [ox, , oz] = DIAGRAMA;
      const b = new Batch(); b.add(boxGeo(V(ox - 400, -0.6, oz - 400), V(ox + 400, -0.1, oz + 400), 0), lam("chaoDiagrama", () => ({ color: "#d9dde2" }))); b.build(g);
      const escuro = new THREE.MeshBasicMaterial({ color: "#2a2730" });
      const borda = new THREE.MeshBasicMaterial({ color: "#e2453c" });
      const rb = new THREE.Mesh(new THREE.BoxGeometry(17, 10, 1.4), escuro); rb.position.set(ox - 10, 17, oz - 31.8); this.rombo.add(rb);
      for (const [w, h, x, y] of [[18, 0.5, 0, 5.2], [18, 0.5, 0, -5.2], [0.5, 10.8, -9, 0], [0.5, 10.8, 9, 0]] as const) {
        const e = new THREE.Mesh(new THREE.BoxGeometry(w, h, 1.6), borda); e.position.set(ox - 10 + x, 17 + y, oz - 32.6); e.layers.set(NOINK); this.rombo.add(e);
      }
      g.add(this.rombo);
      const ouro = new THREE.MeshBasicMaterial({ color: "#ffc21a" });
      for (const s of [-1, 1]) for (const k of [0, 1]) {
        const seta = new THREE.Group() as unknown as THREE.Mesh;
        const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 10, 10), ouro); haste.position.y = -5;
        const ponta = new THREE.Mesh(new THREE.ConeGeometry(1.3, 2.6, 12), ouro); ponta.position.y = -11; ponta.rotation.x = Math.PI;
        seta.add(haste, ponta); seta.traverse((o) => o.layers.set(NOINK));
        seta.position.set(ox - 10 + s * (12 + k * 5), 31, oz - 34); this.setas.push(seta); g.add(seta);
      }
      this.sets.diagrama = g; R.add(g);
    }

    // ---- ESCRITÓRIO (anos 60) ----
    { const g = new THREE.Group(), b = new Batch(), tb = new Batch(), [ox, , oz] = ESCRITORIO;
      const parede = lam("paredeEscritorio", () => ({ color: "#c9d3b6", side: THREE.DoubleSide }));
      const madeira = lam("madeiraEscritorio", () => ({ color: "#8a6a4a" }));
      b.add(boxGeo(V(ox - 6, -0.1, oz - 3), V(ox + 6, 0, oz + 6)), lam("pisoEscritorio", () => ({ map: planksHD(), color: "#a58a6a" })));
      b.add(boxGeo(V(ox - 6, 0, oz - 3.2), V(ox + 6, 3.4, oz - 3)), parede);
      for (const s of [-1, 1]) b.add(boxGeo(V(ox + s * 6 - 0.1, 0, oz - 3.2), V(ox + s * 6 + 0.1, 3.4, oz + 6)), parede);
      tb.add(boxGeo(V(ox - 6.2, 3.4, oz - 3.4), V(ox + 6.2, 3.6, oz + 6)), parede);
      b.add(boxGeo(V(ox - 2.6, 1.0, oz - 3.05), V(ox + 2.6, 2.8, oz - 2.98)), lam("janelaEscritorio", () => ({ color: "#9fc3e0" })));  // janela com o céu
      for (const x of [-1.0, 0.0, 1.0]) b.add(boxGeo(V(ox + x - 0.05, 1.0, oz - 2.97), V(ox + x + 0.05, 2.8, oz - 2.9)), madeira);
      // prancheta inclinada com o desenho da torre
      b.add(boxGeo(V(ox - 0.9, 0, oz - 0.6), V(ox - 0.8, 0.95, oz - 0.5)), madeira); b.add(boxGeo(V(ox + 0.8, 0, oz - 0.6), V(ox + 0.9, 0.95, oz - 0.5)), madeira);
      const pr2 = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.3), twoTone(new THREE.MeshLambertMaterial({ map: pranchetaTex() })));
      pr2.position.set(ox, 1.25, oz - 0.45); pr2.rotation.x = -0.6; g.add(pr2);
      b.add(boxGeo(V(ox + 1.8, 0, oz - 1.6), V(ox + 3.6, 0.8, oz - 0.6)), madeira);                       // mesa
      b.build(g); const teto = new THREE.Group(); tb.build(teto); teto.traverse((o) => { o.castShadow = false; }); g.add(teto);
      this.sets.escritorio = g; R.add(g);
    }

    R.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    this.sky.castShadow = false;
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

  /** torres, corte e aviões do Blender (torres.glb) */
  usarModelos(cena: THREE.Object3D) {
    this.converter(cena);
    const pegar = (n: string) => cena.getObjectByName(n);
    const tn = pegar("torre_norte"), ts = pegar("torre_sul"), cr = pegar("corte"), a7 = pegar("a707"), a76 = pegar("a767");
    if (tn) { tn.position.set(CIDADE[0] + NORTE[0], 0, CIDADE[2] + NORTE[2]); this.sets.cidade.add(tn); this.torres.push(tn); }
    if (ts) { ts.position.set(CIDADE[0] + SUL[0], 0, CIDADE[2] + SUL[2]); this.sets.cidade.add(ts); this.torres.push(ts); }
    if (cr) {
      const d = cr.clone(true); d.position.set(DIAGRAMA[0], 0, DIAGRAMA[2]); this.sets.diagrama.add(d);
      for (let i = 0; i < 4; i++) { const c = cr.clone(true); c.position.set(OBRA[0], i * 36.6, OBRA[2]); this.sets.obra.add(c); }  // a obra: 40 andares de esqueleto
    }
    if (a7) { this.a707 = a7; this.sets.cidade.add(a7); }
    if (a76) for (let i = 0; i < 2; i++) { const c = i ? a76.clone(true) : a76; this.a767.push(c); this.sets.cidade.add(c); }
  }

  private actor(i: number) { while (this.actors.length <= i) this.actors.push(new Actor(this.root)); return this.actors[i]; }
  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotOf(SHOTS, f);
    const luz = s.luz, L = LIGHTS[luz], K = LOOK[luz];
    for (const [nome, g] of Object.entries(this.sets)) g.visible = nome === s.lugar;
    // aviões: o 707 do projeto passa devagar na neblina (shot 5); os 767 cruzam alto e rápido (shot 6). Nunca em direção às torres.
    if (this.a707) {
      this.a707.visible = s.id === "5";
      const u = clamp01((t - 26.4) / 10.4);
      this.a707.position.set(-360, 250, -420 + 560 * u); this.a707.rotation.set(0, -Math.PI / 2, 0);
    }
    this.a767.forEach((a, i) => {
      a.visible = s.id === "6";
      const u = clamp01((t - 39.0 - i * 0.7) / 6.5);
      a.position.set(-260 - i * 50, 470 + i * 35, -420 + 840 * u); a.rotation.set(0, -Math.PI / 2, 0);
    });
    // diagrama: o rombo e as setas só no shot 7
    const k7 = s.id === "7" ? pr(t, W.cortadas - 0.2, W.cortadas + 0.4, "pico_suave") : 0;
    this.rombo.visible = s.id === "7" && k7 > 0.01; this.rombo.scale.setScalar(Math.max(0.01, k7));
    const kS = s.id === "7" ? pr(t, W.passaram, W.vizinhas + 0.3, "pico_suave") : 0;
    this.setas.forEach((st, i) => { st.visible = kS > 0.01; st.scale.set(1, Math.max(0.01, kS), 1); st.rotation.z = (i < 2 ? -1 : 1) * 0.55; });

    const c = keyed(s.cam, f);
    if (s.id === "5" && this.a707) { const ap = this.a707.position; c.look = [ap.x + 220, ap.y + 5, ap.z + 40]; c.pos = [ap.x - 330, ap.y + 15, ap.z - 140]; }
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.look);
    cam.fov = c.fov; cam.near = s.lugar === "escritorio" ? 0.05 : 0.5; cam.far = 9000; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const focus = V(...c.look);

    const c0 = keyed(s.cam, s.a), fw = V(c0.look[0] - c0.pos[0], 0, c0.look[2] - c0.pos[2]).normalize(), right = V(-fw.z, 0, fw.x);
    const interior = s.lugar === "escritorio";
    const az = THREE.MathUtils.degToRad(interior ? 150 : L.az), el = THREE.MathUtils.degToRad(interior ? 55 : L.el);
    const sunDir = fw.clone().multiplyScalar(Math.cos(az)).addScaledVector(right, Math.sin(az)).multiplyScalar(Math.cos(el)).add(V(0, Math.sin(el), 0)).normalize();
    const cinza = s.clima === "neblina" ? 0.9 : s.clima === "cinza" ? 0.75 : 0;
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI * (1 + 0.4 * cinza);
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI * (1 - 0.55 * cinza);
    const Rr = s.lugar === "cidade" ? 700 : s.lugar === "obra" ? 170 : s.lugar === "diagrama" ? 70 : 8;
    const alvo = s.lugar === "cidade" ? V(CIDADE[0], 150, CIDADE[2]) : focus;
    this.sun.position.copy(alvo).addScaledVector(sunDir, 1500); this.sun.target.position.copy(alvo);
    const sc = this.sun.shadow.camera; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 50; sc.far = 3500; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat * (1 - 0.35 * cinza);
    if (interior) { TONE.uShadeCol.value.set(0.48, 0.45, 0.4); TONE.uShadeLift.value.set(0.06, 0.05, 0.04); }
    else if (luz === "golden") { TONE.uShadeCol.value.set(0.46, 0.43, 0.44); TONE.uShadeLift.value.set(0.05, 0.05, 0.055); }
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms;
    K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((d) => THREE.MathUtils.degToRad(d)); su.e.value.set(e[1], e[2], e[3], e[4]); su.cinza.value = cinza;
    this.sky.position.copy(cam.position); this.sky.visible = !interior;
    this.clouds.forEach((m, i) => { const a = (i / 10) * Math.PI * 2 + 0.5, d = 2600; m.position.set(cam.position.x + Math.cos(a) * d, 600 + (i % 4) * 120, cam.position.z + Math.sin(a) * d); const w = 700 + (i % 4) * 160; m.scale.set(w, w / 2, 1); m.lookAt(cam.position.x, m.position.y, cam.position.z); m.visible = !interior && cinza < 0.8; });
    if (interior) { untone("#3a3a40", this.fog.color); this.fog.near = 20; this.fog.far = 90; }
    else if (s.clima === "neblina") { untone("#b9bec6", this.fog.color); this.fog.near = 120; this.fog.far = 1100; }
    else if (s.clima === "cinza") { untone("#aeb4bd", this.fog.color); this.fog.near = 500; this.fog.far = 3400; }
    else { untone(L.fog, this.fog.color); this.fog.near = s.lugar === "cidade" ? 900 : 300; this.fog.far = s.lugar === "cidade" ? 4200 : 1500; }
    scene.fog = this.fog; scene.background = interior ? new THREE.Color("#141217") : null;

    // ---- elenco ----
    const camInfo = { pos: cam.position, right: V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), sun: sunDir };
    begin(luz, camInfo);
    const st: Stage = { places: [], fx: [] };
    this.stage(t, s, camInfo, st);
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

  private stage(t: number, s: Shot, cam: { pos: THREE.Vector3; right: THREE.Vector3; sun: THREE.Vector3 }, out: Stage) {
    const p = (i: number, o: Outfit, key: string, x: number, y: number, z: number, expr: Expr, extra: object = {}, sc = 1) => {
      out.places.push(person(cam, { i, o, okey: key }, x, y, z, { side: false, mirror: false }, { expr, mode: "stand", blink: lidAt(t, i), ...extra }, { expr }, sc));
      blob(out, x, y, z, sc);
    };
    if (s.lugar === "obra") {
      const [ox, , oz] = OBRA;
      for (let i = 0; i < 4; i++) p(300 + i, OPERARIO[i % 2], `op${i % 2}`, ox - 40 + i * 6, 0, oz + 45 + (i % 2) * 4, "neutral", { look: 1 });
    }
    if (s.lugar === "escritorio") {
      const [ox, , oz] = ESCRITORIO;
      p(310, ENGENHEIRO, "eng", ox - 1.3, 0, oz + 0.4, t > W.ese - 0.1 ? "suspicious" : "neutral", { look: 1 });
      p(311, COLEGA, "col", ox + 1.4, 0, oz + 0.6, t > W.bater ? "nervous" : "neutral", { look: -1 });
    }
    // shot 8: fumaça discreta no alto das torres, vista de longe
    if (s.id === "8") for (let i = 0; i < 6; i++) {
      const ph = ((t * 0.25 + i / 6) % 1), base = i % 2 ? SUL : NORTE, y = (i % 2 ? 330 : 365) + ph * 90;
      out.fx.push({ key: `fumo${Math.round(ph * 30) / 30}`, cw: 300, ch: 300, draw: (pp) => fxPuff(pp, Math.round(ph * 30) / 30), x: CIDADE[0] + base[0] + 20 + ph * 70, y, z: CIDADE[2] + base[2] - 10, w: 40 + ph * 60, h: 40 + ph * 60, soft: true });
    }
  }
}
