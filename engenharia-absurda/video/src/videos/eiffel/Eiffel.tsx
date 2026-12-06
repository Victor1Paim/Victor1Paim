// 006 — A Torre Eiffel muda de altura sozinha. 3D (world.ts + story.ts, torre do Blender) + camadas 2D: gancho,
// régua "+15 cm", termômetro, a conta, rótulos de exagero, contadores de peças e rebites, neve, calor, CTA e legenda.
import React, { useEffect, useMemo, useState } from "react";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, getInputProps, delayRender, continueRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { TOTAL, W, SHOTS, F, shotOf, estacao, clamp01 } from "./story";
import { Legenda, CTAPergunta, estalo, at, tinta, C, MONT, Palavra } from "../../lib/overlays";
import { Carimbo } from "../../lib/Elementos";
import { punch } from "../../lib/montagem";
import palavras from "../../../public/eiffel/palavras.json";

export const EIFFEL_FRAMES = TOTAL;
const fwd = new THREE.Vector3();

const Inner: React.FC<{ torre: THREE.Object3D | null }> = ({ torre }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => { const w = new World(); if (torre) w.usarTorre(torre); return w; }, [torre]);
  const fx = useMemo(() => {
    const bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.6, luminanceThreshold: 0.95, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
    const mip = bloom.mipmapBlurPass, setSize = mip.setSize.bind(mip);
    mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
    return { ink: new InkPass(scene, camera as THREE.PerspectiveCamera), lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }), bloom,
      tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day) };
  }, [camera, scene]);
  const cam = camera as THREE.PerspectiveCamera;
  const focus = world.update(f, cam, scene);
  noInkFallback(world.root);
  cam.getWorldDirection(fwd);
  fx.lens.focus = Math.max(0.2, focus.clone().sub(cam.position).dot(fwd));
  const s = shotOf(SHOTS, f);
  fx.lens.cInf = s.lugar === "viga" ? 10 : s.lugar === "oficina" ? 8 : 2;
  gradeFor(fx.grade, s.luz);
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

