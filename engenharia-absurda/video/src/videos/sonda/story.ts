// 003 — A sonda perdida por uma unidade (Mars Climate Orbiter, 1999). 66,6 s, voz Puck. Tempos: public/sonda/palavras.json.
// Roteiro: engenharia-absurda/roteiros/003-mars-climate-orbiter.md. Montagem segundo references/montagem.md:
// 4 transições estilizadas (whip 3→4, zoom-through 4→5, máscara 7→8, match cut 11→12), 3 impactos, nenhum flash.
import { curva, NomeCurva } from "../../lib/curvas";

export const FPS = 30;
export const TOTAL = 1998; // 66,6 s
export const D0 = 0;
export type V3 = [number, number, number];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerp3 = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const pr = (t: number, a: number, b: number, c: NomeCurva = "pico") => curva(c, clamp01((t - a) / (b - a)));
export const F = (s: number) => Math.round(s * FPS);

/** palavras-chave (s), de public/sonda/palavras.json */
export const W = {
  sonda: 0.56, marte: 2.84, perdeu: 3.94, unidade: 5.3, em1999: 7.46, duas: 9.04, rota: 10.64, mandava: 11.72, libras: 13.76,
  outra: 14.56, newtons: 15.46, ninguem: 16.32, percebeu: 16.72, empurrao: 18.08, quatro: 19.84, forte: 21.54, achava: 22.76,
  erro: 23.74, meses: 25.4, descendo: 27.16, descendo2: 28.04, navegacao: 29.26, desconfiou: 30.16, manobra: 31.46,
  discutida: 32.88, feita: 34.58, como: 35.76, gps: 36.42, milhas: 37.16, quilometro: 38.12, curva: 39.38, pouquinho: 40.7,
  cidade: 42.64, chegada: 44.1, alto: 45.52, cinquenta: 46.94, superficie: 48.54, minimo: 49.7, oitenta: 51.14,
  dentro: 51.9, atmosfera: 52.46, nunca: 53.5, sinal: 54.36, cento: 56.04, milhoes: 56.86, perdida: 58.54, conversao: 59.3,
  regua: 60.74, escola: 61.24, foi: 62.32, conta: 62.92, conferiu: 64.04, comenta: 65.02, porque: 65.42,
};
export const LEAD = 2;

export type Lugar = "espaco" | "salaA" | "salaB" | "2d";
export type ShotDef = { id: number; a: number; b: number; lugar: Lugar };
// cortes nas pausas da fala
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: F(6.9), lugar: "espaco" },          // gancho: a sonda chegando a Marte, já brilhando
  { id: 2, a: F(6.9), b: F(11.25), lugar: "salaA" },     // 1999, duas equipes (geral da sala A)
  { id: 3, a: F(11.25), b: F(14.45), lugar: "salaA" },   // "uma mandava em libras": cartaz lb → whip
  { id: 4, a: F(14.45), b: F(17.6), lugar: "salaB" },    // "a outra lia em newtons": cartaz N; ninguém percebeu → zoom no monitor
  { id: 5, a: F(17.6), b: F(23.45), lugar: "espaco" },   // propulsor: cada empurrão 4,45× mais forte
  { id: 6, a: F(23.45), b: F(29.0), lugar: "espaco" },   // vista de cima: rota planejada x real
  { id: 7, a: F(29.0), b: F(35.5), lugar: "salaB" },     // a navegação desconfiou; a correção não foi feita
  { id: 8, a: F(35.5), b: F(43.7), lugar: "2d" },        // inserto: GPS em milhas
  { id: 9, a: F(43.7), b: F(51.8), lugar: "espaco" },    // 57 km x mínimo de 80
  { id: 10, a: F(51.8), b: F(53.4), lugar: "espaco" },   // dentro da atmosfera (tremor)
  { id: 11, a: F(53.4), b: F(54.6), lugar: "salaB" },    // o sinal vira linha reta
  { id: 12, a: F(54.6), b: F(62.2), lugar: "2d" },       // a régua da escola: 125 milhões, 1 lbf = 4,45 N
  { id: 13, a: F(62.2), b: TOTAL, lugar: "espaco" },     // volta ao gancho + CTA por cima
];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const FLASHES: number[] = []; // nenhum flash (montagem.md: fotossensibilidade)

