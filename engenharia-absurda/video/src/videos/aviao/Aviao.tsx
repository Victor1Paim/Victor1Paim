// 008 — Por que o avião não cai. 3D (world.ts + story.ts, jato do Blender) + camadas 2D: rótulos, setas de força,
// carimbo "MITO", selo do vídeo do Gimli, CTA e legenda.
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
import { TOTAL, W, SHOTS, F, shotOf, clamp01 } from "./story";
import { Legenda, CTAPergunta, estalo, at, tinta, C, MONT, Palavra } from "../../lib/overlays";
import { Carimbo } from "../../lib/Elementos";
import { punch } from "../../lib/montagem";
import palavras from "../../../public/aviao/palavras.json";

export const AVIAO_FRAMES = TOTAL;
const fwd = new THREE.Vector3();

const Inner: React.FC<{ modelos: THREE.Object3D | null }> = ({ modelos }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => { const w = new World(); if (modelos) w.usarModelos(modelos); return w; }, [modelos]);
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
  fx.lens.cInf = s.lugar === "carro" ? 10 : s.lugar === "asa" ? 4 : 3;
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
/** seta de força (para cima ou para baixo) com rótulo */
const Seta: React.FC<{ f: number; em: number; ate: number; x: number; y: number; cima: boolean; texto: string; cor: string }> = ({ f, em, ate, x, y, cima, texto, cor }) => {
  if (f < F(em) - 2 || f >= F(ate)) return null;
  const k = clamp01((f - F(em) + 2) / 8), h = 260 * k;
  return (
    <div style={{ position: "absolute", left: x - 60, top: cima ? y - h : y, width: 120, height: h + 80 }}>
      <div style={{ position: "absolute", left: 42, top: cima ? 40 : 0, width: 36, height: Math.max(0, h - 40), background: cor, border: `6px solid ${C.tinta}`, borderRadius: 8 }} />
      <div style={{ position: "absolute", left: 10, top: cima ? 0 : h - 50, width: 0, height: 0, borderLeft: "50px solid transparent", borderRight: "50px solid transparent", ...(cima ? { borderBottom: `60px solid ${cor}` } : { borderTop: `60px solid ${cor}` }), filter: `drop-shadow(0 0 0 ${C.tinta})` }} />
      <div style={{ position: "absolute", left: cima ? 120 : 120, top: cima ? 10 : h - 70, whiteSpace: "nowrap", fontFamily: MONT, fontWeight: 800, fontSize: 64, color: "#fff", textShadow: tinta(7), transform: `scale(${estalo(f, F(em))})` }}>{texto}</div>
    </div>
  );
};

const Camadas: React.FC<{ f: number }> = ({ f }) => {
  const s = shotOf(SHOTS, f), id = s.id;
  return (
    <>
      {id === "1" ? <Rot f={f} em={W.quatrocentas - 0.6} ate={5.2} texto="400 TONELADAS" k={punch(f, at(W.quatrocentas), 30, 1.08)} /> : null}
      {id === "2" ? <Rot f={f} em={W.quem} ate={10.4} texto="QUEM SEGURA?" cor="#ffffff" /> : null}
      {id === "3" ? <>
        <Rot f={f} em={W.asa} ate={W.trezentos - 0.1} texto="A ASA" sub="curva e inclinada" />
        <Rot f={f} em={W.trezentos} ate={20.3} texto="~300 km/h" tam={96} />
        <Seta f={f} em={W.baixo} ate={20.3} x={330} y={1180} cima={false} texto="AR" cor="#5bc0de" />
        <Seta f={f} em={W.cima} ate={20.3} x={720} y={860} cima texto="ASA" cor={C.capacete} />
      </> : null}
      {id === "4" ? <>
        <Rot f={f} em={W.historia} ate={W.mito - 0.1} texto={<>"O AR DE CIMA TEM QUE<br />CHEGAR JUNTO"</>} cor="#ffffff" tam={66} />
        <Carimbo f={f} em={at(W.mito)} texto="MITO" y={330} tam={130} />
        <Rot f={f} em={W.antes} ate={27.0} texto="O DE CIMA CHEGA ANTES" tam={64} top={520} />
      </> : null}
      {id === "5" ? <Rot f={f} em={W.sobe} ate={33.9} texto="SOBE" k={punch(f, at(W.sobe), 30, 1.1)} /> : null}
      {id === "6" ? <Rot f={f} em={W.flaps} ate={41.8} texto="FLAPS" sub="a asa cresce na decolagem" /> : null}
      {id === "7" ? <>
        <Rot f={f} em={W.motores} ate={W.plana - 0.1} texto="SEM MOTOR?" cor="#ffffff" />
        <Rot f={f} em={W.plana} ate={50.5} texto="ELE PLANA" k={punch(f, at(W.plana), 30, 1.08)} />
        {f >= F(W.boeing) ? <div style={{ position: "absolute", top: 520, width: "100%", textAlign: "center", fontFamily: MONT, fontWeight: 800, fontSize: 46, color: "#fff", textShadow: tinta(6), transform: `scale(${estalo(f, F(W.boeing))})` }}>
          <span style={{ background: C.alerta, border: `6px solid ${C.tinta}`, borderRadius: 18, padding: "6px 26px" }}>VÍDEO NO PERFIL: PLANADOR DE GIMLI</span>
        </div> : null}
      </> : null}
      {id === "8" && f < F(55.5) ? <Rot f={f} em={W.flutua} ate={55.5} texto={<>EMPURRA O AR<br />PRA BAIXO</>} tam={92} /> : null}
      <CTAPergunta f={f} inicio={F(55.5)} linhas={["VOCÊ CONFIA MAIS", "NA ASA OU NO MOTOR?"]} chips={["ASA", "MOTOR"]}
        chipsEm={[W.asa2, W.motor]} dica="COMENTA O PORQUÊ"
        t={{ pergunta: W.voce, duvida: W.voce + 0.5, comenta: W.comenta, manda: W.porque, alvo: W.porque + 0.6, final: W.porque + 0.3 }} />
    </>
  );
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
export const Aviao008: React.FC = () => {
  const f = useCurrentFrame();
  const props = getInputProps() as { mudo?: boolean; limpo?: boolean };
  const [modelos, setModelos] = useState<THREE.Object3D | null>(null);
  const [handle] = useState(() => delayRender("aviao.glb"));
  useEffect(() => {
    new GLTFLoader().load(staticFile("modelos/aviao.glb"), (g) => { setModelos(g.scene); continueRender(handle); },
      undefined, (e) => { console.error("aviao.glb", e); continueRender(handle); });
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
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 60%, rgba(10,8,12,.35) 100%)", pointerEvents: "none" }} />
      <Camadas f={f} />
      <Legenda f={f} palavras={palavras as Palavra[]} />
      {props.mudo ? null : <Audio src={staticFile("aviao/voz.wav")} />}
    </AbsoluteFill>
  );
};
