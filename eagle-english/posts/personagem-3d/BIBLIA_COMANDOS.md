# Bíblia de comandos — Cenas encenadas 3D (Muse + montagem aqui)

Complementa `BIBLIA_PERSONAGEM.md` (quem é a Ana, figurinos, expressões, cenários).
Aqui: **como pedir cada clipe ao Muse**, como a fala casa com a boca, e como a montagem junta tudo.

## 0. Fluxo (ordem obrigatória)

1. **Roteiro** (`posts/<post>/roteiro.md`): falas em en/pt, plano a plano.
2. **Vozes primeiro, aqui no Gemini** (`scripts/vozes.py`, Achird pt e en; `checar_estalos`).
   Medir a duração de cada fala → ela define quanto tempo de boca mexendo pedir em cada clipe.
3. **Prompts do Muse** gerados a partir dos modelos abaixo, já com os segundos de fala de cada clipe.
4. Muse devolve clipes **≤ 8 s, sem áudio** → pasta `posts/<post>/cenas/`.
5. **Montagem aqui** (ffmpeg): corte do 1º segundo, voz por cima, legenda, congelamento, pronúncia, transições, CTA.

## 1. Bloco fixo (colar no início de TODO prompt do Muse)

```
Anexos: 01_ref_base.png + 04_figurinos.png + o cenário (05–08, 10 casa) + 11_figurantes.png se houver figurante
+ 12_panico.png nos planos de trava + 13_close_rosto.png nos closes + 09_filha.png se a filha aparecer.
Same 3D animated woman as the reference images: Brazilian, about 40, tan skin, shoulder-length dark brown wavy hair,
brown expressive eyes, small gold stud earrings, friendly round face, average build. 3D animated feature-film style,
soft stylized proportions, warm cinematic lighting, family-friendly comedy. Keep face, hair, skin tone, proportions and
outfit identical across all shots. Vertical 9:16. Duration: {N} seconds (max 8). No dialogue audio, no subtitles,
no on-screen text, no logos, no readable signs. Only the characters described; no extra people in focus (background
people blurred and still). Natural hands with five fingers; objects (passport, menu, phone) stay in the same hand.
Start with 1 second of the character almost still (this second will be cut) and keep the last 0.5 second nearly still.
```

## 2. Movimento de fala (boca × áudio do Gemini)

A voz é dublada depois, então o Muse só precisa de boca mexendo **no tempo certo**:

- Pedir sempre em segundos, contando o 1 s de respiro:
  `From 1.0s to {1.0 + duração_da_fala}s she talks naturally (simple mouth movement, small head nods, hand gestures);
  after that she stops talking and keeps a {expressão} expression.`
- Fala do figurante: mesmo comando, mas com `the waiter talks… while she listens`.
- Fala ≤ 6 s por clipe (sobra margem). Fala maior → dividir em 2 clipes.
- **Lip-sync exato não existe**: boca "flap" serve. Montagem encaixa a voz no início do movimento (tolerância ±0,2 s);
  se a boca parar antes da voz, cortar para plano de reação (contraplano) em vez de esticar.
- Personagem que NÃO fala no clipe: pedir `mouth closed` (evita boca mexendo sem voz).

## 3. Tipos de plano (modelos de comando)

| Código | Uso | Comando (depois do bloco fixo) |
|---|---|---|
| P1 abertura | situar o cenário (2–4 s) | `Wide establishing shot of {cenário}. She {ação simples}. Slow gentle push-in.` |
| P2 pergunta | figurante pergunta | `Medium shot over her shoulder, the {figurante} faces camera and talks from 1.0s to {t}s, friendly. She is seen from behind, mouth closed.` |
| P3 trava | humor | `Medium close-up of her face. She freezes in exaggerated comedic panic: wide eyes, stiff smile, a tiny sweat drop, holds still for 2 seconds, then blinks twice. Mouth closed. Static camera.` |
| P4 confusa/pensando | antes da lição | `Medium close-up, she looks confused, one eyebrow up, then puts a finger on her chin thinking. Mouth closed.` |
| P5 resposta | ela acerta | `Medium shot, she smiles confidently and talks from 1.0s to {t}s, small hand gesture, warm eye contact with the {figurante} (off-camera right).` |
| P6 reação figurante | fecha a troca | `Medium shot of the {figurante}, smiles and nods, gives a thumbs up. Mouth closed.` |
| P7 vitória | final | `Medium shot, she does a happy little victory fist pump and laughs, proud. Mouth closed. Slight camera push-in.` |
| P9 filha | cena da lição | `At the dining table in the living room (10_casa), the daughter (09_filha) shows her English homework and asks something, talking from 1.0s to {t}s; the mother (figurino D) listens. Mother mouth closed.` |
| P8 casa | abertura/fecho opcional | `At home on the sofa in figurino D, she studies on a phone (screen not visible), then looks at camera and smiles.` |

