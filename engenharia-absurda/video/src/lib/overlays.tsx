// Camadas 2D comuns a todos os vídeos do canal: legenda de uma palavra, cartão do CTA, flash, fundo de inserto.
// (O Vasa 001 tem as próprias cópias; os vídeos seguintes usam este módulo.)
import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";
import { curva } from "./curvas";
import { IDENTIDADE } from "./paletas";
import { Planta, Mascote } from "../marca/Marca";
import { Expr } from "./toon";

loadFont({ family: "Montserrat", url: staticFile("fonts/Montserrat-ExtraBold.woff2"), weight: "800" });
export const C = IDENTIDADE.cores;
export const MONT = "Montserrat";
export const FPS = 30;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const tinta = (px: number) => `0 ${px}px 0 ${C.tinta}, 0 0 ${px * 2}px rgba(0,0,0,.35)`;
/** estalo de entrada (3 q): .86 → 1.06 → 1 a partir do quadro f0; 0 antes */
export const estalo = (f: number, f0: number) => (f < f0 ? 0 : f - f0 < 3 ? [0.86, 1.06, 1][f - f0] : 1);
/** quadro de uma palavra com a antecipação padrão (2 q) */
export const at = (s: number, lead = 2) => Math.round(s * FPS) - lead;

export type Palavra = { w: string; a: number; b: number };
/** legenda de uma palavra: entra 1 q antes da fala, fica até a próxima (no máximo 0,35 s além do fim) */
export const Legenda: React.FC<{ f: number; palavras: Palavra[] }> = ({ f, palavras }) => {
  const t = f / FPS;
  let cur: Palavra | null = null, k0 = 0;
  palavras.forEach((p, k) => { const fim = Math.min(palavras[k + 1]?.a ?? p.b + 0.35, p.b + 0.35); if (t >= p.a - 1 / FPS && t < fim) { cur = p; k0 = k; } });
  if (!cur) return null;
  const c = cur as Palavra, age = f - Math.round((c.a - 1 / FPS) * FPS);
  const pop = age < 3 ? [0.86, 1.06, 1.0][age] : 1;
  const txt = c.w.replace(/[.,!?]$/, "");
  return (
    <AbsoluteFill key={k0} style={{ justifyContent: "flex-start", alignItems: "center", top: "61%" }}>
      <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: txt.length > 14 ? 70 : 92, color: "#ffffff", letterSpacing: -1, transform: `scale(${pop})`, textAlign: "center", padding: "0 60px",
        textShadow: "0 5px 0 rgba(0,0,0,.55), 0 0 18px rgba(0,0,0,.45), 0 2px 3px rgba(0,0,0,.6)", WebkitTextStroke: "2px rgba(0,0,0,.25)" }}>{txt}</div>
    </AbsoluteFill>
  );
};

export const Flash: React.FC<{ f: number; em: number[] }> = ({ f, em }) => {
  let o = 0;
  for (const fa of em) if (f >= fa && f < fa + 4) o = [0.9, 0.6, 0.3, 0.1][f - fa];
  return o > 0 ? <AbsoluteFill style={{ background: "#ffffff", opacity: o }} /> : null;
};

