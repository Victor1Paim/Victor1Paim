// Marca do canal Engenharia Absurda: avatar, logo e modelo de capa — tudo gerado do código (npm run marca).
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";
import { Pen, bodyFront, Expr, FrontOpts } from "../lib/toon";
import { ELENCO } from "../lib/elenco";
import { IDENTIDADE } from "../lib/paletas";

loadFont({ family: "Montserrat", url: staticFile("fonts/Montserrat-ExtraBold.woff2"), weight: "800" });
const C = IDENTIDADE.cores;
const MASCOTE = ELENCO.find((c) => c.id === "engenheiro")!;

/** fundo de planta técnica: azul, grade fina e grossa, e o desenho de uma torre torta tracejada */
export const Planta: React.FC<{ w: number; h: number; torre?: boolean }> = ({ w, h, torre = true }) => (
  <svg width={w} height={h} style={{ position: "absolute", inset: 0 }}>
    <defs>
      <pattern id="g1" width="27" height="27" patternUnits="userSpaceOnUse"><path d="M27 0H0V27" fill="none" stroke={C.grade} strokeOpacity=".18" strokeWidth="1.5" /></pattern>
      <pattern id="g2" width="135" height="135" patternUnits="userSpaceOnUse"><path d="M135 0H0V135" fill="none" stroke={C.grade} strokeOpacity=".35" strokeWidth="3" /></pattern>
      <radialGradient id="vin" cx="50%" cy="45%" r="70%"><stop offset="0%" stopColor={C.plantaClara} /><stop offset="100%" stopColor={C.planta} /></radialGradient>
    </defs>
    <rect width={w} height={h} fill="url(#vin)" />
    <rect width={w} height={h} fill="url(#g1)" />
    <rect width={w} height={h} fill="url(#g2)" />
    {torre ? (
      <g transform={`translate(${w * 0.73} ${h * 0.95}) rotate(9)`} stroke="#ffffff" strokeOpacity=".5" strokeWidth="5" fill="none" strokeDasharray="18 10">
        {[0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x={-95 + k * 6} y={-150 * (k + 1)} width={190 - k * 12} height={150} />)}
        <path d="M -260 0 H 260" strokeDasharray="none" />
      </g>
    ) : null}
  </svg>
);

/** mascote desenhado em canvas (sistema toon do canal); janela = recorte do quadro de desenho 600×1000 */
export const Mascote: React.FC<{ w: number; h: number; expr?: Expr; janela: [number, number, number]; opts?: Partial<FrontOpts> }> = ({ w, h, expr = "shock", janela, opts = {} }) => (
  <canvas width={w * 2} height={h * 2} style={{ width: w, height: h, position: "absolute", left: 0, top: 0 }}
    ref={(cv) => {
      if (!cv) return;
      const g = cv.getContext("2d")!;
      const [x0, y0, larg] = janela, k = (w * 2) / larg;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
      g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k);
      bodyFront(new Pen(g), MASCOTE.o, { mode: "stand", expr, seed: MASCOTE.seed, light: (-120 * Math.PI) / 180, ...opts });
    }} />
);

export const Logo: React.FC<{ escala?: number; cor?: string }> = ({ escala = 1, cor = "#ffffff" }) => (
  <div style={{ fontFamily: "Montserrat", fontWeight: 800, lineHeight: 0.86, letterSpacing: -2 * escala, textAlign: "center" }}>
    <div style={{ fontSize: 118 * escala, color: cor, textShadow: `0 ${8 * escala}px 0 ${C.tinta}` }}>ENGENHARIA</div>
    <div style={{ fontSize: 150 * escala, color: C.capacete, textShadow: `0 ${9 * escala}px 0 ${C.tinta}`, display: "flex", justifyContent: "center" }}>
      {"ABSURDA".split("").map((l, i) => (
        <span key={i} style={{ display: "inline-block", transform: `rotate(${[-6, 4, -3, 7, -5, 3, -8][i]}deg) translateY(${[0, 6, -4, 8, -2, 5, -6][i] * escala}px)` }}>{l}</span>
      ))}
    </div>
  </div>
);

// ---------- avatar (TikTok/Instagram/YouTube: aparece em círculo; tudo importante no círculo central) ----------
export const Avatar: React.FC<{ expr?: Expr }> = ({ expr = "shock" }) => (
  <AbsoluteFill>
    <Planta w={1080} h={1080} />
    <Mascote w={1080} h={1080} expr={expr} janela={[95, 95, 410]} />
  </AbsoluteFill>
);

// ---------- logo horizontal (cartões, banner do YouTube, marca d'água) ----------
export const LogoMarca: React.FC = () => (
  <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
    <Planta w={1600} h={600} torre={false} />
    <div style={{ position: "absolute", left: 40, top: 30, width: 520, height: 560 }}><Mascote w={520} h={560} expr="smug" janela={[110, 90, 380]} /></div>
    <div style={{ marginLeft: 420, position: "relative" }}><Logo escala={1.05} /></div>
  </AbsoluteFill>
);

