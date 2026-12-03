// Biblioteca visual do canal: fichas geradas do próprio código (elenco, expressões, transições, andar, paletas, curvas).
// Renderizar todas: `npm run biblioteca` (salva em ../biblioteca/*.png). Se o código de desenho mudar, as fichas mudam junto.
import React from "react";
import { AbsoluteFill } from "remotion";
import { Pen, bodyFront, bodySide, Outfit, Expr, FrontOpts } from "../lib/toon";
import { ELENCO, EXPRESSOES, TRANSICOES } from "../lib/elenco";
import { PALETAS, REFERENCIA } from "../lib/paletas";
import { CURVAS, curva, NomeCurva } from "../lib/curvas";

const FUNDO = "#f3efe6", TINTA = "#141217", FONTE = "'DejaVu Sans', 'Liberation Sans', Arial, sans-serif";

/** desenha um personagem num canvas; crop = fração de cima do quadro de desenho (0.47 ≈ cabeça e ombros) */
const Boneco: React.FC<{ o: Outfit; w: number; expr?: Expr; crop?: number; opts?: Partial<FrontOpts>; side?: boolean; phase?: number; bg?: string }> = ({ o, w, expr = "neutral", crop = 1, opts = {}, side = false, phase = 0, bg }) => {
  // crop < 1: close de rosto (janela de 300 x 300 unidades em volta da cabeça, ampliada)
  const rosto = crop < 1, h = rosto ? w : Math.round((w * 1000) / 600);
  return (
    <canvas width={w * 2} height={h * 2} style={{ width: w, height: h, background: bg ?? "transparent", display: "block" }}
      ref={(cv) => {
        if (!cv) return;
        const g = cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
        const k = (w * 2) / (rosto ? 300 : 600);
        g.setTransform(k, 0, 0, k, rosto ? -150 * k : 0, rosto ? -175 * k : 0);
        const p = new Pen(g);
        if (side) bodySide(p, o, { expr, mode: "march", phase, seed: opts.seed ?? 3 });
        else bodyFront(p, o, { mode: "stand", expr, seed: 3, ...opts });
      }} />
  );
};

const Titulo: React.FC<{ t: string; sub?: string }> = ({ t, sub }) => (
  <div style={{ marginBottom: 28 }}>
    <div style={{ font: `800 64px ${FONTE}`, color: TINTA, letterSpacing: -1 }}>{t}</div>
    {sub ? <div style={{ font: `400 28px ${FONTE}`, color: "#5a5560", marginTop: 6 }}>{sub}</div> : null}
  </div>
);
const Pagina: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AbsoluteFill style={{ background: FUNDO, padding: 70, fontFamily: FONTE, color: TINTA }}>{children}</AbsoluteFill>
);
const Etiqueta: React.FC<{ a: string; b?: string; w: number }> = ({ a, b, w }) => (
  <div style={{ width: w, textAlign: "center", marginTop: 8 }}>
    <div style={{ font: `700 24px ${FONTE}` }}>{a}</div>
    {b ? <div style={{ font: `400 18px ${FONTE}`, color: "#5a5560", lineHeight: 1.25, marginTop: 4 }}>{b}</div> : null}
  </div>
);

// ---------- 1. elenco ----------
export const FichaElenco: React.FC = () => (
  <Pagina>
    <Titulo t="Elenco" sub="Cabeça branca, contorno preto, corpo-feijão, pernas de palito. Quem distingue é o acessório." />
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", rowGap: 40 }}>
      {ELENCO.map((c) => (
        <div key={c.id} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <Boneco o={c.o} w={220} expr={c.expr} opts={{ seed: c.seed }} />
          <Etiqueta a={c.nome} b={c.traco} w={220} />
        </div>
      ))}
    </div>
  </Pagina>
);

// ---------- 2. expressões ----------
export const FichaExpressoes: React.FC = () => {
  const o = ELENCO.find((c) => c.id === "marinheiro")!.o;
  return (
    <Pagina>
      <Titulo t="Expressões" sub="16 rostos. Olhos e boca são traço preto; sem blush, sem brilho no olho." />
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", rowGap: 24 }}>
        {EXPRESSOES.map((e) => (
          <div key={e.expr} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{ background: "#ffffff", borderRadius: 24, padding: 6 }}>
              <Boneco o={{ ...o, hat: null }} w={210} expr={e.expr} crop={0.47} />
            </div>
            <Etiqueta a={e.nome} b={e.quando} w={230} />
          </div>
        ))}
      </div>
    </Pagina>
  );
};

