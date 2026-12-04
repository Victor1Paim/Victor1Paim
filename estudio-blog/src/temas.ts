// Temas visuais. "limpo" é o padrão do estúdio (blogueiros: viagem, comida, lifestyle): tipografia leve,
// caixa normal, sombra suave, entrada sem quique, transições mais discretas. "energetico" é o visual dos
// stories do Japão (caixa alta, Montserrat ExtraBold, pop com quique) para quem quer algo mais "reels".
export type Tema = {
  fonte: string; peso: number; caixaAlta: boolean;
  tamLegenda: number; topoLegenda: number; maxPalavras: number;
  sombra: string; destaque: string; tinta: string; chip: string;
  pop: number[]; // escala da legenda nos primeiros quadros
  sobe: number;  // px que a legenda sobe ao entrar
  whipBorrao: number; whipDx: number; pushIn: number;
};

export const TEMAS: Record<string, Tema> = {
  limpo: {
    fonte: "Inter", peso: 700, caixaAlta: false,
    tamLegenda: 64, topoLegenda: 1210, maxPalavras: 4,
    sombra: "0 2px 14px rgba(0,0,0,.55), 0 1px 3px rgba(0,0,0,.5)",
    destaque: "#ffe08a", tinta: "#16151a", chip: "rgba(20,18,23,.45)",
    pop: [], sobe: 10,
    whipBorrao: 14, whipDx: 90, pushIn: 0.0006,
  },
  energetico: {
    fonte: "Montserrat", peso: 800, caixaAlta: true,
    tamLegenda: 76, topoLegenda: 1150, maxPalavras: 5,
    sombra: "0 5px 0 rgba(0,0,0,.55), 0 0 18px rgba(0,0,0,.5), 0 2px 3px rgba(0,0,0,.6)",
    destaque: "#ffd21f", tinta: "#141217", chip: "rgba(20,18,23,.72)",
    pop: [0.86, 1.06, 1], sobe: 0,
    whipBorrao: 22, whipDx: 130, pushIn: 0.0009,
  },
};
