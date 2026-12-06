import React from "react";
import { Composition, Still } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { VasaTeste, VASA_FRAMES } from "./videos/vasa-teste/Vasa";
import { Vasa001, VASA001_FRAMES } from "./videos/vasa/Vasa001";
import { Indiana, INDIANA_FRAMES } from "./videos/indiana/Indiana";
import { CapaIndiana } from "./videos/indiana/Capa";
import { Sonda, SONDA_FRAMES } from "./videos/sonda/Sonda";
import { Gimli, GIMLI_FRAMES } from "./videos/gimli/Gimli";
import { Eiffel006, EIFFEL_FRAMES } from "./videos/eiffel/Eiffel";
import { Torres1, TORRES1_FRAMES } from "./videos/torres/Torres";
import { Aviao008, AVIAO_FRAMES } from "./videos/aviao/Aviao";
import { Torres2, TORRES2_FRAMES } from "./videos/torres2/Torres2";
import { Bc1, Bc2, BC1_FRAMES, BC2_FRAMES } from "./videos/bc/Bc";
import { TransicoesDemo, TRANS_DEMO_FRAMES } from "./lib/Transicoes";
import { useCurrentFrame } from "remotion";
const Demo: React.FC = () => <TransicoesDemo f={useCurrentFrame()} />;
import { Avatar, LogoMarca, Capa, CapaYouTube, CapaCena } from "./marca/Marca";
import { FichaElenco, FichaExpressoes, FichaTransicoes, FichaMovimento, FichaPaletas, FichaCurvas } from "./biblioteca/Biblioteca";

export const RemotionRoot: React.FC = () => (
  <>
    {/* referência da skill cartoon-3d-short (não publicar) */}
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Indiana002" component={Indiana} durationInFrames={INDIANA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="TransicoesDemo" component={Demo} durationInFrames={TRANS_DEMO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BcParte1" component={Bc1} durationInFrames={BC1_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BcParte2" component={Bc2} durationInFrames={BC2_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Aviao008" component={Aviao008} durationInFrames={AVIAO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Torres007b" component={Torres2} durationInFrames={TORRES2_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Torres007a" component={Torres1} durationInFrames={TORRES1_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Eiffel006" component={Eiffel006} durationInFrames={EIFFEL_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Gimli004" component={Gimli} durationInFrames={GIMLI_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Sonda003" component={Sonda} durationInFrames={SONDA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Vasa001" component={Vasa001} durationInFrames={VASA001_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="VasaTeste" component={VasaTeste} durationInFrames={VASA_FRAMES} fps={30} width={1080} height={1920} />
    {/* marca do canal: npm run marca */}
    <Still id="marca-avatar" component={Avatar} width={1080} height={1080} />
    <Still id="marca-logo" component={LogoMarca} width={1600} height={600} />
    <Still id="marca-capa" component={Capa} width={1080} height={1920} />
    <Still id="capa-cena" component={CapaCena} width={1080} height={1920} />
    <Still id="capa-indiana" component={CapaIndiana} width={1080} height={1920} />
    <Still id="marca-youtube" component={CapaYouTube} width={2560} height={1440} />
    {/* biblioteca visual: npm run biblioteca */}
    <Still id="bib-elenco" component={FichaElenco} width={1200} height={2050} />
    <Still id="bib-expressoes" component={FichaExpressoes} width={1200} height={1700} />
    <Still id="bib-transicoes" component={FichaTransicoes} width={1200} height={1420} />
    <Still id="bib-ciclos" component={FichaMovimento} width={1200} height={1250} />
    <Still id="bib-paletas" component={FichaPaletas} width={1200} height={1700} />
    <Still id="bib-curvas" component={FichaCurvas} width={1200} height={1680} />
  </>
);
