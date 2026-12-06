// 007 parte 1 — Torres Gêmeas: projetadas para um avião. 3D (world.ts + story.ts, modelos do Blender) + camadas 2D
// sóbrias: rótulos, calendários, carimbo "APROVADO", cartela da parte 2, CTA e legenda. Tom sério, sem humor.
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
import { TOTAL, W, SHOTS, F, shotOf } from "./story";
import { Legenda, CTAPergunta, estalo, at, tinta, C, MONT, Palavra } from "../../lib/overlays";
import { Calendario, Carimbo, Cartela } from "../../lib/Elementos";
import { punch } from "../../lib/montagem";
import palavras from "../../../public/torres1/palavras.json";

export const TORRES1_FRAMES = TOTAL;
const fwd = new THREE.Vector3();

const Inner: React.FC<{ modelos: THREE.Object3D | null }> = ({ modelos }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => { const w = new World(); if (modelos) w.usarModelos(modelos); return w; }, [modelos]);
  const fx = useMemo(() => {
    const bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 0.95, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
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
  fx.lens.cInf = s.lugar === "escritorio" ? 8 : s.lugar === "cidade" ? 1.5 : 3;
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

const Rot: React.FC<{ f: number; em: number; ate: number; texto: React.ReactNode; sub?: string; cor?: string; tam?: number; k?: number; top?: number }> = ({ f, em, ate, texto, sub, cor = C.capacete, tam = 110, k = 1, top = 230 }) => {
  const e = estalo(f, at(em));
  if (!e || f >= F(ate)) return null;
  return (
    <div style={{ position: "absolute", top, width: "100%", textAlign: "center", fontFamily: MONT, fontWeight: 800, transform: `scale(${e * k})` }}>
      <div style={{ fontSize: tam, color: cor, textShadow: tinta(10), letterSpacing: -2, lineHeight: 0.95 }}>{texto}</div>
      {sub ? <div style={{ fontSize: 50, color: "#ffffff", textShadow: tinta(6), marginTop: 6 }}>{sub}</div> : null}
    </div>
  );
};

const Camadas: React.FC<{ f: number }> = ({ f }) => {
  const s = shotOf(SHOTS, f), id = s.id;
  return (
    <>
      {id === "1" ? <>
        <Rot f={f} em={0} ate={W.aguentaram - 0.1} texto={<>PROJETADAS PARA<br />UM AVIÃO</>} cor="#ffffff" tam={96} />
        <Rot f={f} em={W.aguentaram} ate={5.9} texto="E AGUENTARAM" k={punch(f, at(W.aguentaram), 30, 1.06)} />
      </> : null}
      {id === "2" ? <>
        <Calendario f={f} em={at(W.sessenta)} topo="NOVA YORK" numero="ANOS 60" escala={0.85} />
        <Rot f={f} em={W.cento} ate={13.1} texto="110 ANDARES" sub="cada torre" top={700} />
      </> : null}
      {id === "3" ? <>
        <Rot f={f} em={W.fachada} ate={W.tubo - 0.1} texto="A FACHADA" sub="uma grade de colunas de aço" tam={96} />
        <Rot f={f} em={W.tubo} ate={20.3} texto="UM TUBO" k={punch(f, at(W.tubo), 30, 1.06)} />
      </> : null}
      {id === "4" ? <Rot f={f} em={W.ese} ate={26.4} texto={<>E SE UM AVIÃO<br />BATER?</>} cor="#ffffff" tam={96} /> : null}
      {id === "5" ? <>
        <Rot f={f} em={W.boeing} ate={W.conta - 0.1} texto="BOEING 707" sub="perdido na neblina, devagar" tam={96} />
        <Carimbo f={f} em={at(W.conta)} texto="APROVADO" cor="#2f9e44" y={330} tam={100} giro={-6} />
      </> : null}
      {id === "6" ? <>
        <Calendario f={f} em={at(W.onze)} topo="SETEMBRO" numero="11" sub="2001" escala={0.85} />
        <Rot f={f} em={W.maiores} ate={46.4} texto="BOEING 767" sub="maiores e muito mais rápidos" tam={96} top={700} />
      </> : null}
      {id === "7" ? <>
        <Rot f={f} em={W.colunas} ate={W.ficaram - 0.1} texto="COLUNAS CORTADAS" sub="o peso passa para as vizinhas" tam={84} />
        <Rot f={f} em={W.ficaram} ate={51.7} texto="FICARAM DE PÉ" k={punch(f, at(W.ficaram), 30, 1.06)} />
      </> : null}
      {id === "8" ? <Rot f={f} em={W.caíram - 0.4} ate={56.4} texto="POR QUE CAÍRAM?" cor="#ffffff" tam={100} /> : null}
      {id === "9" && f < F(60.3) ? <Cartela f={f} em={at(W.parte)} parte="PARTE 2" sub="AMANHÃ" y={300} /> : null}
      <CTAPergunta f={f} inicio={F(60.4)} linhas={["VOCÊ ACHAVA QUE", "FOI O IMPACTO?"]} chips={["IMPACTO", "OUTRA COISA"]}
        chipsEm={[W.impacto - 0.5, W.impacto + 0.25]} dica="COMENTA AÍ"
        t={{ pergunta: W.voce, duvida: W.voce + 0.5, comenta: W.comenta, manda: W.comenta + 0.1, alvo: W.comenta + 0.6, final: W.comenta + 0.3 }} />
    </>
  );
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
export const Torres1: React.FC = () => {
  const f = useCurrentFrame();
  const props = getInputProps() as { mudo?: boolean; limpo?: boolean };
  const [modelos, setModelos] = useState<THREE.Object3D | null>(null);
  const [handle] = useState(() => delayRender("torres.glb"));
  useEffect(() => {
    new GLTFLoader().load(staticFile("modelos/torres.glb"), (g) => { setModelos(g.scene); continueRender(handle); },
      undefined, (e) => { console.error("torres.glb", e); continueRender(handle); });
  }, [handle]);
  const cena = !modelos ? null : (
    <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows
      gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.5, far: 9000 }}>
      <Inner modelos={modelos} />
    </ThreeCanvas>
  );
  if (props.limpo) return <AbsoluteFill style={{ background: "#141217" }}>{cena}</AbsoluteFill>;
  return (
    <AbsoluteFill style={{ background: "#141217" }}>
      {cena}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 55%, rgba(10,8,12,.45) 100%)", pointerEvents: "none" }} />
      <Camadas f={f} />
      <Legenda f={f} palavras={palavras as Palavra[]} />
      {props.mudo ? null : <Audio src={staticFile("torres1/voz.wav")} />}
    </AbsoluteFill>
  );
};
