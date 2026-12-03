import React from "react";
import { Composition, Still } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { VasaTeste, VASA_FRAMES } from "./videos/vasa-teste/Vasa";
import { FichaElenco, FichaExpressoes, FichaTransicoes, FichaMovimento, FichaPaletas, FichaCurvas } from "./biblioteca/Biblioteca";

export const RemotionRoot: React.FC = () => (
  <>
    {/* referência da skill cartoon-3d-short (não publicar) */}
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="VasaTeste" component={VasaTeste} durationInFrames={VASA_FRAMES} fps={30} width={1080} height={1920} />
    {/* biblioteca visual: npm run biblioteca */}
    <Still id="bib-elenco" component={FichaElenco} width={1200} height={1500} />
    <Still id="bib-expressoes" component={FichaExpressoes} width={1200} height={1700} />
    <Still id="bib-transicoes" component={FichaTransicoes} width={1200} height={1420} />
    <Still id="bib-ciclos" component={FichaMovimento} width={1200} height={1250} />
    <Still id="bib-paletas" component={FichaPaletas} width={1200} height={1700} />
    <Still id="bib-curvas" component={FichaCurvas} width={1200} height={1680} />
  </>
);
