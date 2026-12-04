// 001 — Vasa (65,7 s, voz Puck). Tudo é função pura do quadro. Tempos das palavras: public/vasa/palavras.json.
// Decupagem: engenharia-absurda/roteiros/001-vasa-decupagem.md. Toda reação cai LEAD quadros antes da palavra.
import { curva, NomeCurva } from "../../lib/curvas";

export const FPS = 30;
export const TOTAL = 1897; // 63,2 s (CTA novo: pergunta + comentário)
export const D0 = 1.6; // cais sobre a água (m)
export const DECK = 4.2; // convés no referencial do navio
export const QDECK = 7.4; // tombadilho
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const pr = (t: number, a: number, b: number, c: NomeCurva = "pico") => curva(c, clamp01((t - a) / (b - a)));

/** palavras-chave (s) */
export const W = {
  marinheiros: 0.6, conves: 3.0, guerra: 4.2, na: 4.8, terceira: 5.0, volta: 5.5, balancava: 6.5, mandaram: 7.9, parar: 8.2, e: 9.12,
  era: 11.6, vasa: 12.0, orgulho: 12.9, rei: 13.6, rei2: 15.0, muitos: 16.4, dois: 19.1, estatuas: 21.2, alto: 22.8,
  estreia: 24.2, estocolmo: 24.9, cais: 26.4, vento: 28.0, deitou1: 29.2, voltou: 30.5, segundo: 31.7, deitou2: 32.6, agua: 34.0,
  canoa: 38.2, peso: 39.6, virar: 41.4, afundou: 42.5, quilometro: 44.9, trezentos: 46.6, fundo: 49.2,
  hoje: 50.0, milhao: 50.7, navio: 53.2, lugar: 55.5, voce: 56.12, vasa2: 57.61, comenta: 58.59, manda: 59.87, amigo: 60.25, vai: 61.39, fim: 62.14,
};
export const LEAD = 2;
const L = LEAD / FPS;

export type Lugar = "mar" | "museu";
export type ShotDef = { id: number; a: number; b: number; light: "day" | "golden"; ride: boolean; lugar: Lugar; velas: boolean };
// cortes nas pausas da fala
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 150, light: "day", ride: true, lugar: "mar", velas: false },      // convés: a corrida
  { id: 2, a: 150, b: 271, light: "day", ride: false, lugar: "mar", velas: false },   // proa → almirante
  { id: 3, a: 271, b: 342, light: "day", ride: false, lugar: "mar", velas: true },    // lançaram assim mesmo
  { id: 4, a: 342, b: 441, light: "day", ride: false, lugar: "mar", velas: false },   // o rei
  { id: 5, a: 441, b: 690, light: "day", ride: false, lugar: "mar", velas: false },   // canhões e ouro
  { id: 6, a: 690, b: 810, light: "day", ride: false, lugar: "mar", velas: false },   // a estreia (aéreo)
  { id: 7, a: 810, b: 930, light: "day", ride: false, lugar: "mar", velas: true },    // 1º vento
  { id: 8, a: 930, b: 1095, light: "day", ride: false, lugar: "mar", velas: true },   // 2º vento, água
  { id: 9, a: 1095, b: 1260, light: "day", ride: false, lugar: "mar", velas: true },  // inserto raio-X (2D por cima)
  { id: 10, a: 1260, b: 1389, light: "day", ride: false, lugar: "mar", velas: true }, // afunda (aéreo)
  { id: 11, a: 1389, b: 1494, light: "day", ride: false, lugar: "mar", velas: false }, // 1961
  { id: 12, a: 1494, b: 1677, light: "day", ride: false, lugar: "museu", velas: false }, // museu
  { id: 13, a: 1677, b: TOTAL, light: "day", ride: false, lugar: "museu", velas: false }, // CTA por cima do museu (a cena continua)
];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const FLASHES = [271, 1389]; // flash branco de 4 q: lançamento e "333 anos depois"

// ---------------- corrida da tripulação (planos 1–2) ----------------
export const CROSS = 1.75;
const T0 = 0.15;
export const STOP = W.parar + 0.15;
export const runU = (t: number, lag = 0) => {
  const tt = Math.min(t, STOP) - T0 - lag;
  if (tt <= 0) return 1;
  const n = Math.floor(tt / CROSS), u = (tt - n * CROSS) / CROSS, dir = n % 2 ? 1 : -1;
  const k = curva("geo", Math.min(1, u / 0.82));
  return dir < 0 ? 1 - 2 * k : -1 + 2 * k;
};
export const runDir = (t: number, lag = 0) => {
  const tt = t - T0 - lag;
  if (tt <= 0 || t >= STOP) return 0;
  const n = Math.floor(tt / CROSS), u = (tt - n * CROSS) / CROSS;
  return u > 0.82 ? 0 : n % 2 ? 1 : -1;
};

