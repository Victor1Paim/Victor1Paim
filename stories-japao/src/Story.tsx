// Stories do Japão: montagem com as regras da bíblia do Engenharia Absurda (montagem.md / movimento.md / retencao.md).
// Corte seco é o padrão (na pausa da fala), com troca de escala 1,00 ↔ 1,12 para mudar a linguagem a cada 3–6 s;
// transição estilizada só quando muda de lugar (whip = chicote com borrão, zoom = zoom-through); punch-in em mola no
// número/reação; no máximo 2 sinais por impacto; câmera nunca parada (push-in rastejando). Tudo é função do quadro.
import React from "react";
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, interpolate } from "remotion";
import { loadFont } from "@remotion/fonts";
import { curva } from "./curvas";
import { Figurinha, Cartao, Estrelas, Seta, GanchoMensagem } from "./Figuras";

loadFont({ family: "Montserrat", url: staticFile("Montserrat-ExtraBold.woff2"), weight: "800" });
export const FPS = 30;
const MONT = "Montserrat";
const AMARELO = "#ffd21f", TINTA = "#141217";
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const u = (f: number, a: number, b: number) => clamp01((f - a) / Math.max(1, b - a));

export type Palavra = { w: string; a: number; b: number };
export type Seg = { v: number; a: number; b: number; z?: number; fx?: number; fy?: number; entra?: "corte" | "whip" | "zoom"; lado?: 1 | -1 };
export type Efeito =
  | { tipo: "punch"; v: number; t: number; ate?: number; dur?: number }
  | { tipo: "selo"; v: number; t: number; ate: number; linhas: string[]; topo?: number }
  | { tipo: "gancho"; ate: number; linhas: string[]; destaque: string }
  | { tipo: "local"; de: number; ate: number; texto: string }
  | { tipo: "anel"; v: number; pontos: number[][]; rotulo: string }
  | { tipo: "enquete"; v: number; t: number }
  | { tipo: "fig"; v: number; t: number; dur: number; emoji: string; x: number; y: number; tam?: number; rot?: number }
  | { tipo: "cartao"; v: number; t: number; dur: number; qual: "rio" | "osaka"; x: number; y: number; rot?: number }
  | { tipo: "estrelas"; v: number; t: number; x: number; y: number }
  | { tipo: "seta"; v: number; t: number; dur: number; x: number; y: number; texto: string }
  | { tipo: "mensagem"; ate: number; nome: string; texto: string; emoji?: string };
export type StoryProps = { segs: Seg[]; efeitos: Efeito[]; palavras: Record<number, Palavra[]>; destaques: string[]; trocas: Record<string, string> };

const N = 7; // quadros de cada metade da transição (montagem.md: whip 4–8 q, zoom-through 6–12 q)
const ESCALA = 1080 / 576;

/** monta a linha do tempo: início de cada segmento no vídeo final (quadros) */
export const linha = (segs: Seg[]) => {
  let f = 0;
  return segs.map((s) => { const ini = f; const dur = Math.round((s.b - s.a) * FPS); f += dur; return { ...s, ini, dur }; });
};
export const duracao = (segs: Seg[]) => linha(segs).reduce((m, s) => Math.max(m, s.ini + s.dur), 0);
/** tempo da fonte (vídeo v, segundo t) → quadro do vídeo final, ou null se o trecho foi cortado */
const mapa = (L: ReturnType<typeof linha>, v: number, t: number) => {
  for (const s of L) if (s.v === v && t >= s.a && t < s.b) return s.ini + Math.round((t - s.a) * FPS);
  return null;
};

