// 003 — A sonda perdida por uma unidade (66,6 s). 3D (world.ts + story.ts) + camadas 2D: texto do gancho, 1999, ×4,45,
// rótulos das rotas, inserto do GPS (entra por máscara), régua de altitude, régua da escola (match cut com a linha
// reta do monitor), CTA curto e legenda. Voz: public/sonda/voz.wav. Sem flash.
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame, getInputProps, useVideoConfig } from "remotion";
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
import { Planta, Mascote } from "../../marca/Marca";
import { Borrao } from "../../lib/Borrao";
import { punch } from "../../lib/montagem";
import { curva } from "../../lib/curvas";
import palavras from "../../../public/sonda/palavras.json";

export const SONDA_FRAMES = TOTAL;
const fwd = new THREE.Vector3();
const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const world = useMemo(() => new World(), []);
  const fx = useMemo(() => {
    const bloom = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.7, luminanceThreshold: 0.9, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.65 });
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

/** rótulo grande em estalo na palavra (k extra = punch-in) */
const Rotulo: React.FC<{ f: number; em: number; texto: string; sub?: string; cor?: string; top?: number; tam?: number; k?: number }> = ({ f, em, texto, sub, cor = C.capacete, top = 250, tam = 150, k = 1 }) => {
  const e = estalo(f, at(em));
  if (!e) return null;
  return (
    <div style={{ position: "absolute", top, width: "100%", textAlign: "center", fontFamily: MONT, fontWeight: 800, transform: `scale(${e * k})` }}>
      <div style={{ fontSize: tam, color: cor, textShadow: tinta(11), letterSpacing: -3, lineHeight: 0.95 }}>{texto}</div>
      {sub ? <div style={{ fontSize: 56, color: "#ffffff", textShadow: tinta(6) }}>{sub}</div> : null}
    </div>
  );
};

/** plano 1: texto do 1º quadro (o gancho nomeia o absurdo) */
const Gancho: React.FC<{ f: number }> = ({ f }) => (
  <div style={{ position: "absolute", top: 230, width: "100%", textAlign: "center", fontFamily: MONT, fontWeight: 800, lineHeight: 0.95, opacity: f < F(6.5) ? 1 : clamp01((F(6.9) - f) / 12) }}>
    <div style={{ fontSize: 96, color: "#ffffff", textShadow: tinta(8) }}>PERDIDA POR</div>
    <div style={{ display: "inline-block", fontSize: 104, color: C.tinta, background: C.capacete, padding: "4px 26px 10px", marginTop: 16, transform: "rotate(-3deg)", border: `6px solid ${C.tinta}`, boxShadow: `0 10px 0 ${C.tinta}` }}>UMA UNIDADE</div>
  </div>
);

/** plano 6: legenda das duas rotas */
const Rotas: React.FC<{ f: number }> = ({ f }) => {
  const a = estalo(f, F(23.7)), b = estalo(f, at(W.erro));
  const chip = (txt: string, cor: string, k: number, top: number, left: number, tracejado = false) => k ? (
    <div style={{ position: "absolute", top, left, transform: `scale(${k})`, display: "flex", alignItems: "center", gap: 16, fontFamily: MONT, fontWeight: 800, fontSize: 50, color: "#ffffff", textShadow: tinta(6) }}>
      <svg width={90} height={20}><line x1={4} y1={10} x2={86} y2={10} stroke={C.tinta} strokeWidth={16} strokeLinecap="round" /><line x1={4} y1={10} x2={86} y2={10} stroke={cor} strokeWidth={9} strokeLinecap="round" strokeDasharray={tracejado ? "14 10" : undefined} /></svg>{txt}
    </div>
  ) : null;
  return <AbsoluteFill>{chip("rota planejada", "#ffd36a", a, 220, 120, true)}{chip("rota real", "#ff5a4f", b, 300, 120)}</AbsoluteFill>;
};

