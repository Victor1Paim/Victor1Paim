# Comandos do Muse — cenas de até 10 s (UGC)

Adaptado do fluxo da Ana (Eagle English, `eagle-english/posts/personagem-3d/BIBLIA_COMANDOS.md`), que já funciona.
Complementa `BIBLIA.md` (quem é o Seu Tião, figurino, cenários).

## 0. Ordem obrigatória de um post

1. **Roteiro** (`posts/<post>/roteiro.md`) a partir de `posts/_modelo/`: fala por clipe.
2. **Vozes primeiro** (Gemini TTS): `python3 scripts/voz.py gerar posts/<post>` → um `.wav` por fala + duração medida.
3. **Prompts do Muse**: `python3 scripts/prompts_muse.py posts/<post>` monta o `PROMPT_MUSE.md` com o bloco fixo e
   os segundos de boca mexendo de cada clipe (vêm da duração da fala).
4. Você gera no Muse e solta os clipes em `posts/<post>/cenas/M1.mp4 … Mn.mp4` (sem áudio; se vier áudio, é descartado).
5. **Efeitos** (ElevenLabs): `python3 scripts/sfx.py posts/<post>`.
6. **Montagem**: `python3 scripts/montar.py posts/<post>` → `posts/<post>/final.mp4` + capa + conferência.
7. Custo: `python3 ../scripts/custos.py relatorio posts/<post>`.

## 1. Orçamento de tempo de um clipe de 10 s

```
0,0–1,0 s  respiro (quase parado)  → CORTADO na montagem
1,0–9,5 s  ação + fala             → até 8,5 s úteis; fala ≤ 7 s por clipe
9,5–10 s   quase parado            → ponto de corte seguro
```
Fala maior que 7 s → dividir em 2 clipes (troca de plano no meio: rosto → mãos).

## 2. Bloco fixo (colar no início de TODO prompt)

```
Attachments: 01_rosto_base.png + 02_corpo_figurino.png + 05_plano_padrao.png + the scene (06 mesa do sítio / 07 de cima / 08 fogão a lenha / 09 horta) [+ 04_maos.png on hand close-ups].
Same man as the reference images: Seu Tião, Brazilian countryside man, 62 but looks younger, very fit
(broad shoulders, defined chest and abs), sun-tanned light-brown skin, short salt-and-pepper hair, neat short white-and-gray beard
and mustache, brown eyes, playful smile. Worn natural straw hat with thin black band, light-blue faded
denim shirt fully unbuttoned and open, sleeves rolled to the elbows, faded blue jeans, brown leather belt. Silver
ring on his right hand. Photorealistic UGC smartphone video, natural light, vertical 9:16. Keep face, hat, shirt and
proportions identical to the references. Duration: {N} seconds (max 10). No subtitles, no on-screen text, no logos,
no flags, no readable labels, no music. Only him in frame (no other people). Natural hands with five fingers; objects
stay in the same hand. Start with 1 second almost still and keep the last 0.5 second nearly still.
```

## 3. Boca × voz (dublagem Gemini)

- O Muse só precisa mexer a boca **no tempo certo**; a voz entra na montagem.
- Sempre em segundos, contando o respiro de 1 s:
  `From 1.0s to {1.0 + dur}s he talks to the camera naturally (clear mouth movement, small head nods, hand gestures);
  after that he stops talking and keeps a {expressão} expression, mouth closed.`
- Clipe sem fala: `mouth closed` (evita boca mexendo sem voz).
- Tolerância de encaixe ±0,2 s. Se a boca parar antes da voz: cortar para o plano das mãos (M3) e deixar a voz seguir em off.

### Aprendido no post 01 (clipes reais)

- O Muse **abre o clipe no quadro do 05_plano_padrao** e a câmera "entra" na cena no 1º segundo (às vezes 1,5 s):
  o corte de entrada é por clipe (`corte` no post.json), conferido nos quadros.
- A boca **não segue** o tempo pedido no prompt (ex.: M5 pedia 1,0–6,2 s e falou ~3,0–5,0 s). Depois de receber os
  clipes: `python3 scripts/boca.py posts/<post>` (MediaPipe, grátis) + quadros a 4 fps, e ajustar `atraso` da voz.
- Clipe pedido com 6–7 s pode voltar com 10 s: sem problema, o `usar` limita.

## 4. Planos-modelo

| Código | Uso | Comando (depois do bloco fixo) |
|---|---|---|
| **G1 gancho-metáfora** | 0–3 s, sem fala | `Medium shot at the rustic farm table (06_cenario_varanda). He slowly pours {ingrediente} over {objeto-metáfora}; the {objeto} visibly {transformação} as it touches it. He watches it with a raised eyebrow. Mouth closed. Static camera.` |
| **G2 gancho-copo** | 0–3 s, pilar A | `Close-up of the counter: his hand pours a vivid {cor} juice into a tall glass, whole {ingredientes} beside it. Slow push-in. No face needed.` |
| **G3 gancho-segredo** | 0–3 s | `Medium close-up, he leans toward the camera holding {ingrediente secreto} up next to his face, mischievous half smile, one eyebrow up. Mouth closed.` |
| **P promessa** | 3–6 s | `Medium shot behind the table, he looks straight into the lens and talks from 1.0s to {t}s, confident, small nod; then a proud smile.` |
| **R1 receita-rosto** | ingredientes | `Medium shot, he picks up {ingrediente} and shows it to the camera while talking from 1.0s to {t}s, then drops it into the blender.` |
| **R2 receita-cima** | ingredientes | `Top-down shot of the farm table (07_cenario_cima): his hands add {ingrediente 1}, then {ingrediente 2}, into the glass blender, steady and unhurried. No face. ` |
| **S segredo** | 20–25 s | `Medium close-up, he looks left and right as if someone could hear, leans in and talks from 1.0s to {t}s in a low confidential way, holding {ingrediente secreto}; then winks.` |
| **C CTA** | 25–30 s | `Medium shot, he adjusts the brim of his straw hat with two fingers, smiles widely and talks from 1.0s to {t}s with a "come here" hand gesture toward the camera.` |
| **B brinde** | fecho opcional | `Medium shot, he raises the full glass toward the camera, drinks a sip, satisfied "ahh" face. Mouth closed after.` |

## 5. Câmera e continuidade

- Câmera parada ou push-in lento. **Nada** de giro, drone, zoom rápido (troca o rosto).
- Mesa sempre à frente dele; luz sempre da esquerda (C1/C3) — repetir no prompt quando o Muse errar.
- Copo/liquidificador no mesmo lugar (direita da bancada) em todos os clipes do mesmo vídeo.
- Clipe que mudou rosto, chapéu ou camisa: refazer **só ele**.

## 6. Transições (na montagem, nunca no Muse)

| Momento | Transição |
|---|---|
| Entre clipes | Corte seco no gesto |
| Promessa | "Pop" + palavra gigante entra com escala 0,6→1,05→1,0 |
| Segredo | Congela 0,3 s + zoom 1,0→1,12 + "ding" |
| CTA | Corte seco; selo da palavra-chave pulsando |

## 7. Idioma

Prompts do Muse em inglês (o gerador entende melhor). A fala é dublada depois em **português do Brasil** (Gemini, `pt-BR`); o Muse só mexe a boca.
