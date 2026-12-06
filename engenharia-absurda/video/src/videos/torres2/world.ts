// 007 parte 2 — mundo: CIDADE (Lower Manhattan do Hudson: fumaça no alto das torres; à noite as torres somem e
// ficam os dois feixes de luz do memorial; ao amanhecer, as torres inteiras do gancho da parte 1), COLUNA (uma
// coluna de aço num andar em chamas: a camada contra fogo cai em placas; o aço esquenta), DIAGRAMA (o trecho em
// corte do Blender: os andares acendem, os pisos cedem e puxam a fachada — shape keys) e PREDIO (o prédio alto de
// hoje com as mudanças das regras, em placas 3D). Tom sério: nada de impacto, de queda ou de vítima.
import * as THREE from "three";
import { Batch, boxGeo, V, lam } from "./build";
import { ctex, cloudHD } from "./paint";
import { LIGHTS, LOOK } from "./lights";
import { TONE, CHAR, untone, twoTone } from "./shade";
import { NOINK } from "./ink";
import { Pool, Fx, Stage, begin } from "./atores";
import type { Pen } from "../../lib/toon";
import { Placa3D } from "../../lib/placa3d";
import { aplicarRitmo, corteEm } from "../../lib/ritmo";
import { FPS, W, CIDADE, COLUNA, DIAGRAMA, PREDIO, NORTE, SUL, SHOTS, GOLPES, CORTES, shotOf, keyed, clamp01, Shot, pr } from "./story";

const janelas = () => ctex("janelasNY", 512, 512, (g, r) => {
  g.fillStyle = "#b9b4aa"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) for (let x = 0; x < 512; x += 32) {
    g.fillStyle = r() < 0.15 ? "#e8d9a0" : ["#46505e", "#3d4654", "#525c6a"][Math.floor(r() * 3)]; g.fillRect(x + 6, y + 8, 20, 18);
  }
});
const basic = (cor: string, op = 1, add = false) => new THREE.MeshBasicMaterial({ color: cor, transparent: op < 1 || add, opacity: op, depthWrite: !add,
  blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: false, fog: false });
const semInk = (o: THREE.Object3D) => { o.traverse((c) => c.layers.set(NOINK)); return o; };
/** fumaça escura e densa (não o fxPuff claro do cartoon) */
const fumo = (p: Pen, ph: number, cor: string) => {
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4, d = 30 + 26 * (i % 3), r = 70 + 22 * ((i * 7) % 3);
    p.ell(150 + d * Math.cos(a), 150 + d * 0.8 * Math.sin(a), r, r * 0.85, `rgba(${cor},${(0.55 * (1 - ph * 0.7)).toFixed(3)})`, 0);
  }
};
const ruido = (t: number, s: number) => 0.5 + 0.25 * Math.sin(t * 13.1 + s * 7.3) + 0.15 * Math.sin(t * 29.7 + s * 3.1) + 0.1 * Math.sin(t * 5.3 + s);

export class World {
  root = new THREE.Group();
  private sets: Record<string, THREE.Group> = {};
  private torres: THREE.Object3D[] = []; private feixes: THREE.Mesh[] = [];
  private placas: { o: THREE.Object3D; p0: THREE.Vector3; q0: THREE.Quaternion; out: THREE.Vector3; t0: number }[] = [];
  private brasa?: THREE.Mesh; private chamas: THREE.Mesh[] = [];
  private morfos: THREE.Mesh[] = []; private andaresFogo: THREE.Mesh[] = [];
  private escada?: THREE.Mesh; private elevador?: THREE.Group; private cabine?: THREE.Mesh; private sinais: THREE.Mesh[] = []; private protecao: THREE.Mesh[] = [];
  private rotulos: { p: Placa3D; entra: number; sai: number; base: THREE.Vector3; cai: number; olhar: THREE.Vector3 }[] = [];
  private pool = new Pool(); private fxs: Fx[] = [];
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial; private fog = new THREE.Fog("#b8d0ec", 300, 2200);
  private clouds: THREE.Mesh[] = [];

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

