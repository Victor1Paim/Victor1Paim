// 002 — O prédio que andou (Indiana Bell, 1930). 70,3 s, voz Puck. Tempos: public/indiana/palavras.json.
// Decupagem: engenharia-absurda/roteiros/002-indiana-bell-decupagem.md.
import { curva, NomeCurva } from "../../lib/curvas";

export const FPS = 30;
export const TOTAL = 1998; // 66,6 s (CTA curto: pergunta com justificativa)
export const D0 = 0; // chão da rua
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const pr = (t: number, a: number, b: number, c: NomeCurva = "pico") => curva(c, clamp01((t - a) / (b - a)));
const F = (s: number) => Math.round(s * FPS);

export const W = {
  seiscentas: 0.3, rua: 5.7, central: 7.1, indianapolis: 8.4, maior: 12.7, derrubar: 14.8, cortaria: 15.8, telefone: 16.5, inteira: 17.5,
  arquitetos: 19.1, nao: 20.4, muda: 21.4, toneladas: 23.7, rolos: 25.3, macacos: 25.8, primeiro: 26.8, sul: 28.8, giraram: 30.1, graus: 31.0,
  mais: 32.6, lado: 34.0, quarenta: 34.8, hora: 36.3, devagar: 37.3, sentia: 38.9, passarela: 40.2, porta: 42.4, fora: 43.8,
  sabe: 44.7, mesa: 46.2, copo: 46.9, devagar2: 49.1, tranco: 50.0, derrama: 50.8, mes: 52.5, meia: 53.6, ligacao: 55.1, caiu: 55.7,
  mudaram: 56.2, sem: 58.9, mesa2: 60.4, voce: 61.25, lugar2: 62.52, outro: 64.14, comenta: 64.86, porque: 65.3,
};
export const LEAD = 2;

export type Lugar = "rua" | "sala";
export type ShotDef = { id: number; a: number; b: number; lugar: Lugar };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: F(6.3), lugar: "sala" },         // gancho: escritório; a rua desliza pela janela
  { id: 2, a: F(6.3), b: F(14.4), lugar: "rua" },     // a central; o prédio novo "fantasma"
  { id: 3, a: F(14.4), b: F(18.5), lugar: "rua" },    // derrubar cortaria o telefone (ícones por cima)
  { id: 4, a: F(18.5), b: F(22.6), lugar: "rua" },    // o arquiteto: não derruba, muda de lugar
  { id: 5, a: F(22.6), b: F(31.7), lugar: "rua" },    // rolos e macacos → aéreo: sul, giro de 90°
  { id: 6, a: F(31.7), b: F(36.7), lugar: "rua" },    // aéreo: 30 m para o lado; 40 cm/h
  { id: 7, a: F(36.7), b: F(39.9), lugar: "sala" },   // café na mesa sem uma onda
  { id: 8, a: F(39.9), b: F(44.3), lugar: "rua" },    // a passarela que anda com a porta
  { id: 9, a: F(44.3), b: F(51.7), lugar: "rua" },    // inserto: mesa e copo (2D por cima)
  { id: 10, a: F(51.7), b: F(54.6), lugar: "rua" },   // aéreo: a meia-volta inteira em segundos
  { id: 11, a: F(54.6), b: F(60.9), lugar: "sala" },  // nenhuma ligação caiu; todos nas mesas
  { id: 12, a: F(60.9), b: TOTAL, lugar: "sala" },    // CTA por cima do escritório (a cena continua)
];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const FLASHES = [F(51.7)];

