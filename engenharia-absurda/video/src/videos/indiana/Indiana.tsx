// 002 — O prédio que andou (70,3 s). 3D (world.ts + story.ts) + camadas 2D: telefones cortados, números do
// trajeto, inserto mesa e copo, CTA, legenda e flash. Voz: public/indiana/voz.wav.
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
import { TOTAL, FLASHES, FPS, W, SHOTS, dofAt, shotAt, clamp01 } from "./story";
import { Legenda, Flash, CTAPergunta, Inserto, estalo, at, tinta, C, MONT, Palavra } from "../../lib/overlays";
import { Mascote } from "../../marca/Marca";
import palavras from "../../../public/indiana/palavras.json";

export const INDIANA_FRAMES = TOTAL;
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

/** rótulo grande no terço de cima, entra em estalo na palavra */
const Rotulo: React.FC<{ f: number; em: number; texto: string; sub?: string; cor?: string; top?: number }> = ({ f, em, texto, sub, cor = C.capacete, top = 250 }) => {
  const k = estalo(f, at(em));
  if (!k) return null;
  return (
    <div style={{ position: "absolute", top, width: "100%", textAlign: "center", fontFamily: MONT, fontWeight: 800, transform: `scale(${k})` }}>
      <div style={{ fontSize: 150, color: cor, textShadow: tinta(11), letterSpacing: -3 }}>{texto}</div>
      {sub ? <div style={{ fontSize: 56, color: "#ffffff", textShadow: tinta(6) }}>{sub}</div> : null}
    </div>
  );
};

/** plano 3: telefones da cidade ficando mudos */
const Telefones: React.FC<{ f: number }> = ({ f }) => {
  const tempos = [W.cortaria, W.cortaria + 0.25, W.telefone, W.telefone + 0.25, W.inteira - 0.2, W.inteira];
  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", top: 180, width: "100%", display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 40, padding: "0 120px" }}>
        {tempos.map((tm, i) => {
          const k = estalo(f, at(tm) - 6), x = estalo(f, at(tm));
          return (
            <svg key={i} width={200} height={200} viewBox="0 0 100 100" style={{ transform: `scale(${k})`, opacity: k ? 1 : 0 }}>
              <circle cx={50} cy={50} r={44} fill="#ffffff" stroke={C.tinta} strokeWidth={6} />
              <path d="M28 40 Q50 22 72 40 L66 50 L58 46 L58 40 Q50 36 42 40 L42 46 L34 50 Z M36 52 H64 L70 76 H30 Z" fill={C.tinta} />
              {x ? <path d="M18 18 L82 82 M82 18 L18 82" stroke={C.alerta} strokeWidth={12} strokeLinecap="round" /> : null}
            </svg>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** plano 9: a analogia — empurrar a mesa com o copo cheio, devagar, sem derramar */
const MesaCopo: React.FC<{ f: number }> = ({ f }) => {
  const s = SHOTS[8], t = f / FPS;
  const ent = clamp01((t - W.mesa) / 0.4), anda = Math.max(0, t - (W.mesa + 0.3)) * 26;
  const ok = estalo(f, at(W.derrama));
  const ondinha = t > W.tranco - 0.2 && t < W.tranco + 0.6 ? 6 * Math.sin(t * 30) * (1 - (t - (W.tranco - 0.2)) / 0.8) : 0;
  return (
    <Inserto f={f} inicio={s.a}>
      <div style={{ position: "absolute", left: 60 + anda, top: 520, width: 420, height: 700, opacity: ent }}>
        <Mascote w={420} h={700} expr={t > W.derrama ? "grin" : t > W.tranco - 0.3 ? "nervous" : "smile"} janela={[0, 0, 600]} opts={{ wave: 0.2 }} />
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", left: anda, opacity: ent }}>
        <rect x={430} y={940} width={460} height={34} rx={6} fill="#a8652e" stroke={C.tinta} strokeWidth={8} />
        {[450, 850].map((x) => <rect key={x} x={x} y={970} width={24} height={250} fill="#8a5124" stroke={C.tinta} strokeWidth={7} />)}
        <path d="M600 760 L612 940 L708 940 L720 760 Z" fill="#dff4ff" fillOpacity={0.7} stroke={C.tinta} strokeWidth={8} strokeLinejoin="round" />
        <path d={`M604 ${800 + ondinha} Q660 ${790 - ondinha} 716 ${800 + ondinha} L708 936 L612 936 Z`} fill="#4aa8e0" />
      </svg>
      {ok ? <svg width={1080} height={1920} style={{ position: "absolute", transform: `scale(${ok})`, transformOrigin: "820px 520px" }}><circle cx={820} cy={520} r={90} fill="#5fd068" stroke={C.tinta} strokeWidth={10} /><path d="M775 520 L808 555 L868 485" stroke="#ffffff" strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg> : null}
    </Inserto>
  );
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
export const Indiana: React.FC = () => {
  const f = useCurrentFrame(), id = shotAt(f).id;
  const semAudio = (getInputProps() as { mudo?: boolean }).mudo;
  const limpo = (getInputProps() as { limpo?: boolean }).limpo; // quadro para capa: só a cena 3D
  if (limpo) return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows
        gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.05, far: 1500 }}>
        <Inner />
      </ThreeCanvas>
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{ background: "#cfe3f2" }}>
      {true ? (
        <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows
          gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.05, far: 1500 }}>
          <Inner />
        </ThreeCanvas>
      ) : null}
      {id === 3 ? <Telefones f={f} /> : null}
      {id === 5 ? <>{f < at(W.giraram) ? <Rotulo f={f} em={W.toneladas} texto="11.000 t" sub="sobre rolos de aço" /> : null}{f >= at(W.sul) ? <Rotulo f={f} em={W.sul} texto="↓ SUL" top={1350} cor="#ffffff" /> : null}{f >= at(W.graus) ? <Rotulo f={f} em={W.graus} texto="90°" top={250} /> : null}</> : null}
      {id === 6 ? <><Rotulo f={f} em={W.lado} texto="30 m" sub="pro lado" />{f >= at(W.quarenta) ? <Rotulo f={f} em={W.quarenta} texto="40 cm/h" top={1350} cor="#ffffff" /> : null}</> : null}
      {id === 9 ? <MesaCopo f={f} /> : null}
      {id === 10 ? <Rotulo f={f} em={W.mes} texto="1 mês" sub="e nenhuma ligação caiu" /> : null}
      <CTAPergunta f={f} inicio={SHOTS[11].a} linhas={["MUDAR DE LUGAR", "OU FAZER OUTRO?"]} chips={["MUDAR", "FAZER OUTRO"]}
        chipsEm={[W.lugar2, W.outro]} dica="COMENTA O PORQUÊ"
        t={{ pergunta: W.voce, duvida: W.voce + 0.6, comenta: W.comenta, manda: W.porque, alvo: W.porque + 0.6, final: W.porque + 0.3 }} />
      <Flash f={f} em={FLASHES} />
      <Legenda f={f} palavras={palavras as Palavra[]} />
      {semAudio ? null : <Audio src={staticFile("indiana/voz.wav")} />}
    </AbsoluteFill>
  );
};