const Icone: React.FC<{ tipo: "curte" | "segue" | "manda"; k: number; t: number }> = ({ tipo, k, t }) => {
  const pulo = k ? 1 + 0.05 * Math.sin(t * 9) : 0;
  const cor = tipo === "curte" ? C.alerta : tipo === "segue" ? C.capacete : "#ffffff";
  const rot = { curte: "CURTE", segue: "SEGUE", manda: "MANDA" }[tipo];
  return (
    <div style={{ width: 280, textAlign: "center", transform: `scale(${k * pulo})`, opacity: k ? 1 : 0 }}>
      <svg width={190} height={190} viewBox="0 0 100 100">
        <circle cx={50} cy={50} r={44} fill={C.planta} stroke={C.tinta} strokeWidth={6} />
        {tipo === "curte" ? <path d="M50 78 L22 50 A14 14 0 0 1 50 32 A14 14 0 0 1 78 50 Z" fill={cor} stroke={C.tinta} strokeWidth={5} strokeLinejoin="round" /> : null}
        {tipo === "segue" ? <g fill={cor} stroke={C.tinta} strokeWidth={5}><circle cx={44} cy={38} r={12} /><path d="M22 76 Q22 56 44 56 Q66 56 66 76 Z" /><path d="M70 30 V54 M58 42 H82" strokeWidth={9} stroke={C.tinta} /><path d="M70 30 V54 M58 42 H82" strokeWidth={5} stroke={cor} /></g> : null}
        {tipo === "manda" ? <path d="M24 70 Q30 40 62 38 V24 L84 48 L62 72 V58 Q40 56 24 70 Z" fill={cor} stroke={C.tinta} strokeWidth={5} strokeLinejoin="round" /> : null}
      </svg>
      <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 58, color: cor, textShadow: tinta(6), marginTop: -6 }}>{rot}</div>
    </div>
  );
};
/** cartão final: sobe em 9 q a partir de `inicio`; ícones entram nas palavras curte/segue/manda; expressão do mascote muda */
export const CTA: React.FC<{ f: number; inicio: number; curte: number; segue: number; manda: number; final: number }> = ({ f, inicio, curte, segue, manda, final }) => {
  if (f < inicio) return null;
  const t = f / FPS, sobe = curva("freio", clamp01((f - inicio) / 9));
  const expr: Expr = t > final - 0.1 ? "smug" : t > manda - 0.1 ? "grin" : "laugh";
  return (
    <AbsoluteFill style={{ transform: `translateY(${(1 - sobe) * 1920}px)` }}>
      <Planta w={1080} h={1920} />
      <div style={{ position: "absolute", left: 90, top: 120, width: 900, height: 1000 }}>
        <Mascote w={900} h={1000} expr={expr} janela={[60, 90, 480]} opts={{ wave: t > curte ? 0.5 + 0.5 * Math.sin(t * 6) : undefined }} />
      </div>
      <div style={{ position: "absolute", top: 1300, width: "100%", display: "flex", justifyContent: "center", gap: 30 }}>
        <Icone tipo="curte" k={estalo(f, at(curte))} t={t} />
        <Icone tipo="segue" k={estalo(f, at(segue))} t={t} />
        <Icone tipo="manda" k={estalo(f, at(manda))} t={t} />
      </div>
      <div style={{ position: "absolute", top: 1680, width: "100%", textAlign: "center", fontFamily: MONT, fontWeight: 800, fontSize: 64, color: "#ffffff", textShadow: tinta(6), transform: `scale(${estalo(f, at(segue) + 8)})` }}>@engenharia.absurda</div>
    </AbsoluteFill>
  );
};

/** fundo de inserto explicativo (planta técnica do canal) entrando de baixo em 8 q */
export const Inserto: React.FC<{ f: number; inicio: number; children: React.ReactNode }> = ({ f, inicio, children }) => {
  const k = curva("freio", clamp01((f - inicio) / 8));
  return (
    <AbsoluteFill style={{ transform: `translateY(${(1 - k) * 1920}px)` }}>
      <Planta w={1080} h={1920} torre={false} />
      {children}
    </AbsoluteFill>
  );
};

