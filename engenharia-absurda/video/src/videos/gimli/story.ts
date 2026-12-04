// 004 — O avião que ficou sem combustível no ar (Planador de Gimli, 1983). 61,9 s, voz Puck.
// Roteiro: engenharia-absurda/roteiros/004-planador-de-gimli.md. Montagem fluida (decisão do dono): sem cartelas de
// transição; a câmera atravessa nuvens da própria cena, segue o avião e corta no movimento.
import { curva, NomeCurva } from "../../lib/curvas";

export const FPS = 30;
export const TOTAL = 1857; // 61,9 s
export const D0 = 0;
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const pr = (t: number, a: number, b: number, c: NomeCurva = "pico") => curva(c, clamp01((t - a) / (b - a)));
export const F = (s: number) => Math.round(s * FPS);

/** palavras-chave (s), de public/gimli/palavras.json */
export const W = {
  aviao: 0.54, combustivel: 1.62, doze: 2.56, sessenta: 4.88, dentro: 6.2, em1983: 7.56, canada: 9.48, libras: 10.76, quilos: 11.58,
  novinho: 13.54, quilos2: 15.08, precisavam: 16.0, vinte: 16.76, conta: 19.74, libras2: 20.82, decolaram: 21.78, metade: 23.16,
  la: 24.28, motores: 25.62, apagaram: 26.12, painel: 27.3, junto: 28.1, mas: 28.44, comandante: 29.4, planador: 30.6, vagas: 31.54,
  copiloto: 32.62, pista: 33.9, gimli: 35.64, problema: 36.84, autodromo: 38.7, corrida: 40.7, chegando: 41.92, lado: 45.12,
  frear: 46.88, tocou: 48.34, nariz: 49.62, arrastou: 49.9, vivo: 52.3, faltou: 53.18, sobrou: 55.46, piloto: 55.96,
  quem: 56.6, voo: 57.47, piloto2: 58.17, sorte: 59.25, comenta: 60.13, porque: 60.57,
};
export const LEAD = 2;

export type Lugar = "ceu" | "patio" | "cabine" | "pista";
export type ShotDef = { id: number; a: number; b: number; lugar: Lugar };
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: F(7.0), lugar: "ceu" },          // gancho: o 767 sobre as nuvens; no fim a câmera mergulha na nuvem
  { id: 2, a: F(7.0), b: F(15.7), lugar: "patio" },   // 1983, libras x quilos: o pátio, o caminhão-tanque, o papel "1,77"
  { id: 3, a: F(15.7), b: F(24.0), lugar: "patio" },  // precisavam de 22 mil kg… menos da metade (medidor)
  { id: 4, a: F(24.0), b: F(26.8), lugar: "ceu" },    // os motores apagaram (o avião passa e o ronco some)
  { id: 5, a: F(26.8), b: F(36.3), lugar: "cabine" }, // o painel apagou; o comandante planador; o copiloto e Gimli
  { id: 6, a: F(36.3), b: F(41.7), lugar: "pista" },  // a pista virou autódromo, e tinha corrida
  { id: 7, a: F(41.7), b: F(48.1), lugar: "ceu" },    // glissada: o avião de lado, freando no ar, sobre a pista
  { id: 8, a: F(48.1), b: F(53.0), lugar: "pista" },  // tocou, o nariz arrastou, todo mundo vivo
  { id: 9, a: F(53.0), b: TOTAL, lugar: "pista" },    // fecho + CTA por cima (a câmera sobe para o céu)
];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const FLASHES: number[] = [];

// ---------------- lugares ----------------
export const CEU: V3 = [0, 0, 0];          // o avião em cruzeiro; nuvens abaixo (y −40)
export const PATIO: V3 = [3000, 0, 0];     // pátio do aeroporto (chão em y 0)
export const CABINE: V3 = [6000, 0, 0];    // cabine (montada à parte)
export const PISTA: V3 = [9000, 0, 0];     // Gimli: pista virou autódromo (eixo x), guard-rail no meio (z 0)

