// Elementos gráficos da casa para histórias de tensão (referência 4): calendário de ano, carimbo inclinado, mira,
// relógio, cartela de parte e lupa. No traço do canal (contorno #141217, Montserrat ExtraBold), entram em estalo.
import React from "react";
import { C, MONT, tinta, estalo } from "./overlays";

const INK = "#141217";

/** calendário de folha: cabeçalho vermelho (ex.: "ANO") e o número grande (ex.: "2005") */
export const Calendario: React.FC<{ f: number; em: number; topo: string; numero: string; sub?: string; x?: number; y?: number; escala?: number }> = ({ f, em, topo, numero, sub, x = 540, y = 330, escala = 1 }) => {
  const k = estalo(f, em);
  if (!k) return null;
  return (
    <div style={{ position: "absolute", left: x - 210 * escala, top: y - 160 * escala, width: 420 * escala, transform: `scale(${k}) rotate(-3deg)`, transformOrigin: "50% 50%", fontFamily: MONT, fontWeight: 800, textAlign: "center" }}>
      <div style={{ background: C.alerta, border: `8px solid ${INK}`, borderBottom: "none", borderRadius: "22px 22px 0 0", color: "#fff", fontSize: 64 * escala, padding: "6px 0", textShadow: `0 4px 0 ${INK}` }}>{topo}</div>
      <div style={{ background: "#fbf6ee", border: `8px solid ${INK}`, borderRadius: "0 0 22px 22px", color: C.alerta, fontSize: 150 * escala, lineHeight: 1.05, padding: "4px 0 10px", boxShadow: `0 12px 0 ${INK}` }}>
        {numero}{sub ? <div style={{ fontSize: 44 * escala, color: INK, marginTop: -6 }}>{sub}</div> : null}
      </div>
    </div>
  );
};

/** carimbo inclinado com borda dupla (ex.: "NINGUÉM VIU", "119 CONDENADOS", "✓ MADEIRA") */
export const Carimbo: React.FC<{ f: number; em: number; texto: string; cor?: string; x?: number; y?: number; tam?: number; giro?: number }> = ({ f, em, texto, cor = C.alerta, x = 540, y = 960, tam = 96, giro = -8 }) => {
  const e = f < em ? 0 : f - em < 4 ? [1.5, 0.92, 1.04, 1][f - em] : 1;
  if (!e) return null;
  return (
    <div style={{ position: "absolute", left: 0, width: 1080, top: y - tam, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div style={{ transform: `translateX(${x - 540}px) scale(${e}) rotate(${giro}deg)`, border: `10px solid ${cor}`, outline: `4px solid ${cor}`, outlineOffset: 6, borderRadius: 18, padding: "6px 30px", color: cor, fontFamily: MONT, fontWeight: 800, fontSize: tam, letterSpacing: 2, background: "rgba(251,246,238,.82)", textShadow: "none", boxShadow: `0 10px 0 rgba(20,18,23,.35)`, whiteSpace: "nowrap" }}>{texto}</div>
    </div>
  );
};

/** mira vermelha girando devagar sobre um ponto da tela */
export const Mira: React.FC<{ f: number; em: number; x: number; y: number; r?: number }> = ({ f, em, x, y, r = 170 }) => {
  const k = estalo(f, em);
  if (!k) return null;
  const rot = (f - em) * 0.8;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <g transform={`translate(${x} ${y}) scale(${k}) rotate(${rot})`}>
        {[r, r * 0.62].map((rr, i) => <circle key={i} r={rr} fill="none" stroke={INK} strokeWidth={22 - i * 6} />)}
        {[r, r * 0.62].map((rr, i) => <circle key={`c${i}`} r={rr} fill="none" stroke={C.alerta} strokeWidth={12 - i * 4} />)}
        {[0, 90, 180, 270].map((a) => <line key={a} x1={0} y1={-r * 1.25} x2={0} y2={-r * 0.35} stroke={C.alerta} strokeWidth={12} strokeLinecap="round" transform={`rotate(${a})`} />)}
        <circle r={16} fill={C.alerta} stroke={INK} strokeWidth={6} />
      </g>
    </svg>
  );
};

/** relógio de parede com o texto ao lado (ex.: "SEXTA, 18h") */
export const Relogio: React.FC<{ f: number; em: number; texto: string; x?: number; y?: number }> = ({ f, em, texto, x = 540, y = 330 }) => {
  const k = estalo(f, em);
  if (!k) return null;
  const a = (f - em) * 6;
  return (
    <div style={{ position: "absolute", left: 0, width: 1080, top: y - 130, display: "flex", justifyContent: "center", alignItems: "center", gap: 26, transform: `scale(${k})` }}>
      <svg width={220} height={220} viewBox="-110 -110 220 220">
        <circle r={96} fill="#fbf6ee" stroke={INK} strokeWidth={12} />
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} y1={-80} x2={0} y2={-68} stroke={INK} strokeWidth={6} transform={`rotate(${i * 30})`} />)}
        <line x1={0} y1={0} x2={0} y2={-46} stroke={INK} strokeWidth={10} strokeLinecap="round" transform={`rotate(${180 + a * 0.08})`} />
        <line x1={0} y1={0} x2={0} y2={-70} stroke={C.alerta} strokeWidth={6} strokeLinecap="round" transform={`rotate(${a})`} />
        <circle r={9} fill={INK} />
      </svg>
      <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 92, color: "#fff", textShadow: tinta(9) }}>{texto}</div>
    </div>
  );
};

