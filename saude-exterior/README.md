# Saúde Exterior — infoproduto de saúde para anunciar lá fora

Programa digital (rotinas de exercício + conteúdo educativo) para o público 40–65 dos EUA/Reino Unido/Europa, vendido por tráfego pago (Meta/TikTok). Independente do Halftone e do Desvendando Ideias.

- `projeto-completo.md` — arquivo-mestre: mercado, produto, funil, ofertas, página, métricas, criativos, gerenciador, compliance, marcas, roteiro.
- `decisoes.md` — as decisões em aberto, respondidas uma de cada vez.
- `referencias/` — o PDF original.

Produto: **Move Again 50+** — dor articular/mobilidade 50+, EUA, em inglês (ver `ficha-do-projeto.md`). Etapa 1 concluída; Etapa 2 em `estudo-anunciantes.md` (falta conferir os anúncios ao vivo com o Muse); próxima: **3 — produto**. Depois dela vêm a página, o layout e o gerenciador novo e exclusivo do projeto.

Regras fixas de copy: §9 do `projeto-completo.md` (nunca "cura/trata/elimina"; nunca mexer em medicação; disclaimer visível; depoimentos típicos; progressão segura).

## Ferramentas e chaves (12/dez/2026)

| Ferramenta | Uso | Chave no ambiente |
|---|---|---|
| OpenAI (gpt-image-2.x) | Imagens: Linda, carrosséis, logo | ✅ |
| Gemini | Criação (texto/imagem) e **voz (TTS)** da narração | ⬜ falta (Network secrets: `generativelanguage.googleapis.com`, header `x-goog-api-key`) |
| ElevenLabs | Alternativa de voz, efeitos e trilha | ✅ (plano Creator) |
| Muse | Clipes de vídeo da Linda (bíblia em `persona-linda/BIBLIA_MUSE.md`) | fora da sessão |

Pendente: o usuário vai adicionar skills de produção.

## Regras de produção (pedidas pelo usuário)
- **Toda produção** termina com custo estimado por ferramenta, em US$ e R$ (câmbio de referência ~R$ 5,50/US$, ajustar quando mudar).
- **Horário de postagem:** público EUA. Brasil (BRT, UTC-3) fica 2h à frente do Leste (ET) no inverno americano e 1h no verão americano. Janela-alvo do público 50+: 8h–10h ET e 18h–20h ET (no inverno = 10h–12h e 20h–22h em Brasília). A organizar depois.
- Post 02 publicado em 12/12/2026 às 23h43 BRT = 21h43 ET / 18h43 PT.
- **Chaves:** ElevenLabs ✅ (já salva e testada). Gemini ⬜. HeyGen ✅ chave conectada, mas carteira da API com saldo US$ 0 (precisa recarregar). Skills de motion graphics e edição de vídeo a adicionar.
- **Custo de imagem:** padrão = ChatGPT/Muse (assinatura, R$ 0) ou API em qualidade **média**; nunca "high" sem pedir.
- **Pendente quando a chave Gemini entrar:** teste A/B das mesmas 2 cenas — gpt-image-2 médio vs Gemini (imagem) — comparar qualidade e custo. Gemini também será testado para voz (TTS) vs ElevenLabs.
- **Aviso de IA:** nunca dentro do vídeo/imagem. O usuário coloca no título do post.
- **Legendas de post:** sempre curtas e simples (1–2 linhas) + hashtags + comentário fixado. Nunca mencionar IA na legenda.
- **Legenda queimada no vídeo:** tamanho grande (84 px em 1080×1920) para o público 50+, sem exagero visual.

- **Linda falando (vídeos explicativos), a partir do Post 05:** enquadramento na parte superior: do peito para cima (cabeça, ombros e parte de cima do peito), com espaço acima da cabeça (topo da cabeça ~20% abaixo da borda), para nada ser cortado pela interface do Reels. Nada de corpo inteiro. Look aprovado (opção A, `avatar-linda/opcao-a.jpg`): avatar `9a7fbb120d99c7f42570b7a76c073c75` ("Linda - peito para cima"), no grupo da Linda `502c3bb46505d60c97b216188becd5dd`, voz Janet `4270665fc47f44aa989c093bb3dc2b99`. Na edição, fechar o corte no peito.
- **Anúncios Meta (quando começarmos):** usar o banco de 30 ganchos adaptado em `guia-ganchos-e-engajamento.md` seção 6 (ganchos 21–30 para anúncio/VSL/quiz; ❌ e ⚠️ ficam fora do pago).
- **Ganchos do conteúdo orgânico (Reels, carrosséis, capas):** todo roteiro novo parte do banco de 30 ganchos (`guia-ganchos-e-engajamento.md` seção 6). Escolher o modelo pela etapa: 01–10 (atenção/curiosidade) para topo, 11–20 (desejo) para conteúdo de rotina, 21–30 só no fim/CTA. Gerar 3 opções de gancho de modelos diferentes, anotar o nº do modelo no roteiro.md e registrar o resultado (retenção 3 s, envios, salvamentos) para ver quais modelos funcionam no nosso público.
- **Guia do Desejo** (25/12): `referencias-comuns/guia-do-desejo-anuncios.pdf` — 4 passos (reconhecimento, tensão, depois, caminho fácil), 8 tipos de hook, objeções, checklist. Aplicar também ao Move Again (anúncio 01: falta objeção e produto por dentro).
