// 001 — Vasa (65,7 s). Mundo three.js posado por quadro (world.ts + story.ts) com a cadeia de pós do template
// (contorno → lente → bloom → tone map → grade) e, por cima, as camadas 2D: inserto raio-X (canoa), régua do
// afundamento, data 1961, cartão do CTA, legenda de uma palavra e flashes. Voz: public/vasa/voz.wav.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, getInputProps } from "remotion";
import { loadFont } from "@remotion/fonts";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { TOTAL, FLASHES, FPS, W, LEAD, SHOTS, dofAt, shotAt, clamp01 } from "./story";
import { curva } from "../../lib/curvas";
import { IDENTIDADE, RAIOX } from "../../lib/paletas";
import { Planta, Mascote } from "../../marca/Marca";
import palavras from "../../../public/vasa/palavras.json";

export const VASA001_FRAMES = TOTAL;
loadFont({ family: "Montserrat", url: staticFile("fonts/Montserrat-ExtraBold.woff2"), weight: "800" });
const C = IDENTIDADE.cores, X = RAIOX.cores, MONT = "Montserrat";
const tinta = (px: number) => `0 ${px}px 0 ${C.tinta}, 0 0 ${px * 2}px rgba(0,0,0,.35)`;
/** estalo de entrada (3 q): escala .86 → 1.06 → 1 a partir do quadro f0 */
const estalo = (f: number, f0: number) => (f < f0 ? 0 : f - f0 < 3 ? [0.86, 1.06, 1][f - f0] : 1);
const at = (s: number) => Math.round((s - LEAD / FPS) * FPS);

// ---------------- 3D ----------------
const fwd = new THREE.Vector3();
const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new World(), []);
  const fx = useMemo(() => {
    const bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
    const mip = bloom.mipmapBlurPass, setSize = mip.setSize.bind(mip);
    mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
    return {
      ink: new InkPass(scene, camera as THREE.PerspectiveCamera), lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }), bloom,
      tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
    };
  }, [camera, scene]);
  const cam = camera as THREE.PerspectiveCamera;
  const focus = world.update(f, cam, scene);
  noInkFallback(world.root);
  cam.getWorldDirection(fwd);
  fx.lens.focus = Math.max(0.3, focus.clone().sub(cam.position).dot(fwd));
  fx.lens.cInf = dofAt(f).cInf;
  gradeFor(fx.grade, shotAt(f).light);
  return (
    <>
      <primitive object={world.root} dispose={null} />
      <EffectComposer multisampling={4}>
        <primitive object={fx.ink} dispose={null} />
        <primitive object={fx.lens.pre} dispose={null} />
        <primitive object={fx.lens.main} dispose={null} />
        <primitive object={fx.bloom} dispose={null} />
        <primitive object={fx.tone} dispose={null} />
        <primitive object={fx.grade} dispose={null} />
      </EffectComposer>
    </>
  );
};

