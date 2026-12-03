// Curvas de movimento do canal: porte exato do "Editor de Curvas" (gráfico de velocidade estilo After Effects).
// Cada curva é uma lista de chaves {t, v, entrada/saída: velocidade %/s + influência} avaliada como Bézier cúbica
// por segmento, igual ao editor. Uso: progresso 0..1 de qualquer movimento ao longo de uma janela de quadros.
//
//   import { mover, curva } from "../lib/curvas";
//   const x = mover(frame, 30, 54, "pico", 0, 4.2);   // de 0 a 4.2 m entre os quadros 30 e 54
//   const u = curva("freio", 0.5);                     // valor normalizado (0..1) no meio do movimento
//
// Escolha da curva (doutrina completa em .claude/skills/biblia-historia-absurda/references/curvas.md):
//   pico          — padrão da casa. Arranca devagar, pico tardio de velocidade (~60 %), freio curto. Câmeras e objetos.
//   pico_suave    — o mesmo com menos contraste. Movimentos longos de câmera, deriva de fundo.
//   arranque      — "arranque tardio": quase parado até a metade, dispara no fim. Antecipação, queda, susto.
//   freio         — "freio longo": sai rápido e assenta devagar. Chegadas, pousos, câmera que encontra o assunto.
//   geo           — "Geo All Day": quase simétrica e firme. Transições de UI/legendas, deslocamentos curtos.
//   easy/suave/in/out/linear — clássicas. estalo = sai disparado (snap). passa = ultrapassa e volta (overshoot).
//   tres/p2/p3/segura/deriva — várias chaves: avança-respira, passos em picos, pausa no meio, freia e deriva.

export type Chave = { t: number; v: number; is: number; ii: number; os: number; oi: number; hold?: boolean };
export type Curva = { D: number; K: Chave[] };

const mk = (t: number, v: number, is: number, ii: number, os: number, oi: number): Chave => ({ t, v, is, ii, os, oi });
const bez = (x1: number, y1: number, x2: number, y2: number, d: number): Curva => {
  const a = Math.max(x1, 0.02), b = Math.max(1 - x2, 0.02);
  return { D: d, K: [mk(0, 0, 0, 0, (y1 * 100) / (a * d), a), mk(d, 100, ((1 - y2) * 100) / (b * d), b, 0, 0)] };
};
const picos = (n: number, d: number): Curva => {
  const k: Chave[] = [];
  for (let i = 0; i <= n; i++) k.push(mk((i * d) / n, (i * 100) / n, 0, i > 0 ? 0.85 : 0, 0, i < n ? 0.825 : 0));
  return { D: d, K: k };
};

export const CURVAS = {
  // Da casa
  pico: bez(0.825, 0, 0.15, 1, 3),
  pico_suave: bez(0.695, 0, 0.29, 1, 2),
  arranque: bez(1, 0, 0.75, 1, 3),
  freio: bez(0.35, 0, 0, 1, 3),
  geo: bez(0.37, 0, 0.33, 0.98, 1.8),
  // Clássicas
  easy: bez(1 / 3, 0, 2 / 3, 1, 3),
  suave: bez(0.4, 0, 0.2, 1, 3),
  in: bez(0.42, 0, 1, 1, 3),
  out: bez(0, 0, 0.58, 1, 3),
  estalo: bez(0.16, 1, 0.3, 1, 3),
  passa: bez(0.34, 1.56, 0.64, 1, 3),
  linear: { D: 3, K: [mk(0, 0, 0, 0, 100 / 3, 1 / 3), mk(3, 100, 100 / 3, 1 / 3, 0, 0)] } as Curva,
  // Várias chaves
  tres: { D: 6, K: [mk(0, 0, 0, 0, 0, 0.4), mk(3, 55, 12.5, 0.4, 12.5, 0.4), mk(6, 100, 0, 0.6, 0, 0)] } as Curva,
  p2: picos(2, 7),
  p3: picos(3, 10),
  segura: { D: 6, K: [mk(0, 0, 0, 0, 0, 0.825), mk(2.5, 50, 0, 0.85, 0, 0.4), mk(3.5, 50, 0, 0.4, 0, 0.825), mk(6, 100, 0, 0.85, 0, 0)] } as Curva,
  deriva: { D: 5, K: [mk(0, 0, 0, 0, 0, 0.7), mk(2.2, 80, 8, 0.5, 8, 0.5), mk(5, 100, 0, 0.45, 0, 0)] } as Curva,
} satisfies Record<string, Curva>;
export type NomeCurva = keyof typeof CURVAS;

type P = [number, number];
const seg = (K: Chave[], i: number): [P, P, P, P] => {
  const a = K[i], b = K[i + 1], w = b.t - a.t;
  return [[a.t, a.v], [a.t + a.oi * w, a.v + a.os * a.oi * w], [b.t - b.ii * w, b.v - b.is * b.ii * w], [b.t, b.v]];
};
const bz = (P: [P, P, P, P], s: number): P => {
  const u = 1 - s, a = u * u * u, b = 3 * u * u * s, c = 3 * u * s * s, d = s * s * s;
  return [a * P[0][0] + b * P[1][0] + c * P[2][0] + d * P[3][0], a * P[0][1] + b * P[1][1] + c * P[2][1] + d * P[3][1]];
};
const resolve = (P: [P, P, P, P], t: number) => {
  let lo = 0, hi = 1;
  for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (bz(P, m)[0] < t) lo = m; else hi = m; }
  return (lo + hi) / 2;
};

/** valor da curva (0..1, pode passar de 1 em "passa") no tempo normalizado u (0..1) */
export const curva = (nome: NomeCurva | Curva, u: number): number => {
  const c = typeof nome === "string" ? CURVAS[nome] : nome, K = c.K, n = K.length;
  const t = Math.max(0, Math.min(1, u)) * c.D;
  if (t <= K[0].t) return K[0].v / 100;
  for (let i = 0; i < n - 1; i++) {
    if (t <= K[i + 1].t) {
      if (K[i].hold) return K[i].v / 100;
      const P = seg(K, i);
      return bz(P, resolve(P, t))[1] / 100;
    }
  }
  return K[n - 1].v / 100;
};

/** progresso 0..1 entre os quadros a e b com a curva escolhida */
export const prog = (f: number, a: number, b: number, nome: NomeCurva | Curva = "pico") => curva(nome, (f - a) / Math.max(1, b - a));

/** interpola de `de` para `para` entre os quadros a e b */
export const mover = (f: number, a: number, b: number, nome: NomeCurva | Curva, de: number, para: number) => de + (para - de) * prog(f, a, b, nome);

/** vetor [x,y,z] */
export const mover3 = (f: number, a: number, b: number, nome: NomeCurva | Curva, de: number[], para: number[]) => {
  const k = prog(f, a, b, nome);
  return de.map((d, i) => d + (para[i] - d) * k) as [number, number, number];
};

/** velocidade relativa (derivada numérica) — para medir onde fica o pico de cada curva */
export const velocidade = (nome: NomeCurva, u: number, h = 1e-3) => (curva(nome, u + h) - curva(nome, u - h)) / (2 * h);
