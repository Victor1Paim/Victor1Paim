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

## 1b. Formato dos anexos (regra desde 12/12, post 03)

- **Quadro inicial sempre 1080×1920 (9:16 exato).** Com o quadro em 2:3 (1024×1536) o Muse às vezes devolvia o clipe
  em 768×1152: ele puxa a proporção da 1ª imagem anexada, mesmo com "9:16" no texto. `scripts/quadros.py` já gera em
  9:16 nativo (gpt-image-2 1088×1920) e acerta para 1080×1920; `scripts/pacote_muse.py posts/<post>` monta o zip
  (JPG, < 25 MB) e reconverte qualquer quadro antigo.
- Conferir cada clipe recebido: 720×1280. Se vier 768×1152 e não der para refazer, a montagem recorta sozinha para
  9:16 (`object-fit: cover`, perde um pouco das laterais): serve em plano de cima e close de copo, evitar em plano do
  apresentador.
- Arquivo de vídeo para o Drive com **menos de 10 MB** (limite do conector que baixa os clipes).

## 2. Bloco fixo (colar no início de TODO prompt)

```
Attachments: the START FRAME image first, then 01_rosto_base.png + 02_corpo_figurino.png (+ 04_maos.png on hand close-ups).
The video starts EXACTLY on the first attached image (start frame): same framing, same light, same objects.
Same man as the reference images: Seu Tião, Brazilian countryside man, 62 but looks younger, very fit
(broad shoulders, defined chest and abs), sun-tanned light-brown skin, short salt-and-pepper hair, neat short white-and-gray beard
and mustache, brown eyes, playful smile. Worn natural straw hat with thin black band, light-blue faded
denim shirt fully unbuttoned and open, sleeves rolled to the elbows, faded blue jeans, brown leather belt. Silver
ring on his right hand. Photorealistic UGC smartphone video, natural light, vertical 9:16. Keep face, hat, shirt and
proportions identical to the references. Duration: {N} seconds (max 10). HE NEVER TALKS: mouth closed or a natural
closed-mouth smile the whole clip (a narration voice-over is added later). No subtitles, no on-screen text, no logos,
no flags, no readable labels, no music. Only him in frame (no other people). Natural hands with five fingers; objects
stay in the same hand. Smooth continuous motion from the first frame, no sudden camera jumps; keep the last 0.5 second nearly still.
```

## 3. Narrador (voz em off) — regra desde 12/12

- Seu Tião **não fala no vídeo**: a narração (Gemini, Iapetus) entra por cima na montagem. No Muse ele só atua:
  olhar, sorriso de boca fechada, aceno, sobrancelha, gesto com a mão, ação na receita.
- Por isso o clipe **não precisa** ter a duração da fala: a fala atravessa cortes (J/L-cut). Pedir o clipe com
  1–2 s a mais que o trecho narrado sobre ele.
- Cada clipe parte de um **quadro inicial** (`posts/<post>/quadros/Cn.png`, gerado por `scripts/quadros.py`), anexado
  em 1º lugar. O Muse começa nele, então o corte de entrada é curto (≈0,3 s) e não há "salto".

### Aprendido no post 01 (clipes reais)

- O Muse **abre o clipe no quadro do 05_plano_padrao** e a câmera "entra" na cena no 1º segundo (às vezes 1,5 s):
  o corte de entrada é por clipe (`corte` no post.json), conferido nos quadros.
- A boca **não segue** o tempo pedido no prompt (ex.: M5 pedia 1,0–6,2 s e falou ~3,0–5,0 s). Depois de receber os
  clipes: `python3 scripts/boca.py posts/<post>` (MediaPipe, grátis) + quadros a 4 fps, e ajustar `atraso` da voz.
- Clipe pedido com 6–7 s pode voltar com 10 s: sem problema, o `usar` limita.
- (12/12) Formato com fala na boca descontinuado: virou narrador + quadro inicial por clipe.

## 4. Planos-modelo

| Código | Uso | Comando (depois do bloco fixo) |
|---|---|---|
| **G1 gancho-metáfora** | 0–3 s, sem fala | `Medium shot at the rustic farm table (06_cenario_varanda). He slowly pours {ingrediente} over {objeto-metáfora}; the {objeto} visibly {transformação} as it touches it. He watches it with a raised eyebrow. Mouth closed. Static camera.` |
| **G2 gancho-copo** | 0–3 s, pilar A | `Close-up of the counter: his hand pours a vivid {cor} juice into a tall glass, whole {ingredientes} beside it. Slow push-in. No face needed.` |
| **G3 gancho-segredo** | 0–3 s | `Medium close-up, he leans toward the camera holding {ingrediente secreto} up next to his face, mischievous half smile, one eyebrow up. Mouth closed.` |
| **P promessa** | 3–6 s | `Medium shot behind the table, he looks straight into the lens with a warm closed-mouth smile, small nod, opens one hand as if welcoming. Slow push-in.` |
| **R1 receita-rosto** | ingredientes | `Medium shot, he picks up {ingrediente} and shows it to the camera while then drops it into the blender.` |
| **R2 receita-cima** | ingredientes | `Top-down shot of the farm table (07_cenario_cima): his hands add {ingrediente 1}, then {ingrediente 2}, into the glass blender, steady and unhurried. No face. ` |
| **S segredo** | 20–25 s | `Medium close-up, he looks left and right as if someone could hear, leans in holding {ingrediente secreto} next to his face, mischievous closed-mouth smile, one eyebrow up; then winks.` |
| **C CTA** | fim | `Medium shot, he raises the mug toward the camera in a small toast, then touches the brim of his straw hat with two fingers and points at the camera with a friendly wink, closed-mouth smile.` |
| **B brinde** | fecho opcional | `Medium shot, he raises the full glass toward the camera, drinks a sip, satisfied "ahh" face. Mouth closed after.` |

### Planos do estilo apresentador + POV (post 02 em diante)

| Código | Uso | Comando (depois do bloco fixo) |
|---|---|---|
| **APR apresentador** | gancho, reação, CTA | `Frontal medium shot, smartphone propped on the kitchen table at his chest height (presenter framing): he sits at the light wooden table in the simple farmhouse kitchen (14_cenario_cozinha_mesa), framed from the waist up… {ação}. Static camera.` |
| **POV ingrediente** | 1 por ingrediente | `Strict top-down POV from his own eyes looking down at the table (15_cenario_mesa_cima), smartphone held at chest height with a slight natural handheld sway; only his hands and forearms enter the frame (silver ring on the right hand, rolled light-blue denim sleeves). No face. His hand drops {ingrediente} into the glass blender jar…` |
| **LENTE segredo** | segredo | `POV, his right hand brings {segredo} very close to the lens and slowly turns it, sharp focus on it, table blurred below. Handheld. No face.` |

Clipe com "No face" na ação recebe, no lugar do bloco fixo, o bloco **ONLY HIS HANDS AND FOREARMS… NO FACE, no head,
no hat** (`scripts/prompts_muse.py`). O quadro inicial desses clipes usa âncora só de mãos (`scripts/quadros.py`), senão
o gerador de imagem coloca o rosto dele no POV.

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