// ---------------- o prédio: p = progresso da mudança (0 → 1) ----------------
/** 0–.3 para o sul (+z 16 m), .3–.6 gira 90°, .6–1 para o oeste (−x 30 m) */
export const pose = (p: number) => {
  const a = clamp01(p / 0.3), b = clamp01((p - 0.3) / 0.3), c = clamp01((p - 0.6) / 0.4);
  return { x: -30 * c, z: 16 * a, yaw: (Math.PI / 2) * b };
};
export const progresso = (t: number, f: number) => {
  const id = shotAt(f).id;
  if (id <= 4) return 0;
  if (id === 5) return 0.3 * pr(t, W.primeiro, W.sul + 0.6, "geo") + 0.3 * pr(t, W.giraram - 0.1, W.graus + 0.5, "pico");
  if (id === 6) return 0.6 + 0.4 * pr(t, W.mais - 0.2, W.hora, "geo");
  if (id === 8) return 0.82 + 0.02 * pr(t, W.passarela, W.fora, "linear");
  if (id === 10) return pr(t, W.mes - 0.2, W.meia + 0.6, "pico");
  return 1;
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

/** a sala (escritório) fica longe, em x = 400: SALA[0] é o canto da janela */
export const SALA: V3 = [400, 0, 0];
const S = (x: number, y: number, z: number): V3 => [SALA[0] + x, y, SALA[2] + z];

const CAMS: Record<number, Key[]> = {
  1: [
    { f: 0, dur: 1, curva: "linear", pos: S(-5.2, 1.7, 3.4), look: S(1, 1.2, -1), fov: 50 },
    { f: 4, dur: 150, curva: "pico_suave", pos: S(-4.2, 1.5, 2.6), look: S(1.5, 1.3, -1.5), fov: 46 },
  ],
  2: [
    { f: F(6.3), dur: 1, curva: "linear", pos: [6, 1.6, 36], look: [0, 12, 0], fov: 56 },
    { f: F(W.maior) - 14, dur: 40, curva: "pico", pos: [14, 2.5, 38], look: [0, 26, 0], fov: 64 },
  ],
  3: [
    { f: F(14.4), dur: 1, curva: "linear", pos: [-34, 2.2, 37], look: [0, 12, 0], fov: 52 },
    { f: F(14.4) + 2, dur: 110, curva: "pico_suave", pos: [-28, 3, 36], look: [0, 13, 0], fov: 50 },
  ],
  4: [
    { f: F(18.5), dur: 1, curva: "linear", pos: [3.4, 1.55, 24.2], look: [1.2, 1.35, 18.5], fov: 36 },
    { f: F(W.muda) - 8, dur: 26, curva: "pico", pos: [5.5, 2.4, 29], look: [0, 6, 10], fov: 48 },
  ],
  5: [
    // rolos e macacos de perto, depois sobe a um aéreo para ver o prédio andar e girar
    { f: F(22.6), dur: 1, curva: "linear", pos: [8, 0.8, 16.5], look: [2, 0.4, 10.5], fov: 44 },
    { f: F(W.primeiro) - 20, dur: 36, curva: "pico", pos: [55, 75, 70], look: [-4, 0, 8], fov: 44 },
  ],
  6: [
    { f: F(31.7), dur: 1, curva: "linear", pos: [55, 75, 70], look: [-12, 0, 14], fov: 44 },
    { f: F(31.7) + 2, dur: 140, curva: "pico_suave", pos: [40, 80, 75], look: [-20, 0, 16], fov: 46 },
  ],
  7: [
    { f: F(36.7), dur: 1, curva: "linear", pos: S(-0.95, 1.32, 1.5), look: S(-0.5, 0.84, 0.72), fov: 32 },
    { f: F(36.7) + 2, dur: 90, curva: "pico_suave", pos: S(-0.85, 1.26, 1.36), look: S(-0.5, 0.85, 0.72), fov: 28 },
  ],
  8: [
    { f: F(39.9), dur: 1, curva: "linear", pos: [6, 3.6, 25], look: [-3.5, 1.4, 16], fov: 42 },
    { f: F(39.9) + 2, dur: 120, curva: "pico_suave", pos: [5, 3.4, 23.5], look: [-3.5, 1.4, 16], fov: 40 },
  ],
  9: [{ f: F(44.3), dur: 1, curva: "linear", pos: [5, 3.4, 23.5], look: [-3.5, 1.4, 16], fov: 40 }],
  10: [
    { f: F(51.7), dur: 1, curva: "linear", pos: [60, 90, 80], look: [-12, 0, 10], fov: 46 },
    { f: F(51.7) + 2, dur: 85, curva: "freio", pos: [48, 82, 74], look: [-14, 0, 12], fov: 44 },
  ],
  11: [
    { f: F(54.6), dur: 1, curva: "linear", pos: S(-2.2, 1.4, 1.2), look: S(0.6, 1.2, -1.2), fov: 38 },
    { f: F(W.mudaram) - 10, dur: 40, curva: "pico", pos: S(-5.4, 2.2, 3.8), look: S(1.5, 1.0, -1.6), fov: 54 },
  ],
  12: [{ f: F(60.9), dur: 1, curva: "linear", pos: S(-5.4, 2.2, 3.8), look: S(1.5, 1.0, -1.6), fov: 54 },
    { f: F(60.9) + 2, dur: 230, curva: "pico_suave", pos: S(-4.6, 2.0, 3.2), look: S(1.8, 1.1, -1.6), fov: 50 }],
};
export const camAt = (f: number): Cam => { const s = shotAt(f); return creep(keyed(CAMS[s.id], f), f, s.a + 6); };
export const dofAt = (f: number) => ({ cInf: ({ 1: 10, 2: 4, 3: 4, 4: 13, 5: 6, 6: 0, 7: 15, 8: 9, 9: 9, 10: 0, 11: 10, 12: 10 } as Record<number, number>)[shotAt(f).id] ?? 6 });
