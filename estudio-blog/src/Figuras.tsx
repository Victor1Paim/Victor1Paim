// (vindo de stories-japao) // Elementos gráficos dos stories: figurinha (emoji), cartão-postal animado (Rio / Osaka), estouro de estrelas,
// seta que sobe e gancho em balão de mensagem. Tudo derivado do quadro (f), sem estado.
import React from "react";
import { AbsoluteFill } from "remotion";
import { curva } from "./curvas";

export let MONT = "Montserrat";
/** a fonte segue o tema do vídeo (Video.tsx chama antes de desenhar) */
export const usarFonte = (f: string) => { MONT = f; };
const EMOJI = "'Noto Color Emoji'";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const u = (f: number, a: number, b: number) => clamp01((f - a) / Math.max(1, b - a));

/** envelope de entrada/saída: entra com ultrapassagem (9 q), sai encolhendo (6 q) */
const env = (f: number, f0: number, f1: number) => {
  const ent = curva("passa", u(f, f0, f0 + 9)), sai = curva("in", u(f, f1 - 6, f1));
  return Math.max(0, ent * (1 - sai));
};

export const Figurinha: React.FC<{ f: number; f0: number; f1: number; emoji: string; x: number; y: number; tam?: number; rot?: number }> = ({ f, f0, f1, emoji, x, y, tam = 150, rot = -8 }) => {
  if (f < f0 || f > f1) return null;
  const k = env(f, f0, f1), t = f - f0;
  const flut = Math.sin(t / 9) * 8, giro = rot + Math.sin(t / 13) * 4 + (1 - k) * 25;
  return (
    <div style={{ position: "absolute", left: x - tam / 2, top: y - tam / 2 + flut, width: tam, height: tam, transform: `scale(${k}) rotate(${giro}deg)`,
      fontFamily: EMOJI, fontSize: tam * 0.9, lineHeight: `${tam}px`, textAlign: "center", filter: "drop-shadow(0 8px 6px rgba(0,0,0,.35))" }}>{emoji}</div>
  );
};

/** cartão-postal ilustrado. rio: céu de fim de tarde, sol girando, mar ondulando, Pão de Açúcar.
 *  osaka: céu claro, sol vermelho, prédios crescendo um a um. */
export const Cartao: React.FC<{ f: number; f0: number; f1: number; qual: "rio" | "osaka"; x: number; y: number; rot?: number }> = ({ f, f0, f1, qual, x, y, rot = -6 }) => {
  if (f < f0 || f > f1) return null;
  const k = env(f, f0, f1), t = f - f0;
  const W = 380, H = 300;
  const giro = rot + (1 - k) * -30 + Math.sin(t / 15) * 1.5;
  const rio = qual === "rio";
  const ondas = (dy: number, cor: string, fase: number) => {
    let d = `M0 ${dy}`;
    for (let xx = 0; xx <= W; xx += 20) d += ` L${xx} ${dy + Math.sin(xx / 30 + t / 6 + fase) * 5}`;
    return <path d={`${d} L${W} ${H} L0 ${H} Z`} fill={cor} />;
  };
  const predios = [[20, 110], [62, 150], [104, 90], [140, 175], [186, 125], [226, 160], [268, 100], [306, 140], [344, 85]];
  return (
    <div style={{ position: "absolute", left: x - W / 2, top: y - H / 2, transform: `scale(${k}) rotate(${giro}deg)`, filter: "drop-shadow(0 12px 10px rgba(0,0,0,.4))" }}>
      <div style={{ background: "#fff", padding: 12, paddingBottom: 54, borderRadius: 10 }}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: "block", borderRadius: 4 }}>
          <defs>
            <linearGradient id={`ceu-${qual}`} x1="0" y1="0" x2="0" y2="1">
              {rio ? [<stop key="a" offset="0" stopColor="#ff8a3d" />, <stop key="b" offset=".55" stopColor="#ffc46b" />, <stop key="c" offset="1" stopColor="#ffe3a3" />]
                : [<stop key="a" offset="0" stopColor="#a9d6ff" />, <stop key="b" offset="1" stopColor="#f3f8ff" />]}
            </linearGradient>
          </defs>
          <rect width={W} height={H} fill={`url(#ceu-${qual})`} />
          {rio ? (
            <>
              <g transform={`translate(270 92) rotate(${t * 2})`}>
                {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-4} y={-78} width={8} height={24} rx={4} fill="#fff3b0" transform={`rotate(${i * 30})`} />)}
              </g>
              <circle cx={270} cy={92} r={44 + Math.sin(t / 8) * 2} fill="#ffd21f" />
              <path d="M-10 230 Q40 120 95 150 Q120 165 140 230 Z" fill="#3b2a5a" />
              <path d="M110 230 Q170 70 215 105 Q240 125 255 230 Z" fill="#2c1f47" />
              {ondas(214, "#2b8fd6", 0)}
              {ondas(236, "#1f6fb0", 1.7)}
            </>
          ) : (
            <>
              <circle cx={285} cy={88} r={46} fill="#e2453c" />
              {predios.map(([px, ph], i) => {
                const cres = curva("freio", u(t, 4 + i * 2.5, 18 + i * 2.5));
                const h = ph * cres;
                return <rect key={i} x={px} y={H - h} width={34} height={h} fill={i % 2 ? "#2f3b52" : "#45536e"} />;
              })}
              {predios.map(([px, ph], i) => (curva("freio", u(t, 4 + i * 2.5, 18 + i * 2.5)) > 0.95 ?
                [0, 1, 2, 3].map((j) => <rect key={`${i}-${j}`} x={px + 8} y={H - ph + 14 + j * 26} width={18} height={8} fill="#ffd96b" opacity={0.85} />) : null))}
            </>
          )}
        </svg>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 10, textAlign: "center", fontFamily: MONT, fontWeight: 800, fontSize: 36, color: "#141217", letterSpacing: 1 }}>
          {rio ? "RIO DE JANEIRO" : "OSAKA"} <span style={{ fontFamily: EMOJI }}>{rio ? "🇧🇷" : "🇯🇵"}</span>
        </div>
      </div>
    </div>
  );
};

