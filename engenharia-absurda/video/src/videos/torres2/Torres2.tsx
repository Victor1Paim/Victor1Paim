// 007 parte 2 — Torres Gêmeas: por que caíram mesmo assim. 3D (world.ts + story.ts; torres.glb + torres2.glb com AO
// e shape keys) + camadas 2D sóbrias. Tom sério: nada de impacto, nenhuma queda, nenhuma vítima.
import React, { useEffect, useMemo, useState } from "react";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, getInputProps, delayRender, continueRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, NoiseEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { World } from "./world";
import { InkPass, noInkFallback } from "./ink";
import { LensBlur } from "./lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "./grade";
import { TOTAL, W, SHOTS, F, shotOf } from "./story";
import { Legenda, CTAPergunta, estalo, at, tinta, C, MONT, Palavra } from "../../lib/overlays";
import { Relogio, Barras, Selo } from "../../lib/Elementos";
import { punch } from "../../lib/montagem";
import palavras from "../../../public/torres2/palavras.json";

export const TORRES2_FRAMES = TOTAL;
const fwd = new THREE.Vector3();

const Inner: React.FC<{ m1: THREE.Object3D; m2: THREE.Object3D }> = ({ m1, m2 }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => { const w = new World(); w.usarModelos(m1, m2); return w; }, [m1, m2]);
  const fx = useMemo(() => {
    const bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.6, luminanceThreshold: 0.9, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
    const mip = bloom.mipmapBlurPass, setSize = mip.setSize.bind(mip);
    mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
    const grao = new NoiseEffect({ blendFunction: BlendFunction.OVERLAY, premultiply: false }); grao.blendMode.opacity.value = 0.1;
    return { ink: new InkPass(scene, camera as THREE.PerspectiveCamera), lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }), bloom, grao,
      tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day) };
  }, [camera, scene]);
  const cam = camera as THREE.PerspectiveCamera;
  const focus = world.update(f, cam, scene);
  noInkFallback(world.root);
  cam.getWorldDirection(fwd);
  fx.lens.focus = Math.max(0.2, focus.clone().sub(cam.position).dot(fwd));
  const s = shotOf(SHOTS, f);
  fx.lens.cInf = s.lugar === "coluna" ? 6 : s.lugar === "cidade" ? 1.5 : 3;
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
        <primitive object={fx.grao} dispose={null} />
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
  const id = shotOf(SHOTS, f).id;
  return (
    <>
      {id === "1" ? <>
        <Rot f={f} em={0} ate={W.outra - 0.1} texto={<>AGUENTARAM<br />A BATIDA</>} cor="#ffffff" tam={100} />
        <Rot f={f} em={W.outra} ate={6.6} texto="FOI OUTRA COISA" k={punch(f, at(W.outra), 30, 1.06)} />
      </> : null}
      {id === "2" ? <>
        <Rot f={f} em={W.camada} ate={W.arrancou - 0.1} texto="CAMADA CONTRA FOGO" sub="cobrindo o aço" tam={84} />
        <Rot f={f} em={W.arrancou} ate={14.6} texto="ARRANCADA" k={punch(f, at(W.arrancou), 30, 1.06)} cor={C.alerta} />
      </> : null}
      {id === "3" ? <Rot f={f} em={W.varios} ate={19.0} texto="VÁRIOS ANDARES" sub="ao mesmo tempo" tam={96} /> : null}
      {id === "4" ? <Barras f={f} em={at(W.metade)} y={250} itens={[{ rot: "AÇO FRIO", valor: "100%", frac: 1, cor: "#7fd1ff" }, { rot: "A 600 °C", valor: "~50%", frac: 0.5, cor: "#ff7a1a" }]} /> : null}
      {id === "5" ? <>
        <Rot f={f} em={W.ceder} ate={W.puxaram - 0.1} texto="OS PISOS CEDEM" tam={96} />
        <Rot f={f} em={W.puxaram} ate={30.3} texto={<>E PUXAM A<br />FACHADA</>} k={punch(f, at(W.puxaram), 30, 1.06)} tam={96} />
      </> : null}
      {id === "7" ? <>
        {f < F(W.norte - 0.15) ? <>
          <Rot f={f} em={W.sul - 0.1} ate={W.norte - 0.15} texto="TORRE SUL" cor="#ffffff" tam={84} top={520} />
          <Relogio f={f} em={at(W.m56)} texto="56 MIN" y={880} />
        </> : <>
          <Rot f={f} em={W.norte - 0.1} ate={41.3} texto="TORRE NORTE" cor="#ffffff" tam={84} top={520} />
          <Relogio f={f} em={at(W.m102)} texto="102 MIN" y={880} />
        </>}
      </> : null}
      {id === "9" ? <Rot f={f} em={W.regras} ate={W.escada - 0.1} texto="AS REGRAS MUDARAM" tam={92} /> : null}
      {id === "10" && f < F(62.2) ? <>
        <Rot f={f} em={W.aguentaram2} ate={W.fogo2 - 0.1} texto={<>AGUENTARAM<br />O AVIÃO</>} cor="#ffffff" tam={100} />
        <Rot f={f} em={W.fogo2} ate={62.2} texto="O FOGO DERRUBOU" k={punch(f, at(W.fogo2), 30, 1.06)} cor={C.alerta} tam={96} />
      </> : null}
      <CTAPergunta f={f} inicio={F(62.25)} linhas={["O QUE MAIS TE", "SURPREENDEU?"]} chips={["O IMPACTO", "O FOGO"]}
        chipsEm={[W.impacto - 0.3, W.fogo3 - 0.2]} dica="COMENTA O PORQUÊ"
        t={{ pergunta: 62.3, duvida: W.surpreendeu, comenta: W.comenta, manda: W.comenta + 0.1, alvo: W.comenta + 0.6, final: W.comenta + 0.3 }} />
    </>
  );
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
const carregar = (url: string) => new Promise<THREE.Object3D>((ok, erro) => new GLTFLoader().load(staticFile(url), (g) => ok(g.scene), undefined, erro));

export const Torres2: React.FC = () => {
  const f = useCurrentFrame();
  const props = getInputProps() as { mudo?: boolean; limpo?: boolean };
  const [modelos, setModelos] = useState<[THREE.Object3D, THREE.Object3D] | null>(null);
  const [handle] = useState(() => delayRender("torres.glb + torres2.glb"));
  useEffect(() => {
    Promise.all([carregar("modelos/torres.glb"), carregar("modelos/torres2.glb")])
      .then((m) => { setModelos(m); continueRender(handle); })
      .catch((e) => { console.error("modelos", e); continueRender(handle); });
  }, [handle]);
  const cena = !modelos ? null : (
    <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows
      gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.5, far: 9000 }}>
      <Inner m1={modelos[0]} m2={modelos[1]} />
    </ThreeCanvas>
  );
  if (props.limpo) return <AbsoluteFill style={{ background: "#141217" }}>{cena}</AbsoluteFill>;
  return (
    <AbsoluteFill style={{ background: "#141217" }}>
      {cena}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 55%, rgba(10,8,12,.45) 100%)", pointerEvents: "none" }} />
      <Camadas f={f} />
      {f < F(62.2) ? <Selo texto="PARTE 2/2" /> : null}
      <Legenda f={f} palavras={palavras as Palavra[]} />
      {props.mudo ? null : <Audio src={staticFile("torres2/voz.wav")} />}
    </AbsoluteFill>
  );
};
