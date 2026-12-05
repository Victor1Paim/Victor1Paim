// 005 — Série "Plano Absurdo": o túnel do Banco Central (Fortaleza, 2005), partes 1 e 2.
// Roteiro: engenharia-absurda/roteiros/005-bc-fortaleza.md. Ritmo da referência 4 (plano a cada ~2–4 s, rótulo por
// batida, carimbos, trilha de tensão) com a nossa câmera fluida. Um mundo só, duas partes (PARTE = 1 | 2).
import { curva, NomeCurva } from "../../lib/curvas";

export const FPS = 30;
export const D0 = 0;
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const pr = (t: number, a: number, b: number, c: NomeCurva = "pico") => curva(c, clamp01((t - a) / (b - a)));
export const F = (s: number) => Math.round(s * FPS);

// ---------------- lugares (um mundo, vários cenários afastados) ----------------
// RUA: avenida no eixo x (z 0), Banco Central em z −30, casa da grama em z +26 (x 70); o túnel corre por baixo.
export const RUA: V3 = [0, 0, 0];
export const BC_X = -10, CASA_X = 70;        // o túnel vai da casa (x 70, z 26) ao cofre (x −10, z −30)
export const TUNEL: V3 = [2000, 0, 0];       // interior do túnel (corredor reto de 80 m no eixo x)
export const COFRE: V3 = [4000, 0, 0];       // o cofre (sala)
export const QUARTO: V3 = [5000, 0, 0];      // o quarto da casa (buraco no chão)
export const ESTRADA: V3 = [7000, 0, 0];     // estrada em Minas (blitz do caminhão-cegonha)
export const CORTE_O: V3 = [9000, 0, 0];     // o terreno em corte: avenida em cima, túnel embaixo (vista de lado)
export const PROF = 6;                       // profundidade do túnel sob a avenida (m)

export type Lugar = "rua" | "corte" | "tunel" | "cofre" | "quarto" | "estrada";
type Key = { f: number; dur: number; curva: NomeCurva; pos: V3; look: V3; fov: number; roll?: number };
export type Shot = { id: string; a: number; b: number; lugar: Lugar; luz: "day" | "golden"; cam: Key[] };
const P = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];

/** palavras-chave de cada parte (s), de public/bc1|bc2/palavras.json */
export const W1 = {
  como: 0.3, milhoes: 2.92, banco: 4.76, sem: 5.9, porta: 7.22, fortaleza: 8.2, ano: 9.02, casa: 11.12, alugada: 12.6, grama: 14.98,
  fora: 17.14, rolos: 17.9, dentro: 19.36, pa: 20.44, cavaram: 21.42, oitenta: 23.0, avenida: 25.36, escoras: 27.4, madeira: 28.08,
  luz: 28.84, ar: 30.46, tres: 31.98, ninguem: 33.38, mas: 35.12, dificil: 36.2, cima: 37.42, cofre: 38.9, aco: 41.84, outro: 43.0,
  maior: 44.38, brasil: 47.44, eles: 48.34, semana: 49.92, parte: 50.96, segue: 52.6, voce: 54.74, tunel: 56.02,
};
export const W2 = {
  naquele: 0.3, furaram: 2.18, piso: 3.0, nove: 4.64, notas: 6.2, tunel: 7.8, milhoes: 8.54, segunda: 12.08, agosto: 13.64,
  abrem: 15.18, buraco: 17.1, policia: 18.36, sai: 20.38, casa: 20.82, absurda: 24.4, pm: 27.38, energia: 29.6, vigilancia: 30.5,
  ninguem: 34.06, rastros: 37.08, digitais: 37.98, dias: 40.22, cegonha: 41.46, minas: 43.24, dez: 44.12, tres: 47.22,
  condenadas: 52.28, dinheiro: 54.1, vinte: 55.34, cavaram: 57.52, dedo: 61.14, parede: 61.6,
  que: 62.5, digitais2: 64.51, dinheiro2: 65.75, comenta: 66.99, porque: 67.45,
};
export const TOTAL1 = 1717; // 57,2 s
export const TOTAL2 = 2063; // 68,8 s