/** rótulo-chave no alto */
const Rot: React.FC<{ f: number; em: number; ate: number; texto: React.ReactNode; sub?: string; cor?: string; tam?: number; k?: number; top?: number }> = ({ f, em, ate, texto, sub, cor = C.capacete, tam = 120, k = 1, top = 230 }) => {
  const e = estalo(f, at(em));
  if (!e || f >= F(ate)) return null;
  return (
    <div style={{ position: "absolute", top, width: "100%", textAlign: "center", fontFamily: MONT, fontWeight: 800, transform: `scale(${e * k})` }}>
      <div style={{ fontSize: tam, color: cor, textShadow: tinta(10), letterSpacing: -2, lineHeight: 0.95 }}>{texto}</div>
      {sub ? <div style={{ fontSize: 52, color: "#ffffff", textShadow: tinta(6), marginTop: 6 }}>{sub}</div> : null}
    </div>
  );
};
/** selo pequeno de honestidade: o que está exagerado para dar para ver */
const Exagero: React.FC<{ f: number; em: number; ate: number; texto?: string }> = ({ f, em, ate, texto = "EFEITO EXAGERADO PARA DAR PARA VER" }) => {
  if (f < F(em) || f >= F(ate)) return null;
  return <div style={{ position: "absolute", bottom: 170, width: "100%", textAlign: "center", fontFamily: MONT, fontWeight: 700, fontSize: 30, color: "#ffffff", opacity: 0.85, textShadow: tinta(4) }}>{texto}</div>;
};
/** régua vertical na lateral: o topo sobe (verão) ou desce (inverno) */
const Regua: React.FC<{ f: number; em: number; ate: number; sobe: boolean; rotulo: string }> = ({ f, em, ate, sobe, rotulo }) => {
  if (f < F(em) - 8 || f >= F(ate)) return null;
  const entra = clamp01((f - (F(em) - 8)) / 8), k = clamp01((f - F(em)) / 18), dy = (sobe ? -1 : 1) * 110 * k;
  return (
    <div style={{ position: "absolute", right: 70, top: 520, width: 120, height: 700, opacity: entra }}>
      <div style={{ position: "absolute", left: 30, top: 0, width: 60, height: 700, background: "#f4ecd2", border: `7px solid ${C.tinta}`, borderRadius: 10 }}>
        {Array.from({ length: 28 }).map((_, i) => <div key={i} style={{ position: "absolute", left: 0, top: 18 + i * 24, width: i % 5 === 0 ? 34 : 18, height: 5, background: C.tinta }} />)}
      </div>
      <div style={{ position: "absolute", left: 0, top: 330 + dy, width: 120, height: 10, background: C.alerta, border: `4px solid ${C.tinta}` }} />
      <div style={{ position: "absolute", right: 130, top: 300 + dy, whiteSpace: "nowrap", fontFamily: MONT, fontWeight: 800, fontSize: 84, color: sobe ? C.capacete : "#9cc3ef", textShadow: tinta(8), transform: `scale(${estalo(f, F(em) + 10) || 0.0001})` }}>{rotulo}</div>
    </div>
  );
};
/** termômetro que vai de −5 a +35 °C */
const Termometro: React.FC<{ f: number; em: number; ate: number; t0: number; t1: number; dur: number }> = ({ f, em, ate, t0, t1, dur }) => {
  if (f < F(em) || f >= F(ate)) return null;
  const k = clamp01((f - F(em)) / F(dur)), temp = Math.round(-5 + 40 * (t0 + (t1 - t0) * k));
  const h = 380 * (0.12 + 0.88 * (temp + 5) / 40);
  return (
    <div style={{ position: "absolute", left: 80, top: 560, width: 160, height: 560, transform: `scale(${estalo(f, F(em))})`, transformOrigin: "50% 100%" }}>
      <div style={{ position: "absolute", left: 50, top: 0, width: 60, height: 440, background: "#f4ecd2", border: `8px solid ${C.tinta}`, borderRadius: 30, overflow: "hidden" }}>
        <div style={{ position: "absolute", bottom: 0, width: "100%", height: h, background: temp > 15 ? C.alerta : "#3f7fc8" }} />
      </div>
      <div style={{ position: "absolute", left: 30, top: 420, width: 100, height: 100, borderRadius: 50, background: temp > 15 ? C.alerta : "#3f7fc8", border: `8px solid ${C.tinta}` }} />
      <div style={{ position: "absolute", left: 0, top: -96, width: 160, textAlign: "center", fontFamily: MONT, fontWeight: 800, fontSize: 64, color: "#fff", textShadow: tinta(7) }}>{temp > 0 ? "+" : ""}{temp}°C</div>
    </div>
  );
};
/** neve caindo (inverno) */
const Neve: React.FC<{ f: number; forca: number }> = ({ f, forca }) => {
  if (forca <= 0.02) return null;
  return (
    <AbsoluteFill style={{ opacity: forca, pointerEvents: "none" }}>
      {Array.from({ length: 70 }).map((_, i) => {
        const x = (i * 157.3) % 1080, v = 3 + (i % 5), y = ((i * 263.7 + f * v * 2.2) % 2040) - 60, r = 5 + (i % 4) * 3, dx = 18 * Math.sin(f / 22 + i);
        return <div key={i} style={{ position: "absolute", left: x + dx, top: y, width: r, height: r, borderRadius: r, background: "#ffffff", boxShadow: "0 0 4px rgba(20,18,23,.5)" }} />;
      })}
    </AbsoluteFill>
  );
};
/** calor: o quadro esquenta (gradiente laranja vindo de baixo) */
const Calor: React.FC<{ k: number }> = ({ k }) => (k <= 0 ? null : <AbsoluteFill style={{ background: `linear-gradient(0deg, rgba(255,110,30,${0.32 * k}) 0%, rgba(255,140,40,${0.1 * k}) 55%, rgba(0,0,0,0) 100%)`, pointerEvents: "none" }} />);