## 4. Câmera e continuidade

- **Câmera:** estática ou push-in lento. Nada de giro, drone, zoom rápido (deforma o 3D e muda o rosto).
- **Eixo:** Ana sempre à ESQUERDA do quadro, figurante à DIREITA (olhares coerentes no corte).
- **Luz e hora:** iguais ao cenário-base do vídeo inteiro (restaurante = noite; aeroporto/hotel/café = dia).
- **Figurino:** um só por vídeo (tabela da bíblia da personagem). Repetir no prompt de cada clipe.
- **Objetos de mão:** passaporte, cardápio, mala — mencionar em todo clipe em que aparecem.
- Se um clipe mudar o rosto/roupa: refazer só ele (não montar com rosto diferente).

## 5. Transições (feitas aqui na montagem, nunca pedidas ao Muse)

| Momento | Transição |
|---|---|
| Entre planos da mesma cena | corte seco (no início do movimento) |
| Trava → lição | **congelamento** do quadro da P3 + zoom 1,0→1,15 em 0,4 s + "record scratch"/whoosh + escurece 40% |
| Lição → volta à cena | whoosh + flash branco 4 quadros |
| Final → CTA | corte seco para o cartão de CTA (padrão atual) |

Sempre cortar o **1º segundo** de cada clipe do Muse (CORTE = 1.0, ajustar por clipe se precisar).

## 6. Camada de texto e voz (montagem)

- **Gancho POV** na tela nos 2 primeiros segundos (5–8 palavras, Poppins ExtraBold, contorno).
- **Fala em inglês:** legenda amarela + pronúncia escrita branca embaixo (padrão do perfil: minúsculo, acento guia).
- **Tradução:** verde, só na lição.
- **Lição:** sobre o quadro congelado escurecido, 2–3 respostas A1 (1–4 palavras), narração pt Achird + en Achird.
- Voz única: Achird (pt `gemini-3.8-flash-tts`, en `gemini-3.8-flash-lite-tts`), pt-BR/en-US forçados. Figurante também é Achird.
- Música: nenhuma ou bem baixa (pesquisa: voz própria domina). Efeitos: whoosh, scratch, ding na vitória.
- Sem preço, sem marca, sem promessa de fluência. CTA de comentário no fim.

## 7. Plano padrão de um Reel (~35–45 s, 4 a 6 clipes do Muse)

| # | Plano | Clipe | Áudio |
|---|---|---|---|
| 1 | P1 ou P2 | 4–8 s | en (pergunta do figurante) + gancho POV na tela |
| 2 | P3 trava | 4–5 s | silêncio + efeito |
| 3 | congela → lição | (quadro da P3) | narração pt + en, 12–18 s |
| 4 | P2 de novo (mesma pergunta) | reaproveita o clipe 1 | en |
| 5 | P5 resposta | 5–7 s | en (resposta da Ana) |
| 6 | P6/P7 | 3–5 s | ding / risada |
| 7 | CTA | cartão | pt (~3 s) |

## 8. Checklist antes de pedir ao Muse

- [ ] Vozes geradas e medidas (segundos no prompt).
- [ ] Bloco fixo + anexos certos (ref_base + figurinos + cenário).
- [ ] Cada clipe ≤ 8 s, uma ação, 1 s de respiro no início.
- [ ] Quem fala tem janela de boca; quem não fala tem `mouth closed`.
- [ ] Ana à esquerda, figurante à direita; mesmo figurino e luz em todos.