// ---------------- espaço: Marte e a sonda ----------------
export const MARS_R = 420;                     // raio de Marte na cena (m de cena)
export const MARS: V3 = [0, -MARS_R - 40, 0];  // centro: o topo do planeta fica 40 m abaixo da origem
export const ATM = 9;                         // espessura da atmosfera visível (m de cena)
/** posição da sonda (m de cena) e brilho de atrito (0..1) por quadro */
export const sonda = (t: number, f: number) => {
  const id = shotAt(f).id;
  if (id === 1 || id === 13) {
    // descendo devagar rumo ao limbo, já começando a brilhar
    const k = id === 1 ? t / 6.9 : 0.35 + 0.1 * clamp01((t - 62.2) / 4.4);
    return { pos: [0, 6 - 4 * k, -10 * k] as V3, rot: 0.25 + 0.1 * k, brilho: 0.25 + 0.35 * k };
  }
  if (id === 5) return { pos: [0, 30, 0] as V3, rot: 0.6, brilho: 0 };
  if (id === 9) {
    // de 150 km para 57 km (escala da régua ao lado): y vai de 34 a 13
    const k = pr(t, W.chegada - 0.3, W.cinquenta + 0.2, "freio");
    return { pos: [0, lerp(34, 13, k), 0] as V3, rot: 0.3, brilho: 0.15 * k };
  }
  if (id === 10) return { pos: [0, 9, 0] as V3, rot: 0.35, brilho: 0.7 + 0.3 * clamp01((t - 51.8) / 1.2) };
  return { pos: [0, 30, 0] as V3, rot: 0.3, brilho: 0 };
};
/** altura de cena correspondente a uma altitude real (km) no plano 9 (régua ao lado da sonda) */
export const altura = (km: number) => (km / 57) * 13 - (13 * 0) ; // 57 km → 13 m; 80 km → 18,2 m; 150 km → 34 m
/** propulsor (plano 5): instantes dos disparos (s) */
export const DISPAROS = [18.1, 19.6, 21.0, 22.3];

// ---------------- salas de controle (longe, em SALA_A / SALA_B) ----------------
export const SALA_A: V3 = [600, 0, 0];
export const SALA_B: V3 = [900, 0, 0];
const SA = (x: number, y: number, z: number): V3 => [SALA_A[0] + x, y, SALA_A[2] + z];
const SB = (x: number, y: number, z: number): V3 => [SALA_B[0] + x, y, SALA_B[2] + z];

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
const creep = (c: Cam, f: number, a: number, k = 0.0012): Cam => ({ ...c, fov: c.fov * (1 - k * Math.max(0, f - a)) });

