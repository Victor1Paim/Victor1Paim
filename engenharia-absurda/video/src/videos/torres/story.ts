// 007 parte 1 — Torres Gêmeas: projetadas para um avião (Plano Absurdo, 65,1 s). Tom sério.
// Roteiro: engenharia-absurda/roteiros/007-torres-gemeas.md. Modelos: public/modelos/torres.glb (Blender).
// Lugares: CIDADE (Lower Manhattan visto do Hudson), OBRA (a torre subindo, anos 60), DIAGRAMA (trecho em corte),
// ESCRITORIO (o engenheiro e a pergunta). Nenhuma cena de impacto, nenhuma vítima.
import { curva, NomeCurva } from "../../lib/curvas";

export const FPS = 30;
export const D0 = 0;
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const pr = (t: number, a: number, b: number, c: NomeCurva = "pico") => curva(c, clamp01((t - a) / (b - a)));
export const F = (s: number) => Math.round(s * FPS);

export const CIDADE: V3 = [0, 0, 0];
export const OBRA: V3 = [5000, 0, 0];
export const DIAGRAMA: V3 = [8000, 0, 0];
export const ESCRITORIO: V3 = [11000, 0, 0];
export const NORTE: V3 = [-20, 0, -50];   // torre norte (com antena)
export const SUL: V3 = [35, 0, 60];       // torre sul
export type Lugar = "cidade" | "obra" | "diagrama" | "escritorio";
/** clima da cidade por plano: aurora (gancho/CTA), neblina (o 707 do projeto), cinza (2001) */
export type Clima = "aurora" | "neblina" | "cinza";

export const W = {
  aguentaram: 4.82, anos: 6.22, sessenta: 6.4, cento: 10.7, fachada: 14.2, grade: 15.46, tubo: 19.4, engenheiros: 20.64,
  ese: 23.92, bater: 25.32, pensaram: 26.42, boeing: 29.04, neblina: 31.62, devagar: 32.44, conta: 33.7, pe: 35.86,
  trinta: 36.8, onze: 38.42, dois: 40.68, b767: 41.42, maiores: 43.48, rapidos: 45.14, colunas: 46.64, cortadas: 47.08, passaram: 47.66,
  vizinhas: 49.24, ficaram: 50.74, pe2: 51.5, entao: 51.72, caíram: 55.22, parte: 56.64, segue: 59.02, voce: 60.68,
  impacto: 62.52, comenta: 63.4,
};
export const TOTAL = 1952; // 65,06 s

type Key = { f: number; dur: number; curva: NomeCurva; pos: V3; look: V3; fov: number; roll?: number };
export type Shot = { id: string; a: number; b: number; lugar: Lugar; luz: "day" | "golden"; clima: Clima; cam: Key[] };
const k = (f: number, dur: number, c: NomeCurva, pos: V3, look: V3, fov: number): Key => ({ f, dur, curva: c, pos, look, fov });
const P = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];

export const SHOTS: Shot[] = [
  // 1 · as torres ao amanhecer, vistas do Hudson
  { id: "1", a: 0, b: F(5.9), lugar: "cidade", luz: "golden", clima: "aurora", cam: [k(0, 1, "linear", P(CIDADE, -1300, 12, 120), P(CIDADE, 0, 230, 0), 30), k(1, F(5.9), "pico_suave", P(CIDADE, -1150, 14, 90), P(CIDADE, 0, 240, 0), 30)] },
  // 2 · anos 60: a torre subindo, a câmera sobe pela estrutura
  { id: "2", a: F(5.9), b: F(13.1), lugar: "obra", luz: "day", clima: "aurora", cam: [k(F(5.9), 1, "linear", P(OBRA, -70, 10, 90), P(OBRA, 0, 30, 0), 40), k(F(5.9) + 1, F(7.2), "pico_suave", P(OBRA, -60, 120, 70), P(OBRA, 0, 140, 0), 42)] },
  // 3 · o segredo: a fachada em grade (o tubo), em corte
  { id: "3", a: F(13.1), b: F(20.3), lugar: "diagrama", luz: "day", clima: "aurora", cam: [k(F(13.1), 1, "linear", P(DIAGRAMA, -150, 55, 120), P(DIAGRAMA, 0, 16, 0), 38), k(F(13.1) + 1, F(7.2), "linear", P(DIAGRAMA, -170, 65, 40), P(DIAGRAMA, 0, 16, 0), 38)] },
  // 4 · o escritório: a pergunta
  { id: "4", a: F(20.3), b: F(26.4), lugar: "escritorio", luz: "day", clima: "aurora", cam: [k(F(20.3), 1, "linear", P(ESCRITORIO, 1.2, 2.0, 7.5), P(ESCRITORIO, 0, 1.1, 0), 46), k(F(20.3) + 1, F(6.1), "pico_suave", P(ESCRITORIO, 0.6, 1.8, 6.2), P(ESCRITORIO, 0, 1.1, 0), 46)] },
  // 5 · a hipótese do projeto: um 707 perdido na neblina, devagar (passa longe, ao lado das torres)
  { id: "5", a: F(26.4), b: F(36.8), lugar: "cidade", luz: "day", clima: "neblina", cam: [k(F(26.4), 1, "linear", P(CIDADE, -700, 260, -260), P(CIDADE, 0, 260, 0), 36), k(F(26.4) + 1, F(10.4), "linear", P(CIDADE, -620, 250, -140), P(CIDADE, 0, 250, 0), 36)] },
  // 6 · 2001: o céu cinza, dois 767 cruzando alto e rápido, longe das torres
  { id: "6", a: F(36.8), b: F(46.4), lugar: "cidade", luz: "day", clima: "cinza", cam: [k(F(36.8), 1, "linear", P(CIDADE, -1250, 20, 260), P(CIDADE, 0, 250, 0), 32), k(F(36.8) + 1, F(9.6), "pico_suave", P(CIDADE, -1150, 22, 230), P(CIDADE, 0, 260, 0), 32)] },
  // 7 · as colunas cortadas passam o peso para as vizinhas (diagrama)
  { id: "7", a: F(46.4), b: F(51.7), lugar: "diagrama", luz: "day", clima: "aurora", cam: [k(F(46.4), 1, "linear", P(DIAGRAMA, -16, 20, -120), P(DIAGRAMA, -10, 17, -31), 40), k(F(46.4) + 1, F(5.3), "pico_suave", P(DIAGRAMA, -12, 19, -105), P(DIAGRAMA, -10, 17, -31), 40)] },
  // 8 · a pergunta: de longe, as torres de pé (fumaça discreta no alto)
  { id: "8", a: F(51.7), b: F(56.4), lugar: "cidade", luz: "day", clima: "cinza", cam: [k(F(51.7), 1, "linear", P(CIDADE, -1500, 16, 0), P(CIDADE, 0, 250, 0), 28), k(F(51.7) + 1, F(4.7), "pico_suave", P(CIDADE, -1450, 16, 0), P(CIDADE, 0, 250, 0), 28)] },
  // 9 · fecho ao amanhecer (e o CTA por cima)
  { id: "9", a: F(56.4), b: TOTAL, lugar: "cidade", luz: "golden", clima: "aurora", cam: [k(F(56.4), 1, "linear", P(CIDADE, -1250, 30, -200), P(CIDADE, 0, 220, 0), 32), k(F(56.4) + 1, F(8.7), "pico_suave", P(CIDADE, -1350, 40, -260), P(CIDADE, 0, 220, 0), 32)] },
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
