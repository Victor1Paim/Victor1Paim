# Formatos do Eagle English — passo a passo (dentro de `eagle-english/`)

Variáveis de sempre:
```
S=<scratchpad>
export GEMINI_KEY_FILES=$S/gemini.key:$S/gemini_nova.key CHROMIUM_PATH=/opt/pw-browsers/chromium
```
Rodar tudo em fila num script bash em segundo plano (`nohup bash fila.sh > fila.log 2>&1 &`) e acompanhar o log.

## Aula do verbo (12h) — série "1 verbo por dia · 100 dias"
1. Verbo da vez em `docs/SERIE_VERBO_DO_DIA.md`.
2. Nova entrada em `AULAS` de `scripts/lote_verbos.py`: data, verbo, significado, pronúncia, passado, 3 frases A1 (e1, e2,
   exemplo no passado) com pronúncia e tradução, variante `cta` (diferente do vídeo das 19h), `fundo` (+5 da aula anterior),
   `prox`/`dica`/`com` para o comentário fixado. Conferir com grep que as frases são inéditas.
3. `python3 scripts/lote_verbos.py N` → vozes, vídeo (`montar_verbo.py`), CTA final, `legenda.md`.
4. Conferir Whisper do `video/final.mp4`, `video/capa.png`, `video/contato.jpg`.

## VIAGEM e TOP 5 (testes de 05/12) — mesmo `montar_lista12.py`
- VIAGEM: 6 itens; `q` = fala do agente/recepção em inglês (ex.: "What's the purpose of your visit?"), `r` = resposta curta A1;
  cada item com `"pron"` (pronúncia escrita, aparece embaixo da linha) e `"pt"`; `"max_dur": 60`; capa "Você sabe responder
  o agente da imigração? 🛂"; CTA "Quantas você acertou? Comenta o número!". Reganchos só depois do item 3.
- TOP 5: 5 itens, `"decrescente": true` (numera 5→1), `"pron"` em cada item, `"max_dur": 55`, capa com o número
  ("5 frases pra usar na ceia de Natal 🎄"). Reganchos só depois do item 2 (seguir).
- Conferir no fim do script se não saiu o AVISO de duração.

## Lista 12 (19h seg/sex) — modelo `posts/2026-12-04_lista12-emocoes`
1. `lista.json`: 12 itens `{en, pt, q, r}`, tema único, `contagem` 2.0, `respiro` 0.4, `reganchos` 3/6/11, `cta`, `fundo_inicio`.
   **Formato novo (04/12, aprovado):** `"personagem": true` (personagem jeans no canto inferior direito narrando),
   `"repetir": 2` (resposta falada 2x) e `"traducao": true` (tradução `pt` ao lado da resposta; cronômetro deitado).
   São o padrão do script; `false`/`1` voltam ao modelo antigo.
2. `falas.json`: `perguntas_pt` (todas numa fala), `respostas_en` (todas numa fala, modelo lite), `rg1..3`, `cta`, e
   `q1..q12`/`r1..r12` com `"recorte": true`.
3. Fila:
```
python3 scripts/vozes.py gerar $P --so perguntas_pt respostas_en rg1 rg2 rg3 cta
python3 scripts/recortar_whisper.py $P/audio/perguntas_pt.wav pt $P/audio/q "<pergunta 1>" … "<pergunta 12>"
python3 scripts/recortar_whisper.py $P/audio/respostas_en.wav en $P/audio/r "<resposta 1>" … "<resposta 12>"
python3 scripts/montar_lista12.py $P
python3 scripts/montar_cta_produto.py anexar $P <pc_variante>
```
4. Conferir as 12 respostas no Whisper `base.en`. Fundo sempre o mar (Maldivas). Vídeo fica ~1 min 45 s + CTA.

## ABC (19h qua/dom) — modelo `posts/2026-11-29_abc-na-rua`
`abc.json` (3 rodadas, opções A/B/C, certa variando de letra, erradas = tradução literal plausível) + `falas.json` →
vozes → `python3 scripts/montar_abc.py posts/<post>` → CTA do produto. CTA de engajamento: "Quantas você acertou?".

## Meme (19h ter/sáb)
Vídeo do usuário no Drive → baixar (`https://drive.usercontent.google.com/download?id=<ID>&export=download&confirm=t`, bruto
fora do git) → `meme.json` (clipe, ini, fim, gancho com *negrito*, faixa do público, crop se veio de outra página) →
`python3 scripts/montar_meme.py posts/<post>`. Legenda com crédito ao autor + linha do Primeira Classe + #memesdeingles.

## Cena que ensina (19h qui = cena de filme; também nos memes de série) — 04/12, pedido do usuário (ref. "Speak Fast")
Vídeo de filme/série que o usuário mandar vira AULA, não só meme: `cena.json` (clipe, crop só da cena — nunca texto/interface de
outra página —, `titulo` em 2 tarjas, `lento` 0.65, `falas` [{ini, fim, en, pron, pt, foco 0–1}], `cta` = frase do público) →
`python3 scripts/montar_cena.py posts/<post>`. Cada fala: normal → 🐢 devagar (mesma fala a 0,65x) → "🗣️ Sua vez! Repete" (pausa
congelada) → whoosh para a próxima. Cena grande (quadrada, `foco` escolhe o lado de quem fala), tradução amarela, cartão branco com
pronúncia vermelha + inglês. SEM faixa durante o vídeo: no fim a IMAGEM CHEIA do Eagle Primeira Classe (tamanho story) sobe.
Escolher 3–5 falas curtas (A1/A2); fala longa demais → `"vez": false`. Tempos das palavras: Whisper `small.en` com word_timestamps.
Exemplos: posts/2026-12-10_cena-01-plataforma, 2026-12-15_meme-07-fala-rapido, 2026-12-17_cena-02-up. Sem vídeo: ABC no lugar.

## Carrosséis (09h)
- **Caderno**: `caderno.json` → `python3 scripts/carrossel_caderno.py posts/<post>`.
- **Repita**: 12 frases A1 + capa gerada (`scripts/imagem_gemini.py ... --proporcao 3:4`) + print do perfil
  (`assets/marca/perfil_instagram.jpg`) → `python3 scripts/carrossel_tt.py posts/<post>`.
- **Iniciante × Nativo**: `nativo.json` (5 pares até 5 palavras) → `python3 scripts/carrossel_nativo.py posts/<post>`.
- **Não confunda / Pronúncia / A pronúncia é igual / Vocabulário**: `variado.json` (`tipo`: confunda | pronuncia | igual | vocab)
  → `python3 scripts/carrossel_variado.py posts/<post>`. Um emoji por quadro.
Todos terminam com o print do perfil. Sem custo de API (exceto a capa do Repita).

## Stories (12h, até 3)
`posts/<data>_stories/stories.json` (`frames` com html + personagem, `frases: []`, espaço vazio para os adesivos) +
`instrucoes.md` (enquete com as 2 opções; link com o texto do adesivo e a URL com UTM) →
`python3 scripts/montar_stories.py posts/<data>_stories`. Modelo: `posts/2026-12-04_stories`.

## Publicar / avisar
- Preparar: `python3 scripts/publicar_instagram.py posts/<post> --so-preparar`
- Publicar (só com "aprovado", no dia): `python3 scripts/publicar_instagram.py posts/<post>`
- Entrega organizada do dia: `python3 scripts/entrega_dia.py <AAAA-MM-DD>`
- Custo (na raiz): `python3 scripts/custos.py relatorio eagle-english/posts/<post>`
