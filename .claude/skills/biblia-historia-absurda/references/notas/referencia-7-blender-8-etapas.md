# Referência 7: "Claude + Blender, 8 etapas" (Reels, 25,4 s, recebido em 06/12/2026) — análise quadro a quadro

Arquivo do dono (SaveClip…eogls3x0ec.mp4), 720×1280, **24 fps**, só trilha (sem narração), −14,0 LUFS, LRA 3,8 LU.
Um beco é construído no Blender em 8 etapas (com skills próprias do Claude): de um bloco colorido de brinquedo a uma
cena noturna de chuva quase fotográfica. **Copiar a fórmula, nunca a obra.**

## Medições (scripts/medir-ritmo.py + luminância média)
- Movimento médio 3,9 · 55 % parado · 0,8 evento forte/10 s: **câmera travada** de propósito. Entre as transições a
  diferença de quadro é ~0,2 (imagem congelada); cada etapa fica ~1,5–2 s na tela e a transição dura ~0,5 s.
- Ritmo: 8 etapas em ~16 s → **uma mudança a cada ~1,9 s**. O que prende não é a câmera, é a **progressão**.
- Chuva animada "em dois" (alterna 0,2 / 2,1 a cada quadro = 12 desenhos por segundo): textura de animação feita à mão.
- Luminância: 107 (dia, blocos) → 72 (cor) → 52 (textura) → 65 (molhado) → **29 (luz noturna)** → 58 (neblina): o
  vídeo escurece para depois "acender" — a cena mais bonita é a mais escura.

## Linha do tempo
| Tempo | Tela | Técnica |
|---|---|---|
| 0,0–2,5 | "I got from HERE to HERE" | **Tela dividida antes/depois**: blocos de brinquedo à esquerda, cena final à direita. Selo "Claude + Blender". |
| 2,6–3,8 | "How? 8 steps" | Avanço rápido de câmera pelos blocos (único movimento grande). |
| 4,0 | 1 · model ("the real shapes") | **Feixe de luz vertical varre** a tela e revela o modelo cinza (maquete). Barra de 8 segmentos no topo. |
| 6,0 | 2 · base colour ("one flat colour each") | Feixe horizontal; cada objeto ganha uma cor chapada. |
| 7,8 | 3 · texture ("dirt, cracks and stains") | Dissolve: sujeira, rachaduras e manchas entram. |
| 9,7 | 4 · shading ("wet, shiny or dull") | O chão fica **molhado e espelhado** (reflexo). |
| 11,6 | 5 · lighting ("street lamp + blue window") | **Íris/lente circular** fecha e abre: noite, poste quente e janela azul (contraste quente × frio). |
| 13,6 | 6 · fog ("now you can see the light") | Neblina volumétrica: os fachos de luz aparecem. |
| 15,4 | 7 · rain ("drops, splashes, rings") | Riscos de chuva, respingos e anéis nas poças (em dois). |
| 17,4 | 8 · post-processing ("glow, contrast, film grain") | Varredura vertical; brilho, contraste e granulação. |
| 18,5–22,4 | "to HERE" / "0 downloaded models, just Claude + Blender" | Push-in lento na cena final (o prêmio). |
| 22,7–25,4 | "Which step changed it the most?" + lista 1–8 | Volta à tela dividida; a lista acende item por item = **pergunta de comentário** com resposta fácil. |

## O que isso ensina para o Engenharia Absurda
### Formato
- **Antes/depois em tela dividida no gancho** e **contador de etapas com barra** (1/8 … 8/8): ótimo para "Como
  Funciona" (as peças de uma máquina) e para o "E se?" (as etapas do tempo). A pessoa fica para ver o fim.
- **Transições de revelação** curtas (varredura de luz, íris) — servem entre etapas de um mesmo cenário (câmera
  parada), não entre lugares diferentes (lá continua valendo a câmera fluida).
- **CTA "qual etapa mudou mais?"** com a lista na tela: pergunta com resposta fácil e com porquê.

### Tirar o máximo do Blender (o nosso render final continua no three.js com sombreamento de dois tons)
1. **Bake de oclusão (AO) nas texturas** — testado na nuvem em 06/12: Cycles na CPU, 2,7 s num objeto simples.
   A sombra de contato (cantos, pés de móveis, encontro parede/chão) fica "pintada" na textura e o nosso
   sombreamento ganha profundidade sem custo de render. **Prioridade 1** (`comum.py`: `assar_ao(obj)`).
2. **Texturas com sujeira, rachaduras e manchas** (etapa 3 da referência): máscaras de sujeira nos cantos (a partir
   do AO), escorridos verticais, desgaste nas arestas (a partir da curvatura). Hoje as nossas texturas são manchas
   uniformes.
3. **Mais objetos por cenário** (o beco tem dezenas: lixeiras, sacos, escada de incêndio, fios, caixas, poças):
   um "kit de cena" por tema no Blender (rua, obra, cofre, oficina) reaproveitado entre vídeos.
4. **Luz prática** (etapa 5): janelas e lâmpadas emissivas que acendem + luz pontual no three.js nas cenas
   noturnas; contraste quente (lâmpada) × frio (janela/céu).
5. **Atmosfera** (etapa 6): fachos de luz (cones translúcidos ou god rays no pós) e neblina em camadas.
6. **Clima** (etapa 7): chuva/neve/poeira como partículas instanciadas animadas "em dois", respingos e anéis.
7. **Superfície molhada/brilhante** (etapa 4): brilho especular em desenho no `shade.ts` para metal e chão
   molhado (hoje só temos luz/sombra).
8. **Pós** (etapa 8): granulação de filme leve e aberração cromática mínima somadas ao bloom/grade que já temos.
9. **Revelação "maquete → cor"** como recurso de explicação (casa com a referência 6): o objeto entra cinza e
   ganha cor e textura quando a narração explica.
10. **Render final no Blender** só para planos especiais e curtos (Cycles na CPU leva ~30–60 s por quadro em
    1080×1920): um "plano herói" de 2–3 s fotográfico num "E se?", nunca o vídeo inteiro.