/** cartela de parte da série (ex.: "PARTE 2" + subtítulo) */
export const Cartela: React.FC<{ f: number; em: number; parte: string; sub?: string; y?: number }> = ({ f, em, parte, sub, y = 300 }) => {
  const k = estalo(f, em);
  if (!k) return null;
  return (
    <div style={{ position: "absolute", top: y, width: "100%", textAlign: "center", fontFamily: MONT, fontWeight: 800, transform: `scale(${k})` }}>
      <div style={{ display: "inline-block", background: INK, color: C.capacete, fontSize: 120, padding: "6px 40px 12px", border: `8px solid ${C.capacete}`, transform: "rotate(-2deg)" }}>{parte}</div>
      {sub ? <div style={{ fontSize: 64, color: "#fff", textShadow: tinta(7), marginTop: 18 }}>{sub}</div> : null}
    </div>
  );
};

/** duas barras para comparar (ex.: levado x recuperado) */
export const Barras: React.FC<{ f: number; em: number; itens: { rot: string; valor: string; frac: number; cor: string }[]; y?: number }> = ({ f, em, itens, y = 260 }) => {
  const k = estalo(f, em);
  if (!k) return null;
  return (
    <div style={{ position: "absolute", top: y, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: 22, transform: `scale(${k})` }}>
      {itens.map((it, i) => {
        const cresce = Math.min(1, Math.max(0, (f - em - i * 8) / 14));
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ width: 210, textAlign: "right", fontFamily: MONT, fontWeight: 800, fontSize: 38, color: "#fff", textShadow: tinta(5) }}>{it.rot}</div>
            <div style={{ width: 460, height: 74, background: "rgba(20,18,23,.55)", border: `8px solid ${INK}`, borderRadius: 18, overflow: "hidden" }}>
              <div style={{ width: `${it.frac * cresce * 100}%`, height: "100%", background: it.cor }} />
            </div>
            <div style={{ width: 200, fontFamily: MONT, fontWeight: 800, fontSize: 40, color: it.cor, textShadow: tinta(5) }}>{it.valor}</div>
          </div>
        );
      })}
    </div>
  );
};

/** selo fixo no canto durante o vídeo todo (referência 6): série/parte ou formato */
export const Selo: React.FC<{ texto: string; cor?: string }> = ({ texto, cor = C.capacete }) => (
  <div style={{ position: "absolute", right: 34, top: 120, fontFamily: MONT, fontWeight: 800, fontSize: 34, color: C.tinta,
    background: cor, border: `5px solid ${C.tinta}`, borderRadius: 16, padding: "4px 16px", boxShadow: `0 5px 0 ${C.tinta}`, letterSpacing: 0.5 }}>{texto}</div>
);
