// 005 — Série "Plano Absurdo": o túnel do Banco Central (partes 1 e 2). 3D (world.ts + story.ts) + camadas 2D da
// referência 4 no nosso traço: rótulo-chave por batida, calendário, carimbos, mira, relógio, cartela de parte, barras,
// CTA e legenda. Sem cartelas de transição: trocas no corte e dentro do mundo.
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
import { TOTAL1, TOTAL2, W1, W2, SHOTS1, SHOTS2, F, shotOf, keyed } from "./story";
import { Legenda, CTAPergunta, estalo, at, tinta, C, MONT, Palavra } from "../../lib/overlays";
import { Calendario, Carimbo, Mira, Relogio, Cartela, Barras } from "../../lib/Elementos";
import { punch } from "../../lib/montagem";
import pal1 from "../../../public/bc1/palavras.json";
import pal2 from "../../../public/bc2/palavras.json";

export const BC1_FRAMES = TOTAL1;
export const BC2_FRAMES = TOTAL2;
const fwd = new THREE.Vector3();

type Modelos = { tunel?: THREE.Object3D; cofre?: THREE.Object3D; casa?: THREE.Object3D; cegonha?: THREE.Object3D };
const Inner: React.FC<{ parte: 1 | 2; glb: Modelos | null }> = ({ parte, glb }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => { const w = new World(); if (glb?.tunel) w.usarTunelGlb(glb.tunel); if (glb) w.usarModelos(glb); return w; }, [glb]);
  const fx = useMemo(() => {
    const bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.6, luminanceThreshold: 0.95, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
    const mip = bloom.mipmapBlurPass, setSize = mip.setSize.bind(mip);
    mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
    return { ink: new InkPass(scene, camera as THREE.PerspectiveCamera), lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }), bloom,
      tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day) };
  }, [camera, scene]);
  const cam = camera as THREE.PerspectiveCamera;
  const focus = world.update(f, parte, cam, scene);
  noInkFallback(world.root);
  cam.getWorldDirection(fwd);
  fx.lens.focus = Math.max(0.2, focus.clone().sub(cam.position).dot(fwd));
  const s = shotOf(parte === 1 ? SHOTS1 : SHOTS2, f);
  fx.lens.cInf = s.lugar === "tunel" ? 8 : s.lugar === "corte" || s.lugar === "rua" ? 3 : 10;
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

