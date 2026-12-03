// Paletas do canal. Todo vídeo usa estas cores; nada de cor solta no código das cenas.
// Medidas da referência em .claude/skills/biblia-historia-absurda/references/cores.md.

export type Paleta = { nome: string; uso: string; cores: Record<string, string> };

/** identidade do canal (avatar vermelho/preto + papel) */
export const IDENTIDADE: Paleta = {
  nome: "Engenharia Absurda",
  uso: "marca, avatar, legendas, capas, cartões",
  cores: { tinta: "#141217", papel: "#fbf6ee", capacete: "#ffc21a", capaceteSombra: "#e09a00", planta: "#1d4f91", plantaClara: "#3f7fc8", grade: "#9cc3ef", alerta: "#e2453c", sombraLegenda: "#000000" },
};

/** luz de dia (céu azul, sombra fria só na sombra) */
export const DIA: Paleta = {
  nome: "Dia",
  uso: "cenas externas padrão",
  cores: { ceuTopo: "#3e7fd2", ceuHorizonte: "#b8d0ec", nevoa: "#b8d0ec", luz: "#fff3dc", sombra: "#4c4a5c", grama: "#86a045", gramaSombra: "#617036", terra: "#ceb17c", agua: "#3f86b8", aguaFundo: "#1f4f74" },
};

/** pôr do sol (contra-luz baixa, sombras violeta-azuladas, nunca marrons) */
export const DOURADA: Paleta = {
  nome: "Hora dourada",
  uso: "virada emocional, passagem de tempo, final",
  cores: { ceuTopo: "#ffc47c", ceuHorizonte: "#8a6f8a", horizonte: "#ffd08a", sol: "#ffcf9e", luz: "#ffb36b", sombra: "#444380", fachada: "#c57051", agua: "#e99c61" },
};

/** noite / interior (inserto, flashback, suspense) */
export const NOITE: Paleta = {
  nome: "Noite",
  uso: "interiores, insertos de explicação, suspense",
  cores: { ceu: "#14234a", lua: "#f4ecc8", janela: "#2c56b8", luzQuente: "#ffb35c", parede: "#3a2a22", sombra: "#120f18" },
};

/** inserto "raio-X" (explicação técnica sobre a imagem) */
export const RAIOX: Paleta = {
  nome: "Raio-X",
  uso: "corte transversal, peso, forças, esquema",
  cores: { fundo: "#0d3b4f", linha: "#5ff3ff", preenchimento: "#1fb6d0", alerta: "#ffd24a", seta: "#ffffff" },
};

/** época: Suécia 1628 (Vasa) */
export const VASA_1628: Paleta = {
  nome: "Vasa 1628",
  uso: "navio, porto de Estocolmo, uniformes",
  cores: {
    madeiraClara: "#c99a5b", madeiraMedia: "#9a6a3a", madeiraEscura: "#5b3a22", juntas: "#2a1a10", ouro: "#e8b93a", vermelhoCasco: "#a3362b",
    azulSueco: "#1f4f9a", amareloSueco: "#f2c230", lona: "#efe3c8", corda: "#b89a6a", ferro: "#3b3d44", marBaltico: "#2f6f8f", espuma: "#e6f2f2",
    pedraCais: "#b9ad97", telhado: "#8f3b2c", fachadaOcre: "#d8a65a", fachadaCreme: "#eadcbf",
  },
};

export const PALETAS = [IDENTIDADE, DIA, DOURADA, NOITE, RAIOX, VASA_1628];

/** paletas medidas nos 3 reels de referência (k-means, 12 cores, % da tela) */
export const REFERENCIA: { video: string; cores: [string, number][] }[] = [
  { video: "V1 ouriço (campo, outono)", cores: [["#4a4f56", 0.151], ["#333234", 0.116], ["#9f8e78", 0.113], ["#6a6c69", 0.109], ["#bfbdb3", 0.086], ["#141418", 0.085], ["#ceb17c", 0.082], ["#617036", 0.074], ["#86a045", 0.064], ["#eaddca", 0.062], ["#b77035", 0.035], ["#67a1b2", 0.023]] },
  { video: "V2 cavalo (areia, dia)", cores: [["#ddb169", 0.227], ["#f4aa2b", 0.132], ["#432e13", 0.124], ["#1d1d12", 0.115], ["#5da5d9", 0.084], ["#6d4c27", 0.078], ["#304041", 0.074], ["#9b7546", 0.046], ["#cd7e1b", 0.045], ["#f3d8b0", 0.034], ["#93a792", 0.021], ["#4d6c7e", 0.021]] },
  { video: "V3 cruzamento (tijolo, dourada)", cores: [["#80454d", 0.144], ["#443d40", 0.126], ["#c57051", 0.117], ["#5b5e6e", 0.089], ["#f6e6cc", 0.089], ["#9f9190", 0.078], ["#b0493a", 0.074], ["#bfb9c3", 0.068], ["#3792da", 0.059], ["#e99c61", 0.058], ["#ecc298", 0.056], ["#1f1c28", 0.041]] },
];