const Plano: React.FC<{ s: ReturnType<typeof linha>[number]; prox?: Seg; punches: { f0: number; ate: number; dur: number }[] }> = ({ s, prox, punches }) => {
  const f = useCurrentFrame(); // relativo ao segmento
  const F = f + s.ini;
  const z0 = s.z ?? 1;
  // push-in rastejante: a câmera nunca fica parada (movimento.md, lei 5/6)
  let k = z0 * (1 + 0.0009 * f);
  let blur = 0, dx = 0;
  // entrada
  if (s.entra === "whip" && f < N) { const e = 1 - curva("out", u(f, 0, N)); dx = -(s.lado ?? 1) * 130 * e; k *= 1 + 0.25 * e; blur += 22 * e; }
  if (s.entra === "zoom" && f < N) { const e = 1 - curva("freio", u(f, 0, N)); k *= 1 + 0.45 * e; blur += 16 * e; }
  // saída (prepara a transição do próximo plano)
  const fim = s.dur - f;
  if (prox?.entra === "whip" && fim <= N) { const e = curva("in", u(N - fim, 0, N)); dx = (prox.lado ?? 1) * 130 * e; k *= 1 + 0.25 * e; blur += 22 * e; }
  if (prox?.entra === "zoom" && fim <= N) { const e = curva("in", u(N - fim, 0, N)); k *= 1 + 0.6 * e; blur += 16 * e; }
  for (const p of punches) {
    if (F < p.f0) continue;
    const ida = spring({ frame: F - p.f0, fps: FPS, from: 1, to: p.ate, config: { stiffness: 220, damping: 18, mass: 0.6 } });
    const volta = p.f0 + p.dur;
    k *= F < volta ? ida : 1 + (p.ate - 1) * (1 - curva("freio", u(F, volta, volta + 12)));
  }
  const fx = s.fx ?? 0.5, fy = s.fy ?? 0.42;
  // volume com rampa curta nas bordas (áudio sem estalo nas emendas)
  const vol = (q: number) => Math.min(1, (q + 1) / 3, (s.dur - q) / 3);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `translateX(${dx}px) scale(${k})`, transformOrigin: `${fx * 100}% ${fy * 100}%`, filter: blur > 0.5 ? `blur(${blur.toFixed(1)}px)` : undefined }}>
        <OffthreadVideo src={staticFile(`v${s.v}.mp4`)} startFrom={Math.round(s.a * FPS)} endAt={Math.round(s.b * FPS) + 2} volume={vol}
          style={{ width: 1080, height: 1920, objectFit: "cover" }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** legenda em blocos de 2–4 palavras (quebra em pausa > 0,3 s ou pontuação), palavra-chave em amarelo */
const blocos = (ps: Palavra[]) => {
  const out: Palavra[][] = [];
  let cur: Palavra[] = [];
  ps.forEach((p, i) => {
    cur.push(p);
    const prox = ps[i + 1];
    const liga = /^(a|o|as|os|de|da|do|um|uma|don|e|que|pra|com|no|na|em|se|é|tem|essa|esse)$/i.test(p.w); // não termina bloco em palavra de ligação
    if (!prox || cur.length >= 5 || (cur.length >= 4 && !liga) || /[.,!?]$/.test(p.w) || (prox.a - p.b > 0.3 && !liga)) { out.push(cur); cur = []; }
  });
  // bloco de uma palavra curta (ex.: o "1" de "número 1") gruda no anterior quando vem logo depois
  const junto: Palavra[][] = [];
  for (const b of out) {
    const ant = junto[junto.length - 1];
    if (ant && b.length === 1 && b[0].w.replace(/[.,!?]/g, "").length <= 3 && b[0].a - ant[ant.length - 1].b < 0.4) ant.push(b[0]);
    else junto.push(b);
  }
  return junto;
};
const Legenda: React.FC<{ f: number; itens: { ini: number; fim: number; ws: string[] }[]; destaques: string[] }> = ({ f, itens, destaques }) => {
  const it = itens.find((x) => f >= x.ini && f < x.fim);
  if (!it) return null;
  const age = f - it.ini;
  const pop = age < 3 ? [0.86, 1.06, 1][age] : 1;
  const limpa = (w: string) => w.replace(/[.,!?]+$/, "");
  return (
    <AbsoluteFill style={{ top: 1150, alignItems: "center" }}>
      <div style={{ transform: `scale(${pop})`, textAlign: "center", padding: "0 70px", fontFamily: MONT, fontWeight: 800, fontSize: 76, lineHeight: 1.08, color: "#fff",
        textShadow: "0 5px 0 rgba(0,0,0,.55), 0 0 18px rgba(0,0,0,.5), 0 2px 3px rgba(0,0,0,.6)", textTransform: "uppercase", letterSpacing: -1 }}>
        {it.ws.map((w, i) => {
          const d = destaques.some((k) => limpa(w).toLowerCase().includes(k.toLowerCase()));
          return <span key={i} style={{ color: d ? AMARELO : "#fff" }}>{limpa(w)}{i < it.ws.length - 1 ? " " : ""}</span>;
        })}
      </div>
    </AbsoluteFill>
  );
};

const Pino: React.FC = () => (
  <svg width={40} height={52} viewBox="0 0 24 32"><path d="M12 0C5.4 0 0 5.2 0 11.7 0 20.4 12 32 12 32s12-11.6 12-20.3C24 5.2 18.6 0 12 0z" fill="#e2453c" /><circle cx={12} cy={11.5} r={4.6} fill="#fff" /></svg>
);

export const Story: React.FC<StoryProps> = ({ segs, efeitos, palavras, destaques, trocas }) => {
  const f = useCurrentFrame();
  const L = linha(segs);
  const total = duracao(segs);
  // palavras → linha do tempo final, com as correções de transcrição
  const itens: { ini: number; fim: number; ws: string[] }[] = [];
  for (const s of L) {
    const ps = (palavras[s.v] ?? []).filter((p) => p.a >= s.a && p.a < s.b - 0.05).map((p) => ({ ...p, w: trocas[p.w] ?? p.w }));
    for (const b of blocos(ps)) {
      const ini = s.ini + Math.round((b[0].a - s.a) * FPS) - 1;
      const fim = Math.min(s.ini + s.dur, s.ini + Math.round((b[b.length - 1].b - s.a + 0.25) * FPS));
      itens.push({ ini, fim, ws: b.map((p) => p.w).filter((w) => w) });
    }
  }
  itens.sort((a, b) => a.ini - b.ini);
  for (let i = 0; i < itens.length - 1; i++) itens[i].fim = Math.min(itens[i].fim, itens[i + 1].ini);
  const punches = efeitos.flatMap((e) => (e.tipo === "punch" ? [{ f0: mapa(L, e.v, e.t) ?? -999, ate: e.ate ?? 1.16, dur: Math.round((e.dur ?? 1.2) * FPS) }] :
    e.tipo === "selo" ? [{ f0: mapa(L, e.v, e.t) ?? -999, ate: 1.14, dur: Math.round((e.ate - e.t) * FPS) }] : []));
  const sons: { f0: number; arq: string; vol: number }[] = [];
  L.forEach((s, i) => { const p = L[i + 1]; if (p && p.entra === "whip") sons.push({ f0: p.ini - 8, arq: "whoosh.mp3", vol: 0.28 }); });
  efeitos.forEach((e) => {
    if (e.tipo === "cartao" || e.tipo === "estrelas") sons.push({ f0: mapa(L, e.v, e.t) ?? -999, arq: "pop.mp3", vol: 0.25 });
    if (e.tipo === "mensagem") sons.push({ f0: 16, arq: "pop.mp3", vol: 0.22 });
  });
  efeitos.forEach((e) => { if (e.tipo === "selo") sons.push({ f0: mapa(L, e.v, e.t) ?? -999, arq: "pop.mp3", vol: 0.35 }); });

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {L.map((s, i) => (
        <Sequence key={i} from={s.ini} durationInFrames={s.dur}>
          <Plano s={s} prox={L[i + 1]} punches={punches} />
        </Sequence>
      ))}
      {sons.filter((x) => x.f0 >= 0).map((x, i) => (
        <Sequence key={`s${i}`} from={x.f0} durationInFrames={24}><Audio src={staticFile(x.arq)} volume={x.vol} /></Sequence>
      ))}
      {efeitos.map((e, i) => {
        if (e.tipo === "gancho") {
          const fim = Math.round(e.ate * FPS);
          if (f > fim + 8) return null;
          const ent = curva("passa", u(f, 0, 9)), sai = curva("in", u(f, fim, fim + 8));
          return (
            <AbsoluteFill key={i} style={{ top: 330, alignItems: "center" }}>
              <div style={{ transform: `scale(${0.6 + 0.4 * ent}) translateY(${-60 * sai}px)`, opacity: 1 - sai, textAlign: "center" }}>
                {e.linhas.map((l, j) => (
                  <div key={j} style={{ display: "inline-block", margin: "6px 0", padding: "10px 28px", background: j === 1 ? AMARELO : "#fff", color: TINTA, borderRadius: 14,
                    fontFamily: MONT, fontWeight: 800, fontSize: 64, letterSpacing: -1, boxShadow: "0 8px 0 rgba(0,0,0,.35)", transform: `rotate(${j ? 1.5 : -1.5}deg)` }}>{l}</div>
                )).reduce((acc: React.ReactNode[], el, j) => (j ? [...acc, <br key={`b${j}`} />, el] : [el]), [])}
              </div>
            </AbsoluteFill>
          );
        }
        if (e.tipo === "local") {
          const fim = Math.round(e.ate * FPS), ini = Math.round(e.de * FPS);
          if (f < ini || f > fim + 10) return null;
          const ent = curva("geo", u(f, ini, ini + 12)), sai = curva("geo", u(f, fim, fim + 10));
          return (
            <AbsoluteFill key={i} style={{ top: 250, left: 60 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, opacity: ent * (1 - sai), transform: `translateX(${-40 * (1 - ent)}px)`,
                background: "rgba(20,18,23,.72)", padding: "10px 24px 10px 16px", borderRadius: 40, width: "fit-content" }}>
                <Pino /><span style={{ fontFamily: MONT, fontWeight: 800, fontSize: 42, color: "#fff", letterSpacing: 1 }}>{e.texto}</span>
              </div>
            </AbsoluteFill>
          );
        }
        if (e.tipo === "selo") {
          const f0 = mapa(L, e.v, e.t), f1 = mapa(L, e.v, e.ate - 0.05);
          if (f0 === null || f1 === null || f < f0 || f > f1 + 8) return null;
          const pop = f - f0 < 4 ? [0.5, 1.12, 0.96, 1][f - f0] : 1, sai = curva("in", u(f, f1, f1 + 8));
          return (
            <AbsoluteFill key={i} style={{ top: e.topo ?? 360, alignItems: "flex-end", paddingRight: 70 }}>
              <div style={{ transform: `scale(${pop * (1 - sai)}) rotate(6deg)`, width: 290, height: 290, borderRadius: "50%", background: AMARELO, border: `8px solid ${TINTA}`,
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxShadow: "0 10px 0 rgba(0,0,0,.35)" }}>
                <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 44, color: TINTA }}>{e.linhas[0]}</div>
                <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 108, color: TINTA, lineHeight: 1, letterSpacing: -3 }}>{e.linhas[1]}</div>
              </div>
            </AbsoluteFill>
          );
        }
        if (e.tipo === "anel") {
          const pts = e.pontos.map(([t, x, y]) => ({ q: mapa(L, e.v, t), x: x * ESCALA, y: y * ESCALA })).filter((p) => p.q !== null) as { q: number; x: number; y: number }[];
          if (!pts.length || f < pts[0].q || f > pts[pts.length - 1].q) return null;
          const qs = pts.map((p) => p.q);
          const x = interpolate(f, qs, pts.map((p) => p.x)), y = interpolate(f, qs, pts.map((p) => p.y));
          const ent = curva("passa", u(f, qs[0], qs[0] + 8)), sai = curva("in", u(f, qs[qs.length - 1] - 6, qs[qs.length - 1]));
          const r = 120 * ent * (1 - sai);
          return (
            <AbsoluteFill key={i}>
              <svg width={1080} height={1920} style={{ position: "absolute" }}>
                <circle cx={x} cy={y} r={Math.max(0, r)} fill="none" stroke={AMARELO} strokeWidth={12} strokeDasharray={`${2 * Math.PI * r * ent} 9999`} transform={`rotate(-90 ${x} ${y})`} />
              </svg>
              <div style={{ position: "absolute", left: x - 260, top: y + 150, width: 520, textAlign: "center", opacity: ent * (1 - sai) }}>
                <span style={{ background: AMARELO, color: TINTA, fontFamily: MONT, fontWeight: 800, fontSize: 48, padding: "8px 22px", borderRadius: 12 }}>{e.rotulo}</span>
              </div>
            </AbsoluteFill>
          );
        }
        if (e.tipo === "enquete") {
          const f0 = mapa(L, e.v, e.t);
          if (f0 === null || f < f0) return null;
          const ent = curva("passa", u(f, f0, f0 + 10)), bob = Math.sin((f - f0) / 6) * 10;
          return (
            <AbsoluteFill key={i} style={{ top: 1480, alignItems: "center" }}>
              <div style={{ transform: `scale(${ent}) translateY(${bob}px)`, textAlign: "center", fontFamily: MONT, fontWeight: 800, fontSize: 46, color: "#fff",
                textShadow: "0 4px 0 rgba(0,0,0,.5)" }}>VOTA AQUI<br /><svg width={70} height={50} viewBox="0 0 70 50"><path d="M10 8 L35 38 L60 8" stroke={AMARELO} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></div>
            </AbsoluteFill>
          );
        }
        if (e.tipo === "fig" || e.tipo === "cartao" || e.tipo === "seta") {
          const f0 = mapa(L, e.v, e.t);
          if (f0 === null) return null;
          const f1 = f0 + Math.round(e.dur * 30);
          return <AbsoluteFill key={i}>{e.tipo === "fig" ? <Figurinha f={f} f0={f0} f1={f1} emoji={e.emoji} x={e.x} y={e.y} tam={e.tam} rot={e.rot} />
            : e.tipo === "cartao" ? <Cartao f={f} f0={f0} f1={f1} qual={e.qual} x={e.x} y={e.y} rot={e.rot} />
            : <Seta f={f} f0={f0} f1={f1} x={e.x} y={e.y} texto={e.texto} />}</AbsoluteFill>;
        }
        if (e.tipo === "estrelas") {
          const f0 = mapa(L, e.v, e.t);
          return f0 === null ? null : <AbsoluteFill key={i}><Estrelas f={f} f0={f0} x={e.x} y={e.y} /></AbsoluteFill>;
        }
        if (e.tipo === "mensagem") return <GanchoMensagem key={i} f={f} ate={Math.round(e.ate * 30)} nome={e.nome} texto={e.texto} emoji={e.emoji} />;
        return null;
      })}
      <Legenda f={f} itens={itens} destaques={destaques} />
      {f > total ? null : null}
    </AbsoluteFill>
  );
};