/** plano 8: o GPS em milhas — entra por uma máscara circular que cresce do centro */
const GPS: React.FC<{ f: number }> = ({ f }) => {
  const s = SHOTS[7], t = f / FPS;
  const abre = curva("freio", clamp01((f - s.a) / 12)), sai = curva("in", clamp01((f - (s.b - 8)) / 8));
  const raio = 1200 * abre * (1 - sai);
  // carrinho: anda pela estrada de placa em placa; cada curva desvia um pouco; termina na cidade errada
  const u = clamp01((t - (W.gps - 0.3)) / (W.cidade + 0.4 - (W.gps - 0.3)));
  const pts: [number, number][] = [[540, 1640], [540, 1380], [600, 1160], [690, 960], [800, 780], [900, 620]];
  const seg = Math.min(pts.length - 2, Math.floor(u * (pts.length - 1))), k = u * (pts.length - 1) - seg;
  const [x, y] = [pts[seg][0] + (pts[seg + 1][0] - pts[seg][0]) * k, pts[seg][1] + (pts[seg + 1][1] - pts[seg][1]) * k];
  const errada = estalo(f, at(W.cidade));
  return (
    <AbsoluteFill style={{ clipPath: `circle(${raio}px at 540px 960px)` }}>
      <Planta w={1080} h={1920} torre={false} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <path d="M540 1900 L540 1380 Q540 1200 380 1000 Q260 840 300 560" fill="none" stroke="#ffffff" strokeOpacity={0.5} strokeWidth={70} strokeDasharray="1 0" />
        <path d="M540 1380 Q540 1200 380 1000 Q260 840 300 560" fill="none" stroke="#ffd36a" strokeWidth={10} strokeDasharray="26 18" />
        <path d={`M ${pts.map((p) => p.join(" ")).join(" L ")}`} fill="none" stroke={C.tinta} strokeWidth={70} strokeLinejoin="round" />
        <path d={`M ${pts.map((p) => p.join(" ")).join(" L ")}`} fill="none" stroke="#8a8f99" strokeWidth={56} strokeLinejoin="round" />
        {/* cidade certa (tracejada) e cidade errada */}
        <g transform="translate(300 520)"><rect x={-90} y={-120} width={180} height={120} fill="#5fd068" stroke={C.tinta} strokeWidth={8} /><text x={0} y={-40} textAnchor="middle" fontFamily={MONT} fontWeight={800} fontSize={40} fill="#ffffff" stroke={C.tinta} strokeWidth={6} paintOrder="stroke">CERTA</text></g>
        <g transform="translate(900 580)" opacity={errada ? 1 : 0.35}><rect x={-100} y={-130} width={200} height={130} fill={C.alerta} stroke={C.tinta} strokeWidth={8} /><text x={0} y={-45} textAnchor="middle" fontFamily={MONT} fontWeight={800} fontSize={40} fill="#ffffff" stroke={C.tinta} strokeWidth={6} paintOrder="stroke">ERRADA</text></g>
        {/* placas: "mi" lidas como "km" */}
        {[[660, 1260], [760, 960], [880, 760]].map(([px, py], i) => (
          <g key={i} transform={`translate(${px} ${py})`} opacity={estalo(f, at(W.milhas) + i * 20)}><rect x={-70} y={-110} width={140} height={84} rx={10} fill="#2f6f4f" stroke={C.tinta} strokeWidth={7} /><text x={0} y={-52} textAnchor="middle" fontFamily={MONT} fontWeight={800} fontSize={46} fill="#ffffff">{["5 mi", "3 mi", "1 mi"][i]}</text><rect x={-6} y={-26} width={12} height={40} fill={C.tinta} /></g>
        ))}
        {/* o carrinho */}
        <g transform={`translate(${x} ${y})`}><rect x={-46} y={-80} width={92} height={150} rx={22} fill={C.capacete} stroke={C.tinta} strokeWidth={8} /><rect x={-34} y={-58} width={68} height={40} rx={8} fill="#bcd3ec" stroke={C.tinta} strokeWidth={6} /></g>
      </svg>
      <div style={{ position: "absolute", top: 200, width: "100%", textAlign: "center", fontFamily: MONT, fontWeight: 800, fontSize: 72, color: "#ffffff", textShadow: tinta(7), transform: `scale(${estalo(f, at(W.milhas))})` }}>
        <span style={{ color: C.capacete }}>MILHAS</span> ≠ <span style={{ color: "#5fd068" }}>QUILÔMETROS</span>
      </div>
      {t > W.cidade - 0.3 ? <div style={{ position: "absolute", left: 640, top: 380, width: 420 }}><Mascote w={420} h={520} expr="shock" janela={[60, 90, 480]} /></div> : null}
    </AbsoluteFill>
  );
};

