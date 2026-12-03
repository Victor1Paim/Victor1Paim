// Elenco do canal. Cada personagem tem um traço que o identifica de longe (chapéu, bigode, óculos, cor).
// Regra da referência: todos têm a mesma cabeça branca e o mesmo contorno; quem distingue é a silhueta do acessório.
import { Outfit, Expr, INK } from "./toon";
import { VASA_1628 } from "./paletas";

export type Personagem = { id: string; nome: string; papel: string; traco: string; o: Outfit; expr: Expr; seed: number };
const V = VASA_1628.cores;

export const ELENCO: Personagem[] = [
  // --- mascote do canal ---
  { id: "engenheiro", nome: "O Engenheiro (mascote)", papel: "avatar, aberturas, cartões; reage às histórias", traco: "capacete amarelo, colete laranja, lápis na orelha",
    o: { jacket: "#f08a2c", pants: "#2b3a55", boots: "#3a2a20", hat: "helmet", cap: "#ffc21a", belt: "#e8e2d2", buttons: "#d9dde0" }, expr: "shock", seed: 21 },
  // --- Vasa (1628) ---
  { id: "rei", nome: "Rei Gustavo II Adolfo", papel: "quer mais canhões; aparece no gancho e no contexto", traco: "coroa dourada, bigode, faixa azul",
    o: { jacket: V.azulSueco, pants: "#2b2f3d", boots: INK, hat: "crown", moustache: "#6b4a2a", sash: V.amareloSueco, buttons: V.ouro, build: "stout" }, expr: "smug", seed: 11 },
  { id: "almirante", nome: "Almirante Fleming", papel: "manda parar o teste", traco: "chapéu de feltro preto, gola branca, bigode grosso",
    o: { jacket: "#2a2a33", pants: "#2a2a33", boots: INK, hat: "felt", cap: "#1d1b20", moustache: "#3a2a20", buttons: V.ouro, belt: "#efe9dc", build: "stout" }, expr: "stern", seed: 12 },
  { id: "marinheiro", nome: "Marinheiro", papel: "os 30 que correm no convés", traco: "gorro de lã vermelho, camisa de lona",
    o: { jacket: V.lona, pants: "#4a5a78", boots: "#5a3b2a", hat: "knit", cap: "#b0412f" }, expr: "nervous", seed: 13 },
  { id: "marinheiro2", nome: "Marinheiro (variação)", papel: "multidão do convés", traco: "gorro azul",
    o: { jacket: "#d9cdb0", pants: "#5b4a3a", boots: "#3a2a20", hat: "knit", cap: "#2f5f8a" }, expr: "shock", seed: 14 },
  { id: "construtor", nome: "Construtor naval", papel: "sabe que o navio é alto demais", traco: "chapéu de feltro marrom, avental",
    o: { jacket: "#7a5a3a", pants: "#3b3f52", boots: "#3a2a20", hat: "felt", cap: "#6b4a2a", belt: "#c9b28a" }, expr: "nervous", seed: 15 },
  { id: "cidada", nome: "Cidadã no cais", papel: "plateia da estreia", traco: "touca creme, vestido",
    o: { jacket: "#8c3b4a", pants: "#3b3f52", boots: "#4a3426", hat: "bonnet", dress: "#c25a7a" }, expr: "smile", seed: 16 },
  { id: "cidadao", nome: "Cidadão no cais", papel: "plateia da estreia", traco: "cartola escura",
    o: { jacket: "#3f6fb5", pants: "#3b3f52", boots: "#4a3426", hat: "tophat" }, expr: "grin", seed: 17 },
  { id: "crianca", nome: "Criança", papel: "aponta a coisa óbvia", traco: "boné vermelho, menor",
    o: { jacket: "#f08a2c", pants: "#3b5b9a", boots: "#f4f1ea", hat: "cap", cap: "#e2453c", build: "kid" }, expr: "shock", seed: 18 },
];

export const EXPRESSOES: { expr: Expr; nome: string; quando: string }[] = [
  { expr: "neutral", nome: "Neutro", quando: "padrão; olhos de pálpebra meio baixa (cara de paisagem)" },
  { expr: "smile", nome: "Sorriso leve", quando: "confiança, plateia contente" },
  { expr: "smile_closed", nome: "Sorriso de olhos fechados", quando: "orgulho, satisfação" },
  { expr: "grin", nome: "Sorrisão", quando: "empolgação, comemoração" },
  { expr: "laugh", nome: "Gargalhada", quando: "o cético rindo da ideia" },
  { expr: "smug", nome: "Convencido", quando: "o poderoso que vai errar" },
  { expr: "stern", nome: "Sério", quando: "autoridade, ordem" },
  { expr: "suspicious", nome: "Desconfiado", quando: "alguém percebe que algo está errado" },
  { expr: "angry", nome: "Bravo", quando: "o grito, a bronca" },
  { expr: "nervous", nome: "Nervoso", quando: "antes da virada (gota de suor)" },
  { expr: "shock", nome: "Choque", quando: "a virada; olhos enormes, boca O" },
  { expr: "sad", nome: "Triste", quando: "depois do desastre" },
  { expr: "pained", nome: "Dor", quando: "impacto, esforço" },
  { expr: "dazed", nome: "Tonto", quando: "depois da queda" },
  { expr: "relief", nome: "Alívio", quando: "deu certo" },
  { expr: "whistle", nome: "Assobio / disfarce", quando: "fingindo que nada aconteceu" },
];

/** transições de expressão: sequência de [expressão, quadros] — a troca sempre passa por uma piscada ou antecipação */
export const TRANSICOES: { nome: string; passos: { expr: Expr; q: number; blink?: number }[] }[] = [
  { nome: "Susto (neutro → choque)", passos: [{ expr: "neutral", q: 6 }, { expr: "neutral", q: 2, blink: 1 }, { expr: "suspicious", q: 3 }, { expr: "shock", q: 12 }] },
  { nome: "Riso do cético", passos: [{ expr: "smug", q: 6 }, { expr: "grin", q: 3 }, { expr: "laugh", q: 10 }, { expr: "grin", q: 4 }] },
  { nome: "Orgulho → desastre", passos: [{ expr: "smile_closed", q: 8 }, { expr: "nervous", q: 6 }, { expr: "shock", q: 8 }, { expr: "sad", q: 10 }] },
  { nome: "Bronca", passos: [{ expr: "stern", q: 6 }, { expr: "stern", q: 2, blink: 1 }, { expr: "angry", q: 12 }] },
];
