// Vasa — teste de 15 s (gancho do roteiro 001). Tudo é função pura do quadro: câmeras, balanço, corrida, expressões.
// Tempos vêm de public/vasa-teste/palavras.json (voz já tratada, 0,3 s de respiro inicial). Toda reação cai 0–3 q antes da palavra.
import { curva, NomeCurva } from "../../lib/curvas";

export const FPS = 30;
export const TOTAL = 450;
export const D0 = 1.6; // altura do cais sobre a água (m)
export const DECK = 4.2; // convés principal sobre a água (m), no referencial do navio
export const QDECK = 7.4; // tombadilho (castelo de popa)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

/** palavras-chave (s) — de palavras.json */
export const W = {
  trinta: 0.3, marinheiros: 0.62, correram: 1.4, conves: 3.58, guerra: 4.86, na: 5.92, terceira: 6.18, volta: 6.66, navio2: 7.5,
  balancava: 7.88, tanto: 8.5, mandaram: 9.24, parar: 9.62, e: 10.83, lancaram: 10.92, mar: 11.98, assim: 12.22, mesmo: 12.64, fim: 13.08,
};
export const LEAD = 2; // quadros de antecipação

export type ShotDef = { id: number; a: number; b: number; light: "day" | "golden"; ride: boolean };
// cortes nas pausas da fala (regra de áudio: corte nunca no meio de palavra)
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 168, light: "day", ride: true },    // convés, câmera presa ao navio
  { id: 2, a: 168, b: 315, light: "day", ride: false }, // atrás da popa, horizonte parado, almirante
  { id: 3, a: 315, b: TOTAL, light: "day", ride: false }, // nível da água no cais, o navio parte
];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const FLASH_AT = 315; // flash branco de 4 q no corte para o lançamento

