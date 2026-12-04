// 004 — O avião que ficou sem combustível no ar (61,9 s). 3D (world.ts + story.ts) + camadas 2D mínimas: texto do
// gancho, 1983, libras ≠ quilos, medidor de combustível (cheio x metade), GIMLI, CTA curto e legenda.
// Montagem fluida, sem cartelas de transição. Voz: public/gimli/voz.wav.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, getInputProps } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH } from "./grade";
import { TOTAL, FPS, W, SHOTS, F, dofAt, shotAt, clamp01 } from "./story";
import { Legenda, CTAPergunta, estalo, at, tinta, C, MONT, Palavra } from "../../lib/overlays";
import { punch } from "../../lib/montagem";
import { curva } from "../../lib/curvas";
import palavras from "../../../public/gimli/palavras.json";

export const GIMLI_FRAMES = TOTAL;
const fwd = new THREE.Vector3();
const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new World(), []);
  const fx = useMemo(() => {
    const bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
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
  fx.lens.cInf = dofAt(f).cInf;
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

const Rotulo: React.FC<{ f: number; em: number; texto: React.ReactNode; sub?: string; cor?: string; top?: number; tam?: number; k?: number; ate?: number }> = ({ f, em, texto, sub, cor = C.capacete, top = 240, tam = 140, k = 1, ate }) => {
  const e = estalo(f, at(em));
  if (!e || (ate !== undefined && f >= F(ate))) return null;
  return (
    <div style={{ position: "absolute", top, width: "100%", textAlign: "center", fontFamily: MONT, fontWeight: 800, transform: `scale(${e * k})` }}>
      <div style={{ fontSize: tam, color: cor, textShadow: tinta(11), letterSpacing: -3, lineHeight: 0.95 }}>{texto}</div>
      {sub ? <div style={{ fontSize: 54, color: "#ffffff", textShadow: tinta(6) }}>{sub}</div> : null}
    </div>
  );
};

const Gancho: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: "absolute", top: 230, width: "100%", textAlign: "center", fontFamily: MONT, fontWeight: 800, lineHeight: 0.95, opacity: f < F(6.4) ? 1 : clamp01((F(6.9) - f) / 12) }}>
    <div style={{ fontSize: 92, color: "#ffffff", textShadow: tinta(8) }}>SEM COMBUSTÍVEL</div>
    <div style={{ display: "inline-block", fontSize: 104, color: C.tinta, background: C.capacete, padding: "4px 26px 10px", marginTop: 16, transform: "rotate(-3deg)", border: `6px solid ${C.tinta}`, boxShadow: `0 10px 0 ${C.tinta}` }}>A 12 KM</div>
  </div>
);

/** plano 3: medidor de combustível — precisava (cheio) x levou (menos da metade) */
const Medidor: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS, ent = estalo(f, at(W.vinte));
  if (!ent) return null;
  const real = curva("freio", clamp01((t - W.decolaram) / 0.9)), k = punch(f, at(W.metade), FPS, 1.16);
  const barra = (rot: string, frac: number, cor: string, val: string) => (
    <div style={{ display: "flex", alignItems: "center", gap: 22, marginTop: 26 }}>
      <div style={{ width: 190, textAlign: "right", fontFamily: MONT, fontWeight: 800, fontSize: 36, color: "#fff", textShadow: tinta(5) }}>{rot}</div>
      <div style={{ width: 470, height: 74, background: "rgba(20,18,23,.55)", border: `8px solid ${C.tinta}`, borderRadius: 18, overflow: "hidden" }}>
        <div style={{ width: `${frac * 100}%`, height: "100%", background: cor, borderRight: frac > 0 ? `6px solid ${C.tinta}` : undefined }} />
      </div>
      <div style={{ fontFamily: MONT, fontWeight: 800, fontSize: 34, color: cor, textShadow: tinta(5), width: 190 }}>{val}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", top: 220, left: 0, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", transform: `scale(${ent})` }}>
      {barra("PRECISAVA", 1, "#5fd068", "22.300 kg")}
      {t > W.decolaram - 0.2 ? barra("LEVOU", 0.45 * real, C.alerta, "~10.100 kg") : null}
      {f >= at(W.metade) ? <div style={{ marginTop: 30, fontFamily: MONT, fontWeight: 800, fontSize: 78, color: C.capacete, textShadow: tinta(9), transform: `scale(${k})` }}>MENOS DA METADE</div> : null}
    </div>
  );
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
export const Gimli: React.FC = () => {
  const f = useCurrentFrame(), id = shotAt(f).id;
  const props = getInputProps() as { mudo?: boolean; limpo?: boolean };
  const cena = (
    <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows
      gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.05, far: 4000 }}>
      <Inner />
    </ThreeCanvas>
  );
  if (props.limpo) return <AbsoluteFill style={{ background: "#cfe3f2" }}>{cena}</AbsoluteFill>;
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      {cena}
      {id === 1 ? <Gancho f={f} /> : null}
      {id === 2 ? <><Rotulo f={f} em={W.em1983} texto="1983" ate={W.libras - 0.2} /><Rotulo f={f} em={W.libras} texto={<><span style={{ color: C.alerta }}>LIBRAS</span> → <span style={{ color: "#5fd068" }}>QUILOS</span></>} tam={100} sub="o avião novo era todo em quilos" /></> : null}
      {id === 3 ? <Medidor f={f} /> : null}
      {id === 5 && f >= at(W.gimli) ? <Rotulo f={f} em={W.gimli} texto="GIMLI" sub="uma pista antiga ali perto" /> : null}
      <CTAPergunta f={f} inicio={SHOTS[8].a + F(3.4)} linhas={["QUEM SALVOU O VOO:", "O PILOTO OU A SORTE?"]} chips={["PILOTO", "SORTE"]}
        chipsEm={[W.piloto2, W.sorte]} dica="COMENTA O PORQUÊ"
        t={{ pergunta: W.quem, duvida: W.voo + 0.3, comenta: W.comenta, manda: W.porque, alvo: W.porque + 0.6, final: W.porque + 0.3 }} />
      <Legenda f={f} palavras={palavras as Palavra[]} />
      {props.mudo ? null : <Audio src={staticFile("gimli/voz.wav")} />}
    </AbsoluteFill>
  );
};