// ---------------- planos ----------------
const k = (f: number, dur: number, c: NomeCurva, pos: V3, look: V3, fov: number): Key => ({ f, dur, curva: c, pos, look, fov });
// ângulos reutilizados
const FACHADA = (a: number, b: number): Key[] => [k(a, 1, "linear", P(RUA, BC_X + 26, 1.8, 26), P(RUA, BC_X, 10, -30), 50), k(a + 1, b - a, "pico_suave", P(RUA, BC_X + 20, 1.6, 22), P(RUA, BC_X, 11, -30), 48)];
const CORTE = (a: number, b: number, x0: number, x1: number): Key[] => [k(a, 1, "linear", P(CORTE_O, x0, -2.4, 15), P(CORTE_O, x0, -3.2, 0), 42), k(a + 1, b - a, "pico_suave", P(CORTE_O, x1, -2.6, 14), P(CORTE_O, x1, -3.4, 0), 42)];
const TUN = (a: number, b: number, x0: number, x1: number): Key[] => [k(a, 1, "linear", P(TUNEL, x0, 1.12, 0.25), P(TUNEL, x0 - 10, 1.0, 0.25), 56), k(a + 1, b - a, "linear", P(TUNEL, x1, 1.08, 0.25), P(TUNEL, x1 - 10, 0.95, 0.25), 56)];

export const SHOTS1: Shot[] = [
  { id: "1a", a: 0, b: F(5.8), lugar: "rua", luz: "day", cam: FACHADA(0, F(5.8)) },
  // "sem passar pela porta": a câmera afunda no asfalto e revela o túnel em corte
  { id: "1b", a: F(5.8), b: F(8.0), lugar: "corte", luz: "day", cam: [k(F(5.8), 1, "linear", P(CORTE_O, 20, 4, 18), P(CORTE_O, 20, 0.5, 0), 44), k(F(5.8) + 1, 60, "pico", P(CORTE_O, 24, -2.4, 15), P(CORTE_O, 24, -3.4, 0), 42)] },
  { id: "2", a: F(8.0), b: F(10.7), lugar: "rua", luz: "day", cam: [k(F(8.0), 1, "linear", P(RUA, 30, 60, 90), P(RUA, 30, 0, 0), 46), k(F(8.0) + 1, 80, "pico_suave", P(RUA, 36, 50, 78), P(RUA, 36, 0, 0), 46)] },
  { id: "3", a: F(10.7), b: F(16.4), lugar: "rua", luz: "day", cam: [k(F(10.7), 1, "linear", P(RUA, CASA_X - 14, 3, 6), P(RUA, CASA_X, 3, 26), 44), k(F(10.7) + 1, 170, "pico_suave", P(RUA, CASA_X - 9, 2.4, 12), P(RUA, CASA_X, 2.6, 26), 40)] },
  { id: "4", a: F(16.4), b: F(19.1), lugar: "rua", luz: "day", cam: [k(F(16.4), 1, "linear", P(RUA, CASA_X + 3, 1.4, 19), P(RUA, CASA_X, 0.8, 23.5), 40), k(F(16.4) + 1, 80, "pico_suave", P(RUA, CASA_X + 2.4, 1.3, 20), P(RUA, CASA_X, 0.8, 23.5), 38)] },
  { id: "5", a: F(19.1), b: F(21.1), lugar: "quarto", luz: "day", cam: [k(F(19.1), 1, "linear", P(QUARTO, 3, 2.2, 3.5), P(QUARTO, 0, 0.2, 0), 46), k(F(19.1) + 1, 60, "pico", P(QUARTO, 2.2, 1.6, 2.4), P(QUARTO, 0, 0, 0), 42)] },
  { id: "6", a: F(21.1), b: F(26.9), lugar: "corte", luz: "day", cam: CORTE(F(21.1), F(26.9), 60, 20) },
  { id: "7", a: F(26.9), b: F(31.8), lugar: "tunel", luz: "day", cam: TUN(F(26.9), F(31.8), 76, 52) },
  { id: "8", a: F(31.8), b: F(35.0), lugar: "rua", luz: "day", cam: [k(F(31.8), 1, "linear", P(RUA, CASA_X + 12, 1.7, 12), P(RUA, CASA_X, 2, 26), 44), k(F(31.8) + 1, 95, "pico_suave", P(RUA, CASA_X + 9, 1.7, 14), P(RUA, CASA_X, 2, 26), 42)] },
  { id: "9", a: F(35.0), b: F(37.2), lugar: "tunel", luz: "day", cam: TUN(F(35.0), F(37.2), 14, 6) },
  { id: "10", a: F(37.2), b: F(42.7), lugar: "corte", luz: "day", cam: [k(F(37.2), 1, "linear", P(CORTE_O, -4, -2.0, 18), P(CORTE_O, -8, -3.6, 0), 44), k(F(37.2) + 1, 160, "pico_suave", P(CORTE_O, -7, -2.4, 16), P(CORTE_O, -10, -3.8, 0), 44)] },
  { id: "11", a: F(42.7), b: F(48.2), lugar: "cofre", luz: "day", cam: [k(F(42.7), 1, "linear", P(COFRE, 5, 1.6, 6), P(COFRE, 0, 1.2, 0), 46), k(F(42.7) + 1, 160, "pico_suave", P(COFRE, 3.2, 1.4, 4.2), P(COFRE, 0, 1.0, 0), 42)] },
  { id: "12", a: F(48.2), b: F(50.8), lugar: "tunel", luz: "day", cam: TUN(F(48.2), F(50.8), 10, 5) },
  { id: "13", a: F(50.8), b: TOTAL1, lugar: "corte", luz: "day", cam: CORTE(F(50.8), TOTAL1, 30, 10) },
];

