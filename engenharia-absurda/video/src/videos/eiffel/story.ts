// 006 — A Torre Eiffel muda de altura sozinha (História Real Absurda, 62,6 s).
// Roteiro: engenharia-absurda/roteiros/006-torre-eiffel-cresce.md. Torre modelada no Blender (public/modelos/torre.glb).
// Lugares: PARIS (a torre no Champ de Mars, o Sena e os prédios), VIGA (close numa viga rebitada), OFICINA (1889).
import { curva, NomeCurva } from "../../lib/curvas";

export const FPS = 30;
export const D0 = 0;
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const pr = (t: number, a: number, b: number, c: NomeCurva = "pico") => curva(c, clamp01((t - a) / (b - a)));
export const F = (s: number) => Math.round(s * FPS);

export const PARIS: V3 = [0, 0, 0];
export const VIGA: V3 = [4000, 0, 0];
export const OFICINA: V3 = [6000, 0, 0];
export type Lugar = "paris" | "viga" | "oficina";

/** palavras-chave (s), de public/eiffel/palavras.json */
export const W = {
  sozinha: 2.24, pela: 3.88, inverno: 5.88, verao: 6.64, crescer: 7.58, quinze: 8.48, motivo: 10.78, calor: 11.52,
  ferro: 12.8, dilata: 13.58, cada: 14.98, estica: 16.02, tres: 17.12, gelado: 20.26, sol: 21.6, quarenta: 24.02,
  faz: 25.34, mas: 26.92, esquenta: 27.56, cresce: 30.18, inclina: 31.9, longe: 32.52, durante: 34.14, topo: 35.28,
  curva: 36.22, quinze2: 36.94, ar: 38.38, porque: 39.6, racha: 40.46, dezoito: 41.96, pecas: 42.76, dois: 43.6,
  rebites: 45.24, trelica: 46.36, mexe: 47.3, sem: 48.32, cima: 49.8, inverno2: 51.16, encolhe: 52.02, trezentos: 53.46,
  respiram: 55.84, clima: 56.8, voce: 57.82, verao2: 59.16, inverno3: 60.04, comenta: 60.92, porque2: 61.36,
};
export const TOTAL = 1878; // 62,6 s

type Key = { f: number; dur: number; curva: NomeCurva; pos: V3; look: V3; fov: number; roll?: number };
/** estacao: 0 = inverno (neve), 1 = verão. sol: posição do sol no céu (0..1 ao longo do dia; usado no time-lapse) */
export type Shot = { id: string; a: number; b: number; lugar: Lugar; luz: "day" | "golden"; cam: Key[] };
const k = (f: number, dur: number, c: NomeCurva, pos: V3, look: V3, fov: number): Key => ({ f, dur, curva: c, pos, look, fov });
const P = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];

