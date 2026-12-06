// 007 parte 2 — Torres Gêmeas: por que caíram mesmo assim (Plano Absurdo, 69,0 s). Tom sério, sem cena de queda.
// Primeiro vídeo com as melhorias das referências 6 e 7: golpes de câmera (lib/ritmo), cortes de 1–2 quadros,
// placas 3D (lib/placa3d), selo fixo, AO assado e animação por shape keys do Blender (torres2.glb), fim em loop.
import { curva, NomeCurva } from "../../lib/curvas";
import type { Golpe, Corte } from "../../lib/ritmo";

export const FPS = 30;
export const D0 = 0;
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const pr = (t: number, a: number, b: number, c: NomeCurva = "pico") => curva(c, clamp01((t - a) / (b - a)));
export const F = (s: number) => Math.round(s * FPS);

export const CIDADE: V3 = [0, 0, 0];
export const COLUNA: V3 = [5000, 0, 0];
export const DIAGRAMA: V3 = [8000, 0, 0];
export const PREDIO: V3 = [11000, 0, 0];
export const NORTE: V3 = [-20, 0, -50];
export const SUL: V3 = [35, 0, 60];
export type Lugar = "cidade" | "coluna" | "diagrama" | "predio" | "escuro";
export type Clima = "aurora" | "cinza" | "noite" | "fogo";

export const W = {
  aguentaram: 1.0, outra: 5.24, aco: 6.84, camada: 9.08, fogo: 9.98, arrancou: 11.48, protecao: 12.24, andar: 13.1,
  combustivel: 15.02, incendio: 16.14, varios: 16.82, seiscentos: 19.66, metade: 22.5, forca: 23.44, pisos: 24.72,
  aquecidos: 25.46, ceder: 27.02, puxaram: 27.84, colunas: 28.58, dentro: 29.74, aguentou: 31.96, peso: 32.96, desceu: 33.8,
  sul: 36.12, m56: 37.16, norte: 39.32, m102: 40.16, morreram: 41.54, tresmil: 42.5, manha: 44.2, regras: 46.4,
  escada: 47.68, elevador: 50.3, sinalizacao: 51.64, brilha: 52.96, protecao2: 54.3, aguentaram2: 58.06, aviao: 58.88,
  fogo2: 61.06, surpreendeu: 62.88, impacto: 64.92, fogo3: 65.94, comenta: 67.24, porque: 67.76,
};
export const TOTAL = 2070; // 69,0 s

type Key = { f: number; dur: number; curva: NomeCurva; pos: V3; look: V3; fov: number; roll?: number };
export type Shot = { id: string; a: number; b: number; lugar: Lugar; luz: "day" | "golden"; clima: Clima; ritmo: number; cam: Key[] };
const k = (f: number, dur: number, c: NomeCurva, pos: V3, look: V3, fov: number): Key => ({ f, dur, curva: c, pos, look, fov });
const P = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];

export const SHOTS: Shot[] = [
  { id: "1", a: 0, b: F(6.6), lugar: "cidade", luz: "day", clima: "cinza", ritmo: 0.7, cam: [k(0, 1, "linear", P(CIDADE, -1250, 20, 160), P(CIDADE, 0, 250, 0), 30), k(1, F(6.6), "pico_suave", P(CIDADE, -1050, 24, 120), P(CIDADE, 0, 260, 0), 30)] },
  { id: "2", a: F(6.6), b: F(14.6), lugar: "coluna", luz: "golden", clima: "fogo", ritmo: 1, cam: [k(F(6.6), 1, "linear", P(COLUNA, 4.2, 2.4, 6.4), P(COLUNA, 0, 1.8, 0), 46), k(F(6.6) + 1, F(8.0), "pico_suave", P(COLUNA, 3.0, 2.1, 4.9), P(COLUNA, 0, 1.6, 0), 46)] },
  { id: "3", a: F(14.6), b: F(19.0), lugar: "diagrama", luz: "day", clima: "cinza", ritmo: 0.9, cam: [k(F(14.6), 1, "linear", P(DIAGRAMA, -150, 40, 115), P(DIAGRAMA, 0, 18, 0), 38), k(F(14.6) + 1, F(4.4), "linear", P(DIAGRAMA, -165, 50, 70), P(DIAGRAMA, 0, 18, 0), 38)] },
  { id: "4", a: F(19.0), b: F(24.2), lugar: "coluna", luz: "golden", clima: "fogo", ritmo: 1, cam: [k(F(19.0), 1, "linear", P(COLUNA, -3.6, 1.7, 5.6), P(COLUNA, 0, 1.9, 0), 46), k(F(19.0) + 1, F(5.2), "pico_suave", P(COLUNA, -4.3, 2.0, 6.6), P(COLUNA, 0, 2.0, 0), 46)] },
  { id: "5", a: F(24.2), b: F(30.3), lugar: "diagrama", luz: "day", clima: "cinza", ritmo: 1, cam: [k(F(24.2), 1, "linear", P(DIAGRAMA, 142, 20, 50), P(DIAGRAMA, 0, 16, 0), 40), k(F(24.2) + 1, F(6.1), "pico_suave", P(DIAGRAMA, 126, 19, 40), P(DIAGRAMA, -2, 15, 0), 40)] },
  { id: "6", a: F(30.3), b: F(33.7), lugar: "cidade", luz: "day", clima: "cinza", ritmo: 0.5, cam: [k(F(30.3), 1, "linear", P(CIDADE, -1500, 16, 0), P(CIDADE, 0, 250, 0), 28), k(F(30.3) + 1, F(3.4), "linear", P(CIDADE, -1480, 16, 0), P(CIDADE, 0, 250, 0), 28)] },
  { id: "7", a: F(33.7), b: F(41.3), lugar: "escuro", luz: "day", clima: "noite", ritmo: 0, cam: [k(F(33.7), 1, "linear", P(CIDADE, -1500, 16, 0), P(CIDADE, 0, 250, 0), 28)] },
  { id: "8", a: F(41.3), b: F(46.1), lugar: "cidade", luz: "day", clima: "noite", ritmo: 0.3, cam: [k(F(41.3), 1, "linear", P(CIDADE, -1700, 30, 0), P(CIDADE, 0, 420, 0), 34), k(F(41.3) + 1, F(4.8), "linear", P(CIDADE, -1650, 30, 0), P(CIDADE, 0, 440, 0), 34)] },
  { id: "9", a: F(46.1), b: F(57.3), lugar: "predio", luz: "day", clima: "aurora", ritmo: 1, cam: [k(F(46.1), 1, "linear", P(PREDIO, 120, 34, 150), P(PREDIO, 0, 24, 0), 40), k(F(46.1) + 1, F(11.2), "linear", P(PREDIO, 165, 40, 95), P(PREDIO, 0, 24, 0), 40)] },
  // fecho = a mesma composição do gancho da parte 1 (as torres ao amanhecer): o vídeo emenda na série
  { id: "10", a: F(57.3), b: TOTAL, lugar: "cidade", luz: "golden", clima: "aurora", ritmo: 0.6, cam: [k(F(57.3), 1, "linear", P(CIDADE, -1350, 40, -260), P(CIDADE, 0, 220, 0), 32), k(F(57.3) + 1, F(11.7), "pico_suave", P(CIDADE, -1300, 12, 120), P(CIDADE, 0, 230, 0), 30)] },
];

