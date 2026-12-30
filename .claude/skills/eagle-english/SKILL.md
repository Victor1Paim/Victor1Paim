---
name: eagle-english
description: Bíblia de produção do Eagle English BR (@eagle.english.br) — regras VIGENTES de conteúdo, grade diária, formatos (Aula do verbo, Lista 12, ABC, Meme, carrosséis, stories), voz, pronúncia, CTA do Eagle Primeira Classe, entrega, publicação pela API do Instagram, respostas automáticas e custos. Use SEMPRE antes de produzir, revisar, entregar ou publicar qualquer post do Eagle English, ao planejar o calendário, ao escrever legenda/CTA/stories, ou quando bater dúvida sobre "qual é a regra agora".
---

# Eagle English BR — Bíblia de produção

Atualizada em **05/12/2026** (auditoria de desempenho, seção 3A). Esta skill reúne as regras que valem HOJE. O histórico das decisões está em
`eagle-english/CLAUDE.md` (lido de cima para baixo, a seção mais nova manda). **Se uma regra mudar, atualize esta skill
no mesmo commit** — ela é a fonte única para não nos perdermos.

Idioma com o usuário: português do Brasil, direto e curto. Trabalhar dentro de `eagle-english/`.

---

## 1. Quem somos e o que vendemos

- Perfil de inglês para brasileiros, nível **A1** (iniciante de verdade). Tom leve, próximo, sem professor chato.
- Produto principal: **Eagle Primeira Classe** — inglês do jeito fácil: aula curtinha, frase pronta do dia a dia,
  pronúncia escrita do jeito que se lê, **sem decoreba e sem mensalidade**. Pagamento único, **até 5x no cartão
  (juros pagos pelo cliente) ou 10% OFF no Pix**. NUNCA escrever "sem juros". O Bagagem de Mão NÃO parcela.
- Vendemos a **solução/sentimento** ("dessa vez o inglês vai sair"), sempre puxando para o **quiz de 1 minuto**
  ("descubra onde você trava"): `https://eagle-viagem.vercel.app/` · oferta: `/oferta`.
- Públicos (rodízio de CTA): **mãe/pai** (filho aprender sem mensalidade cara) · **já tentou** (fez cursinho e não
  aprendeu: o problema foi o método) · **viagem** (medo de travar lá fora) · **não só prova** (aprender pra usar).

### Proibido (sempre)
- Citar concorrente ou marca real (dizer "cursinho", "mensalidade cara", "app").
- Preço no conteúdo orgânico; "grátis"; urgência falsa; número/depoimento inventado; promessa de fluência.
- Link escrito no vídeo/legenda (sempre "link na bio"; links com UTM só em stories e directs).
- Higgsfield. ElevenLabs no dia a dia (só anúncios).
- Chave/token/CPF/nome de usuário no git (o repositório é PÚBLICO). Segredos só no scratchpad ou no ambiente.
- **Refazer conteúdo que já está pronto.** Produzir só o que falta.

---

## 2. Grade diária (3 posts + stories)

