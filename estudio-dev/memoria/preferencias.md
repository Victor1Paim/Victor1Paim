# Preferências

## Barra Deck — dados fixos
- Endereço: No Clube da Aeronáutica da Barra da Tijuca · Av. Rachel de Queiroz, s/n · Rio de Janeiro – RJ (sem CEP visível no site).
- WhatsApp (21) 98171-6022 · site https://barradeck.vercel.app

## Trabalho
- Idioma: português do Brasil, linguagem simples, direto ao ponto.
- Quer o Claude como **dev sênior**: decide, constrói e entrega funcionando.
- Branch do Estúdio Dev: `estudio-dev`.

## Pesquisa
- Busca na web daqui primeiro. Reddit, X e redes não são acessíveis → gerar prompts
  de pesquisa (skill `prompt-de-pesquisa`) para ele colar no Grok/Perplexity/ChatGPT/Google.
- Chaves de API (ScrapeCreators para Reddit, xAI para X) ainda **não** cadastradas.
  Não pedir de novo; ele cadastra em Network secrets do ambiente quando quiser.

## Ferramentas
- Não usar Higgsfield.
- claude-mem descartado na nuvem; memória fica nesta pasta.

## Gosto visual
- Design **premium**, com as cores tiradas da logo do cliente.
- Vídeos: motion graphics dinâmico, **sem fotos de produto**; fundos gerados por IA na paleta; voz masculina estilo apresentador (TTS feminina "coral" soou robótica). **Voz preferida: Fenrir (Gemini TTS)** — script `barra-deck-reel/scripts/voz_gemini.py`.
- Usar fotos reais do cliente sempre que houver.
- Barra Deck: fundo com **textura de feltro** sutil (`assets/img/feltro.webp`, gerada por `impressos/gerar_feltro.py`).

## Formato de site de pedidos (padrão aprovado)
- Carrinho no site **sem pagamento**; o pedido sai organizado para o **WhatsApp** do cliente.
- Sempre avisar que **endereço de entrega e taxa são sob consulta** pelo WhatsApp.
- Hospedagem: **Vercel**.

## Barra Deck — arquivos de produção (regra do cliente, 21/12/2026)
- Folhas de produção, listas de retirada/entrega e planilhas da cozinha **nunca** mostram valores (R$, total, taxa, preço). Só itens, quantidades, horários, clientes e observações.
- Fluxo combinado: o cliente vai criar uma pasta nova no Drive só com pedidos conferidos e confirmados; a divisão final da produção é feita a partir dela.

## Efeitos de site que ele gosta (30/12/2026, "estilo Apple")
- Clique com resposta (onda no ponto do toque + mola), foto voando para o carrinho, página/cartão que estica até virar a tela, foto que estica na rolagem.
- Código pronto e sem biblioteca: `projetos/barra-deck-eventos/assets/js/efeitos.js` (respeita `prefers-reduced-motion`).
- Os vídeos de referência não estão nesta sessão; pedir de novo se precisar.