// ---------- modelo de capa de vídeo (1080×1920): título grande no terço de cima, mascote reagindo embaixo ----------
export const Capa: React.FC<{ titulo?: string; destaque?: string; expr?: Expr }> = ({ titulo = "O NAVIO QUE AFUNDOU", destaque = "NA ESTREIA", expr = "shock" }) => (
  <AbsoluteFill>
    <Planta w={1080} h={1920} />
    {/* área visível em todo lugar: o grid do Instagram corta 240 px em cima e embaixo (3:4) */}
    <div style={{ position: "absolute", top: 330, width: "100%", textAlign: "center", fontFamily: "Montserrat", fontWeight: 800, lineHeight: 0.95, letterSpacing: -2 }}>
      <div style={{ fontSize: 116, color: "#ffffff", textShadow: `0 8px 0 ${C.tinta}`, padding: "0 60px" }}>{titulo}</div>
      <div style={{ fontSize: 136, color: C.capacete, textShadow: `0 9px 0 ${C.tinta}`, marginTop: 18, transform: "rotate(-3deg)" }}>{destaque}</div>
    </div>
    <div style={{ position: "absolute", left: 90, top: 760, width: 900, height: 900 }}><Mascote w={900} h={900} expr={expr} janela={[60, 160, 480]} /></div>
    <div style={{ position: "absolute", top: 1560, width: "100%", display: "flex", justifyContent: "center" }}><div style={{ position: "relative" }}><Logo escala={0.42} /></div></div>
  </AbsoluteFill>
);

// ---------- capa do YouTube (2560×1440; área segura central 1546×423 — tudo importante dentro dela) ----------
export const CapaYouTube: React.FC<{ guia?: boolean }> = ({ guia = false }) => (
  <AbsoluteFill>
    <Planta w={2560} h={1440} torre={false} />
    {/* torre torta só nas laterais (aparecem na TV/computador), fora da área segura */}
    <svg width={2560} height={1440} style={{ position: "absolute", inset: 0 }}>
      <g transform="translate(2300 1330) rotate(9)" stroke="#ffffff" strokeOpacity=".5" strokeWidth="6" fill="none" strokeDasharray="20 12">
        {[0, 1, 2, 3, 4, 5].map((k) => <rect key={k} x={-110 + k * 7} y={-175 * (k + 1)} width={220 - k * 14} height={175} />)}
      </g>
      <g transform="translate(260 1330) rotate(-7)" stroke="#ffffff" strokeOpacity=".35" strokeWidth="6" fill="none" strokeDasharray="20 12">
        <path d="M -160 0 Q 0 -420 160 0 M -200 0 H 200 M -120 -140 H 120 M -60 -300 H 60" />
      </g>
    </svg>
    {/* área segura: x 507–2053, y 508–931 */}
    <div style={{ position: "absolute", left: 507, top: 508, width: 1546, height: 423, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "relative", width: 400, height: 423, flex: "none" }}>
        <Mascote w={400} h={423} expr="shock" janela={[95, 95, 410]} />
      </div>
      <div style={{ position: "relative", marginLeft: 40, display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
        <div style={{ position: "relative" }}><Logo escala={1.0} /></div>
        <div style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 50, color: "#ffffff", textShadow: `0 5px 0 ${C.tinta}`, marginTop: 16, letterSpacing: -0.5, whiteSpace: "nowrap" }}>
          Histórias reais que parecem <span style={{ color: C.capacete }}>mentira</span>
        </div>
      </div>
    </div>
    {guia ? <div style={{ position: "absolute", left: 507, top: 508, width: 1546, height: 423, outline: "6px dashed #ff3b30" }} /> : null}
  </AbsoluteFill>
);

// ---------- capa com cenário: quadro do próprio vídeo + título + Engenheiro espiando ----------
export const CapaCena: React.FC<{ fundo?: string; titulo?: string; destaque?: string; expr?: Expr; semMascote?: boolean }> = ({ fundo = "capas/vasa-880.png", titulo = "O NAVIO QUE AFUNDOU", destaque = "NA ESTREIA", expr = "shock", semMascote = false }) => (
  <AbsoluteFill style={{ background: "#1d4f91" }}>
    <Img src={staticFile(fundo)} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, objectFit: "cover" }} />
    {/* faixa de contraste em cima (o título fica entre y 280 e 760: visível no corte 3:4 do Instagram) */}
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(13,32,66,.92) 0%, rgba(13,32,66,.75) 30%, rgba(13,32,66,0) 48%)" }} />
    <div style={{ position: "absolute", top: 300, width: "100%", textAlign: "center", fontFamily: "Montserrat", fontWeight: 800, lineHeight: 0.95, letterSpacing: -2 }}>
      <div style={{ fontSize: 112, color: "#ffffff", textShadow: `0 8px 0 ${C.tinta}`, padding: "0 50px" }}>{titulo}</div>
      <div style={{ display: "inline-block", fontSize: 136, color: C.tinta, background: C.capacete, padding: "4px 28px 10px", marginTop: 24, transform: "rotate(-3deg)", boxShadow: `0 10px 0 ${C.tinta}`, border: `6px solid ${C.tinta}` }}>{destaque}</div>
    </div>
    {/* Engenheiro espiando no canto de baixo */}
    {semMascote ? null : <div style={{ position: "absolute", left: -40, top: 1180, width: 560, height: 560 }}><Mascote w={560} h={560} expr={expr} janela={[60, 110, 480]} /></div>}  {/* temas com mortes: sem mascote */}
    <div style={{ position: "absolute", right: 40, top: 1540, display: "flex" }}><div style={{ position: "relative" }}><Logo escala={0.4} /></div></div>
  </AbsoluteFill>
);