const CAMS: Record<number, Key[]> = {
  // 1: atrás e acima da sonda, Marte enorme embaixo; push-in sutil
  1: [
    { f: 0, dur: 1, curva: "linear", pos: [5, 9.5, 9], look: [0, 3, -6], fov: 48 },
    { f: 2, dur: 200, curva: "pico_suave", pos: [3.6, 7.6, 4], look: [0, 2.2, -8], fov: 44 },
  ],
  // 2: geral da sala A (escala: fileiras de mesas, gente pequena)
  2: [
    { f: F(6.9), dur: 1, curva: "linear", pos: SA(-6.5, 3.0, 6.5), look: SA(1, 1.0, -1.5), fov: 50 },
    { f: F(6.9) + 2, dur: 125, curva: "pico_suave", pos: SA(-5.4, 2.6, 5.2), look: SA(1, 1.1, -1.5), fov: 46 },
  ],
  // 3: perto do engenheiro de A com o cartaz "lb"; no fim, o whip (giro somado em world.ts)
  3: [
    { f: F(11.25), dur: 1, curva: "linear", pos: SA(-2.4, 1.5, 2.4), look: SA(0.4, 1.3, -1.2), fov: 36 },
    { f: F(11.25) + 2, dur: 90, curva: "pico_suave", pos: SA(-2.1, 1.45, 2.0), look: SA(0.4, 1.35, -1.2), fov: 34 },
  ],
  // 4: sala B, cartaz "N"; termina mergulhando no monitor (zoom-through)
  4: [
    { f: F(14.45), dur: 1, curva: "linear", pos: SB(2.4, 1.5, 2.4), look: SB(-0.4, 1.3, -1.2), fov: 36 },
    { f: F(14.45) + 2, dur: 60, curva: "pico_suave", pos: SB(2.0, 1.45, 2.0), look: SB(-0.4, 1.3, -1.2), fov: 34 },
    { f: F(17.6) - 10, dur: 10, curva: "in", pos: SB(0.15, 1.02, -0.62), look: SB(0.15, 1.0, -1.2), fov: 30 },
  ],
  // 5: o propulsor de perto, abre um pouco para mostrar o empurrão
  5: [
    { f: F(17.6), dur: 1, curva: "linear", pos: [2.0, 28.6, 3.2], look: [0, 29.0, 0], fov: 34 },
    { f: F(17.6) + 1, dur: 12, curva: "freio", pos: [7.0, 27.6, 11.0], look: [0.6, 29.3, 0], fov: 40 },
    { f: F(17.6) + 14, dur: 150, curva: "pico_suave", pos: [8.0, 27.4, 12.5], look: [0.8, 29.4, 0], fov: 40 },
  ],
  // 6: vista de cima: as duas rotas sobre Marte
  6: [
    { f: F(23.45), dur: 1, curva: "linear", pos: [0, 2500, 160], look: [0, -460, -120], fov: 46 },
    { f: F(23.45) + 2, dur: 160, curva: "pico_suave", pos: [0, 2300, 140], look: [0, -460, -120], fov: 46 },
  ],
  // 7: sala B: o navegador desconfiado (push-in), depois o colega
  7: [
    { f: F(29.0), dur: 1, curva: "linear", pos: SB(-1.6, 1.45, 2.6), look: SB(0.6, 1.2, -0.6), fov: 40 },
    { f: F(W.desconfiou) - 8, dur: 30, curva: "pico", pos: SB(-1.1, 1.35, 1.8), look: SB(0.6, 1.2, -0.6), fov: 34 },
    { f: F(W.manobra) - 6, dur: 30, curva: "pico", pos: SB(-0.6, 1.5, 2.8), look: SB(1.6, 1.15, -0.8), fov: 38 },
  ],
  // 8: inserto 2D (câmera parada atrás)
  8: [{ f: F(35.5), dur: 1, curva: "linear", pos: SB(-0.6, 1.5, 2.8), look: SB(1.6, 1.15, -0.8), fov: 38 }],
  // 9: de lado, rente ao limbo de Marte: a sonda desce ao lado da régua de altitude
  9: [
    { f: F(43.7), dur: 1, curva: "linear", pos: [0, 26, 70], look: [0, 22, 0], fov: 44 },
    { f: F(43.7) + 2, dur: 90, curva: "pico_suave", pos: [0, 22, 62], look: [0, 18, 0], fov: 42 },
    { f: F(W.cinquenta) - 4, dur: 14, curva: "pico", pos: [0, 16, 44], look: [0, 13, 0], fov: 38 },
  ],
  // 10: dentro da atmosfera: perto, brilho e tremor
  10: [
    { f: F(51.8), dur: 1, curva: "linear", pos: [11, 13, 17], look: [0, 8.5, 0], fov: 40 },
    { f: F(51.8) + 1, dur: 45, curva: "pico_suave", pos: [10, 12.4, 15], look: [0, 8.5, 0], fov: 38 },
  ],
  // 11: o monitor da sala B (o sinal vira linha reta)
  11: [
    { f: F(53.4), dur: 1, curva: "linear", pos: SB(0.15, 1.1, -0.35), look: SB(0.15, 1.02, -1.2), fov: 34 },
    { f: F(53.4) + 1, dur: 34, curva: "pico_suave", pos: SB(0.15, 1.08, -0.45), look: SB(0.15, 1.02, -1.2), fov: 34 },
  ],
  12: [{ f: F(54.6), dur: 1, curva: "linear", pos: [5, 9.5, 9], look: [0, 3, -6], fov: 48 }],
  // 13: volta ao gancho, câmera quieta sob o CTA
  13: [
    { f: F(62.2), dur: 1, curva: "linear", pos: [4.4, 8.6, 6.6], look: [0, 2.6, -7], fov: 46 },
    { f: F(62.2) + 1, dur: 130, curva: "freio", pos: [4.0, 8.2, 5.6], look: [0, 2.4, -7.5], fov: 45 },
  ],
};
export const camAt = (f: number): Cam => { const s = shotAt(f); return creep(keyed(CAMS[s.id], f), f, s.a + 4); };
export const dofAt = (f: number) => ({ cInf: ({ 1: 0, 2: 6, 3: 12, 4: 12, 5: 2, 6: 0, 7: 12, 8: 0, 9: 0, 10: 2, 11: 10, 12: 0, 13: 0 } as Record<number, number>)[shotAt(f).id] ?? 6 });
