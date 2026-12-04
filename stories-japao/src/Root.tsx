import React from "react";
import { Composition } from "remotion";
import { Story, StoryProps, duracao, FPS } from "./Story";
import v1 from "./v1.palavras.json";
import v2 from "./v2.palavras.json";
import v3 from "./v3.palavras.json";
import pinguim from "./pinguim-pts.json";

const palavras = { 1: v1, 2: v2, 3: v3 };
const trocas: Record<string, string> = { "Quixote": "Quijote", "Quixote?": "Quijote?" };

// Story 1 — takoyaki: menu → pedido → caixa → rua (chicote) → prova → nota → polvo → pergunta (enquete no app)
export const TAKOYAKI: StoryProps = {
  palavras, trocas,
  destaques: ["polvo", "número", "vendido", "bom", "experimentar", "8,5", "gostoso", "preferida", "vontade", "passariam", "meio"],
  segs: [
    { v: 1, a: 0.0, b: 4.85, z: 1.0 },
    { v: 1, a: 5.0, b: 9.45, z: 1.12, fy: 0.45 },
    { v: 1, a: 11.4, b: 16.1, z: 1.0, entra: "zoom", fy: 0.6 },
    { v: 2, a: 0.0, b: 2.15, z: 1.08, entra: "whip", lado: 1 },
    { v: 2, a: 5.6, b: 11.9, z: 1.0, fy: 0.3 },
    { v: 2, a: 12.0, b: 16.6, z: 1.14, fy: 0.3 },
    { v: 2, a: 18.1, b: 20.6, z: 1.0, entra: "whip", lado: -1 },
    { v: 1, a: 17.4, b: 21.95, z: 1.06, entra: "zoom" },
  ],
  efeitos: [
    { tipo: "gancho", ate: 2.6, linhas: ["BOLINHO DE POLVO", "NO JAPÃO"], destaque: "" },
    { tipo: "local", de: 2.9, ate: 6.0, texto: "OSAKA, JAPÃO" },
    { tipo: "punch", v: 1, t: 15.15, ate: 1.12, dur: 0.9 },
    { tipo: "selo", v: 2, t: 12.15, ate: 14.2, linhas: ["NOTA", "8,5"] },
    { tipo: "enquete", v: 1, t: 19.8 },
  ],
};

// Story 2 — roda-gigante: medo → vista (chicote) → Osaka x Rio → loja preferida → Don Quijote (anel no pinguim) → fecho
export const RODA: StoryProps = {
  palavras, trocas,
  destaques: ["medo", "alta", "prédios", "Osaka", "altíssimos", "Rio", "preferida", "Quijote", "pinguim", "azul", "tudo", "arrepender", "gastou", "alegre"],
  segs: [
    { v: 3, a: 0.1, b: 4.2, z: 1.0 },
    { v: 3, a: 4.2, b: 7.75, z: 1.12, fy: 0.35 },
    { v: 3, a: 10.0, b: 14.75, z: 1.0, entra: "whip", lado: 1 },
    { v: 3, a: 24.7, b: 30.4, z: 1.0, entra: "whip", lado: -1, fy: 0.35 },
    { v: 3, a: 30.4, b: 36.15, z: 1.12, fy: 0.35 },
    { v: 3, a: 38.1, b: 41.85, z: 1.0, entra: "zoom", fy: 0.35 },
    { v: 3, a: 49.7, b: 61.45, z: 1.0, entra: "whip", lado: 1 },
    { v: 3, a: 62.2, b: 69.4, z: 1.0, entra: "zoom", fy: 0.35 },
    { v: 3, a: 69.4, b: 79.3, z: 1.12, fy: 0.35 },
  ],
  efeitos: [
    { tipo: "gancho", ate: 2.8, linhas: ["RODA-GIGANTE", "NO MEIO DA CIDADE"], destaque: "" },
    { tipo: "local", de: 3.1, ate: 6.5, texto: "OSAKA, JAPÃO" },
    { tipo: "punch", v: 3, t: 34.0, ate: 1.1, dur: 1.6 },
    { tipo: "anel", v: 3, pontos: pinguim, rotulo: "O PINGUIM" },
    { tipo: "punch", v: 3, t: 73.7, ate: 1.1, dur: 1.4 },
  ],
};