// ---------- 3. transições de expressão ----------
export const FichaTransicoes: React.FC = () => {
  const o = ELENCO.find((c) => c.id === "almirante")!.o;
  return (
    <Pagina>
      <Titulo t="Transições de expressão" sub="Toda troca passa por uma piscada (2 q) ou por uma expressão-ponte. Números = quadros a 30 fps." />
      {TRANSICOES.map((tr) => (
        <div key={tr.nome} style={{ marginBottom: 34 }}>
          <div style={{ font: `700 30px ${FONTE}`, marginBottom: 10 }}>{tr.nome}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {tr.passos.map((s, i) => (
              <React.Fragment key={i}>
                {i ? <div style={{ font: `700 40px ${FONTE}`, color: "#d7262e" }}>→</div> : null}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <div style={{ background: "#fff", borderRadius: 20, padding: 4 }}>
                    <Boneco o={o} w={170} expr={s.expr} crop={0.47} opts={{ blink: s.blink ?? 0, seed: 12 }} />
                  </div>
                  <div style={{ font: `600 20px ${FONTE}`, marginTop: 6 }}>{s.blink ? "piscada" : s.expr} · {s.q} q</div>
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>
      ))}
    </Pagina>
  );
};

// ---------- 4. andar e piscar ----------
export const FichaMovimento: React.FC = () => {
  const o = ELENCO.find((c) => c.id === "marinheiro")!.o;
  const fases = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875];
  return (
    <Pagina>
      <Titulo t="Ciclos" sub="Andar de lado (1 ciclo = 2 passos, 30 q a 1 Hz), andar de frente e piscada (4 q a cada 0,5–2,3 s)." />
      <div style={{ font: `700 30px ${FONTE}`, marginBottom: 6 }}>Andar de lado — 8 fases</div>
      <div style={{ display: "flex", gap: 4 }}>{fases.map((f) => <div key={f}><Boneco o={o} w={118} side phase={f} expr="neutral" /><Etiqueta a={`${Math.round(f * 30)} q`} w={118} /></div>)}</div>
      <div style={{ font: `700 30px ${FONTE}`, margin: "30px 0 6px" }}>Andar de frente — 8 fases</div>
      <div style={{ display: "flex", gap: 4 }}>{fases.map((f) => <div key={f}><Boneco o={o} w={118} expr="neutral" opts={{ mode: "march", phase: f }} /><Etiqueta a={`${Math.round(f * 30)} q`} w={118} /></div>)}</div>
      <div style={{ font: `700 30px ${FONTE}`, margin: "30px 0 6px" }}>Piscada — 4 quadros</div>
      <div style={{ display: "flex", gap: 10 }}>{[0, 0.5, 1, 0.5, 0].map((b, i) => <div key={i} style={{ background: "#fff", borderRadius: 18, padding: 4 }}><Boneco o={{ ...o, hat: null }} w={150} crop={0.47} opts={{ blink: b }} /><Etiqueta a={`q${i}`} w={150} /></div>)}</div>
    </Pagina>
  );
};

// ---------- 5. paletas ----------
const Amostra: React.FC<{ hex: string; nome: string; w?: number }> = ({ hex, nome, w = 150 }) => (
  <div style={{ width: w }}>
    <div style={{ height: 80, background: hex, borderRadius: 12, border: "3px solid #141217" }} />
    <div style={{ font: `600 18px ${FONTE}`, marginTop: 4 }}>{nome}</div>
    <div style={{ font: `400 17px 'DejaVu Sans Mono', monospace`, color: "#5a5560" }}>{hex}</div>
  </div>
);
export const FichaPaletas: React.FC = () => (
  <Pagina>
    <Titulo t="Paletas" sub="Cores nomeadas em src/lib/paletas.ts. Embaixo: o que a referência mede (% da tela)." />
    {PALETAS.map((p) => (
      <div key={p.nome} style={{ marginBottom: 22 }}>
        <div style={{ font: `700 28px ${FONTE}` }}>{p.nome} <span style={{ font: `400 20px ${FONTE}`, color: "#5a5560" }}>— {p.uso}</span></div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 8 }}>{Object.entries(p.cores).map(([n, h]) => <Amostra key={n} hex={h} nome={n} w={105} />)}</div>
      </div>
    ))}
    {REFERENCIA.map((r) => (
      <div key={r.video} style={{ marginTop: 10 }}>
        <div style={{ font: `600 22px ${FONTE}` }}>{r.video}</div>
        <div style={{ display: "flex", height: 46, borderRadius: 10, overflow: "hidden", border: "3px solid #141217", marginTop: 4 }}>
          {r.cores.map(([h, f]) => <div key={h} style={{ flex: f, background: h }} />)}
        </div>
      </div>
    ))}
  </Pagina>
);

// ---------- 6. curvas ----------
const Grafico: React.FC<{ nome: NomeCurva; w: number; h: number }> = ({ nome, w, h }) => {
  const N = 90, val: string[] = [], vel: number[] = [];
  for (let i = 0; i <= N; i++) { const u = i / N; val.push(`${(u * w).toFixed(1)},${(h - 10 - curva(nome, u) * (h - 40)).toFixed(1)}`); vel.push((curva(nome, Math.min(1, u + 0.005)) - curva(nome, Math.max(0, u - 0.005))) / 0.01); }
  const mx = Math.max(...vel.map(Math.abs), 1);
  const vp = vel.map((v, i) => `${((i / N) * w).toFixed(1)},${(h - 10 - (v / mx) * (h - 40)).toFixed(1)}`);
  return (
    <svg width={w} height={h} style={{ background: "#262627", borderRadius: 10 }}>
      <polyline points={vp.join(" ")} fill="none" stroke="#8bd450" strokeWidth={4} />
      <polyline points={val.join(" ")} fill="none" stroke="#ffd24a" strokeWidth={2.5} strokeDasharray="6 5" />
      {Array.from({ length: 31 }, (_, i) => <circle key={i} cx={curva(nome, i / 30) * (w - 20) + 10} cy={h - 4} r={2.6} fill="#3a9bff" />)}
    </svg>
  );
};
export const FichaCurvas: React.FC = () => (
  <Pagina>
    <Titulo t="Curvas de movimento" sub="Verde = velocidade · amarelo tracejado = valor · pontos azuis = posição a cada quadro (afastados = rápido)." />
    <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", rowGap: 26 }}>
      {(Object.keys(CURVAS) as NomeCurva[]).map((n) => (
        <div key={n}><Grafico nome={n} w={290} h={170} /><div style={{ font: `700 24px ${FONTE}`, marginTop: 4 }}>{n}</div></div>
      ))}
    </div>
  </Pagina>
);