// ---------------- o navio ----------------
/** posição no mar aberto (planos 7–11) */
export const MAR: V3 = [16, 0, -36];
export const MAR_YAW = -0.42;
export type Navio = { pos: V3; roll: number; yaw: number; linha2: number; ouro: number; brilho: number };
export const navio = (t: number, f: number): Navio => {
  const s = shotAt(f);
  const base: Navio = { pos: [0, 0, 0], roll: 0.012 * Math.sin(t * 1.3), yaw: 0, linha2: 1, ouro: 1, brilho: 0 };
  if (s.id <= 2) {
    const amp = t < STOP ? lerp(2.2, 11, smooth((t - 0.5) / (STOP - 0.5))) : 11 * Math.exp(-(t - STOP) / 1.6);
    const drive = t < STOP ? runU(t, 0.35) : Math.cos(((t - STOP) / 1.55) * Math.PI) * Math.sign(runU(STOP, 0.35) || 1);
    return { ...base, roll: (drive * amp * Math.PI) / 180 };
  }
  if (s.id === 3) { const k = pr(t, s.a / FPS - 0.3, s.b / FPS + 1.5, "pico_suave"); return { ...base, pos: [5 * k, 0, -9 * k], yaw: -0.12 * k }; }
  if (s.id === 5) {
    // a 2ª fileira de canhões "brota" em "muitos canhões"; o ouro aparece em "estátuas douradas"
    return { ...base, linha2: curva("passa", clamp01((t - (W.muitos - L)) / 0.5)), ouro: curva("passa", clamp01((t - (W.estatuas - L)) / 0.45)),
      brilho: 0.35 * clamp01((t - W.estatuas) / 0.3) * clamp01((W.alto + 0.4 - t) / 0.6) };
  }
  if (s.id >= 7 && s.id <= 9) {
    // 1º vento: deita ~20° e volta (ultrapassa um pouco); 2º vento: deita ~38° e não volta
    const g1 = t < W.voltou + 0.4 ? 0.36 * Math.sin(Math.PI * clamp01((t - (W.vento - 0.1)) / (W.voltou + 0.3 - W.vento))) : -0.04 * Math.exp(-(t - W.voltou - 0.4) * 2);
    const g2 = pr(t, W.segundo - 0.1, W.deitou2 + 0.8, "freio") * 0.66 + pr(t, W.agua, 42, "linear") * 0.12;
    return { ...base, pos: MAR, yaw: MAR_YAW, roll: base.roll + Math.max(g1, 0) + (g1 < 0 ? g1 : 0) + g2 };
  }
  if (s.id === 10) {
    const k = pr(t, W.afundou - 0.4, W.quilometro + 0.6, "arranque");
    return { ...base, pos: [MAR[0], -17 * k, MAR[2]], yaw: MAR_YAW, roll: 0.78 + 0.35 * k };
  }
  if (s.id === 11) {
    const k = pr(t, s.a / FPS, W.fundo + 0.2, "freio");
    return { ...base, pos: [MAR[0], -15 * (1 - k), MAR[2]], yaw: MAR_YAW, roll: 0.25 * (1 - k) };
  }
  return base; // 4, 6, 12, 13: atracado / no museu
};
/** ponto no referencial do navio (sem a rolagem) → mundo; para câmeras que seguem o navio no mar */
export const noNavio = (nv: Navio, p: V3): V3 => {
  const c = Math.cos(nv.yaw), sn = Math.sin(nv.yaw);
  return [nv.pos[0] + p[0] * c + p[2] * sn, p[1], nv.pos[2] - p[0] * sn + p[2] * c];
};

// ---------------- câmeras ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Key = { f: number; dur: number; curva: NomeCurva; pos: V3; look: V3; fov: number; roll?: number };
const keyed = (keys: Key[], f: number): Cam => {
  let c: Cam = { pos: keys[0].pos, look: keys[0].look, fov: keys[0].fov, roll: keys[0].roll ?? 0 };
  for (const k of keys) {
    if (f < k.f) break;
    const u = curva(k.curva, clamp01((f - k.f) / k.dur));
    c = { pos: lerp3(c.pos, k.pos, u), look: lerp3(c.look, k.look, u), fov: lerp(c.fov, k.fov, u), roll: lerp(c.roll, k.roll ?? 0, u) };
  }
  return c;
};
const creep = (c: Cam, f: number, a: number, k = 0.0015): Cam => ({ ...c, fov: c.fov * (1 - k * Math.max(0, f - a)) });
const F = (s: number) => Math.round(s * FPS);

