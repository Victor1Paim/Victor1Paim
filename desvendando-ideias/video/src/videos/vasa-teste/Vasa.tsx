// Vasa — teste de 15 s. Um mundo three.js posado por quadro (world.ts + story.ts) e a cadeia de pós do template:
// contorno (passe próprio) -> desfoque de lente -> bloom só em emissivos -> tone map NEUTRAL -> grade. MSAA 4.
// Por cima: legenda de uma palavra (Montserrat ExtraBold, branca, sombra) e a voz tratada (public/vasa-teste/voz.wav).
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
import { TOTAL, FLASH_AT, FPS, dofAt, shotAt } from "./story";
import palavras from "../../../public/vasa-teste/palavras.json";

export const VASA_FRAMES = TOTAL;
loadFont({ family: "Montserrat", url: staticFile("fonts/Montserrat-ExtraBold.woff2"), weight: "800" });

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

type Palavra = { w: string; a: number; b: number };
const PAL = (palavras as Palavra[]).map((p, i) => ({ ...p, a: i === 0 ? Math.max(p.a, 0.3) : p.a }));
/** legenda de uma palavra: entra 1 q antes do início da fala, fica até a próxima (no máximo 0,35 s além do fim) */
const Legenda: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  let cur: (Palavra & { k: number }) | null = null;
  PAL.forEach((p, k) => { const fim = Math.min(PAL[k + 1]?.a ?? p.b + 0.35, p.b + 0.35); if (t >= p.a - 1 / FPS && t < fim) cur = { ...p, k }; });
  if (!cur) return null;
  const c = cur as Palavra & { k: number }, age = f - Math.round((c.a - 1 / FPS) * FPS);
  const pop = age < 3 ? [0.86, 1.06, 1.0][age] : 1; // estalo de 3 quadros
  const txt = c.w.replace(/[.,!?]$/, "");
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", top: "61%" }}>
      <div style={{ fontFamily: "Montserrat", fontWeight: 800, fontSize: 92, color: "#ffffff", letterSpacing: -1, transform: `scale(${pop})`,
        textShadow: "0 5px 0 rgba(0,0,0,.55), 0 0 18px rgba(0,0,0,.45), 0 2px 3px rgba(0,0,0,.6)", WebkitTextStroke: "2px rgba(0,0,0,.25)" }}>{txt}</div>
    </AbsoluteFill>
  );
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
export const VasaTeste: React.FC = () => {
  const f = useCurrentFrame();
  const flash = f >= FLASH_AT && f < FLASH_AT + 4 ? [0.9, 0.6, 0.3, 0.1][f - FLASH_AT] : 0;
  const semAudio = (getInputProps() as { mudo?: boolean }).mudo;
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows
        gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.2, far: 1500 }}>
        <Inner />
      </ThreeCanvas>
      {flash > 0 && <AbsoluteFill style={{ background: "#ffffff", opacity: flash }} />}
      <Legenda />
      {semAudio ? null : <Audio src={staticFile("vasa-teste/voz.wav")} />}
    </AbsoluteFill>
  );
};