> **SEMANA DE TESTE 06–12/12 (plano do Muse, aceito em 05/12) — manda sobre a grade abaixo até 12/12:**
> 1 Reel por dia às **18h30**, ~50 s (teto 55 s), **1 ideia por Reel**, pronúncia escrita na tela no 1º segundo.
> **REGRA NOVA (06/12, pedido do usuário): MÍNIMO 2 REELS POR DIA, sempre — mas SÓ 1 AULA DO VERBO POR DIA (nunca 2).** 9h = Reel de aula/estoque (Aula do verbo
> com clipe APRENDER, caderno falado, cena, meme) + 18h30 = Reel do formato de teste (clipe INGLÊS). Produzir dias
> adiantados (fila em segundo plano). Sem carrossel. Stories do produto seguem às 12h. Roteiro de cada dia em
> `docs/CALENDARIO.md` (erro comum · escola × vida real · pares mínimos · imigração · tradução literal · TOP 5 · Natal).
> Montagem: `montar_verbo.py` com `"selo"` (ex.: "ERRO COMUM 1/3") e `"capa"` próprios (modelo
> `posts/2026-12-06_erro-comum-1-idade`); TOP 5 pode usar `montar_lista12.py` com `"decrescente"`. Sem clipe de produto.
> Palavra-chave VIAGEM (09 e 11/12): o direct do robô manda as 9 frases prometidas + quiz — as frases dos vídeos têm
> que ser exatamente as do `respostas_instagram.json`. Aviso às 17h59; publicação 18h30 com "aprovado".
> **Julgar depois de 12/12**: mediana dos 7 Reels × linha de base 24/11–05/12 (n = 23: views 1.898, tempo médio 14 s,
> skip 52%, follows 7). Prontos adiados (Aula 17 em diante, Caderno falado #2, Não confunda #2, Cena 01) voltam em 13/12.

| Hora | O quê | Rodízio |
|---|---|---|
| **09h / 19h** | **Aula do verbo** (série "1 verbo por dia · 100 dias") e **vídeo da noite** TROCAM de horário (teste de 04/12): dia do mês **ímpar** = aula 9h + vídeo 19h · **par** = vídeo 9h + aula 19h | comparar views/salvos das aulas da manhã × noite depois de ~2 semanas e fixar o melhor |
| **12h** | Carrossel + **até 3 stories** do infoproduto | seg/sex **Caderno** · ter/qui/sáb **Repita** (o que mais salva: 77 saves, 3% das views) · qua/dom **especial em rodízio** (Não confunda → Pronúncia ✗/✓ → A pronúncia é igual). **Iniciante × Nativo saiu (05/12: 7 e 2 saves)**; Vocabulário com emoji vira especial |
| **19h** | Vídeo da noite | seg/qua/sex **Lista 12** · dom **Caderno falado** · ter/sáb **Lista 12 de autoteste** ou **Cena que ensina** já pronta · qui **Cena que ensina** (sem vídeo → Lista 12). **Meme saiu da grade (05/12)**; memes prontos ficam em `posts/_reserva_memes/`. ABC fica de reserva. |

- Meme e Cena de filme dependem de vídeo do usuário no Drive (pasta `1bDdwI7LxWN0vpy09SYi7ZbdvAW43dMlL`).
  Sem vídeo: Meme/Cena → Lista 12. Pedir vídeos com 2 dias de antecedência. (Grade reorganizada em 04/12 pelos números: Lista 12/caderno falado e carrosséis Caderno/Repita rendem mais.)
- Calendário vivo: `eagle-english/docs/CALENDARIO.md` (marcar ✅ ao produzir/postar).
- Produção automática às 5h17 faz o **dia seguinte** (no máximo 1 dia por execução).

---

## 3. Regras de conteúdo

- **Inglês A1**: frases de 1 a 4 palavras, do dia a dia, estruturas que se repetem. Nada elaborado no feed.
- **Nunca repetir frase** já usada: `grep -rli --include=*.json -F "<frase>" posts` antes de usar.
- **Pronúncia escrita simples**: minúsculas, sem hífen, acento só para guiar ("ái fíl gúd", "uók", "mêibi nékst táim").
- Toda frase em inglês ganha a tradução em português.
- Contradições/dicas têm que ser verdadeiras. No ABC, as erradas são traduções literais plausíveis ("I'm delayed").
- Personagem próprio (SVG, roupa **jeans**) no Verbo, ABC, Nativo e stories. **Lista 12 (04/12): personagem pequeno no canto narrando + resposta 2x + tradução ao lado, fundo de mar.**
- Capas não revelam respostas.

### Voz (regra fixa)
- **Gemini Achird nas duas línguas**: pt `gemini-3.8-flash-tts`, en `gemini-3.8-flash-lite-tts`; `vozes.py` já manda
  pt-BR/en-US. Nunca trocar de voz/modelo para fugir de limite.
- Chaves: `GEMINI_KEY_FILES=<scratchpad>/gemini.key:<scratchpad>/gemini_nova.key` (se todas falharem: avisar e parar).
  Se aparecer `X-Proxy-Error ... connection "Gemini API key"`, o segredo do ambiente está atrapalhando: o usuário
  corrige em Editar ambiente → Network secrets.
- Conferir no Whisper (en com `base.en`; se a frase afirmativa sair com "?", regerar).

### 3A. Regras da auditoria de 05/12 (dados do Instagram, 28 dias)
- O que viralizou (20–23/11): Reels com **número + promessa concreta** no 1º segundo e na capa ("12 perguntas em inglês
  que você faz todo dia", "Aula 1 de 100: o verbo GET"), **um tema por vídeo**, **autoteste** ("comenta quantas das 12
  você acertou") e CTA de palavra-chave. 82–98% das views vieram de NÃO seguidores; duração 51–79 s.
- O que caiu: a partir de 24/11 entrou o clipe de produto (~17 s) no fim → Aulas de 66–76 s e Listas de 107–121 s;
  meme (skip 58,9%, 0 seguidores ganhos); carrosséis só chegam a seguidores (97–99%), não trazem gente nova.
- **Duração máxima**: Aula ≤ 55 s · Lista 12 ≤ 80 s (cortar exemplo/pausa antes de passar) · Caderno falado ≤ 50 s.
- **Sem clipe de produto no fim dos Reels** (teste de 2 semanas a partir de 06/12; comparar com 24/11–05/12).
  O produto fica na legenda, no comentário fixado, nos stories e no direct automático. O CTA de engajamento curto
  (segue + comenta) continua. Não rodar `montar_cta_produto.py anexar` nos Reels.
- Gancho: número na capa e na 1ª fala; Lista termina com o autoteste "Comenta quantas você acertou".
- Carrossel continua às 12h para nutrir quem já segue (não conta como alcance).
- Dados da 2ª rodada (Muse, 05/12): Aula 4 (68 s, publicada ainda no pico, 23/11) fez 4.959 views contra 17–52 mil das
  Aulas 1–3 (51–52 s); duração × views r = -0,86 nas 16 aulas. Watch time médio das Aulas 1–3 = ~55% do vídeo; das
  longas, 16–33%. Meta: watch time ≥ 45% do vídeo.
- Horário: manhã × noite sem diferença nos dados (n pequeno); seguidores online têm pico 18h–21h todos os dias
  (quarta é o maior, sexta o menor). O teste de alternância segue até ~18/12.
- Nicho: só Reels no top; duração mediana 49 s; CTA de palavra-chave é o que puxa comentário.

### 3B. Testes de formato (pesquisa de tendências do nicho, 05/12; avaliar em 19/12)
- **VIAGEM** (situação real, 1 situação por Reel): gancho-pergunta "Você sabe responder o agente da imigração?";
  6 falas do agente/recepção em inglês + resposta curta A1, pronúncia escrita na tela desde o 1º segundo, autoteste
  no fim. ≤ 60 s. Base técnica: `montar_lista12.py` com 6 itens (pergunta do agente → resposta). No nicho é o formato
  com mais curtidas e comentários; viagem/imigração é o tema que mais sobe.
- **TOP 5** (contagem 5→1): "5 frases que…", número na capa e na 1ª fala, revela 5→1, termina com autoteste e
  palavra-chave do robô. ≤ 55 s. Nunca ranking de apps/marcas (regra de não citar concorrente).
- **Sazonal** (Natal, Ano Novo, metas 2027, dias 27–31/12): frase de USO por situação + teste. Lista solta de palavras
  de Natal não performa no nicho.
- Nosso diferencial confirmado: quase ninguém no topo põe pronúncia escrita na tela. Ela aparece sempre, no 1º segundo.
- Áudio: voz própria (Achird) continua; música em alta não aparece no topo do nicho. Não usar música licenciada.
- Não adotado: rosto/pessoa (não temos), treino de listening com áudio de terceiros (direito autoral), post de oferta
  no feed (0 comentários no nicho).
- Medir em 19/12: views, watch time em % do vídeo e Follows de VIAGEM e TOP 5 contra a Lista 12 de 24/11–05/12.

### CTA nos vídeos (até 05/12; ver 3A)
- Fim do vídeo: **CTA de engajamento** (segue + comenta) e depois o **CTA do produto** (clipe `pc_*`).
- **SEM chamada no meio** (derrubou views). `montar_cta_produto.py anexar posts/<post> <variante>` já faz só o final.
- Variantes: `pc_mae`, `pc_ja_tentou`, `pc_viagem`, `pc_nao_so_prova` — **diferentes nos 2 vídeos do dia**.
- Meme já tem a faixa do produto (não anexar CTA). Cena que ensina já termina na imagem cheia do produto (não anexar CTA).

### Legenda e fim do vídeo — CTA DE COMENTÁRIO, SÓ 2 PALAVRAS (05/12/2026 noite, aprovado pelo usuário; manda sobre todas as regras antigas de CTA)
**Só duas palavras-chave:** "INGLÊS" (padrão, todo post) e "APRENDER" (Aula do verbo). O robô (`scripts/respostas_instagram.json`,
regra "aprender" com "ingl") manda o teste de 1 minuto no direct.
- **Fim de TODO vídeo:** clipe do personagem na sala com lousa verde ("Ei, você aí! Quer aprender…? Então comenta … aqui embaixo
  que eu te mando no direct o teste de um minuto!"): `python3 scripts/montar_cta_produto.py anexar posts/<post> comenta_ingles`
  (aulas: `comenta_aprender`). ~9–10 s, guarda o original em video/final_sem_cta.mp4. Sem clipe de produto/preço.
- **Legenda:** 1 linha do tema · 1 pedido do conteúdo (opcional) · linha do CTA (`python3 scripts/cta_comentario.py <data> <slot> [aula]`) · 5 hashtags:
  INGLÊS: 💬 Quer aprender inglês? Comenta "INGLÊS" aqui embaixo que eu te mando no direct o teste de 1 minuto!
  APRENDER: 💬 Quer aprender inglês do jeito fácil? Comenta "APRENDER" aqui embaixo que eu te mando no direct!
- Carrossel: mesma linha INGLÊS na legenda.
- Revisão de comentários/directs de **30 em 30 min** (8h–22h).
- Stories: adesivo de link sempre pro quiz. Bio: link 1 = quiz `https://eagle-viagem.vercel.app/?utm_source=instagram&utm_medium=bio&utm_campaign=bio`
  · link 2 = teste da fé `https://eagle-viagem.vercel.app/fe-teste?utm_source=instagram&utm_medium=bio&utm_campaign=bio`.
- Aplicado em 06/12 (caderno-falado-2, confunda-2, erro-comum-1, aula17 = APRENDER), 10/12 cena-01, 15/12 meme-07, 17/12 cena-02.

---

## 4. Formatos (comandos em `references/formatos.md`)

| Formato | Arquivo de entrada | Comando |
|---|---|---|
| Aula do verbo | entrada em `AULAS` de `scripts/lote_verbos.py` | `python3 scripts/lote_verbos.py N` |
| Lista 12 | `lista.json` + `falas.json` | vozes → `recortar_whisper.py` → `montar_lista12.py` → CTA |
| ABC | `abc.json` | modelo `posts/2026-11-29_abc-na-rua` |
| Meme | `meme.json` | `scripts/montar_meme.py` |
| Cena que ensina (filme/série) | `cena.json` | `scripts/montar_cena.py` |
| Caderno | `caderno.json` | `scripts/carrossel_caderno.py` |
| Repita | slides + capa gerada | `scripts/carrossel_tt.py` |
| Iniciante × Nativo | `nativo.json` | `scripts/carrossel_nativo.py` |
| Não confunda / Pronúncia / Igual / Vocab | `variado.json` | `scripts/carrossel_variado.py` |
| Stories | `stories.json` + `instrucoes.md` | `scripts/montar_stories.py` |

Na nuvem (4 núcleos): rodar a fila **em sequência num script em segundo plano**, nunca em paralelo.
`CHROMIUM_PATH=/opt/pw-browsers/chromium`.

### Stories (no máximo 3/dia, todos para o Primeira Classe, postados juntos às 12h, com o carrossel)
1. **Dor** do público do dia + adesivo **ENQUETE** (espaço vazio no frame).
2. **Solução** (aula curtinha, frase pronta, pronúncia escrita).
3. **Pedido** + adesivo **LINK**, alternando **quiz** e **oferta** a cada dia.
Público: seg/qui já tentou · ter/sex mãe/pai · qua/sáb viagem · dom não só prova.
Links (UTM): quiz `https://eagle-viagem.vercel.app/?utm_source=instagram&utm_medium=stories&utm_campaign=quiz` ·
oferta `https://eagle-viagem.vercel.app/oferta?utm_source=instagram&utm_medium=stories&utm_campaign=produto`.
Stories com adesivo são postados à mão pelo usuário.

---

## 5. Conferência antes de entregar

- Whisper do vídeo final bate com o roteiro (respostas da Lista no `base.en`).
- Olhar `contato.jpg`, `capa.png`, slides e stories (abrir as imagens).
- Loudness perto de -14 LUFS; sem estalo/corte (o `vozes.py` já limpa).
- Nada importante nos 250 px de cima, 400 px de baixo, 150 px da direita.
- `legenda.md` com `## Legenda` e `## Comentário fixado` em blocos de código (o publicador lê esses blocos).
- `git add -f` de `final.mp4`, `capa.png`, `slides/*.png`, `story_*.png` (nunca `final_sem_cta.mp4`);
  commit + push em `claude/charming-cerf-y3w346` **e** `claude/eagle-english`. Marcar no `docs/CALENDARIO.md`.
- **Custo**: na raiz do repo, `python3 scripts/custos.py relatorio eagle-english/posts/<post>` e mostrar a tabela (US$ e R$).

---

## 6. Avisos e publicação (Instagram pela API)

- Avisos automáticos: **8h29** (carrossel) · **11h29** (aula + stories) · **18h29** (vídeo das 19h).
  Em cada aviso: o post é **preparado** no Instagram (`publicar_instagram.py posts/<post> --so-preparar`),
  os arquivos vão ao usuário (para o TikTok) e ele responde **"aprovado"**.
- Publicar: `python3 scripts/publicar_instagram.py posts/<post>` — **só com o "aprovado" daquele post e só no dia
  dele** (o script recusa outra data e não publica duas vezes). O usuário fixa o comentário no app.
- Nada novo no Metricool. TikTok e stories com adesivo: manual pelo usuário.
- Token da Meta: `<scratchpad>/meta.token` (usuário do sistema, sem validade). **Nunca "Anular tokens".**
  IG 17841427307076698 · página English Eagle 1468837552975125 · app Eagle Automação 2765025143967753.

---

## 7. Respostas automáticas (comentários e direct)

- **De hora em hora (xx:07, 8h–21h)** + nos avisos: `responder_aprender.py --max=40` e `responder_stories.py`.
- **Nunca mandar nada entre 22h e 8h.** Só comentários dos **últimos 2 dias** (os antigos foram anulados a pedido).
- Palavras-chave em `scripts/respostas_instagram.json` (editar SÓ esse arquivo para mudar textos):
  preço/valor → oferta · curso/como funciona → oferta · filho → quiz · viagem → quiz ·
  aprender/quero/teste/link/eu/manda → quiz. Direct primeiro; resposta pública só se o direct sair.
- Comentário longo ou conversa: **não** responder no automático (fica para o usuário).
- Reação rápida com emoji em story: a Meta não deixa responder. Resposta **digitada** ao story: responde.
- Limite de chamadas da Meta (#4): o script para sozinho; continua na rodada seguinte.
- Webhook em tempo real (`api/instagram.js` no Vercel, projeto eagle-viagem): pronto, **pausado** até o usuário pôr
  `META_APP_SECRET` no Vercel e publicar o app (modo Ao vivo).

---

## 8. Anúncios (quando retomar)

- Criativos prontos: `posts/anuncios-campanha-1/` (notas, lousa, quadro) e `posts/anuncios-teste-1/` (vídeos e
  estáticos de remarketing). Textos em `ANUNCIOS.md` de cada pasta. Estudo: `docs/META_ADS.md`.
- Conta de anúncios a usar: **2381415872689410** (ainda precisa ser liberada ao usuário do sistema) — a
  act_1176198348135834 também está visível. **Pixel 2778028599303901** (05/12) no site e nos 6 produtos da Cakto; falta o token da API de Conversões (usuário cola no painel).
- Campanha sempre criada **PAUSADA**; só ativar com o "aprovado". Marcar conteúdo de IA quando houver.

---

## 9. Quando o usuário pedir algo novo

1. Registrar a regra nova no `eagle-english/CLAUDE.md` (seção com data) **e nesta skill**.
2. Se a regra muda um formato, atualizar `references/formatos.md`.
3. Commit + push nas duas branches.

## Checagem de estalo "tic" (06/12, obrigatória antes de entregar)
`python3 scripts/checar_estalos.py posts/<post>/video/final.mp4` → tem que dar OK. Toda fala nova já passa por `limpar_pops` (vozes.py) e o
`montar_cta_produto.py` confere o vídeo pronto sozinho. Se der "!! ESTALO": achar a fala com o Whisper (tempo da palavra), limpar com
`python3 scripts/checar_estalos.py --limpar <fala.wav>`, remontar e conferir de novo. Tique/ding de contagem podem aparecer: ouvir e ignorar só esses.

## Modelo novo de Reel — retenção (07/12, aprovado)
Base: insights das Aulas 15/17 e Lista 12 (perdiam ~55–60% nos 2 primeiros segundos e caíam no CTA longo).
- **Gancho nos 2 primeiros segundos** (fala `gancho` + caixas do passo 0): uma pergunta/frase que só se resolve no fim. Nada de abrir com "Um verbo por dia… Aula N".
- **Resposta no fim** (pt10: "E a resposta do começo: X, em inglês, é:").
- **CTA curto (~3 s) dentro do conteúdo**: pt11 "Comenta aprender, que eu te mando o teste no direct!". **SEM clipe da lousa no fim** (não rodar `montar_cta_produto.py anexar` nas aulas).
- **Lista 12 → no máximo 8 itens** (ou mais rápida).
- **Variar o tipo de gancho, em rodízio** (campo `tipo_gancho` no falas.json):
  1. **Curiosidade** — "Você sabe dizer X em inglês? Fica até o fim!"
  2. **Problema** — "Travou pra dizer X em inglês? A resposta tá no fim!"
  3. **Emoção** — "Dá vergonha travar numa frase simples, né? Tipo: X."
  4. **Chamar atenção** — "Para! Tenta dizer em inglês: X."
  Rodízio começado: Aula 18 curiosidade · 19 problema · 20 emoção · 21 atenção · 22 volta à curiosidade. Vale para os outros formatos também (Erro comum, Dunno, Lista).
- Gancho sem número inventado ("90% erra"), sem urgência falsa, ≤ ~4 s falado.

## CONFERÊNCIA DE ÁUDIO OBRIGATÓRIA (09/12, pedido do usuário)
Antes de entregar QUALQUER vídeo: (1) `scripts/checar_estalos.py video/*.mp4` = OK; (2) Whisper palavra a palavra no vídeo final
(`model small`, `word_timestamps=True`) e conferir que TODA frase termina inteira (última sílaba presente, ex.: "juntas" e não "junto");
(3) nada de efeito sonoro solto no meio da fala (o "ding" de vitória foi tirado dos vídeos da Ana). `cortar_rajada_final` fica em -45 dB:
em -40 ele cortou fim de palavra. Pausas entre frases ~0,4 s (montar_ana encurta pausas internas > 0,25 s).

## VÍDEOS DA ANA (personagem 3D, 09/12) — `posts/personagem-3d/` (bíblias + refs) e `montar_ana.py <post> [--story]`
Story com CTA "Responde APRENDER" (publicado pela API, sem adesivo) → 24 h depois vira Reels EXTRA (fora da grade diária) com capa
(video/capa.png) e legenda.md. Clipes do Muse (≤ 8 s, sem fala); narração Achird aqui.
