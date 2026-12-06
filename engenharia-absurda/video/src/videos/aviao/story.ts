// 008 — Por que o avião não cai (Como Funciona, 60,4 s). Roteiro: engenharia-absurda/roteiros/008-aviao-nao-cai.md.
// Lugares: PISTA (decolagem), ASA (perfil com o ar passando), CARRO (a mão na janela), CEU (flaps, planeio, esteira).
import { curva, NomeCurva } from "../../lib/curvas";

export const FPS = 30;
export const D0 = 0;
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const pr = (t: number, a: number, b: number, c: NomeCurva = "pico") => curva(c, clamp01((t - a) / (b - a)));
export const F = (s: number) => Math.round(s * FPS);

export const PISTA: V3 = [0, 0, 0];
export const ASA: V3 = [6000, 0, 0];
export const CARRO: V3 = [9000, 0, 0];
export const CEU: V3 = [12000, 1500, 0];
export type Lugar = "pista" | "asa" | "carro" | "ceu";

export const W = {
  quatrocentas: 1.4, toneladas: 2.12, sair: 4.06, metal: 5.4, quem: 8.32, asa: 10.68, curva: 11.84, inclinada: 12.64,
  trezentos: 14.14, montanha: 16.32, baixo: 17.38, empurra2: 18.52, cima: 19.58, historia: 20.98, mito: 25.0, antes: 26.72,
  pos: 27.98, carro: 29.1, inclina: 29.9, sobe: 31.72, decolagem: 34.2, cresce: 35.76, flaps: 36.86, devagar: 40.88,
  motores: 42.38, pedra: 44.46, plana: 45.36, boeing: 47.2, canada: 49.5, flutua: 51.36, baixo2: 53.76, voce: 55.66,
  asa2: 56.96, motor: 57.86, comenta: 58.84, porque: 59.14,
};
export const TOTAL = 1811; // 60,37 s

type Key = { f: number; dur: number; curva: NomeCurva; pos: V3; look: V3; fov: number; roll?: number };
export type Shot = { id: string; a: number; b: number; lugar: Lugar; luz: "day" | "golden"; cam: Key[] };
const k = (f: number, dur: number, c: NomeCurva, pos: V3, look: V3, fov: number): Key => ({ f, dur, curva: c, pos, look, fov });
const P = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];

/** posição do jato na pista (x) e arfagem (rad) no tempo t: parado → corre → gira o nariz → sobe */
export const jatoPista = (t: number) => {
  const t0 = 4.2, ac = 3.6;                        // aceleração em m/s² (exagerada para caber no plano)
  const dt = Math.max(0, t - t0), x = 0.5 * ac * dt * dt;
  const rot = clamp01((t - 9.3) / 1.0), sobe = Math.max(0, t - 9.8);
  return { x, y: sobe * sobe * 2.2, pitch: 0.16 * rot };
};

export const SHOTS: Shot[] = [
  { id: "1", a: 0, b: F(5.2), lugar: "pista", luz: "day", cam: [k(0, 1, "linear", P(PISTA, 120, 2.2, 60), P(PISTA, 0, 9, 0), 40), k(1, F(5.2), "pico_suave", P(PISTA, 95, 2.4, 48), P(PISTA, 0, 10, 0), 40)] },
  { id: "2", a: F(5.2), b: F(10.4), lugar: "pista", luz: "day", cam: [k(F(5.2), 1, "linear", P(PISTA, -10, 3, 70), P(PISTA, 30, 6, 0), 44)] },
  { id: "3", a: F(10.4), b: F(20.3), lugar: "asa", luz: "day", cam: [k(F(10.4), 1, "linear", P(ASA, -3.2, 0.6, 15), P(ASA, -3.2, 0.1, 0), 42), k(F(10.4) + 1, F(9.9), "linear", P(ASA, -2.8, 0.5, 14), P(ASA, -3.4, 0.0, 0), 42)] },
  { id: "4", a: F(20.3), b: F(27.0), lugar: "asa", luz: "day", cam: [k(F(20.3), 1, "linear", P(ASA, -3.0, 0.6, 13), P(ASA, -3.0, 0.2, 0), 42), k(F(20.3) + 1, F(6.7), "pico_suave", P(ASA, -3.2, 0.5, 12), P(ASA, -3.2, 0.2, 0), 42)] },
  { id: "5", a: F(27.0), b: F(33.9), lugar: "carro", luz: "day", cam: [k(F(27.0), 1, "linear", P(CARRO, 1.6, 1.75, 2.4), P(CARRO, -0.2, 1.5, 0.8), 40), k(F(27.0) + 1, F(6.9), "pico_suave", P(CARRO, 1.3, 1.75, 2.1), P(CARRO, -0.2, 1.6, 0.8), 38)] },
  { id: "6", a: F(33.9), b: F(41.8), lugar: "ceu", luz: "day", cam: [k(F(33.9), 1, "linear", P(CEU, -48, 8, 30), P(CEU, -8, 3, 14), 42), k(F(33.9) + 1, F(7.9), "pico_suave", P(CEU, -42, 6, 26), P(CEU, -8, 3, 14), 42)] },
  { id: "7", a: F(41.8), b: F(50.5), lugar: "ceu", luz: "day", cam: [k(F(41.8), 1, "linear", P(CEU, 60, 20, 120), P(CEU, 0, 4, 0), 36), k(F(41.8) + 1, F(8.7), "pico_suave", P(CEU, 40, 14, 105), P(CEU, 0, 2, 0), 36)] },
  { id: "8", a: F(50.5), b: TOTAL, lugar: "ceu", luz: "day", cam: [k(F(50.5), 1, "linear", P(CEU, -40, -12, 95), P(CEU, 0, -6, 0), 40), k(F(50.5) + 1, F(9.9), "pico_suave", P(CEU, -60, -18, 110), P(CEU, 0, -8, 0), 40)] },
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