/** o avião: posição, rumo (yaw), rolagem (roll), arfagem (pitch), motores ligados (0..1) e lugar */
export const aviao = (t: number, f: number) => {
  const id = shotAt(f).id;
  if (id === 1) return { pos: [-40 + t * 9, 0, 0] as V3, yaw: 0, roll: 0.04 * Math.sin(t * 0.8), pitch: 0, motor: 1, onde: "ceu" };
  if (id === 2 || id === 3) return { pos: [PATIO[0], 0, PATIO[2]] as V3, yaw: 0.5, roll: 0, pitch: 0, motor: 0, onde: "patio" };
  if (id === 4) return { pos: [-60 + (t - 24) * 40, 0, 0] as V3, yaw: 0, roll: 0, pitch: -0.02, motor: 1 - pr(t, W.motores - 0.1, W.apagaram + 0.6, "linear"), onde: "ceu" };
  if (id === 7) {
    // aproximação: alto e rápido; glissada (rola ~25° e desliza de lado) e depois nivela
    const g = pr(t, W.lado - 1.2, W.lado + 0.6, "pico") * (1 - pr(t, 46.6, 47.9, "freio"));
    return { pos: [PISTA[0] - 420 + (t - 41.7) * 52, 120 - (t - 41.7) * 15, PISTA[2] + 60 * g] as V3, yaw: 0.35 * g, roll: -0.45 * g, pitch: -0.05, motor: 0, onde: "pista" };
  }
  if (id === 8) {
    // toca em 48,4 s, nariz arrasta, para ~52 s a poucos metros dos carrinhos
    const toca = 48.4, k = pr(t, toca, 52.0, "freio");
    const x = t < toca ? PISTA[0] - 140 + (t - 48.1) * 70 : PISTA[0] - 119 + 260 * k;
    const y = t < toca ? 4 * (toca - t) / 0.3 : 0;
    const nariz = t > W.nariz - 0.1 ? 0.06 * clamp01((t - (W.nariz - 0.1)) / 0.4) : 0; // o nariz baixa e arrasta
    return { pos: [x, y, PISTA[2] + 7] as V3, yaw: 0, roll: 0, pitch: -nariz, motor: 0, onde: "pista" };
  }
  if (id === 9) return { pos: [PISTA[0] + 141, 0, PISTA[2] + 7] as V3, yaw: 0, roll: 0, pitch: -0.06, motor: 0, onde: "pista" };
  return { pos: [0, 0, 0] as V3, yaw: 0, roll: 0, pitch: 0, motor: 0, onde: "ceu" };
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
const P = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];