/** golpes de câmera (tom sério: mais punch e tremor curto, poucos whips). Também viram whooshes na mixagem. */
export const GOLPES: Golpe[] = [
  { t: 0.95, tipo: "punch" }, { t: 2.55, tipo: "punch", k: 0.7 }, { t: 5.2, tipo: "whip", dir: 1, k: 0.6 },
  { t: 6.8, tipo: "punch" }, { t: 9.0, tipo: "punch" }, { t: 9.95, tipo: "tremor" }, { t: 11.45, tipo: "tremor", k: 1.4 },
  { t: 12.2, tipo: "punch" }, { t: 13.05, tipo: "punch", k: 0.7 }, { t: 15.0, tipo: "whip", dir: -1, k: 0.6 },
  { t: 16.1, tipo: "punch" }, { t: 16.8, tipo: "punch", k: 0.7 }, { t: 19.6, tipo: "punch", k: 1.2 }, { t: 20.15, tipo: "tremor" },
  { t: 22.45, tipo: "punch" }, { t: 23.4, tipo: "punch", k: 0.7 }, { t: 24.7, tipo: "whip", dir: 1, k: 0.6 },
  { t: 27.0, tipo: "tremor", k: 1.2 }, { t: 27.8, tipo: "punch" }, { t: 28.55, tipo: "punch", k: 0.8 }, { t: 29.7, tipo: "tremor", k: 1.2 },
  { t: 31.9, tipo: "punch", k: 0.6 }, { t: 46.35, tipo: "whip", dir: -1, k: 0.6 }, { t: 47.65, tipo: "punch" },
  { t: 50.25, tipo: "punch" }, { t: 51.6, tipo: "punch", k: 0.8 }, { t: 52.9, tipo: "punch", k: 0.7 }, { t: 54.25, tipo: "punch" },
  { t: 56.7, tipo: "punch", k: 0.6 }, { t: 58.0, tipo: "punch", k: 0.6 }, { t: 61.0, tipo: "punch", k: 0.8 },
];
/** cortes de 1–2 quadros para o detalhe (a placa soltando; a coluna curvando) */
export const CORTES: Corte[] = [
  { t: 11.5, dur: 2 / FPS, pos: [COLUNA[0] + 1.1, 2.6, 1.3], look: [COLUNA[0] + 0.5, 2.3, 0.4], fov: 30 },
  { t: 28.6, dur: 2 / FPS, pos: [DIAGRAMA[0] + 30, 18, -8], look: [DIAGRAMA[0] - 31, 17, -8], fov: 30 },
];

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export const keyed = (keys: Key[], f: number): Cam => {
  let c: Cam = { pos: keys[0].pos, look: keys[0].look, fov: keys[0].fov, roll: keys[0].roll ?? 0 };
  for (const kk of keys) {
    if (f < kk.f) break;
    const u = curva(kk.curva, clamp01((f - kk.f) / kk.dur));
    c = { pos: lerp3(c.pos, kk.pos, u), look: lerp3(c.look, kk.look, u), fov: lerp(c.fov, kk.fov, u), roll: lerp(c.roll, kk.roll ?? 0, u) };
  }
  return c;
};
export const shotOf = (shots: Shot[], f: number) => shots.find((s) => f >= s.a && f < s.b) ?? shots[shots.length - 1];