/** plano 9: régua de altitude à esquerda (150 → 80 → 57 km) */
const Altitude: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS, y = (km: number) => 1500 - (km / 160) * 1100;
  const k = curva("freio", clamp01((t - (W.chegada - 0.3)) / (W.cinquenta + 0.2 - (W.chegada - 0.3))));
  const km = 150 - (150 - 57) * k, ent = estalo(f, F(43.75));
  const p57 = punch(f, at(W.cinquenta), FPS, 1.22), m80 = estalo(f, at(W.minimo));
  return (
    <AbsoluteFill style={{ opacity: ent ? 1 : 0 }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <line x1={150} y1={y(160)} x2={150} y2={y(0)} stroke={C.tinta} strokeWidth={18} />
        <line x1={150} y1={y(160)} x2={150} y2={y(0)} stroke="#ffffff" strokeWidth={8} />
        {[150, 100, 50, 0].map((v) => <g key={v}><line x1={130} x2={170} y1={y(v)} y2={y(v)} stroke="#ffffff" strokeWidth={6} /><text x={190} y={y(v) + 16} fontFamily={MONT} fontWeight={800} fontSize={44} fill="#ffffff" stroke={C.tinta} strokeWidth={6} paintOrder="stroke">{v} km</text></g>)}
        {m80 ? <g><line x1={110} x2={980} y1={y(80)} y2={y(80)} stroke={C.alerta} strokeWidth={8} strokeDasharray="26 16" /><text x={600} y={y(80) - 18} fontFamily={MONT} fontWeight={800} fontSize={46} fill={C.alerta} stroke={C.tinta} strokeWidth={7} paintOrder="stroke">mínimo: 80 km</text></g> : null}
        <circle cx={150} cy={y(km)} r={26} fill={C.capacete} stroke={C.tinta} strokeWidth={8} />
      </svg>
      {f >= at(W.cinquenta) ? <div style={{ position: "absolute", left: 200, top: y(57) - 90, fontFamily: MONT, fontWeight: 800, fontSize: 130, color: C.capacete, textShadow: tinta(10), transform: `scale(${p57})`, transformOrigin: "0 50%" }}>57 km</div> : null}
    </AbsoluteFill>
  );
};

