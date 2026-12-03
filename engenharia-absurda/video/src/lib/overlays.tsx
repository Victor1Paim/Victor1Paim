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