// ---------------- inserto raio-X (plano 9): o navio em corte e a canoa ----------------
const RaioX: React.FC<{ f: number }> = ({ f }) => {
  const s = SHOTS[8], t = f / FPS;
  const entra = curva("freio", clamp01((f - s.a) / 8));
  const peso = clamp01((f - at(W.peso)) / 6), canoa = clamp01((f - at(W.canoa)) / 6);
  const vira = curva("arranque", clamp01((t - (W.virar - 0.9)) / 1.2));
  const balanco = canoa * (0.06 + 0.1 * clamp01((t - W.canoa) / 2.5)) * Math.sin(t * 7);
  const tomba = curva("arranque", clamp01((t - (W.virar - 0.4)) / 0.9));
  const canhao = (x: number, y: number) => <circle key={`${x}${y}`} cx={x} cy={y} r={20} fill={X.alerta} stroke={C.tinta} strokeWidth={6} />;
  return (
    <AbsoluteFill style={{ transform: `translateY(${(1 - entra) * 1920}px)` }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs><pattern id="rx" width="45" height="45" patternUnits="userSpaceOnUse"><path d="M45 0H0V45" fill="none" stroke={X.linha} strokeOpacity=".14" strokeWidth="2" /></pattern></defs>
        <rect width={1080} height={1920} fill={X.fundo} /><rect width={1080} height={1920} fill="url(#rx)" />
        {/* navio em corte, girando em torno da linha d'água quando "vira" */}
        <g transform={`translate(540 760) rotate(${vira * 64})`} strokeLinejoin="round">
          <line x1={-520} x2={520} y1={60} y2={60} stroke={X.linha} strokeOpacity={0.5} strokeWidth={5} strokeDasharray="22 14" transform={`rotate(${-vira * 64})`} />
          <path d="M -200 -120 L -230 40 Q -200 220 0 250 Q 200 220 230 40 L 200 -120 Z" fill="#12576f" stroke={X.linha} strokeWidth={8} />
          <line x1={0} x2={0} y1={-120} y2={-430} stroke={X.linha} strokeWidth={10} />
          <rect x={-190} y={-60} width={380} height={70} fill="none" stroke={X.linha} strokeWidth={5} />
          <rect x={-180} y={-150} width={360} height={80} fill="none" stroke={X.linha} strokeWidth={5} />
          {[-140, -70, 0, 70, 140].flatMap((x) => [canhao(x, -25), canhao(x, -110)])}
          {[-90, -30, 30, 90].map((x) => <rect key={x} x={x - 22} y={-205} width={44} height={50} fill={C.capacete} stroke={C.tinta} strokeWidth={6} />)}
          <rect x={-60} y={190} width={120} height={34} fill="#8a8f99" stroke={C.tinta} strokeWidth={6} />
          {peso > 0 ? (
            <g opacity={peso}>
              <circle cx={0} cy={-90} r={30} fill="#ffffff" stroke={C.tinta} strokeWidth={6} />
              <path d="M -30 -90 H 30 M 0 -120 V -60" stroke={C.tinta} strokeWidth={6} />
              <path d="M 0 -50 V 40 M -26 14 L 0 44 L 26 14" stroke="#ffffff" strokeWidth={12} fill="none" />
            </g>
          ) : null}
        </g>
        {peso > 0 ? <text x={540} y={230} textAnchor="middle" fontFamily={MONT} fontWeight={800} fontSize={86} fill={X.alerta} stroke={C.tinta} strokeWidth={10} paintOrder="stroke" opacity={peso}>PESO LÁ EM CIMA</text> : null}
        <text x={540} y={1060} textAnchor="middle" fontFamily={MONT} fontWeight={800} fontSize={52} fill="#ffffff" opacity={peso * 0.9} stroke={C.tinta} strokeWidth={8} paintOrder="stroke">pouco lastro embaixo</text>
        {/* água da canoa */}
        <rect x={0} y={1720} width={1080} height={200} fill="#2f7fa8" opacity={canoa} />
      </svg>
      {canoa > 0 ? (
        <div style={{ position: "absolute", left: 140, top: 1270, width: 800, height: 520, opacity: canoa, transformOrigin: "400px 470px", transform: `rotate(${(balanco + tomba * 1.4) * 57.3}deg)` }}>
          <div style={{ position: "absolute", left: 250, top: 0, width: 300, height: 470 }}>
            <Mascote w={300} h={470} expr={t > W.virar - 0.5 ? "shock" : "nervous"} janela={[0, 40, 600]} />
          </div>
          <svg width={800} height={520} style={{ position: "absolute", left: 0, top: 0 }}>
            <path d="M 40 430 Q 400 560 760 430 L 720 470 Q 400 560 80 470 Z" fill="#a8652e" stroke={C.tinta} strokeWidth={10} strokeLinejoin="round" />
          </svg>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------------- régua do afundamento (plano 10) e data (plano 11) ----------------
const Regua: React.FC<{ f: number }> = ({ f }) => {
  const k = estalo(f, at(W.quilometro) - 6), d = clamp01((f - (SHOTS[9].a + 8)) / 40);
  if (f < SHOTS[9].a + 8) return null;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <line x1={170} y1={1500} x2={170 + 740 * d} y2={1500 - 900 * d} stroke="#ffffff" strokeWidth={10} strokeDasharray="30 18" />
        <circle cx={170} cy={1500} r={22} fill={C.capacete} stroke={C.tinta} strokeWidth={8} />
        {d > 0.98 ? <circle cx={910} cy={600} r={22} fill={C.alerta} stroke={C.tinta} strokeWidth={8} /> : null}
      </svg>
      {k > 0 ? <div style={{ position: "absolute", top: 260, width: "100%", textAlign: "center", fontFamily: MONT, fontWeight: 800, fontSize: 118, color: C.capacete, textShadow: tinta(9), transform: `scale(${k})` }}>≈ 1,3 km<div style={{ fontSize: 56, color: "#ffffff" }}>do cais</div></div> : null}
    </AbsoluteFill>
  );
};
const Data1961: React.FC<{ f: number }> = ({ f }) => {
  const k = estalo(f, at(W.trezentos));
  if (!k) return null;
  return (
    <div style={{ position: "absolute", top: 250, width: "100%", textAlign: "center", fontFamily: MONT, fontWeight: 800, transform: `scale(${k})` }}>
      <div style={{ fontSize: 190, color: C.capacete, textShadow: tinta(12), letterSpacing: -4 }}>1961</div>
      <div style={{ fontSize: 60, color: "#ffffff", textShadow: tinta(6), marginTop: -10 }}>333 anos depois</div>
    </div>
  );
};

// ---------------- cartão do CTA (plano 13) ----------------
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
const CTA: React.FC<{ f: number }> = ({ f }) => {
  const s = SHOTS[12], t = f / FPS, sobe = curva("freio", clamp01((f - s.a) / 9));
  const expr = t > W.vai - 0.1 ? "smug" : t > W.manda - 0.1 ? "grin" : "laugh";
  return (
    <AbsoluteFill style={{ transform: `translateY(${(1 - sobe) * 1920}px)` }}>
      <Planta w={1080} h={1920} />
      <div style={{ position: "absolute", left: 90, top: 120, width: 900, height: 1000 }}>
        <Mascote w={900} h={1000} expr={expr} janela={[60, 90, 480]} opts={{ wave: t > W.curte ? 0.5 + 0.5 * Math.sin(t * 6) : undefined }} />
      </div>
      <div style={{ position: "absolute", top: 1300, width: "100%", display: "flex", justifyContent: "center", gap: 30 }}>
        <Icone tipo="curte" k={estalo(f, at(W.curte))} t={t} />
        <Icone tipo="segue" k={estalo(f, at(W.segue))} t={t} />
        <Icone tipo="manda" k={estalo(f, at(W.manda))} t={t} />
      </div>
      <div style={{ position: "absolute", top: 1680, width: "100%", textAlign: "center", fontFamily: MONT, fontWeight: 800, fontSize: 64, color: "#ffffff", textShadow: tinta(6), transform: `scale(${estalo(f, at(W.segue) + 8)})` }}>@engenharia.absurda</div>
    </AbsoluteFill>
  );
};

// ---------------- legenda de uma palavra ----------------
type Palavra = { w: string; a: number; b: number };
const PAL = palavras as Palavra[];
const Legenda: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  let cur: (Palavra & { k: number }) | null = null;
  PAL.forEach((p, k) => { const fim = Math.min(PAL[k + 1]?.a ?? p.b + 0.35, p.b + 0.35); if (t >= p.a - 1 / FPS && t < fim) cur = { ...p, k }; });
  if (!cur) return null;
  const c = cur as Palavra & { k: number }, age = f - Math.round((c.a - 1 / FPS) * FPS);
  const pop = age < 3 ? [0.86, 1.06, 1.0][age] : 1;
  const txt = c.w.replace(/[.,!?]$/, "");
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top: "61%" }}>
      <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: txt.length > 14 ? 70 : 92, color: "#ffffff", letterSpacing: -1, transform: `scale(${pop})`, textAlign: "center", padding: "0 60px",
        textShadow: "0 5px 0 rgba(0,0,0,.55), 0 0 18px rgba(0,0,0,.45), 0 2px 3px rgba(0,0,0,.6)", WebkitTextStroke: "2px rgba(0,0,0,.25)" }}>{txt}</div>
    </AbsoluteFill>
  );
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
export const Vasa001: React.FC = () => {
  const f = useCurrentFrame(), id = shotAt(f).id;
  let flash = 0;
  for (const fa of FLASHES) if (f >= fa && f < fa + 4) flash = [0.9, 0.6, 0.3, 0.1][f - fa];
  const semAudio = (getInputProps() as { mudo?: boolean }).mudo;
  const limpo = (getInputProps() as { limpo?: boolean }).limpo; // quadro para capa: sem legenda nem flash
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      {id !== 13 || f < SHOTS[12].a + 10 ? (
        <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows
          gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.2, far: 1500 }}>
          <Inner />
        </ThreeCanvas>
      ) : null}
      {id === 9 ? <RaioX f={f} /> : null}
      {id === 10 ? <Regua f={f} /> : null}
      {id === 11 ? <Data1961 f={f} /> : null}
      {id === 13 || (id === 12 && f >= SHOTS[12].a - 9) ? <CTA f={f} /> : null}
      {!limpo && flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
      {limpo ? null : <Legenda />}
      {semAudio ? null : <Audio src={staticFile("vasa/voz.wav")} />}
    </AbsoluteFill>
  );
};