// Story 3 — Osaka x Rio: abre na opinião (contradição), vista em chicote, volta pra ela, termina em enquete
export const OSAKA_RIO: StoryProps = {
  palavras, trocas,
  destaques: ["lindíssima", "Rio", "bonitas", "prédio", "prédios", "Osaka", "altíssimos", "diferente", "altos"],
  segs: [
    { v: 3, a: 14.6, b: 20.6, z: 1.0, fy: 0.35 },
    { v: 3, a: 21.3, b: 24.75, z: 1.12, fy: 0.35 },
    { v: 3, a: 10.0, b: 14.6, z: 1.0, entra: "whip", lado: 1 },
    { v: 3, a: 24.7, b: 30.4, z: 1.0, entra: "whip", lado: -1, fy: 0.35 },
    { v: 3, a: 30.4, b: 36.4, z: 1.12, fy: 0.35 },
  ],
  efeitos: [
    { tipo: "gancho", ate: 2.6, linhas: ["OSAKA", "PERDE PRO RIO?"], destaque: "" },
    { tipo: "local", de: 2.9, ate: 6.0, texto: "OSAKA, JAPÃO" },
    { tipo: "punch", v: 3, t: 19.05, ate: 1.12, dur: 1.2 },
    { tipo: "punch", v: 3, t: 34.0, ate: 1.1, dur: 1.6 },
    { tipo: "enquete", v: 3, t: 34.2 },
  ],
};

// Story 4 — takoyaki com gancho no resultado (teste A/B contra o story 1): nota 8,5 primeiro, depois o caminho
export const TAKOYAKI_NOTA: StoryProps = {
  palavras, trocas,
  destaques: ["polvo", "número", "vendido", "bom", "8,5", "gostoso", "preferida", "vontade", "passariam", "meio"],
  segs: [
    { v: 2, a: 11.95, b: 16.6, z: 1.1, fy: 0.3 },
    { v: 1, a: 0.0, b: 4.85, z: 1.0, entra: "whip", lado: 1 },
    { v: 1, a: 5.0, b: 9.45, z: 1.12, fy: 0.45 },
    { v: 1, a: 11.4, b: 16.1, z: 1.0, entra: "zoom", fy: 0.6 },
    { v: 2, a: 6.2, b: 11.9, z: 1.0, entra: "whip", lado: -1, fy: 0.3 },
    { v: 2, a: 18.1, b: 20.6, z: 1.08, fy: 0.4 },
    { v: 1, a: 17.4, b: 21.95, z: 1.06, entra: "zoom" },
  ],
  efeitos: [
    { tipo: "gancho", ate: 2.4, linhas: ["TAKOYAKI NO JAPÃO", "VALE A PENA?"], destaque: "" },
    { tipo: "selo", v: 2, t: 12.15, ate: 14.4, linhas: ["NOTA", "8,5"], topo: 600 },
    { tipo: "local", de: 5.0, ate: 8.0, texto: "OSAKA, JAPÃO" },
    { tipo: "punch", v: 1, t: 15.15, ate: 1.12, dur: 0.9 },
    { tipo: "enquete", v: 1, t: 19.8 },
  ],
};