const CAMS: Record<number, Key[]> = {
  // 1: no referencial do navio
  1: [
    { f: 0, dur: 1, curva: "linear", pos: [-11.0, DECK + 2.0, 2.8], look: [-2, DECK + 1.1, -1.2], fov: 50 },
    { f: 18, dur: 40, curva: "pico", pos: [-11.0, DECK + 6.4, 2.6], look: [-3.5, DECK + 0.5, -0.6], fov: 56 },
    { f: 95, dur: 50, curva: "pico_suave", pos: [-11.0, DECK + 2.7, -2.8], look: [-2.5, DECK + 1.0, 1.0], fov: 50 },
  ],
  2: [
    { f: 150, dur: 1, curva: "linear", pos: [30, 19, 10], look: [-10, 5.5, 0], fov: 40 },
    { f: 156, dur: 60, curva: "pico_suave", pos: [27, 17.5, 9], look: [-11, 5.8, 0], fov: 38 },
    { f: F(W.mandaram) - 10, dur: 26, curva: "pico", pos: [-10.5, QDECK + 6.0, 2.9], look: [-20.6, QDECK + 1.4, 2.2], fov: 36 },
  ],
  3: [
    { f: 271, dur: 1, curva: "linear", pos: [22, D0 + 1.8, 23.5], look: [4, 6.5, 0], fov: 44 },
    { f: 274, dur: 55, curva: "pico", pos: [29, D0 + 9.5, 32], look: [9, 5.5, -10], fov: 47 },
  ],
  // 4: o rei no cais, navio atrás
  4: [
    { f: 342, dur: 1, curva: "linear", pos: [6.8, D0 + 1.6, 21.5], look: [3.4, D0 + 1.3, 15.2], fov: 34 },
    { f: F(W.orgulho) - 6, dur: 40, curva: "pico", pos: [8.5, D0 + 2.6, 24], look: [-2, 5.5, 3], fov: 46 },
  ],
  // 5: de cima do cais, o navio inteiro; o rei em primeiro plano; depois a popa dourada
  5: [
    { f: 441, dur: 1, curva: "linear", pos: [7, D0 + 9, 28.5], look: [-3, 5.5, 0], fov: 56 },
    { f: F(W.muitos) - 8, dur: 24, curva: "pico", pos: [5, D0 + 7, 25.5], look: [-2, 4.5, 0], fov: 50 },
    { f: F(W.estatuas) - 14, dur: 30, curva: "pico", pos: [-8, D0 + 8, 26], look: [-21, 8, 0], fov: 42 },
  ],
  // 6: aéreo do cais lotado
  6: [
    { f: 690, dur: 1, curva: "linear", pos: [42, 26, 62], look: [2, 3, 10], fov: 44 },
    { f: 692, dur: 110, curva: "pico_suave", pos: [24, 42, 52], look: [-2, 2, 8], fov: 46 },
  ],
};
// planos que seguem o navio no mar: posições no referencial do navio (sem rolagem)
const REL: Record<number, Key[]> = {
  // 7–9: de frente para a proa (um pouco a estibordo): a inclinação vira rotação na tela
  7: [
    { f: 810, dur: 1, curva: "linear", pos: [46, 5, 10], look: [0, 6, 0], fov: 40 },
    { f: 812, dur: 110, curva: "pico_suave", pos: [42, 4.5, 9], look: [0, 6, 0], fov: 40 },
  ],
  8: [
    { f: 930, dur: 1, curva: "linear", pos: [42, 4.5, 9], look: [0, 5.5, 0], fov: 40 },
    { f: F(W.agua) - 14, dur: 26, curva: "pico", pos: [27, 3.2, 11], look: [0, 1.6, 3.5], fov: 38 },
  ],
  9: [{ f: 1095, dur: 1, curva: "linear", pos: [27, 3.2, 11], look: [0, 1.6, 3.5], fov: 38 }],
  10: [
    { f: 1260, dur: 1, curva: "linear", pos: [30, 62, 70], look: [0, 0, 0], fov: 40 },
    { f: 1262, dur: 125, curva: "pico_suave", pos: [40, 78, 88], look: [-4, 0, 6], fov: 42 },
  ],
  11: [
    { f: 1389, dur: 1, curva: "linear", pos: [2, 3.5, 52], look: [0, 6, 0], fov: 46 },
    { f: 1392, dur: 100, curva: "freio", pos: [6, 5.5, 44], look: [0, 6.5, 0], fov: 44 },
  ],
};
// 12–13: museu (navio na origem, galpão escuro)
const MUSEU: Key[] = [
  { f: 1494, dur: 1, curva: "linear", pos: [30, 7, 20], look: [0, 6, 0], fov: 50 },
  { f: 1496, dur: 175, curva: "freio", pos: [20, 9.5, 15], look: [-5, 7, 0], fov: 46 },
  { f: 1677, dur: 290, curva: "pico_suave", pos: [16, 10.5, 13], look: [-7, 8, 0], fov: 44 },
];

export const camAt = (f: number): Cam => {
  const s = shotAt(f), t = f / FPS;
  if (CAMS[s.id]) return creep(keyed(CAMS[s.id], f), f, s.a + 10);
  if (REL[s.id]) {
    const nv = navio(t, f), c = creep(keyed(REL[s.id], f), f, s.a + 10);
    return { ...c, pos: noNavio(nv, c.pos), look: noNavio(nv, c.look) };
  }
  return creep(keyed(MUSEU, f), f, s.a, 0.0006);
};

export const dofAt = (f: number) => {
  const id = shotAt(f).id;
  return { cInf: ({ 1: 9, 2: 5, 3: 6, 4: 13, 5: 5, 6: 0, 7: 4, 8: 9, 9: 9, 10: 0, 11: 4, 12: 5, 13: 9 } as Record<number, number>)[id] ?? 5 };
};