/** plano 12: a régua da escola (match cut: a borda da régua nasce da linha reta do monitor, na mesma altura) */
const Regua: React.FC<{ f: number }> = ({ f }) => {
  const s = SHOTS[11], t = f / FPS;
  const vira = curva("freio", clamp01((f - s.a) / 10));    // a linha reta engrossa e vira a régua
  const r125 = estalo(f, at(W.cento)), conv = estalo(f, at(W.conversao)), sai = curva("in", clamp01((f - (s.b - 7)) / 7));
  const ry = 960, h = 30 + 170 * vira;
  return (
    <AbsoluteFill style={{ background: "#0b1a12", opacity: 1 - sai }}>
      <AbsoluteFill style={{ opacity: vira }}><Planta w={1080} h={1920} torre={false} /></AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <rect x={40} y={ry - h / 2} width={1000} height={h} rx={14} fill={vira > 0.5 ? "#f2d98a" : "#5dff9a"} stroke={C.tinta} strokeWidth={8 * vira} />
        {vira > 0.6 ? Array.from({ length: 41 }, (_, i) => <line key={i} x1={60 + i * 24} x2={60 + i * 24} y1={ry - h / 2} y2={ry - h / 2 + (i % 5 ? 34 : i % 10 ? 52 : 70)} stroke={C.tinta} strokeWidth={5} />) : null}
        {vira > 0.6 ? [0, 5, 10, 15, 20].map((n) => <text key={n} x={60 + n * 48} y={ry + 50} textAnchor="middle" fontFamily={MONT} fontWeight={800} fontSize={36} fill={C.tinta}>{n}</text>) : null}
      </svg>
      {r125 ? <div style={{ position: "absolute", top: 300, width: "100%", textAlign: "center", fontFamily: MONT, fontWeight: 800, transform: `scale(${r125})` }}>
        <div style={{ fontSize: 132, color: C.capacete, textShadow: tinta(10), letterSpacing: -3 }}>US$ 125 MI</div>
        <div style={{ fontSize: 52, color: "#ffffff", textShadow: tinta(6) }}>só a sonda</div>
      </div> : null}
      {conv ? <div style={{ position: "absolute", top: 600, width: "100%", textAlign: "center", fontFamily: MONT, fontWeight: 800, fontSize: 104, color: "#ffffff", textShadow: tinta(9), transform: `scale(${conv * (t > W.regua - 0.1 ? punch(f, at(W.regua), FPS, 1.12) : 1)})` }}>1 lbf = <span style={{ color: C.capacete }}>4,45 N</span></div> : null}
    </AbsoluteFill>
  );
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
export const Sonda: React.FC = () => {
  const f = useCurrentFrame(), id = shotAt(f).id;
  const props = getInputProps() as { mudo?: boolean; limpo?: boolean };
  const fw = F(14.45), borrao = f >= fw - 6 && f < fw + 6 ? 70 * (f < fw ? ((f - (fw - 6)) / 6) ** 2 : (1 - (f - fw) / 6) ** 2) : 0;
  const p445 = punch(f, at(W.quatro), FPS, 1.2);
  const cena = (
    <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows
      gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }} camera={{ fov: 40, near: 0.05, far: 9000 }}>
      <Inner />
    </ThreeCanvas>
  );
  if (props.limpo) return <AbsoluteFill style={{ background: "#05060f" }}>{cena}</AbsoluteFill>;
  return (
    <AbsoluteFill style={{ background: "#05060f" }}>
      <Borrao px={borrao}>{id === 12 ? null : cena}</Borrao>
      {id === 1 ? <Gancho f={f} /> : null}
      {id === 2 ? <Rotulo f={f} em={W.em1999} texto="1999" sub="duas equipes, uma rota" /> : null}
      {id === 5 ? <Rotulo f={f} em={W.quatro} texto="×4,45" sub="mais forte do que o previsto" k={p445} top={220} tam={170} /> : null}
      {id === 6 ? <Rotas f={f} /> : null}
      {id === 8 ? <GPS f={f} /> : null}
      {id === 9 ? <Altitude f={f} /> : null}
      {id === 12 ? <Regua f={f} /> : null}
      <CTAPergunta f={f} inicio={SHOTS[12].a} linhas={["ERRO DE CONTA", "OU FALTOU CONFERIR?"]} chips={["CONTA", "CONFERIR"]}
        chipsEm={[W.conta, W.conferiu]} dica="COMENTA O PORQUÊ"
        t={{ pergunta: W.foi, duvida: W.foi + 0.5, comenta: W.comenta, manda: W.porque, alvo: W.porque + 0.6, final: W.porque + 0.3 }} />
      <Legenda f={f} palavras={palavras as Palavra[]} />
      {props.mudo ? null : <Audio src={staticFile("sonda/voz.wav")} />}
    </AbsoluteFill>
  );
};