    // ---- CIDADE ----
    { const g = new THREE.Group(), b = new Batch(), [ox, , oz] = CIDADE;
      const fach = lam("fachNY", () => { const t = janelas(); t.wrapS = t.wrapT = THREE.RepeatWrapping; return { map: t }; });
      const tetos = lam("tetosNY", () => ({ color: "#6f727a" }));
      b.add(boxGeo(V(ox - 380, -0.5, oz - 1600), V(ox + 2000, 0, oz + 1600), 0), lam("chaoNY", () => ({ color: "#8e8b86" })));
      const rio = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3600), lam("hudson", () => ({ color: "#5d7f98" })) as THREE.Material);
      rio.rotation.x = -Math.PI / 2; rio.position.set(ox - 1880, -2, oz); g.add(rio);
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
      b.build(g);
      // Tribute in Light: dois feixes onde estavam as torres (só no plano da noite)
      for (const base of [NORTE, SUL]) {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(9, 14, 3000, 24, 1, true), basic("#9fc4ff", 0.3, true));
        m.position.set(ox + base[0], 1500, oz + base[2]); semInk(m); m.visible = false; this.feixes.push(m); g.add(m);
      }
      this.sets.cidade = g; R.add(g);
    }

    // ---- COLUNA: um andar de escritório em chamas (a coluna entra em usarModelos) ----
    { const g = new THREE.Group(), b = new Batch(), tb = new Batch(), [ox, , oz] = COLUNA;
      b.add(boxGeo(V(ox - 14, -0.3, oz - 14), V(ox + 14, 0, oz + 14)), lam("pisoAndar", () => ({ color: "#8d867c" })));
      tb.add(boxGeo(V(ox - 14, 4.0, oz - 14), V(ox + 14, 4.4, oz + 14)), lam("tetoAndar", () => ({ color: "#5d5a58" })));
      // restos do escritório, longe da coluna (nada atravessa nada)
      const movel = lam("movelAndar", () => ({ color: "#4a4440" }));
      for (const [x, z, w, h, d] of [[-4.5, -3.5, 1.6, 0.75, 0.8], [3.8, -4.2, 1.6, 0.75, 0.8], [-6.5, 1.5, 0.5, 1.4, 1.2], [5.6, 1.0, 1.2, 0.75, 0.7]] as const)
        b.add(boxGeo(V(ox + x - w / 2, 0, oz + z - d / 2), V(ox + x + w / 2, h, oz + z + d / 2)), movel);
      b.add(boxGeo(V(ox - 14, 0, oz - 9.2), V(ox + 14, 4.0, oz - 9.0)), lam("paredeAndar", () => ({ color: "#3d3632" })));
      b.build(g); const teto = new THREE.Group(); tb.build(teto); teto.name = "teto"; g.add(teto);
      // chamas: placas laranja aditivas ao fundo e dos lados, tremulando (o InkPass não contorna)
      for (let i = 0; i < 9; i++) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), basic(i % 3 ? "#ff7a1a" : "#ffb347", 0.6, true));
        const a = -2.4 + (i / 8) * 4.8;
        m.position.set(ox + Math.sin(a) * 8.6, 0.9, oz - Math.cos(a) * 8.6); m.lookAt(ox, 0.9, oz); semInk(m); this.chamas.push(m); g.add(m);
      }
      // brasa: o aço esquentando (casca aditiva um pouco maior que a coluna)
      this.brasa = new THREE.Mesh(new THREE.BoxGeometry(0.93, 3.98, 0.93), basic("#ff7a2a", 0, true));
      this.brasa.position.set(ox, 2.0, oz); semInk(this.brasa); g.add(this.brasa);
      this.sets.coluna = g; R.add(g);
    }

    // ---- DIAGRAMA: chão claro; o corte entra em usarModelos ----
    { const g = new THREE.Group(), [ox, , oz] = DIAGRAMA;
      const b = new Batch(); b.add(boxGeo(V(ox - 400, -0.6, oz - 400), V(ox + 400, -0.1, oz + 400), 0), lam("chaoDiagrama", () => ({ color: "#d9dde2" }))); b.build(g);
      // fogo por andar (andares 3 a 7 do trecho): caixas aditivas que acendem em sequência
      for (let j = 2; j <= 6; j++) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(56, 2.6, 56), basic("#ff6a14", 0, true));
        m.position.set(ox + 1, j * 3.66 + 1.5, oz - 1); semInk(m); this.andaresFogo.push(m); g.add(m);
      }
      this.sets.diagrama = g; R.add(g);
    }

    // ---- PREDIO de hoje: o mesmo trecho em corte + as mudanças das regras ----
    { const g = new THREE.Group(), b = new Batch(), [ox, , oz] = PREDIO;
      b.add(boxGeo(V(ox - 400, -0.6, oz - 400), V(ox + 400, -0.1, oz + 400), 0), lam("chaoPredio", () => ({ color: "#d4dbe3" }))); b.build(g);
      // escada extra: uma caixa de escada nova colada ao núcleo (cresce do chão)
      this.escada = new THREE.Mesh(new THREE.BoxGeometry(6, 36.6, 6), twoTone(new THREE.MeshLambertMaterial({ color: "#ffc21a" })));
      this.escada.geometry.translate(0, 18.3, 0); this.escada.position.set(ox + 17.5, 0, oz + 10); g.add(this.escada);
      // elevador dos bombeiros: poço vermelho com a cabine subindo
      this.elevador = new THREE.Group();
      const poco = new THREE.Mesh(new THREE.BoxGeometry(4, 36.6, 4), twoTone(new THREE.MeshLambertMaterial({ color: "#d63a2f" })));
      poco.geometry.translate(0, 18.3, 0);
      this.cabine = new THREE.Mesh(new THREE.BoxGeometry(4.6, 3, 4.6), twoTone(new THREE.MeshLambertMaterial({ color: "#fbf6ee" })));
      this.elevador.add(poco, this.cabine); this.elevador.position.set(ox + 17.5, 0, oz - 6); g.add(this.elevador);
      // sinalização que brilha: faixas verdes nos pisos (aditivas, pegam bloom)
      for (let j = 1; j <= 10; j++) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 58), basic("#5dff8a", 0, true));
        m.position.set(ox + 30.6, j * 3.66 + 0.25, oz); semInk(m); this.sinais.push(m); g.add(m);
      }
      // proteção mais presa: capas laranja em colunas da fachada (face −X)
      for (let i = 0; i < 9; i++) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.7, 36.6, 0.7), twoTone(new THREE.MeshLambertMaterial({ color: "#f08a2c" })));
        m.geometry.translate(0, 18.3, 0); m.position.set(ox - 31.45, 0, oz - 28 + i * 7); m.scale.y = 0.001; this.protecao.push(m); g.add(m);
      }
      this.sets.predio = g; R.add(g);
      const moldura = lam("molduraPlaca", () => ({ color: "#1f2a44" }));
      const olhar = V(ox + 120, 46, oz + 120);
      const rot = (l: string[], entra: number, sai: number, x: number, y: number, z: number) =>
        this.rotulos.push({ p: new Placa3D(l, 21, 7, moldura as THREE.Material), entra, sai, base: V(ox + x, y, oz + z), cai: 10, olhar });
      rot(["+1 ESCADA"], W.escada - 0.05, W.elevador - 0.35, -6, 49.5, -6);
      rot(["ELEVADOR", "DOS BOMBEIROS"], W.elevador - 0.05, W.sinalizacao - 0.35, -6, 49.5, -6);
      rot(["SINAL QUE", "BRILHA"], W.sinalizacao - 0.05, W.protecao2 - 0.35, -6, 49.5, -6);
      rot(["PROTEÇÃO", "MAIS PRESA"], W.protecao2 - 0.05, 57.0, -6, 49.5, -6);
      for (const r of this.rotulos) g.add(r.p.grupo);
    }
    // 600 °C: placa pendurada no andar em chamas, sem postes
    { const [ox, , oz] = COLUNA;
      const p = new Placa3D(["600 °C"], 1.3, 0.55, lam("molduraPlaca", () => ({ color: "#1f2a44" })) as THREE.Material, "#ff7a1a", "#1f2a44", false);
      this.rotulos.push({ p, entra: W.seiscentos - 0.05, sai: 24.0, base: V(ox - 1.25, 2.75, oz + 1.1), cai: 1.2, olhar: V(ox - 4.5, 2.75, oz + 6) });
      this.sets.coluna.add(p.grupo);
    }

    R.traverse((o) => { if ((o as THREE.Mesh).isMesh && o.layers.mask !== 1 << NOINK) { o.castShadow = true; o.receiveShadow = true; } });
    this.sky.castShadow = false;
    this.sets.coluna.getObjectByName("teto")?.traverse((o) => { o.castShadow = false; });
  }

  private converter(o: THREE.Object3D) {
    const cache = new Map<THREE.Material, THREE.Material>();
    o.traverse((c) => {
      const m = c as THREE.Mesh;
      if (!m.isMesh) return;
      const src = m.material as THREE.MeshStandardMaterial;
      if (!cache.has(src)) cache.set(src, twoTone(new THREE.MeshLambertMaterial({ map: src.map ?? null, aoMap: m.name.startsWith("coluna_aco") ? null : src.aoMap ?? null, aoMapIntensity: 1,
        color: src.color ?? new THREE.Color("#ffffff"), side: THREE.DoubleSide })));
      m.material = cache.get(src)!; m.castShadow = true; m.receiveShadow = true;
    });
  }

  /** torres.glb (torres) + torres2.glb (corte que cede, coluna com as placas) */
  usarModelos(cena1: THREE.Object3D, cena2: THREE.Object3D) {
    this.converter(cena1); this.converter(cena2);
    const tn = cena1.getObjectByName("torre_norte"), ts = cena1.getObjectByName("torre_sul");
    if (tn) { tn.position.set(CIDADE[0] + NORTE[0], 0, CIDADE[2] + NORTE[2]); this.sets.cidade.add(tn); this.torres.push(tn); }
    if (ts) { ts.position.set(CIDADE[0] + SUL[0], 0, CIDADE[2] + SUL[2]); this.sets.cidade.add(ts); this.torres.push(ts); }
    const corte = cena2.getObjectByName("corte2"), col = cena2.getObjectByName("coluna");
    if (corte) {
      const hoje = corte.clone(true); hoje.position.set(PREDIO[0], 0, PREDIO[2]); this.sets.predio.add(hoje);
      corte.position.set(DIAGRAMA[0], 0, DIAGRAMA[2]); this.sets.diagrama.add(corte);
      corte.traverse((c) => { const m = c as THREE.Mesh; if (m.isMesh && m.morphTargetInfluences?.length) this.morfos.push(m); });
    }
    if (col) {
      col.position.set(COLUNA[0], 0, COLUNA[2]); this.sets.coluna.add(col); col.updateMatrixWorld(true);
      col.children.filter((c) => c.name.startsWith("placa_")).forEach((o, i) => {
        const out = V(o.position.x, 0, o.position.z).normalize();
        const andar = 3 - Math.floor(i % 4);                                   // de cima para baixo, "andar por andar"
        this.placas.push({ o, p0: o.position.clone(), q0: o.quaternion.clone(), out, t0: W.arrancou + 0.05 + andar * 0.32 + (Math.floor(i / 4) % 4) * 0.06 });
      });
    }
  }

  private fx(i: number) { while (this.fxs.length <= i) this.fxs.push(new Fx(this.root)); return this.fxs[i]; }

  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotOf(SHOTS, f);
    const luz = s.luz, L = LIGHTS[luz], K = LOOK[luz];
    for (const [nome, g] of Object.entries(this.sets)) g.visible = nome === s.lugar;

    // torres: presentes de dia e ao amanhecer; à noite (memorial) dão lugar aos feixes
    const noite = s.clima === "noite";
    this.torres.forEach((o) => { o.visible = !noite; });
    this.feixes.forEach((m) => { m.visible = noite && s.lugar === "cidade"; (m.material as THREE.MeshBasicMaterial).opacity = 0.32 * pr(t, s.a / FPS, s.a / FPS + 1.6, "pico_suave"); });

    // coluna: as placas da camada contra fogo caem; o aço esquenta
    const eixo = new THREE.Vector3(), q = new THREE.Quaternion();
    for (const pl of this.placas) {
      const dt = t - pl.t0;
      if (dt <= 0) { pl.o.position.copy(pl.p0); pl.o.quaternion.copy(pl.q0); continue; }
      const k = clamp01(dt / 0.55), giro = (Math.PI / 2) * k * k;
      const faixa = Math.floor(pl.p0.y), yChao = 0.045 + faixa * 0.003, d = 0.06 + (0.5 + faixa * 1.02) * k;  // deitam em fila, sem se sobrepor
      const y = yChao + (pl.p0.y - yChao) * (1 - k * k);
      pl.o.position.set(pl.p0.x + pl.out.x * d, y, pl.p0.z + pl.out.z * d);
      eixo.set(0, 1, 0).cross(pl.out).normalize();
      pl.o.quaternion.copy(q.setFromAxisAngle(eixo, giro)).multiply(pl.q0);
    }
    if (this.brasa) {
      const kb = s.id === "4" ? pr(t, W.seiscentos - 0.3, W.seiscentos + 1.2, "pico_suave") : 0;
      (this.brasa.material as THREE.MeshBasicMaterial).opacity = kb * (0.16 + 0.06 * ruido(t, 2));
    }
    const kFogo = s.lugar === "coluna" ? 1 : 0;
    this.chamas.forEach((m, i) => {
      const h = 1.6 + 1.2 * ruido(t, i);
      m.scale.set(2.6 + 0.6 * ruido(t, i + 4), h, 1); m.position.y = h / 2; (m.material as THREE.MeshBasicMaterial).opacity = kFogo * (0.45 + 0.3 * ruido(t * 1.3, i));
    });

    // diagrama: os andares acendem em sequência; depois os pisos cedem e puxam a fachada
    this.andaresFogo.forEach((m, j) => {
      const on = s.lugar === "diagrama" ? pr(t, W.combustivel + 0.25 * j, W.combustivel + 0.25 * j + 0.5, "pico_suave") : 0;
      (m.material as THREE.MeshBasicMaterial).opacity = on * (0.22 + 0.08 * ruido(t, j));
    });
    const cede = pr(t, W.pisos, W.ceder + 0.6, "pico_suave"), curva = pr(t, W.puxaram, W.dentro + 0.4, "pico_suave");
    for (const m of this.morfos) m.morphTargetInfluences![0] = (m.name.includes("fachada") ? curva : cede) * 2.5;  // exagero didático (diagrama)

    // prédio de hoje: cada mudança entra na sua palavra
    if (this.escada) this.escada.scale.y = Math.max(0.001, pr(t, W.escada - 0.1, W.escada + 0.5, "pico"));
    if (this.cabine) { this.cabine.visible = t > W.elevador - 0.1; this.cabine.position.y = 1.5 + 32 * pr(t, W.elevador, W.elevador + 1.6, "pico_suave"); }
    if (this.elevador) this.elevador.scale.set(1, Math.max(0.001, pr(t, W.elevador - 0.15, W.elevador + 0.35, "pico")), 1);
    this.sinais.forEach((m, j) => { (m.material as THREE.MeshBasicMaterial).opacity = pr(t, W.sinalizacao + j * 0.06, W.sinalizacao + j * 0.06 + 0.25, "pico_suave") * (0.85 + 0.15 * Math.sin(t * 6 + j)); });
    this.protecao.forEach((m, i) => { m.scale.y = Math.max(0.001, pr(t, W.protecao2 + i * 0.05, W.protecao2 + i * 0.05 + 0.4, "pico")); });
    for (const r of this.rotulos) r.p.pose(t, r.entra, r.sai, r.base, r.cai, r.olhar);

    // câmera do plano + ritmo (mão leve, golpes, cortes de 1–2 quadros)
    const c = keyed(s.cam, f), ct = corteEm(t, CORTES);
    const pos = ct ? ct.pos : c.pos, look = ct ? ct.look : c.look;
    cam.position.set(...pos); cam.up.set(0, 1, 0); cam.lookAt(...look);
    cam.fov = ct ? ct.fov : c.fov;
    aplicarRitmo(cam, t, GOLPES, s.ritmo);
    const interior = s.lugar === "coluna";
    cam.near = interior ? 0.05 : 0.5; cam.far = 9000; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const focus = V(...look);

    const c0 = keyed(s.cam, s.a), fw = V(c0.look[0] - c0.pos[0], 0, c0.look[2] - c0.pos[2]).normalize(), right = V(-fw.z, 0, fw.x);
    const az = THREE.MathUtils.degToRad(interior ? 160 : L.az), el = THREE.MathUtils.degToRad(interior ? 50 : L.el);
    const sunDir = fw.clone().multiplyScalar(Math.cos(az)).addScaledVector(right, Math.sin(az)).multiplyScalar(Math.cos(el)).add(V(0, Math.sin(el), 0)).normalize();
    const cinza = s.clima === "cinza" ? 0.75 : 0;
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI * (1 + 0.4 * cinza);
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI * (1 - 0.55 * cinza);
    const Rr = s.lugar === "cidade" ? 700 : s.lugar === "diagrama" || s.lugar === "predio" ? 70 : 10;
    const alvo = s.lugar === "cidade" ? V(CIDADE[0], 150, CIDADE[2]) : s.lugar === "coluna" ? V(COLUNA[0], 1.5, COLUNA[2]) : focus;
    this.sun.position.copy(alvo).addScaledVector(sunDir, 1500); this.sun.target.position.copy(alvo);
    const sc = this.sun.shadow.camera; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 50; sc.far = 3500; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat * (1 - 0.35 * cinza);
    if (interior) { TONE.uLitCol.value.set(1.35, 0.72, 0.38); TONE.uShadeCol.value.set(0.34, 0.24, 0.2); TONE.uShadeLift.value.set(0.06, 0.035, 0.025); }
    else if (noite) { TONE.uLitCol.value.set(0.42, 0.46, 0.62); TONE.uShadeCol.value.set(0.16, 0.17, 0.26); TONE.uShadeLift.value.set(0.03, 0.035, 0.06); TONE.uSat.value = 0.7; }
    else if (luz === "golden") { TONE.uShadeCol.value.set(0.46, 0.43, 0.44); TONE.uShadeLift.value.set(0.05, 0.05, 0.055); }
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms;
    const ceu = noite ? ["#1b2540", "#141c33", "#0f1527", "#0b0f1d", "#070a14"] : K.sky.c;
    ceu.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((d) => THREE.MathUtils.degToRad(d)); su.e.value.set(e[1], e[2], e[3], e[4]); su.cinza.value = cinza;
    this.sky.position.copy(cam.position); this.sky.visible = !interior && s.lugar !== "escuro";
    this.clouds.forEach((m, i) => { const a = (i / 10) * Math.PI * 2 + 0.5, d = 2600; m.position.set(cam.position.x + Math.cos(a) * d, 600 + (i % 4) * 120, cam.position.z + Math.sin(a) * d); const w = 700 + (i % 4) * 160; m.scale.set(w, w / 2, 1); m.lookAt(cam.position.x, m.position.y, cam.position.z); m.visible = !interior && !noite && s.lugar !== "escuro" && cinza < 0.8; });
    if (interior) { untone("#2a1c16", this.fog.color); this.fog.near = 6; this.fog.far = 16; }
    else if (noite) { untone("#121a2c", this.fog.color); this.fog.near = 700; this.fog.far = 3600; }
    else if (s.clima === "cinza") { untone("#aeb4bd", this.fog.color); this.fog.near = 500; this.fog.far = 3400; }
    else { untone(L.fog, this.fog.color); this.fog.near = s.lugar === "cidade" ? 900 : 300; this.fog.far = s.lugar === "cidade" ? 4200 : 1500; }
    scene.fog = this.fog; scene.background = interior ? new THREE.Color("#1a120e") : s.lugar === "escuro" ? new THREE.Color("#07080c") : null;

    // ---- fumaça (fx) ----
    begin(luz, { pos: cam.position, right: V(0, 0, 0).setFromMatrixColumn(cam.matrixWorld, 0), sun: sunDir });
    const st: Stage = { places: [], fx: [] };
    this.stage(t, s, st);
    let fi = 0;
    for (const p of st.fx) {
      const e2 = this.fx(fi++);
      e2.r = this.pool.req(p.key, p.cw, p.ch, 1, p.draw); e2.use(!!p.soft);
      e2.mesh.visible = true; e2.mesh.position.set(p.x, p.y, p.z);
      e2.mesh.quaternion.copy(cam.quaternion); e2.mesh.rotateZ(p.rot ?? 0);
      e2.mesh.scale.set(p.w, p.h, 1);
    }
    for (let i = fi; i < this.fxs.length; i++) this.fxs[i].mesh.visible = false;
    this.pool.flush();
    for (let i = 0; i < fi; i++) this.fxs[i].bind();
    return focus;
  }

  private stage(t: number, s: Shot, out: Stage) {
    const puff = (i: number, ph: number, x: number, y: number, z: number, w: number) => {
      const q = Math.round(ph * 20) / 20, cor = s.lugar === "coluna" ? "52,44,42" : "84,86,94";
      out.fx.push({ key: `fumo${s.lugar}${q}`, cw: 300, ch: 300, draw: (pp) => fumo(pp, q, cor), x, y, z, w, h: w, soft: true, rot: i * 1.3 });
    };
    // fumaça no alto das torres (dia cinza)
    if (s.lugar === "cidade" && s.clima === "cinza") for (let i = 0; i < 16; i++) {
      const ph = (t * 0.12 + i / 16) % 1, base = i % 2 ? SUL : NORTE, y = (i % 2 ? 300 : 345) + ph * 160;
      puff(i, ph, CIDADE[0] + base[0] + 10 + ph * 60, y, CIDADE[2] + base[2] + 30 + ph * 260, 45 + ph * 120);
    }
    // fumaça junto ao teto do andar em chamas, longe da coluna
    if (s.lugar === "coluna") for (let i = 0; i < 6; i++) {
      const ph = (t * 0.18 + i / 6) % 1, a = -2.2 + i * 0.85;
      puff(i, ph, COLUNA[0] + Math.sin(a) * 6.5, 3.2 + ph * 0.5, COLUNA[2] - Math.cos(a) * 6.5, 2.2 + ph * 1.6);
    }
  }
}
