/* ============================================================
   CONFIGURAÇÃO — edite SÓ este arquivo para fechar a página.
   Campos "" aparecem como pendentes (abra com ?dev=1 para ver a lista).
   ============================================================ */
window.EAGLE = {
  // Nomes dos planos (aprovados pelo usuário em 22/11)
  nomeSimples: "Eagle Bagagem de Mão",
  nomeAvancado: "Eagle Primeira Classe",

  // Checkouts da Cakto (05/12; os da Kiwify foram aposentados)
  checkoutSimples: "https://pay.cakto.com.br/sopjrwp_1413929",
  checkoutAvancado: "https://pay.cakto.com.br/kaye7ja_1413923",
  checkoutFe: "https://pay.cakto.com.br/kmeuw43_1414089",          // Eagle Fé: Palavra Viva (venda direta, anúncio)
  checkoutFeUpsell: "https://pay.cakto.com.br/io4msai_1413927",     // Luz para o Caminho (upsell da Primeira Classe)
  checkoutFeDownsell: "https://pay.cakto.com.br/3c4yx5t_1413928",   // Semente de Mostarda (downsell da Primeira Classe)
  checkoutKit: "https://pay.cakto.com.br/32cdxtt_1413926",       // Kit Viagem (só order bump; nunca divulgar)

  // Preços
  precoSimples: "19,90",
  precoAvancadoCheio: "29,90",
  precoAvancado: "29,90",
  // Lançamento: preço promocional vale para as 100 primeiras vendas (o usuário troca na Kiwify ao bater 100).
  // Para encerrar a promoção: lancamento: false  (a página passa a mostrar só R$ 37).
  lancamento: false,   // 05/12: sem "100 primeiras vendas" (não há contagem real)
  textoLancamento: "Preço de lançamento para as 100 primeiras vendas",

  // Aulas gravadas do plano avançado: "" = já disponíveis; ou a data de liberação, ex.: "15/12"
  aulasLiberadasEm: "", // [PREENCHER se ainda não estiverem prontas]

  // Pixel da Meta (só o número do ID, ex.: "1234567890"). Vazio = sem pixel.
  pixelMeta: "2778028599303901",   // criado 05/12 na conta act_1176198348135834

  // Parcelamento comum do cartão (juros pagos pelo cliente; Parcelamento Inteligente DESLIGADO em 05/12) e desconto no Pix
  parcelasAvancado: 5,      // cartão: 5x de R$ 6,88 (total R$ 34,40, juros do cliente)
  parcelasFe: 6,            // cartão: 6x de R$ 7,16 (total R$ 42,96, juros do cliente)
  precoFe: "37,00",
  pixDesconto: 10,
  taxaServico: 0.99,       // 08/12: "Taxa de serviço" da Cakto cobrada do COMPRADOR em todo pedido (fees_retrieve). Pix PC = 26,91 + 0,99 = R$ 27,90          // ligado no painel em 05/12 (PC R$ 26,91 · Palavra Viva R$ 33,30 · Bagagem R$ 17,91)

  garantiaDias: 7,
  email: "eagleenglish.suporte12@gmail.com",
  instagram: "https://www.instagram.com/eagle.english.br/",
  // CPF/CNPJ do vendedor: fica em config.privado.js (fora do git — o repositório é público). Ver config.privado.exemplo.js.
};