export const SHOTS2: Shot[] = [
  { id: "1", a: 0, b: F(4.1), lugar: "tunel", luz: "day", cam: TUN(0, F(4.1), 6, 3) },
  { id: "2", a: F(4.1), b: F(8.4), lugar: "tunel", luz: "day", cam: TUN(F(4.1), F(8.4), 40, 62) },
  { id: "3", a: F(8.4), b: F(11.9), lugar: "quarto", luz: "day", cam: [k(F(8.4), 1, "linear", P(QUARTO, -3, 2.4, 3.6), P(QUARTO, 1, 0.5, -1), 46), k(F(8.4) + 1, 100, "pico_suave", P(QUARTO, -2.4, 2.0, 3.0), P(QUARTO, 1, 0.5, -1), 42)] },
  { id: "4", a: F(11.9), b: F(14.4), lugar: "rua", luz: "day", cam: FACHADA(F(11.9), F(14.4)) },
  { id: "5", a: F(14.4), b: F(18.2), lugar: "cofre", luz: "day", cam: [k(F(14.4), 1, "linear", P(COFRE, -4, 1.7, 6), P(COFRE, 0, 0.6, 1.2), 44), k(F(W2.buraco) - 6, 20, "pico", P(COFRE, -1.8, 2.7, 4.1), P(COFRE, 0, 0, 1.5), 40)] },
  { id: "6", a: F(18.2), b: F(22.4), lugar: "tunel", luz: "day", cam: TUN(F(18.2), F(22.4), 10, 20) },
  { id: "7", a: F(22.4), b: F(25.0), lugar: "rua", luz: "day", cam: [k(F(22.4), 1, "linear", P(RUA, CASA_X - 10, 2, 8), P(RUA, CASA_X, 2.5, 26), 46), k(F(22.4) + 1, 75, "pico_suave", P(RUA, CASA_X - 7, 2, 11), P(RUA, CASA_X, 2.5, 26), 42)] },
  { id: "8", a: F(25.0), b: F(35.5), lugar: "rua", luz: "day", cam: [k(F(25.0), 1, "linear", P(RUA, CASA_X - 1.6, 1.65, 16.2), P(RUA, CASA_X - 1.9, 1.4, 24), 42), k(F(25.0) + 1, 300, "pico_suave", P(RUA, CASA_X - 1.95, 1.65, 16.9), P(RUA, CASA_X - 1.9, 1.4, 24), 42)] },
  { id: "9", a: F(35.5), b: F(40.1), lugar: "quarto", luz: "day", cam: [k(F(35.5), 1, "linear", P(QUARTO, 0.5, 1.5, 1.2), P(QUARTO, 1.8, 1.4, -1.9), 44), k(F(35.5) + 1, 130, "pico", P(QUARTO, 1.2, 1.45, -0.6), P(QUARTO, 1.8, 1.4, -1.9), 36)] },
  { id: "10", a: F(40.1), b: F(50.1), lugar: "estrada", luz: "day", cam: [k(F(40.1), 1, "linear", P(ESTRADA, -30, 3, 18), P(ESTRADA, 0, 2, 0), 44), k(F(40.1) + 1, 130, "pico_suave", P(ESTRADA, -16, 2.2, 12), P(ESTRADA, 2, 2, 0), 42), k(F(W2.tres) - 10, 40, "pico", P(ESTRADA, 7.9, 2.6, 5.0), P(ESTRADA, 5.6, 0.55, 3.2), 38)] },
  { id: "11", a: F(50.1), b: F(53.4), lugar: "rua", luz: "day", cam: FACHADA(F(50.1), F(53.4)) },
  { id: "12", a: F(53.4), b: F(57.2), lugar: "cofre", luz: "day", cam: [k(F(53.4), 1, "linear", P(COFRE, 5, 2.2, 6), P(COFRE, 0, 0.8, 0), 46), k(F(53.4) + 1, 110, "pico_suave", P(COFRE, 6, 2.6, 7), P(COFRE, 0, 0.8, 0), 48)] },
  { id: "13", a: F(57.2), b: F(62.3), lugar: "tunel", luz: "day", cam: TUN(F(57.2), F(62.3), 66, 74) },
  { id: "14", a: F(62.3), b: TOTAL2, lugar: "corte", luz: "day", cam: CORTE(F(62.3), TOTAL2, 40, 20) },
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