export const SHOTS: Shot[] = [
  // 1 · gancho: a torre inteira no Champ de Mars, push-in
  { id: "1", a: 0, b: F(3.8), lugar: "paris", luz: "day", cam: [k(0, 1, "linear", P(PARIS, 60, 4, 760), P(PARIS, 0, 150, 0), 34), k(1, F(3.8), "pico_suave", P(PARIS, 40, 6, 640), P(PARIS, 0, 160, 0), 34)] },
  // 2 · inverno → verão no mesmo plano, a câmera sobe até o topo (régua)
  { id: "2", a: F(3.8), b: F(10.6), lugar: "paris", luz: "day", cam: [k(F(3.8), 1, "linear", P(PARIS, -260, 30, 420), P(PARIS, 0, 170, 0), 36), k(F(3.8) + 1, F(6.8), "pico_suave", P(PARIS, -150, 230, 250), P(PARIS, 0, 300, 0), 30)] },
  // 3 · a câmera mergulha numa viga: rebites, calor
  { id: "3", a: F(10.6), b: F(14.9), lugar: "viga", luz: "day", cam: [k(F(10.6), 1, "linear", P(VIGA, -0.8, 0.9, 3.2), P(VIGA, 0.4, 0.3, 0), 44), k(F(10.6) + 1, F(4.3), "pico_suave", P(VIGA, 0.2, 0.7, 2.2), P(VIGA, 0.8, 0.25, 0), 40)] },
  // 4 · a viga estica: régua e "3,5 mm por grau"
  { id: "4", a: F(14.9), b: F(19.2), lugar: "viga", luz: "day", cam: [k(F(14.9), 1, "linear", P(VIGA, 1.0, 0.6, 2.6), P(VIGA, 1.8, 0.2, 0), 42), k(F(14.9) + 1, F(4.3), "linear", P(VIGA, 3.0, 0.6, 2.6), P(VIGA, 3.6, 0.2, 0), 42)] },
  // 5 · Paris, órbita média: termômetro −5 → 35 °C e a conta
  { id: "5", a: F(19.2), b: F(26.8), lugar: "paris", luz: "day", cam: [k(F(19.2), 1, "linear", P(PARIS, 330, 40, 360), P(PARIS, 0, 140, 0), 40), k(F(19.2) + 1, F(7.6), "linear", P(PARIS, 430, 50, 120), P(PARIS, 0, 150, 0), 40)] },
  // 6 · time-lapse do sol cruzando o céu: a torre se inclina para longe dele (exagerado)
  { id: "6", a: F(26.8), b: F(34.0), lugar: "paris", luz: "day", cam: [k(F(26.8), 1, "linear", P(PARIS, 0, 12, 820), P(PARIS, 0, 170, 0), 34), k(F(26.8) + 1, F(7.2), "pico_suave", P(PARIS, 0, 14, 760), P(PARIS, 0, 172, 0), 34)] },
  // 7 · o topo visto de cima: a curva tracejada de ~15 cm
  { id: "7", a: F(34.0), b: F(39.2), lugar: "paris", luz: "day", cam: [k(F(34.0), 1, "linear", P(PARIS, 18, 360, 22), P(PARIS, 0, 300, 0), 46), k(F(34.0) + 1, F(5.2), "pico_suave", P(PARIS, 10, 345, 14), P(PARIS, 0, 300, 0), 44)] },
  // 8 · 1889: forja e rebitadores
  { id: "8", a: F(39.2), b: F(46.2), lugar: "oficina", luz: "golden", cam: [k(F(39.2), 1, "linear", P(OFICINA, -1.2, 2.8, 12.5), P(OFICINA, -0.4, 1.1, 0), 50), k(F(39.2) + 1, F(7.0), "pico_suave", P(OFICINA, -0.2, 2.5, 11.0), P(OFICINA, -0.2, 1.1, 0), 50)] },
  // 9 · dentro da torre, entre os pés, olhando para cima: a treliça inteira
  { id: "9", a: F(46.2), b: F(50.6), lugar: "paris", luz: "day", cam: [k(F(46.2), 1, "linear", P(PARIS, 8, 3, 30), P(PARIS, 0, 160, -6), 62), k(F(46.2) + 1, F(4.4), "linear", P(PARIS, -6, 3, 22), P(PARIS, 0, 170, 4), 60)] },
  // 10 · inverno de novo: neve, a torre encolhe
  { id: "10", a: F(50.6), b: F(53.3), lugar: "paris", luz: "day", cam: [k(F(50.6), 1, "linear", P(PARIS, -60, 16, 540), P(PARIS, 0, 160, 0), 36), k(F(50.6) + 1, F(2.7), "pico_suave", P(PARIS, -50, 18, 500), P(PARIS, 0, 160, 0), 36)] },
  // 11 · fecho: Paris inteira com a torre e o Sena (e o CTA por cima)
  { id: "11", a: F(53.3), b: TOTAL, lugar: "paris", luz: "day", cam: [k(F(53.3), 1, "linear", P(PARIS, 260, 90, 900), P(PARIS, 0, 150, 0), 34), k(F(53.3) + 1, F(9.3), "pico_suave", P(PARIS, 380, 140, 1150), P(PARIS, 0, 140, -60), 34)] },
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

/** estação no quadro f: 0 inverno, 1 verão (shot 2 vira de inverno para verão; shot 10 volta ao inverno) */
export const estacao = (f: number) => {
  const t = f / FPS;
  if (t < 3.8) return 1;
  if (t < 10.6) return clamp01((t - W.verao + 0.6) / 1.2);
  if (t >= 50.6 && t < 53.3) return 0;
  return 1;
};
/** posição do sol no time-lapse (shot 6): 0 nascente (leste) … 1 poente */
export const diaSol = (f: number) => clamp01((f / FPS - 27.2) / 6.2);