// ---------------- CTA padrão do canal (desde o 001 v5): por cima da cena, que continua rodando ----------------
// Pergunta da história em 2 linhas → chips de resposta para comentar → curte/segue/manda + @. Tempos em segundos.
export type CTAPerguntaProps = {
  f: number; inicio: number; linhas: [string, string]; chips: [string, string];
  t: { pergunta: number; duvida: number; comenta: number; manda: number; alvo: number; final: number };
  /** quando cada chip entra (s); padrão: os dois em "comenta" (5 q entre eles) */
  chipsEm?: [number, number];
  /** texto abaixo dos chips (padrão "COMENTA AÍ") */
  dica?: string;
};
const IconeCTA: React.FC<{ tipo: "curte" | "segue" | "manda"; k: number; tt: number; toque: number }> = ({ tipo, k, tt, toque }) => {
  const pulo = k ? 1 + 0.05 * Math.sin(tt * 9 + (tipo === "segue" ? 1 : tipo === "manda" ? 2 : 0)) - 0.14 * toque : 0;
  const cor = tipo === "curte" ? C.alerta : tipo === "segue" ? C.capacete : "#ffffff";
  const rot = { curte: "CURTE", segue: "SEGUE", manda: "MANDA" }[tipo];
  return (
    <div style={{ width: 176, textAlign: "center", transform: `scale(${k * pulo})`, opacity: k ? 1 : 0 }}>
      <svg width={150} height={150} viewBox="0 0 100 100">
        <circle cx={50} cy={50} r={44} fill={C.planta} stroke={C.tinta} strokeWidth={6} />
        {tipo === "curte" ? <path d="M50 78 L22 50 A14 14 0 0 1 50 32 A14 14 0 0 1 78 50 Z" fill={cor} stroke={C.tinta} strokeWidth={5} strokeLinejoin="round" /> : null}
        {tipo === "segue" ? <g fill={cor} stroke={C.tinta} strokeWidth={5}><circle cx={44} cy={38} r={12} /><path d="M22 76 Q22 56 44 56 Q66 56 66 76 Z" /><path d="M70 30 V54 M58 42 H82" strokeWidth={9} stroke={C.tinta} /><path d="M70 30 V54 M58 42 H82" strokeWidth={5} stroke={cor} /></g> : null}
        {tipo === "manda" ? <path d="M24 70 Q30 40 62 38 V24 L84 48 L62 72 V58 Q40 56 24 70 Z" fill={cor} stroke={C.tinta} strokeWidth={5} strokeLinejoin="round" /> : null}
      </svg>
      <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 34, color: cor, textShadow: tinta(5), marginTop: -4 }}>{rot}</div>
    </div>
  );
};
const ChipCTA: React.FC<{ txt: string; cor: string; k: number; tt: number; fase: number }> = ({ txt, cor, k, tt, fase }) => (
  <div style={{ transform: `scale(${k * (1 + 0.07 * Math.max(0, Math.sin(tt * 7 + fase)))}) rotate(${fase ? 4 : -4}deg)`, opacity: k ? 1 : 0,
    background: cor, border: `8px solid ${C.tinta}`, borderRadius: 30, padding: txt.length > 8 ? "6px 26px" : "6px 36px", boxShadow: `0 10px 0 ${C.tinta}`,
    fontFamily: MONT, fontWeight: 800, fontSize: txt.length > 8 ? 56 : txt.length > 5 ? 72 : 96, color: "#ffffff", textShadow: tinta(6), letterSpacing: -2, whiteSpace: "nowrap" }}>{txt}</div>
);
export const CTAPergunta: React.FC<CTAPerguntaProps> = ({ f, inicio, linhas, chips, t: T, chipsEm, dica = "COMENTA AÍ" }) => {
  if (f < inicio - 4) return null;
  const tt = f / FPS;
  const sobe = curva("freio", clamp01((f - (inicio - 4)) / 12)), fundo = clamp01((f - inicio) / 10);
  const expr: Expr = tt > T.final - 0.1 ? "smug" : tt > T.comenta - 0.1 ? "grin" : tt > T.duvida - 0.1 ? "suspicious" : "smile";
  const kq = estalo(f, at(T.pergunta)), kq2 = estalo(f, at(T.pergunta) + 7);
  const sim = estalo(f, chipsEm ? at(chipsEm[0]) : at(T.comenta)), nao = estalo(f, chipsEm ? at(chipsEm[1]) : at(T.comenta) + 5), kd = estalo(f, chipsEm ? at(T.comenta) : at(T.comenta) + 10);
  const ic = [0, 5, 10].map((d) => estalo(f, at(T.manda) + d));
  const toque = Math.max(0, 1 - Math.abs(f - at(T.alvo)) / 4);
  const l2 = linhas[1].length > 11 ? Math.round(118 * 11 / linhas[1].length) : 118;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(10,12,30,.62) 0%, rgba(10,12,30,.25) 34%, rgba(10,12,30,0) 48%)", opacity: fundo }} />
      <div style={{ position: "absolute", top: 150, width: "100%", textAlign: "center", fontFamily: MONT, fontWeight: 800, lineHeight: 0.95 }}>
        <div style={{ fontSize: 84, color: "#ffffff", textShadow: tinta(7), transform: `scale(${kq})` }}>{linhas[0]}</div>
        <div style={{ fontSize: l2, color: C.capacete, textShadow: tinta(10), letterSpacing: -3, transform: `scale(${kq2})` }}>{linhas[1]}</div>
      </div>
      <div style={{ position: "absolute", top: 470, width: "100%", display: "flex", justifyContent: "center", alignItems: "center", gap: 34 }}>
        <ChipCTA txt={chips[0]} cor="#2fa84f" k={sim} tt={tt} fase={0} />
        <ChipCTA txt={chips[1]} cor={C.alerta} k={nao} tt={tt} fase={Math.PI} />
      </div>
      <div style={{ position: "absolute", top: 660, width: "100%", textAlign: "center", fontFamily: MONT, fontWeight: 800, fontSize: 56, color: "#ffffff", textShadow: tinta(6), transform: `scale(${kd})` }}>{dica}</div>
      <div style={{ position: "absolute", left: -30, top: 1230 + (1 - sobe) * 720, width: 560, height: 690 }}>
        <Mascote w={560} h={690} expr={expr} janela={[90, 90, 420]} opts={{ wave: tt > T.comenta ? 0.5 + 0.5 * Math.sin(tt * 6) : undefined, headTilt: tt > T.duvida && tt < T.comenta ? -0.12 : 0 }} />
      </div>
      <div style={{ position: "absolute", left: 480, top: 1400, display: "flex", gap: 8 }}>
        <IconeCTA tipo="curte" k={ic[0]} tt={tt} toque={0} />
        <IconeCTA tipo="segue" k={ic[1]} tt={tt} toque={0} />
        <IconeCTA tipo="manda" k={ic[2]} tt={tt} toque={toque} />
      </div>
      <div style={{ position: "absolute", left: 470, width: 600, top: 1660, textAlign: "center", fontFamily: MONT, fontWeight: 800, fontSize: 50, color: "#ffffff", textShadow: tinta(6), transform: `scale(${estalo(f, at(T.final))})` }}>@engenharia.absurda</div>
    </AbsoluteFill>
  );
};