/** estouro de estrelas a partir de (x, y): 7 estrelas saem em leque com freio, giram e somem em ~24 q */
export const Estrelas: React.FC<{ f: number; f0: number; x: number; y: number }> = ({ f, f0, x, y }) => {
  const t = f - f0;
  if (t < 0 || t > 26) return null;
  return (
    <>
      {Array.from({ length: 7 }, (_, i) => {
        const ang = (-160 + i * 47) * (Math.PI / 180), d = 60 + 170 * curva("freio", u(t, 0, 20));
        const s = (1 - u(t, 14, 26)) * (0.7 + 0.3 * ((i * 37) % 10) / 10);
        return <div key={i} style={{ position: "absolute", left: x + Math.cos(ang) * d - 30, top: y + Math.sin(ang) * d - 30, width: 60, height: 60,
          fontFamily: EMOJI, fontSize: 50, transform: `scale(${s}) rotate(${t * 9 * (i % 2 ? 1 : -1)}deg)`, textAlign: "center", lineHeight: "60px" }}>⭐</div>;
      })}
    </>
  );
};

/** seta que dispara para cima com rastro, com rótulo */
export const Seta: React.FC<{ f: number; f0: number; f1: number; x: number; y: number; texto: string }> = ({ f, f0, f1, x, y, texto }) => {
  if (f < f0 || f > f1) return null;
  const k = env(f, f0, f1), sobe = curva("estalo", u(f, f0, f0 + 10));
  return (
    <div style={{ position: "absolute", left: x - 110, top: y - 200 * sobe + 120, width: 220, textAlign: "center", transform: `scale(${k})` }}>
      <svg width={120} height={170} viewBox="0 0 120 170">
        <path d="M60 8 L110 70 L78 70 L78 162 L42 162 L42 70 L10 70 Z" fill="#ffd21f" stroke="#141217" strokeWidth={8} strokeLinejoin="round" />
      </svg>
      <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 40, color: "#fff", textShadow: "0 4px 0 rgba(0,0,0,.6)", marginTop: -4 }}>{texto}</div>
    </div>
  );
};

/** gancho em balão de mensagem: o balão sobe com mola, mostra "digitando…" por 14 q e então o texto */
export const GanchoMensagem: React.FC<{ f: number; ate: number; nome: string; texto: string; emoji?: string }> = ({ f, ate, nome, texto, emoji }) => {
  if (f > ate + 8) return null;
  const ent = curva("passa", u(f, 0, 10)), sai = curva("in", u(f, ate, ate + 8));
  const digitando = f < 16;
  const letras = digitando ? 0 : Math.min(texto.length, Math.floor((f - 16) * 2.2));
  return (
    <AbsoluteFill style={{ top: 280, alignItems: "center" }}>
      <div style={{ opacity: 1 - sai, transform: `translateY(${(1 - ent) * 90 - sai * 50}px) scale(${0.85 + 0.15 * ent})`, maxWidth: 980 }}>
        <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 38, color: "#fff", opacity: 0.95, marginLeft: 30, marginBottom: 8, textShadow: "0 2px 4px rgba(0,0,0,.6)" }}>{nome}</div>
        <div style={{ display: "inline-block", background: "#fff", borderRadius: 44, borderBottomLeftRadius: 10, padding: digitando ? "26px 36px" : "24px 38px",
          boxShadow: "0 10px 24px rgba(0,0,0,.35)", fontFamily: MONT, fontWeight: 800, fontSize: 56, color: "#141217", letterSpacing: -1, whiteSpace: "nowrap" }}>
          {digitando ? (
            <span style={{ display: "flex", gap: 14 }}>
              {[0, 1, 2].map((i) => <span key={i} style={{ width: 22, height: 22, borderRadius: 11, background: "#8a8a93", transform: `translateY(${Math.sin(f / 3 - i * 0.9) * 6}px)` }} />)}
            </span>
          ) : (
            <>{texto.slice(0, letras)}{letras >= texto.length && emoji ? <span style={{ fontFamily: EMOJI, fontSize: "0.85em" }}> {emoji}</span> : null}</>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};
