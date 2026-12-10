# Referência de estilo 01: apresentador + POV de preparo

Reel de referência enviado pelo dono em 12/12. `ref.mp4`: 27,8 s, 720×1280, 30 fps. A transcrição com tempo por palavra está em `transcricao.txt` e os quadros-chave em `k_*.png` / `sheet.jpg`.

## Quadro a quadro

| Tempo | Plano | O que acontece | Narração (palavra que puxa o corte) | Legenda |
|---|---|---|---|---|
| 0,0–3,8 | **Apresentador**: plano médio frontal, celular apoiado na mesa da cozinha simples (armários, filtro de barro, pia) | Ele olha pra lente e derrama suco vermelho num pepino pequeno, que **cresce** (demonstração visual / metáfora). A boca mexe (0,0–3,9 s, medido com MediaPipe) | "Toma esse suco hoje e veja isso acontecer." | 2–3 palavras |
| 3,8–4,0 | **Corte seco** para o POV | O celular agora está na mão dele, olhando pra mesa de cima, com o chão aparecendo | (sem palavra) | n/a |
| 4,0–5,5 | POV de cima | A mão solta meia beterraba no liquidificador | "meia **beterraba**" | ativa amarela |
| 6,0–7,5 | POV (corte de salto, mesma posição) | Pedaço de melancia | "um pedaço de **melancia**" | n/a |
| 8,0–8,8 | POV | Meio limão espremido | "meio **limão**" | n/a |
| 9,0–11,0 | POV | Colher do pó no copo | "uma colher de **maca peruana**" | n/a |
| 11,8–12,8 | POV | Tampa no liquidificador; água gelada | "com **água gelada**" | n/a |
| 13,1 | **Corte seco** | n/a | "E aqui está o **segredo**" | n/a |
| 13,1–21,0 | POV, **produto na lente** | As mãos erguem o saquinho até perto da câmera e giram (o segredo) | "Essa é a maca peruana que eu uso… todo mundo deveria tomar" | n/a |
| 21,0–27,8 | POV | Mãos colocam mais pó no copo enquanto ele fala o CTA | "comenta EU QUERO e me segue" | n/a |

## Regras de montagem extraídas

1. **Dois modos só:** um **gancho de apresentador** (frontal, com demonstração visual absurda/surpreendente) e depois **POV de cima** com as mãos dele. Um cenário só, sem troca de ambiente e sem fusão.
2. **O ingrediente entra NA PALAVRA.** Cada corte cai exatamente quando a narração diz o nome do ingrediente. É isso que dá ritmo.
3. **Cortes secos / de salto** dentro do mesmo enquadramento POV. Nada de zoom digital, congelamento ou transição desenhada.
4. **O segredo vai até a lente:** a mão aproxima o item da câmera, em foco, e gira. É o momento "guardar/salvar".
5. **Tela limpa:** só legenda. Sem título, sem etiquetas de receita.
6. **Legenda:** 2–3 palavras por vez, fonte condensada em negrito itálico (tipo Anton), branca com contorno preto grosso, palavra ativa em amarelo, no meio-baixo da tela.
7. **Som:** voz na frente (≈ −17 dB médio) e uma **trilha bem baixa por baixo** (≈ −25 dB, audível nas pausas da fala). Os sons de preparo são discretos.
8. **Duração ~28 s**, com o CTA nos últimos ~6 s, sobre imagem de ação (não sobre um plano parado).

## Como adaptamos ao Seu Tião

| Referência | Seu Tião (post 02 em diante, estilo "apresentador-pov") |
|---|---|
| Pepino que cresce (duplo sentido) | **Folha de couve murcha que se levanta** com o suco: mesma surpresa visual, sem malícia, coerente com "saúde sem sermão" |
| Boca mexendo no gancho | O Muse não sincroniza com a nossa voz. Por isso ele **olha pra lente de boca fechada, faz a ação e reage** (sobrancelha, sorriso), com a narração por cima. Plano A2 (close da folha) intercalado para o gancho não depender do rosto |
| Mãos sem identidade | Mãos **dele**: anel de prata na mão direita e mangas jeans claras dobradas (continuidade com a bíblia). No POV aparece a camisa aberta embaixo do quadro, como na referência |
| Produto vendido (maca peruana) | **Segredo da roça**: gengibre na lente, sem produto e sem link |
| CTA "comenta EU QUERO e me segue" | **"Gostou? Curte e segue o Seu Tião…"**: a receita já vai inteira no vídeo e na legenda; a palavra-chave de DM está suspensa |
| Sem selos | Só legenda + selo do CTA e assinatura "Saúde sem sermão." no fim (regra da bíblia). **Nunca** selo de aviso ("vídeo ilustrativo" etc.): o rótulo de IA fica só na configuração da publicação |
| Trilha baixa | trilha-viola a −25 dB + sons diegéticos do preparo (faca, laranja, gelo, liquidificador) |

## Como dividir a geração (para qualquer receita nesse estilo)

- **Grupo A · Apresentador** (cenário 14_cenario_cozinha_mesa): A1 gancho com demonstração, A2 close alternativo do gancho, A3 reação/respiro, A4 CTA (brinde, gole, aponta pra lente).
- **Grupo B · POV preparo** (15_cenario_mesa_cima + 04_maos): B0 mesa posta, depois **um clipe por ingrediente** (B1, B2…), cada um começando com o ingrediente já na mão.
- **Grupo C · O segredo:** C1 item na lente (POV), C2 o item indo pro copo, C3 segredo alternativo com o apresentador (dedo perto da boca fechada).
- **Grupo D · Bater e servir:** D1 tampa e bate, D2 despeja no copo, D3 macro do copo.

Cada clipe tem ≤10 s e um quadro inicial próprio (`posts/<post>/quadros/`). Os clipes só de mãos usam bloco "ONLY HIS HANDS… NO FACE" (`scripts/prompts_muse.py`) e âncora curta de mãos no quadro inicial (`scripts/quadros.py`).
