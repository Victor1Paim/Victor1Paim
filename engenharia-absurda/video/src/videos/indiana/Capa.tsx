// Capa do 002: o prédio visto de cima com a seta do giro de 90°, a pergunta-gancho e, no detalhe, o café parado.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { Mascote, Logo } from "../../marca/Marca";
import { IDENTIDADE } from "../../lib/paletas";

const C = IDENTIDADE.cores, MONT = "Montserrat";
const sombra = (px: number) => `0 ${px}px 0 ${C.tinta}`;

export const CapaIndiana: React.FC<{ titulo?: string; destaque?: string; selo?: string }> = ({
  titulo = "GIRARAM UM PRÉDIO COM", destaque = "600 PESSOAS DENTRO", selo = "E O CAFÉ NEM MEXEU",
}) => (
  <AbsoluteFill style={{ background: "#1d4f91" }}>
    <Img src={staticFile("capas/indiana-1000.png")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, objectFit: "cover" }} />
    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(13,32,66,.94) 0%, rgba(13,32,66,.78) 26%, rgba(13,32,66,0) 42%)" }} />
    {/* seta curva do giro, contornando o prédio */}
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <defs><marker id="ponta" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill={C.alerta} stroke={C.tinta} strokeWidth="1.4" /></marker></defs>
      <path d="M 150 1120 Q 120 760 520 700" fill="none" stroke={C.tinta} strokeWidth={40} strokeLinecap="round" />
      <path d="M 150 1120 Q 120 760 520 700" fill="none" stroke={C.alerta} strokeWidth={26} strokeLinecap="round" markerEnd="url(#ponta)" />
    </svg>
    <div style={{ position: "absolute", left: 60, top: 830, fontFamily: MONT, fontWeight: 800, fontSize: 120, color: "#ffffff", textShadow: `${sombra(9)}, 0 0 20px rgba(0,0,0,.4)`, transform: "rotate(-8deg)" }}>90°</div>
    {/* título */}
    <div style={{ position: "absolute", top: 290, width: "100%", textAlign: "center", fontFamily: MONT, fontWeight: 800, lineHeight: 0.95, letterSpacing: -2 }}>
      <div style={{ fontSize: 118, color: "#ffffff", textShadow: sombra(8), padding: "0 40px" }}>{titulo}</div>
      <div style={{ display: "inline-block", fontSize: Math.min(104, Math.round(1420 / destaque.length)), color: C.tinta, background: C.capacete, padding: "4px 28px 10px", marginTop: 24, transform: "rotate(-3deg)", boxShadow: sombra(10), border: `6px solid ${C.tinta}`, whiteSpace: "nowrap" }}>{destaque}</div>
    </div>
    {/* detalhe: o café parado */}
    <div style={{ position: "absolute", right: 50, top: 1220, width: 400, height: 400, borderRadius: "50%", overflow: "hidden", border: `12px solid ${C.tinta}`, boxShadow: "0 14px 0 rgba(0,0,0,.35)" }}>
      <Img src={staticFile("capas/indiana-cafe.png")} style={{ position: "absolute", width: 648, height: 1152, left: -160, top: -460 }} />
    </div>
    <div style={{ position: "absolute", right: 30, top: 1600, width: 440, textAlign: "center", fontFamily: MONT, fontWeight: 800, fontSize: 48, lineHeight: 1, color: "#ffffff", background: C.alerta, border: `6px solid ${C.tinta}`, borderRadius: 18, padding: "10px 12px 14px", transform: "rotate(3deg)", boxShadow: sombra(8) }}>{selo}</div>
    {/* Engenheiro espantado */}
    <div style={{ position: "absolute", left: -40, top: 1300, width: 560, height: 560 }}><Mascote w={560} h={560} expr="shock" janela={[60, 110, 480]} /></div>
    <div style={{ position: "absolute", left: 0, right: 0, top: 70, display: "flex", justifyContent: "center" }}><div style={{ position: "relative" }}><Logo escala={0.26} /></div></div>
  </AbsoluteFill>
);