// câmeras que seguem o avião (posições relativas ao avião, sem rolagem)
export const REL: Record<number, Key[]> = {
  // 1: de lado e um pouco acima, o avião sobre o mar de nuvens; no fim (6,2 → 7,0 s) a câmera mergulha na nuvem
  1: [
    { f: 0, dur: 1, curva: "linear", pos: [18, 10, 62], look: [0, -2, 0], fov: 42 },
    { f: 2, dur: 170, curva: "pico_suave", pos: [10, 8, 52], look: [2, -2, 0], fov: 40 },
    { f: F(6.1), dur: 27, curva: "in", pos: [30, -42, 40], look: [34, -60, 20], fov: 46 },
  ],
  // 4: o avião passa pela câmera parada; o ronco some (câmera presa ao mundo: ver story em world.ts)
  4: [
    { f: F(24.0), dur: 1, curva: "linear", pos: [40, 4, 36], look: [0, 0, 0], fov: 44 },
    { f: F(24.0) + 1, dur: 80, curva: "pico_suave", pos: [30, 3, 30], look: [0, 0, 0], fov: 42 },
  ],
  // 7: segue o avião em glissada, de frente-lado (a inclinação vira rotação na tela)
  7: [
    { f: F(41.7), dur: 1, curva: "linear", pos: [70, 6, 40], look: [0, 0, 0], fov: 40 },
    { f: F(41.7) + 1, dur: 190, curva: "pico_suave", pos: [55, 4, 34], look: [0, 0, 0], fov: 40 },
  ],
};
// câmeras fixas no mundo
export const CAMS: Record<number, Key[]> = {
  // 2: sai da nuvem (névoa branca) e desce sobre o pátio: avião, caminhão-tanque, o funcionário com o papel
  2: [
    { f: F(7.0), dur: 1, curva: "linear", pos: P(PATIO, 40, 60, 60), look: P(PATIO, 0, 0, 0), fov: 46 },
    { f: F(7.0) + 1, dur: 60, curva: "freio", pos: P(PATIO, 22, 9, 34), look: P(PATIO, 4, 2, 10), fov: 44 },
    { f: F(W.libras) - 8, dur: 40, curva: "pico", pos: P(PATIO, 9.5, 2.2, 30), look: P(PATIO, 6.8, 1.5, 22), fov: 38 },
  ],
  // 3: o tanque e a mangueira; o medidor (2D) mostra cheio x metade
  3: [
    { f: F(15.7), dur: 1, curva: "linear", pos: P(PATIO, 16, 3.0, 32), look: P(PATIO, 6, 2, 16), fov: 42 },
    { f: F(15.7) + 1, dur: 200, curva: "pico_suave", pos: P(PATIO, 20, 5.0, 36), look: P(PATIO, 4, 3, 12), fov: 46 },
  ],
  // 5: cabine, de frente para os pilotos (o painel em primeiro plano)
  5: [
    { f: F(26.8), dur: 1, curva: "linear", pos: P(CABINE, 0, 1.25, 1.6), look: P(CABINE, 0, 1.1, -0.6), fov: 46 },
    { f: F(W.comandante) - 8, dur: 30, curva: "pico", pos: P(CABINE, -0.3, 1.2, 1.25), look: P(CABINE, -0.45, 1.15, -0.5), fov: 40 },
    { f: F(W.copiloto) - 8, dur: 30, curva: "pico", pos: P(CABINE, 0.3, 1.2, 1.25), look: P(CABINE, 0.45, 1.15, -0.5), fov: 40 },
  ],
  // 6: de cima do autódromo: pista, guard-rail, carrinhos, plateia; a sombra do avião passa
  6: [
    { f: F(36.3), dur: 1, curva: "linear", pos: P(PISTA, 110, 26, 40), look: P(PISTA, 170, 2, -30), fov: 46 },
    { f: F(36.3) + 1, dur: 160, curva: "pico_suave", pos: P(PISTA, 120, 20, 34), look: P(PISTA, 175, 4, -30), fov: 44 },
  ],
  // 8: rente ao chão, ao lado da pista: o avião chega, toca e arrasta o nariz até parar perto dos carrinhos
  8: [
    { f: F(48.1), dur: 1, curva: "linear", pos: P(PISTA, 60, 3.0, 46), look: P(PISTA, -40, 4, 6), fov: 44 },
    { f: F(48.1) + 1, dur: 140, curva: "pico_suave", pos: P(PISTA, 120, 4.0, 42), look: P(PISTA, 140, 3, 6), fov: 42 },
  ],
  // 9: fecho: o avião parado, a plateia; a câmera sobe para o céu sob o CTA
  9: [
    { f: F(53.0), dur: 1, curva: "linear", pos: P(PISTA, 196, 6, 40), look: P(PISTA, 140, 4, 6), fov: 44 },
    { f: F(53.0) + 1, dur: 250, curva: "pico_suave", pos: P(PISTA, 205, 14, 52), look: P(PISTA, 140, 7, 6), fov: 46 },
  ],
};
export const keyedCam = keyed;
export const dofAt = (f: number) => ({ cInf: ({ 1: 2, 2: 6, 3: 10, 4: 2, 5: 12, 6: 0, 7: 2, 8: 6, 9: 4 } as Record<number, number>)[shotAt(f).id] ?? 4 });