// ---------------- a corrida (3 travessias) e o balanço ----------------
export const CROSS = 1.9; // s por travessia de bordo a bordo
const T0 = 0.15;
export const STOP = W.parar + 0.15; // param logo depois de "parar"
/** posição transversal (z, m) de quem corre: -1 bombordo .. +1 estibordo, com curva "geo" em cada travessia */
export const runU = (t: number, lag = 0) => {
  const tt = Math.min(t, STOP) - T0 - lag;
  if (tt <= 0) return 1;
  const n = Math.floor(tt / CROSS), u = (tt - n * CROSS) / CROSS, dir = n % 2 ? 1 : -1;
  const k = curva("geo", Math.min(1, u / 0.82)); // 18 % do tempo parado virando no bordo
  return dir < 0 ? 1 - 2 * k : -1 + 2 * k;
};
/** direção do movimento (−1 indo para bombordo, +1 para estibordo, 0 parado) */
export const runDir = (t: number, lag = 0) => {
  const tt = t - T0 - lag;
  if (tt <= 0 || t >= STOP) return 0;
  const n = Math.floor(tt / CROSS), u = (tt - n * CROSS) / CROSS;
  return u > 0.82 ? 0 : n % 2 ? 1 : -1;
};
/** amplitude do balanço (graus): cresce a cada travessia; depois do "parar" amortece */
const ampAt = (t: number) => {
  if (t < STOP) return lerp(2.2, 11, smooth((t - 0.5) / (STOP - 0.5)));
  return 11 * Math.exp(-(t - STOP) / 1.6);
};
/** rolagem do navio (rad) — o casco segue a multidão com atraso de 0,35 s, como um pêndulo empurrado */
export const shipRoll = (t: number) => {
  if (t >= W.e - 0.2) return 0.01 * Math.sin(t * 1.3); // no lançamento: só o balanço do mar
  const drive = t < STOP ? runU(t, 0.35) : Math.cos(((t - STOP) / 1.55) * Math.PI) * Math.sign(runU(STOP, 0.35) || 1);
  return (drive * ampAt(t) * Math.PI) / 180; // +z (estibordo) desce quando a multidão está lá
};
/** deslocamento do navio no lançamento (s ≥ início do plano 3): afasta-se do cais (−z) e avança (+x) */
/** guinada (rad) ao partir: vira a proa para o mar aberto */
export const shipYaw = (t: number) => { const t3 = SHOTS[2].a / FPS; return t < t3 ? 0 : -0.42 * curva("pico_suave", clamp01((t - t3) / 4.4)); };
export const shipPos = (t: number): V3 => {
  const t3 = SHOTS[2].a / FPS;
  if (t < t3) return [0, 0, 0];
  const k = curva("pico_suave", clamp01((t - t3 + 0.3) / 4.4));
  return [16 * k, 0, -36 * k];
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
/** "toda pausa rasteja": push-in contínuo de 0,25 %/q aplicado ao fov */
const creep = (c: Cam, f: number, a: number, k = 0.0025): Cam => ({ ...c, fov: c.fov * (1 - k * (f - a)) });

// plano 1: no referencial do navio (x = proa, y = acima da água, z = estibordo)
const CAM1: Key[] = [
  // fora do eixo dos mastros, junto à amurada de estibordo, olhando a tripulação atravessar o convés
  { f: 0, dur: 1, curva: "linear", pos: [-12.6, DECK + 2.0, 3.9], look: [-3, DECK + 1.1, -1.2], fov: 48 },
  // "marinheiros": sobe em três-quartos e revela os trinta (pico da casa)
  { f: 18, dur: 40, curva: "pico", pos: [-13.0, DECK + 6.4, 4.3], look: [-4.5, DECK + 0.5, -0.6], fov: 52 },
  // "convés": desce do outro bordo, ao nível do peito
  { f: 100, dur: 60, curva: "pico_suave", pos: [-12.5, DECK + 2.7, -4.0], look: [-3.5, DECK + 1.0, 1.0], fov: 48 },
];
// plano 2: mundo (fora do navio), à frente e acima da proa olhando para a popa: tripulação + almirante de frente
const CAM2: Key[] = [
  { f: 168, dur: 1, curva: "linear", pos: [30, 19, 10], look: [-10, 5.5, 0], fov: 40 },
  { f: 175, dur: 70, curva: "pico_suave", pos: [27, 17.5, 9], look: [-11, 5.8, 0], fov: 38 },
  // "mandaram parar": empurra para o almirante no tombadilho
  { f: Math.round(W.mandaram * FPS) - 10, dur: 26, curva: "pico", pos: [-10.5, QDECK + 6.0, 2.9], look: [-20.6, QDECK + 1.4, 2.2], fov: 36 },
];
// plano 3: nível da água junto ao cais, multidão em primeiro plano
const CAM3: Key[] = [
  // atrás da multidão, baixo; sobe como uma grua revelando o navio que parte
  { f: 315, dur: 1, curva: "linear", pos: [22, D0 + 1.8, 23.5], look: [4, 6.5, 0], fov: 44 },
  { f: 322, dur: 70, curva: "pico", pos: [29, D0 + 9.5, 32], look: [9, 5.5, -14], fov: 47 },
  // acompanha o navio que se afasta
  { f: 380, dur: 70, curva: "pico_suave", pos: [30, D0 + 10, 33], look: [15, 5.5, -27], fov: 46 },
];

export const camAt = (f: number): Cam => {
  const s = shotAt(f);
  if (s.id === 1) return creep(keyed(CAM1, f), f, 60, 0.0008);
  if (s.id === 2) return keyed(CAM2, f);
  return creep(keyed(CAM3, f), f, 324, 0.0006);
};

// ---------------- desfoque (cInf px a 1080) ----------------
export const dofAt = (f: number) => {
  const s = shotAt(f);
  if (s.id === 1) return { cInf: f < 30 ? 13 : 9 };
  if (s.id === 2) return { cInf: f > W.mandaram * FPS - 4 ? 12 : 4 };
  return { cInf: 6 };
};
