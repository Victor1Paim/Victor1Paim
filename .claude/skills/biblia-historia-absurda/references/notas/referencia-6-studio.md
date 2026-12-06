# Referência 6: "Coded Shorts Studio" (Reels, 30 s, recebido em 06/12/2026) — análise quadro a quadro

Arquivo enviado pelo dono (SaveClip…qHLZMfSMrQ0mAa2Vxy_NM.mp4), 720×1280, 30 fps, 900 quadros, inglês. É um anúncio
feito no mesmo estilo do nosso (personagem 2D de cartão num mundo 3D, contorno preto), com um apresentador que fala
com a câmera. **Copiar a fórmula, nunca a obra.**

## Medições (scripts/medir-ritmo.py, 90×160, diferença média entre quadros, escala 0–255)
| Métrica | Referência 6 | 006 Eiffel | 007 Torres p1 | 008 Avião | 005 BC p1 |
|---|---|---|---|---|---|
| Movimento médio por quadro | **12,8** | 1,4 | 2,0 | 1,0 | 3,0 |
| Quadros praticamente parados (<3) | **5 %** | 91 % | 89 % | 98 % | 72 % |
| Eventos de movimento forte (>20) | **13 por 10 s** | 1,6 | 1,2 | 1,0 | 2,3 |
| Quadros de corte/impacto (>35) | 41 em 30 s | 7 em 62 s | 7 em 65 s | 4 em 60 s | 11 em 57 s |
| Loudness | −14,2 LUFS, **LRA 1,7 LU** | −13,6 | −14,4 | −14,3 | −14,5 |
| Narração | ~165 palavras/min, pausas cortadas | ~145 | ~130 | ~165 | ~140 |

Conclusão: o nosso acabamento (modelo, luz, contorno, mixagem) já está no nível; o que falta é **energia de quadro**.
Os nossos vídeos passam ~90 % do tempo com a imagem quase parada (câmera lenta, personagens de pé); a referência
nunca para: há um "golpe" visual a cada ~0,8 s.

## Linha do tempo (o que acontece e como)
| Tempo | Fala | Imagem / técnica |
|---|---|---|
| 0,0–1,6 | "Want to make videos like this?" | Apresentador em plano médio, já falando; expressão muda a cada ~0,5 s (sorriso → riso → maroto). Selo fixo no canto ("50 SEATS SUNDAY") e barra de player ("PLAYING 0:09.2") = meta-narrativa. |
| 1,6–2,1 | "Pause." | Ele estala os dedos: anel/onda saindo da mão (efeito de "pausa"); a barra vira "moment 6 of 31". Pico de movimento (22). |
| 2,7–4,5 | "Now I'm the director." | Gesto de mão a cada palavra (mão no capacete, braço aberto). Fundo trincheira da 1ª Guerra cheio de objetos absurdos (pinos de boliche, pipoca). |
| 5,0–5,6 | "New sergeant." | O personagem de trás é **trocado no lugar** com um puf (troca instantânea + fumacinha). Picos 26/21. |
| 5,7–6,6 | "New light." | **A luz troca**: céu vira azul com reflexo de sol, sombras mudam; câmera gira junto (picos 33–43 por 10 quadros). |
| 6,7 e 7,1 | — | **Cortes de 1 quadro** (picos 47 e 58) marcando a batida da fala. |
| 7,4–8,3 | "New camera." | Push-in brusco até o rosto com **desfoque de movimento** e corte para plano de cima (drone) da trincheira. |
| 8,6–9,4 | "One click each." | Cursor do mouse clica no personagem (anel de clique). Cortes de 1 quadro em 8,87 e 9,03. |
| 9,8–10,6 | "And this whole film?" | **O mundo perde a cor** (vira maquete cinza, "modo argila") com movimento rápido. |
| 11,0–12,0 | "One sentence." | Caixa de prompt digitando a pergunta; **congelamento de 0,5 s** (único momento parado) — pausa para ler. |
| 12,1–14,5 | "Claude Code builds it…" | **Montagem por etapas**: barras "WORLD / LIGHT / CAMERA / COLOR" enchendo; papéis voando montam o cenário; cor volta etapa por etapa. |
| 15,0–17,2 | "It's called Coded Shorts Studio." | **Placa 3D cai de cima** com quique e entra no cenário (texto dentro do mundo, não por cima). Sai voando para cima em 17,0 (whip). |
| 17,3–21,6 | "…not giving this to everyone / nobody stands out" | Cordão vermelho de VIP; o fundo **enche de miniaturas iguais** (grade) = metáfora visual de "todo mundo faz igual". |
| 22,0–22,5 | "So," | Corte de 1 quadro para a placa girando no céu e volta (picos 52 e 49). |
| 22,5–25,0 | "50 seats… Sunday" | Placa "50 SEATS" troca para "SUNDAY 15:00 CET" (virada de placa). |
| 25,5–26,0 | "…knows first." | Whip-pan com desfoque até a placa e volta. |
| 26,5–29,2 | "Want a seat? Comment Studio…" | Personagem segura envelope; **caixa de comentário de rede social** aparece e digita "STUDIO" (o CTA é mostrado, não só dito). |
| 29,3–30,0 | — | "REWIND 0:09.6" e a imagem volta ao começo = **loop perfeito** (o fim emenda no primeiro quadro). |

## Som
- Voz rápida (~165 ppm) com as pausas cortadas; **LRA 1,7 LU**: nível quase constante, nunca há silêncio.
- **Um brilho/whoosh agudo a cada 1–2 s** (picos de agudos em 2,0 / 6,5 / 10,0 / 16,0 / 20,5 / 24,0 / 26,0 / 29,0 s),
  sempre colado a um movimento de câmera ou a uma troca.

## O que adaptar (prioridade) — vira regra em montagem.md, encenacao.md e retencao.md
1. **Um golpe visual a cada ~1 s.** Metas medidas por `scripts/medir-ritmo.py` antes do render final:
   quadros parados ≤ 40 % (hoje ~90 %), ≥ 5 eventos fortes por 10 s (hoje ~1,5). Ferramentas: punch-in curto,
   whip com desfoque (montagem.ts: `whip`, `punch`, `Borrao`), troca de plano a cada 2–3 s, câmera de mão leve.
2. **Cortes de 1–2 quadros nas batidas da fala** (palavra-chave → corte seco para um detalhe e volta).
3. **Personagens sempre vivos:** troca de expressão e gesto a cada 0,6–1 s nos planos de quem fala ou reage
   (hoje só trocamos na palavra-chave).
4. **Apresentador:** o Engenheiro pode aparecer falando com a câmera no gancho e nas viradas (boca animada pela
   amplitude da voz), não só no CTA. Testar num vídeo.
5. **Texto dentro do mundo:** números e nomes em placas 3D que caem com quique (diegético), além dos rótulos 2D.
6. **Mundo mais cheio:** mais objetos de cena (Blender + espalhamento), um ou dois objetos absurdos por cenário.
7. **Revelação "maquete → cor"** nos Como Funciona: o objeto aparece cinza (modelo) e ganha cor quando a
   explicação chega.
8. **Fim em loop:** o último plano volta à composição do primeiro quadro (whoosh de "rebobinar").
9. **Selo fixo de série/parte** no canto ("PARTE 1/2", "E SE?") durante todo o vídeo.
10. **Som em cima do movimento:** um whoosh/brilho curto em cada golpe de câmera; trilha contínua, LRA ~2 LU.

O que **não** copiar: o apresentador e o visual deles, a trincheira com boliche, a barra de player e o CTA de "lista".