const Camadas: React.FC<{ f: number }> = ({ f }) => {
  const s = shotOf(SHOTS, f), id = s.id, t = f / 30;
  const est = estacao(f);
  const calor = s.lugar === "viga" ? clamp01((t - (W.calor - 0.2)) / 1.2) : 0;
  return (
    <>
      <Neve f={f} forca={s.lugar === "paris" ? 1 - est : 0} />
      <Calor k={calor} />
      {id === "1" ? <div style={{ position: "absolute", top: 230, width: "100%", textAlign: "center", fontFamily: MONT, fontWeight: 800, lineHeight: 0.95, transform: `scale(${punch(f, 0, 30, 1.1)})` }}>
        <div style={{ fontSize: 120, color: C.capacete, textShadow: tinta(10), letterSpacing: -3 }}>ELA CRESCE</div>
        <div style={{ fontSize: 120, color: "#ffffff", textShadow: tinta(10), letterSpacing: -3 }}>NO VERÃO</div>
      </div> : null}
      {id === "2" ? <>
        <Rot f={f} em={W.inverno - 0.1} ate={W.verao - 0.1} texto="INVERNO" cor="#9cc3ef" tam={110} />
        <Rot f={f} em={W.verao} ate={10.6} texto="VERÃO" tam={110} />
        <Regua f={f} em={W.quinze} ate={10.6} sobe rotulo="+15 cm" />
      </> : null}
      {id === "3" ? <Rot f={f} em={W.dilata} ate={14.9} texto="FERRO DILATA" sub="esquentou, estica" /> : null}
      {id === "4" ? <>
        <Rot f={f} em={W.tres} ate={19.2} texto="+3,5 mm" sub="por grau, na torre inteira" k={punch(f, at(W.tres), 30, 1.1)} />
        <Exagero f={f} em={W.estica} ate={19.2} />
      </> : null}
      {id === "5" ? <>
        <Termometro f={f} em={W.gelado - 0.3} ate={26.8} t0={0} t1={1} dur={W.quarenta - W.gelado + 0.3} />
        <Rot f={f} em={W.quarenta} ate={26.8} texto="40 °C" sub="de diferença" tam={110} />
        <Carimbo f={f} em={at(W.faz)} texto="40 × 3,5 mm ≈ 14 cm" y={1180} tam={66} giro={-5} />
      </> : null}
      {id === "6" ? <>
        <Rot f={f} em={W.esquenta} ate={W.inclina - 0.2} texto="UM LADO DE CADA VEZ" tam={84} />
        <Rot f={f} em={W.inclina} ate={34.0} texto="INCLINA" sub="pra longe do sol" />
        <Exagero f={f} em={W.inclina - 0.4} ate={34.0} />
      </> : null}
      {id === "7" ? <>
        <Rot f={f} em={W.quinze2} ate={39.2} texto="~15 cm" sub="a curva do topo num dia de sol" k={punch(f, at(W.quinze2), 30, 1.1)} />
        <Exagero f={f} em={W.curva - 0.3} ate={39.2} texto="CURVA EXAGERADA PARA DAR PARA VER" />
      </> : null}
      {id === "8" ? <>
        <Rot f={f} em={W.racha} ate={W.dezoito - 0.1} texto="POR QUE NÃO RACHA?" tam={92} cor="#ffffff" />
        <Rot f={f} em={W.dezoito} ate={W.dois - 0.1} texto="18 MIL PEÇAS" k={punch(f, at(W.dezoito), 30, 1.08)} />
        <Rot f={f} em={W.dois} ate={46.2} texto="2,5 MILHÕES" sub="de rebites" k={punch(f, at(W.dois), 30, 1.08)} />
      </> : null}
      {id === "9" ? <Rot f={f} em={W.trelica} ate={50.6} texto="UMA TRELIÇA" sub="que se mexe junto" /> : null}
      {id === "10" ? <>
        <Rot f={f} em={W.inverno2} ate={53.3} texto="NO INVERNO" cor="#9cc3ef" tam={110} />
        <Regua f={f} em={W.encolhe} ate={53.3} sobe={false} rotulo="ENCOLHE" />
      </> : null}
      {id === "11" ? <Rot f={f} em={W.trezentos} ate={57.4} texto="300 METROS" sub="de ferro que respira" /> : null}
      <CTAPergunta f={f} inicio={F(57.5)} linhas={["VOCÊ SUBIRIA NELA", "NO VERÃO OU NO INVERNO?"]} chips={["VERÃO", "INVERNO"]}
        chipsEm={[W.verao2, W.inverno3]} dica="COMENTA O PORQUÊ"
        t={{ pergunta: W.voce, duvida: W.voce + 0.5, comenta: W.comenta, manda: W.porque2, alvo: W.porque2 + 0.6, final: W.porque2 + 0.3 }} />
    </>
  );
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
export const Eiffel006: React.FC = () => {
  const f = useCurrentFrame();
  const props = getInputProps() as { mudo?: boolean; limpo?: boolean };
  // a torre do Blender carrega antes de montar o canvas (senão o 1º quadro sai sem ela)
  const [torre, setTorre] = useState<THREE.Object3D | null>(null);
  const [handle] = useState(() => delayRender("torre.glb"));
  useEffect(() => {
    new GLTFLoader().load(staticFile("modelos/torre.glb"), (g) => { setTorre(g.scene); continueRender(handle); },
      undefined, (e) => { console.error("torre.glb", e); continueRender(handle); });
  }, [handle]);
  const cena = !torre ? null : (
    <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows
      gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.5, far: 6000 }}>
      <Inner torre={torre} />
    </ThreeCanvas>
  );
  if (props.limpo) return <AbsoluteFill style={{ background: "#141217" }}>{cena}</AbsoluteFill>;
  return (
    <AbsoluteFill style={{ background: "#141217" }}>
      {cena}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 60%, rgba(10,8,12,.35) 100%)", pointerEvents: "none" }} />
      <Camadas f={f} />
      <Legenda f={f} palavras={palavras as Palavra[]} />
      {props.mudo ? null : <Audio src={staticFile("eiffel/voz.wav")} />}
    </AbsoluteFill>
  );
};