// v2 com elementos gráficos: gancho em balão de mensagem, cartões-postais animados, figurinhas, estrelas, seta
export const OSAKA_RIO_2: StoryProps = {
  ...OSAKA_RIO,
  efeitos: [
    { tipo: "mensagem", ate: 2.8, nome: "pergunta do dia", texto: "Osaka perde pro Rio?", emoji: "🇯🇵🆚🇧🇷" },
    { tipo: "local", de: 3.0, ate: 6.0, texto: "OSAKA, JAPÃO" },
    { tipo: "cartao", v: 3, t: 18.95, dur: 3.3, qual: "rio", x: 540, y: 640, rot: -6 },
    { tipo: "fig", v: 3, t: 21.4, dur: 2.2, emoji: "🤔", x: 840, y: 520, tam: 200 },
    { tipo: "cartao", v: 3, t: 26.2, dur: 3.0, qual: "osaka", x: 540, y: 430, rot: 5 },
    { tipo: "seta", v: 3, t: 29.1, dur: 1.6, x: 870, y: 620, texto: "" },
    { tipo: "punch", v: 3, t: 19.05, ate: 1.12, dur: 1.2 },
    { tipo: "punch", v: 3, t: 34.0, ate: 1.1, dur: 1.6 },
    { tipo: "enquete", v: 3, t: 34.2 },
  ],
};
export const TAKOYAKI_NOTA_2: StoryProps = {
  ...TAKOYAKI_NOTA,
  efeitos: [
    { tipo: "mensagem", ate: 2.6, nome: "takoyaki no Japão", texto: "Vale a pena?", emoji: "🐙" },
    { tipo: "selo", v: 2, t: 12.15, ate: 14.4, linhas: ["NOTA", "8,5"], topo: 600 },
    { tipo: "estrelas", v: 2, t: 12.2, x: 865, y: 745 },
    { tipo: "local", de: 5.0, ate: 8.0, texto: "OSAKA, JAPÃO" },
    { tipo: "fig", v: 1, t: 3.9, dur: 0.95, emoji: "🐙", x: 840, y: 560, tam: 220 },
    { tipo: "fig", v: 1, t: 6.7, dur: 1.7, emoji: "🏆", x: 830, y: 520, tam: 200 },
    { tipo: "fig", v: 1, t: 15.1, dur: 1.0, emoji: "🤔", x: 830, y: 560, tam: 200 },
    { tipo: "punch", v: 1, t: 15.15, ate: 1.12, dur: 0.9 },
    { tipo: "fig", v: 2, t: 18.5, dur: 2.0, emoji: "🐙", x: 830, y: 520, tam: 220 },
    { tipo: "enquete", v: 1, t: 19.8 },
  ],
};

// Story final do takoyaki: ordem natural (apresenta o bolinho → pede → prova → nota → polvo → pergunta final)
export const TAKOYAKI_COMPLETO: StoryProps = {
  ...TAKOYAKI,
  efeitos: [
    { tipo: "mensagem", ate: 2.6, nome: "bolinho de polvo no Japão", texto: "Você teria coragem?", emoji: "🐙" },
    { tipo: "local", de: 2.9, ate: 6.0, texto: "OSAKA, JAPÃO" },
    { tipo: "fig", v: 1, t: 3.9, dur: 0.95, emoji: "🐙", x: 840, y: 560, tam: 220 },
    { tipo: "fig", v: 1, t: 6.7, dur: 1.7, emoji: "🏆", x: 830, y: 520, tam: 200 },
    { tipo: "fig", v: 1, t: 15.1, dur: 1.0, emoji: "🤔", x: 830, y: 560, tam: 200 },
    { tipo: "punch", v: 1, t: 15.15, ate: 1.12, dur: 0.9 },
    { tipo: "selo", v: 2, t: 12.15, ate: 14.4, linhas: ["NOTA", "8,5"], topo: 600 },
    { tipo: "estrelas", v: 2, t: 12.2, x: 865, y: 745 },
    { tipo: "fig", v: 2, t: 18.5, dur: 2.0, emoji: "🐙", x: 830, y: 520, tam: 220 },
    { tipo: "enquete", v: 1, t: 19.8 },
  ],
};

export const Root: React.FC = () => (
  <>
    <Composition id="Takoyaki" component={Story} durationInFrames={duracao(TAKOYAKI.segs)} fps={FPS} width={1080} height={1920} defaultProps={TAKOYAKI} />
    <Composition id="RodaGigante" component={Story} durationInFrames={duracao(RODA.segs)} fps={FPS} width={1080} height={1920} defaultProps={RODA} />
    <Composition id="OsakaRio" component={Story} durationInFrames={duracao(OSAKA_RIO.segs)} fps={FPS} width={1080} height={1920} defaultProps={OSAKA_RIO} />
    <Composition id="TakoyakiNota" component={Story} durationInFrames={duracao(TAKOYAKI_NOTA.segs)} fps={FPS} width={1080} height={1920} defaultProps={TAKOYAKI_NOTA} />
    <Composition id="OsakaRio2" component={Story} durationInFrames={duracao(OSAKA_RIO_2.segs)} fps={FPS} width={1080} height={1920} defaultProps={OSAKA_RIO_2} />
    <Composition id="TakoyakiNota2" component={Story} durationInFrames={duracao(TAKOYAKI_NOTA_2.segs)} fps={FPS} width={1080} height={1920} defaultProps={TAKOYAKI_NOTA_2} />
    <Composition id="TakoyakiCompleto" component={Story} durationInFrames={duracao(TAKOYAKI_COMPLETO.segs)} fps={FPS} width={1080} height={1920} defaultProps={TAKOYAKI_COMPLETO} />
  </>
);
