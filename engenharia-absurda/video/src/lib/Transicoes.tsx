// Transições temáticas do canal (montagem.md): cobrem a tela no quadro do corte e revelam a cena seguinte.
// Todas em traço de desenho (contorno #141217), deterministas, sem flash. Cada uma tem um som par na biblioteca:
//   nuvem → transicoes/trans-nuvem (aviação, céu)        fumaca → transicoes/trans-fumaca (guerra, explosão)
//   planta → transicoes/trans-papel (obra, projeto)      warp → transicoes/trans-warp (espaço)
//   onda → transicoes/trans-agua (navios, mar)           engrenagem → transicoes/trans-engrenagem (máquinas)
// Uso: <Transicao tipo="nuvem" f={f} corte={quadroDoCorte} /> por cima de tudo (menos a legenda).
// O som: cue com t = (corte − n)/30, alinhando o pico do som ao corte.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Planta } from "../marca/Marca";

const INK = "#141217";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

export type TipoTransicao = "nuvem" | "fumaca" | "planta" | "warp" | "onda" | "engrenagem";
/** n = quadros de cada lado do corte (padrão 10: ~0,67 s no total) */
export const Transicao: React.FC<{ tipo: TipoTransicao; f: number; corte: number; n?: number }> = ({ tipo, f, corte, n = 10 }) => {
  if (f < corte - n || f >= corte + n) return null;
  const u = (f - (corte - n)) / (2 * n); // 0 → 1; 0,5 = corte (tela coberta)
  const cobre = u < 0.5 ? ease(u / 0.42) : 1 - ease((u - 0.58) / 0.42); // cobre até o corte, descobre depois
  switch (tipo) {
    case "nuvem": return <Nuvens u={u} />;
    case "fumaca": return <Fumaca u={u} k={cobre} />;
    case "planta": return <PlantaRolo u={u} />;
    case "warp": return <Warp u={u} k={cobre} />;
    case "onda": return <Onda u={u} />;
    case "engrenagem": return <Engrenagem u={u} />;
  }
};

