// Montagem: técnicas de transição e impacto da bíblia (references/montagem.md). Tudo é função pura do quadro.
// Valores-padrão = pontos de partida da pesquisa (30 fps); ajustar por plano e conferir em quadros seguidos.
import { spring } from "remotion";
import { curva } from "./curvas";

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const u = (f: number, a: number, b: number) => clamp01((f - a) / Math.max(1, b - a));

/** Tremor de impacto determinístico: começa em f0, decai exp(−idade/τ), zera após `janela` q.
 *  Devolve deslocamento [dx, dy] em unidades do mundo (multiplique pelos eixos right/up da câmera) e roll (rad). */
export const tremor = (f: number, f0: number, amp = 0.12, tau = 3, janela = 7) => {
  const idade = f - f0;
  if (idade < 0 || idade > janela) return { dx: 0, dy: 0, roll: 0 };
  const env = Math.exp(-idade / tau);
  const dx = env * amp * (Math.sin(2.1 * idade + 0.3) + 0.5 * Math.sin(5.3 * idade + 1.1));
  const dy = env * amp * 0.6 * (Math.sin(2.9 * idade + 2.0) + 0.4 * Math.sin(6.1 * idade));
  const lim = amp * 1.5;
  return { dx: Math.max(-lim, Math.min(lim, dx)), dy: Math.max(-lim, Math.min(lim, dy)), roll: env * 0.008 * Math.sin(3.7 * idade) };
};

/** Punch-in: multiplicador de zoom com mola (1 → `ate`), começando em f0. Aplicar como fov / k. */
export const punch = (f: number, f0: number, fps = 30, ate = 1.18, volta?: number) => {
  if (f < f0) return 1;
  const ida = spring({ frame: f - f0, fps, from: 1, to: ate, config: { stiffness: 220, damping: 18, mass: 0.6 } });
  if (volta === undefined || f < volta) return Math.min(ida, ate * 1.06);
  return 1 + (ate - 1) * (1 - curva("freio", u(f, volta, volta + 12)));
};

/** Whip pan: corte em fCorte. Saída acelera nos `n` q antes; entrada desacelera nos `n` q depois.
 *  `giro` = ângulo extra (rad) a somar ao yaw da câmera; `borrao` = px de desfoque horizontal (pico no corte). */
export const whip = (f: number, fCorte: number, n = 6, maxGiro = 0.35, maxBorrao = 60) => {
  if (f >= fCorte - n && f < fCorte) {
    const k = curva("in", u(f, fCorte - n, fCorte));
    return { giro: maxGiro * k, borrao: maxBorrao * k, lado: "saida" as const };
  }
  if (f >= fCorte && f < fCorte + n) {
    const k = 1 - curva("out", u(f, fCorte, fCorte + n));
    return { giro: -maxGiro * k, borrao: maxBorrao * k, lado: "entrada" as const };
  }
  return { giro: 0, borrao: 0, lado: null };
};

/** Zoom-through: k de 0 → 1 nos `n` q antes do corte (aproximar até ocluir) e 1 → 0 nos `n` q depois. */
export const zoomThrough = (f: number, fCorte: number, n = 9) =>
  f < fCorte ? curva("in", u(f, fCorte - n, fCorte)) : 1 - curva("freio", u(f, fCorte, fCorte + n));

/** Speed ramp: converte o quadro de saída no "tempo da ação" (s), por trechos [início_s, velocidade].
 *  Ex.: [[0,1],[31,3],[33,0.5],[35,1]] acelera de 31 a 33 s e desacelera de 33 a 35 s. */
export const rampa = (t: number, trechos: [number, number][]) => {
  let acc = 0;
  for (let i = 0; i < trechos.length; i++) {
    const [a, v] = trechos[i], b = i + 1 < trechos.length ? trechos[i + 1][0] : Infinity;
    if (t <= a) break;
    acc += (Math.min(t, b) - a) * v;
  }
  return (trechos[0]?.[0] ?? 0) + acc;
};

/** Freeze: devolve o quadro a renderizar (congela em f0 por `n` q e depois segue, deslocado). */
export const congela = (f: number, f0: number, n = 6) => (f < f0 ? f : f < f0 + n ? f0 : f - n);

/** Lente em mm (equivalente full-frame, sensor 24 mm de altura) → FOV vertical em graus.
 *  No 9:16 a altura do quadro é o lado maior: 35 mm ≈ 37,8°, 50 mm ≈ 27°, 24 mm ≈ 53°. */
export const lente = (mm: number, sensor = 24) => (2 * Math.atan(sensor / 2 / mm) * 180) / Math.PI;