/** rótulo-chave no alto (a palavra da batida), some no fim do plano */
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
/** vinheta escura nas bordas (tensão), mais forte nos planos subterrâneos */
const Vinheta: React.FC<{ forte: boolean }> = ({ forte }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) ${forte ? 45 : 58}%, rgba(10,8,12,${forte ? 0.62 : 0.4}) 100%)`, pointerEvents: "none" }} />
);

const Parte1: React.FC<{ f: number }> = ({ f }) => {
  const s = shotOf(SHOTS1, f), id = s.id;
  return (
    <>
      {(id === "1a" || id === "1b") ? <div style={{ position: "absolute", top: 220, width: "100%", textAlign: "center", fontFamily: MONT, fontWeight: 800, lineHeight: 0.95 }}>
        <div style={{ fontSize: 108, color: C.capacete, textShadow: tinta(10), letterSpacing: -3, transform: `scale(${punch(f, at(W1.milhoes), 30, 1.12)})` }}>R$ 164 MILHÕES</div>
        <div style={{ fontSize: 66, color: "#fff", textShadow: tinta(7), opacity: f >= at(W1.sem) ? 1 : 0 }}>SEM PASSAR PELA PORTA</div>
      </div> : null}
      {id === "2" ? <Calendario f={f} em={at(W1.ano)} topo="ANO" numero="2005" sub="FORTALEZA" /> : null}
      {id === "3" ? <Rot f={f} em={W1.grama} ate={16.4} texto="O DISFARCE" sub="empresa de grama sintética" /> : null}
      {id === "5" ? <Carimbo f={f} em={at(W1.pa)} texto="LÁ DENTRO" y={330} /> : null}
      {id === "6" ? <Rot f={f} em={W1.oitenta} ate={26.9} texto="80 METROS" sub="por baixo da avenida" k={punch(f, at(W1.oitenta), 30, 1.1)} /> : null}
      {id === "7" ? <>
        <Carimbo f={f} em={at(W1.madeira)} texto="✓ MADEIRA" cor="#2f9e44" y={260} tam={70} giro={-6} />
        <Carimbo f={f} em={at(W1.luz)} texto="✓ LUZ" cor="#2f9e44" y={400} tam={70} giro={4} />
        <Carimbo f={f} em={at(W1.ar)} texto="✓ AR-CONDICIONADO" cor="#2f9e44" y={540} tam={64} giro={-4} />
      </> : null}
      {id === "8" ? <><Calendario f={f} em={at(W1.tres)} topo="ABRIL → AGOSTO" numero="3 MESES" escala={0.8} /><Carimbo f={f} em={at(W1.ninguem)} texto="NINGUÉM PERCEBEU" y={780} tam={72} /></> : null}
      {id === "9" ? <Rot f={f} em={W1.dificil} ate={37.2} texto="O MAIS DIFÍCIL" cor="#ffffff" /> : null}
      {id === "10" ? <><Rot f={f} em={W1.cofre} ate={42.7} texto="O COFRE" sub="concreto revestido de aço" /><Mira f={f} em={at(W1.cofre)} x={430} y={1010} r={150} /></> : null}
      {id === "11" ? <Rot f={f} em={W1.maior} ate={48.2} texto="O MAIOR FURTO" sub="da história do Brasil" /> : null}
      {id === "12" ? <Relogio f={f} em={at(W1.eles)} texto="1 FIM DE SEMANA" /> : null}
      {id === "13" ? <Cartela f={f} em={at(W1.parte)} parte="PARTE 2" sub="AMANHÃ" y={900} /> : null}
      <CTAPergunta f={f} inicio={F(53.8)} linhas={["VOCÊ TERIA PERCEBIDO", "O TÚNEL?"]} chips={["SIM", "NUNCA"]}
        chipsEm={[W1.tunel - 0.6, W1.tunel + 0.1]} dica="COMENTA AÍ"
        t={{ pergunta: W1.voce, duvida: W1.voce + 0.4, comenta: W1.tunel + 0.4, manda: W1.tunel + 0.5, alvo: W1.tunel + 0.9, final: W1.tunel + 0.7 }} />
    </>
  );
};

const Parte2: React.FC<{ f: number }> = ({ f }) => {
  const s = shotOf(SHOTS2, f), id = s.id;
  return (
    <>
      {id === "1" ? <Cartela f={f} em={0} parte="PARTE 2" sub="O FIM DE SEMANA" y={240} /> : null}
      {id === "2" ? <Rot f={f} em={W2.nove} ate={8.4} texto="9 HORAS" sub="carregando notas pelo túnel" k={punch(f, at(W2.nove), 30, 1.12)} /> : null}
      {id === "3" ? <Rot f={f} em={W2.milhoes} ate={11.9} texto="R$ 164 MILHÕES" tam={108} /> : null}
      {id === "4" ? <Calendario f={f} em={at(W2.segunda)} topo="SEGUNDA" numero="8/8" sub="2005" /> : null}
      {id === "5" ? <Carimbo f={f} em={at(W2.buraco)} texto="UM BURACO" y={300} /> : null}
      {id === "7" ? <Rot f={f} em={W2.absurda} ate={25.0} texto="O MAIS ABSURDO" cor="#ffffff" /> : null}
      {id === "8" ? <>
        <Carimbo f={f} em={at(W2.pm)} texto="POLÍCIA MILITAR" cor="#2b3550" y={240} tam={62} giro={-5} />
        <Carimbo f={f} em={at(W2.energia)} texto="COMPANHIA DE ENERGIA" cor="#2b3550" y={360} tam={56} giro={3} />
        <Carimbo f={f} em={at(W2.vigilancia)} texto="VIGILÂNCIA SANITÁRIA" cor="#2b3550" y={480} tam={56} giro={-3} />
        <Carimbo f={f} em={at(W2.ninguem)} texto="NINGUÉM VIU" y={700} tam={110} />
      </> : null}
      {id === "9" ? <Rot f={f} em={W2.digitais} ate={40.1} texto="DIGITAIS" sub="na própria casa" /> : null}
      {id === "10" ? <><Rot f={f} em={W2.dez} ate={W2.tres - 0.3} texto="10 CARROS" sub="comprados em dinheiro vivo" /><Rot f={f} em={W2.tres} ate={50.1} texto="R$ 3 MILHÕES" sub="em fundos falsos" k={punch(f, at(W2.tres), 30, 1.12)} /></> : null}
      {id === "11" ? <Carimbo f={f} em={at(W2.condenadas)} texto="119 CONDENADOS" y={320} tam={100} /> : null}
      {id === "12" ? <Barras f={f} em={at(W2.dinheiro)} itens={[{ rot: "LEVARAM", valor: "R$ 164 mi", frac: 1, cor: C.alerta }, { rot: "VOLTOU", valor: "~R$ 25 mi", frac: 0.15, cor: "#5fd068" }]} /> : null}
      {id === "13" ? <Rot f={f} em={W2.dedo} ate={62.3} texto="O DEDO NA PAREDE" cor="#ffffff" tam={96} /> : null}
      <CTAPergunta f={f} inicio={F(62.3)} linhas={["O QUE ENTREGOU", "O BANDO?"]} chips={["DIGITAIS", "DINHEIRO"]}
        chipsEm={[W2.digitais2, W2.dinheiro2]} dica="COMENTA O PORQUÊ"
        t={{ pergunta: W2.que, duvida: W2.que + 0.6, comenta: W2.comenta, manda: W2.porque, alvo: W2.porque + 0.6, final: W2.porque + 0.3 }} />
    </>
  );
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
const Serie: React.FC<{ parte: 1 | 2 }> = ({ parte }) => {
  const f = useCurrentFrame();
  const props = getInputProps() as { mudo?: boolean; limpo?: boolean };
  const s = shotOf(parte === 1 ? SHOTS1 : SHOTS2, f);
  // modelos do Blender (public/modelos/*.glb): túnel, cofre, casa + quarto, cegonha. {"codigo": true} volta aos cenários
  // feitos só por código. Os .glb carregam antes de montar o canvas (delayRender), senão o 1º quadro sai sem eles.
  const usarGlb = !(getInputProps() as { codigo?: boolean }).codigo;
  const [glb, setGlb] = useState<Modelos | null>(null);
  const [handle] = useState(() => (usarGlb ? delayRender("modelos glb") : null));
  useEffect(() => {
    if (!usarGlb || handle === null) return;
    const nomes = ["tunel", "cofre", "casa", "cegonha"] as const, loader = new GLTFLoader(), out: Modelos = {};
    Promise.all(nomes.map((n) => new Promise<void>((ok) => loader.load(staticFile(`modelos/${n}.glb`), (g) => { out[n] = g.scene; ok(); },
      undefined, (e) => { console.error(`${n}.glb`, e); ok(); }))))
      .then(() => { setGlb(out); continueRender(handle); });
  }, [usarGlb, handle]);
  const pronto = !usarGlb || glb !== null;
  const cena = !pronto ? null : (
    <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows
      gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.05, far: 2500 }}>
      <Inner parte={parte} glb={glb} />
    </ThreeCanvas>
  );
  if (props.limpo) return <AbsoluteFill style={{ background: "#141217" }}>{cena}</AbsoluteFill>;
  const subterraneo = s.lugar === "tunel" || s.lugar === "corte" || s.lugar === "cofre" || s.lugar === "quarto";
  return (
    <AbsoluteFill style={{ background: "#141217" }}>
      {cena}
      <Vinheta forte={subterraneo} />
      {parte === 1 ? <Parte1 f={f} /> : <Parte2 f={f} />}
      <Legenda f={f} palavras={(parte === 1 ? pal1 : pal2) as Palavra[]} />
      {props.mudo ? null : <Audio src={staticFile(parte === 1 ? "bc1/voz.wav" : "bc2/voz.wav")} />}
    </AbsoluteFill>
  );
};
export const Bc1: React.FC = () => <Serie parte={1} />;
export const Bc2: React.FC = () => <Serie parte={2} />;
void keyed;