/** nuvens de desenho atravessando de baixo-direita para cima-esquerda (a câmera "passa por dentro de uma nuvem") */
const Nuvens: React.FC<{ u: number }> = ({ u }) => {
  const d = -3000 + 6000 * (0.5 + 0.5 * Math.sign(u - 0.5) * Math.pow(Math.abs(2 * u - 1), 0.6)); // desacelera no meio: cobre por mais tempo
  const bolhas = Array.from({ length: 60 }, (_, i) => ({ x: (hh(i, 1) - 0.5) * 1700 + 540, y: (hh(i, 2) - 0.5) * 3600 + 960, r: 240 + hh(i, 3) * 280 }));
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <g transform={`translate(${-d * 0.45} ${-d})`}>
          {bolhas.map((b, i) => <circle key={`c${i}`} cx={b.x} cy={b.y} r={b.r + 9} fill={INK} />)}
          {bolhas.map((b, i) => <circle key={`b${i}`} cx={b.x} cy={b.y} r={b.r} fill={i % 3 ? "#ffffff" : "#e8eef8"} />)}
          {bolhas.map((b, i) => <circle key={`s${i}`} cx={b.x + b.r * 0.2} cy={b.y + b.r * 0.25} r={b.r * 0.55} fill="#d4deee" opacity={0.6} />)}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** fumaça cinza inchando do centro até cobrir, depois se desfazendo para cima */
const Fumaca: React.FC<{ u: number; k: number }> = ({ u, k }) => {
  const sobe = u > 0.5 ? (u - 0.5) * 900 : 0;
  const bolos = Array.from({ length: 40 }, (_, i) => {
    const a = hh(i, 4) * Math.PI * 2, dist = Math.sqrt(hh(i, 5)) * 760;
    return { x: 540 + Math.cos(a) * dist, y: 960 + Math.sin(a) * dist * 1.6, r: (200 + hh(i, 6) * 260) * (0.12 + 1.45 * k) };
  });
  return (
    <AbsoluteFill style={{ opacity: u > 0.5 ? 1 - ease((u - 0.6) / 0.4) * 0.2 : 1 }}>
      <svg width={1080} height={1920}>
        <g transform={`translate(0 ${-sobe})`}>
          {bolos.map((b, i) => <circle key={`c${i}`} cx={b.x} cy={b.y} r={b.r + 10} fill={INK} />)}
          {bolos.map((b, i) => <circle key={`b${i}`} cx={b.x} cy={b.y} r={b.r} fill={["#8d8a86", "#a29e98", "#77746f"][i % 3]} />)}
          {bolos.map((b, i) => <circle key={`l${i}`} cx={b.x - b.r * 0.25} cy={b.y - b.r * 0.3} r={b.r * 0.45} fill="#bdb8b0" opacity={0.7} />)}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** folha de planta (blueprint) que desenrola de cima para baixo e depois enrola para baixo, revelando */
const PlantaRolo: React.FC<{ u: number }> = ({ u }) => {
  const topo = u < 0.5 ? -1920 + 1920 * ease(u / 0.45) : 1920 * ease((u - 0.55) / 0.45);
  const rolo = u < 0.5 ? topo + 1920 : topo;
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", left: 0, top: topo, width: 1080, height: 1920, overflow: "hidden", borderBottom: `10px solid ${INK}`, borderTop: `10px solid ${INK}` }}>
        <Planta w={1080} h={1920} torre={false} />
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <rect x={-20} y={rolo - 55} width={1120} height={110} rx={55} fill="#cfe0f5" stroke={INK} strokeWidth={10} />
        <rect x={-20} y={rolo - 18} width={1120} height={36} fill="#9fbde4" />
      </svg>
    </AbsoluteFill>
  );
};

/** salto para o hiperespaço: estrelas esticando em linhas radiais; o centro clareia mas nunca vira flash branco */
const Warp: React.FC<{ u: number; k: number }> = ({ u, k }) => {
  const linhas = Array.from({ length: 90 }, (_, i) => ({ a: hh(i, 7) * Math.PI * 2, r0: 60 + hh(i, 8) * 500, w: 3 + hh(i, 9) * 7 }));
  const comp = 120 + 1400 * k;
  return (
    <AbsoluteFill style={{ background: `rgba(10,14,40,${0.92 * k})` }}>
      <svg width={1080} height={1920}>
        <defs><radialGradient id="warpC"><stop offset="0" stopColor="#bfe3ff" stopOpacity={0.55 * k} /><stop offset="1" stopColor="#bfe3ff" stopOpacity={0} /></radialGradient></defs>
        <circle cx={540} cy={960} r={700} fill="url(#warpC)" />
        {linhas.map((l, i) => {
          const r0 = l.r0 * (u < 0.5 ? 1 : 1 + (u - 0.5) * 3), x0 = 540 + Math.cos(l.a) * r0, y0 = 960 + Math.sin(l.a) * r0;
          return <line key={i} x1={x0} y1={y0} x2={x0 + Math.cos(l.a) * comp * (0.4 + hh(i, 10))} y2={y0 + Math.sin(l.a) * comp * (0.4 + hh(i, 10))} stroke={i % 4 ? "#e8f2ff" : "#ffd36a"} strokeWidth={l.w} strokeLinecap="round" opacity={0.25 + 0.75 * k} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** onda de desenho subindo de baixo, cobrindo, e escorrendo para cima */
const Onda: React.FC<{ u: number }> = ({ u }) => {
  const y = u < 0.5 ? 2200 - 2600 * ease(u / 0.45) : -400 - 2400 * ease((u - 0.55) / 0.45);
  const crista = (yy: number) => `M -50 ${yy} ` + Array.from({ length: 9 }, (_, i) => `Q ${60 + i * 140} ${yy - 90} ${130 + i * 140} ${yy} T ${270 + i * 140} ${yy}`).join(" ") + ` L 1200 ${yy + 2600} L -50 ${yy + 2600} Z`;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <path d={crista(y)} fill="#2f7fb8" stroke={INK} strokeWidth={12} />
        <path d={crista(y + 70)} fill="#22a7b6" />
        {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={hh(i, 11) * 1080} cy={y + 200 + hh(i, 12) * 1300} r={10 + hh(i, 13) * 18} fill="#7ddfe8" stroke={INK} strokeWidth={5} />)}
      </svg>
    </AbsoluteFill>
  );
};

/** engrenagem gigante rolando pela tela (da esquerda para a direita), cobrindo no meio */
const Engrenagem: React.FC<{ u: number }> = ({ u }) => {
  const cx = -1300 + 3700 * ease(u), rot = u * 540, R = 1250, dentes = 18;
  const dente = Array.from({ length: dentes }, (_, i) => { const a = (i / dentes) * 360; return <rect key={i} x={-90} y={-R - 130} width={180} height={190} rx={18} fill="#c9a24a" stroke={INK} strokeWidth={12} transform={`rotate(${a})`} />; });
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920}>
        <g transform={`translate(${cx} 960) rotate(${rot})`}>
          {dente}
          <circle r={R} fill="#d8b45c" stroke={INK} strokeWidth={14} />
          <circle r={R * 0.62} fill="#b8913c" stroke={INK} strokeWidth={10} />
          {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={Math.cos((i / 6) * Math.PI * 2) * R * 0.8} cy={Math.sin((i / 6) * Math.PI * 2) * R * 0.8} r={110} fill="#8f6f2a" stroke={INK} strokeWidth={10} />)}
          <circle r={160} fill="#6e5520" stroke={INK} strokeWidth={10} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** demonstração: as seis, cada uma num corte entre dois fundos (para conferir e mostrar) */
export const TRANS_DEMO_FRAMES = 6 * 30;
export const TransicoesDemo: React.FC<{ f: number }> = ({ f }) => {
  const tipos: TipoTransicao[] = ["nuvem", "fumaca", "planta", "warp", "onda", "engrenagem"];
  const i = Math.min(5, Math.floor(f / 30)), corte = i * 30 + 15, antes = f < corte;
  return (
    <AbsoluteFill style={{ background: antes ? "#e9a24a" : "#3e7fd2" }}>
      <div style={{ position: "absolute", top: 860, width: "100%", textAlign: "center", fontFamily: "Montserrat", fontWeight: 800, fontSize: 120, color: "#fff", textShadow: `0 8px 0 ${INK}` }}>{antes ? "CENA A" : "CENA B"}</div>
      <Transicao tipo={tipos[i]} f={f} corte={corte} />
      <div style={{ position: "absolute", top: 120, width: "100%", textAlign: "center", fontFamily: "Montserrat", fontWeight: 800, fontSize: 80, color: "#fff", textShadow: `0 6px 0 ${INK}` }}>{tipos[i].toUpperCase()}</div>
    </AbsoluteFill>
  );
};
