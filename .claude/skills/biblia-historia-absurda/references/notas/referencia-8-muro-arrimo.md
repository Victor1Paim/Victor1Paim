# Referência 8: "Desmontando o Mundo": muro de arrimo (142,8 s, 720×1280, 30 fps). Analisada em 06/12/2026

Explicativo longo (2 min 22 s) num mundo low-poly sem contorno: um personagem quer cortar o barranco do lote para
fazer garagem. O vídeo mostra cada jeito ERRADO falhando (o muro racha, tomba e enterra o carro), volta no tempo e
mostra o jeito CERTO peça por peça: sapata, armadura, formato em L, barbacãs, brita + manta, canaleta, junta de
dilatação, grade, portão. Fecha com o muro pronto, confete e o mascote acenando.

## Estrutura (o que dá para copiar)
1. **Erro → falha → rebobina → conserto.** Cada conceito entra como solução de um fracasso visto antes. São 4 ciclos
   (muro de tijolo sem fundação; muro sem pé; muro sem dreno sob chuva; muro comprido sem junta). A falha é cômica e
   tem vítima fixa (o mesmo carro verde, cada vez mais amassado) — aposta recorrente que vira piada interna.
2. **Controles de tempo na tela.** `▶▶` amarelo no canto quando a obra acelera (time-lapse); `◀◀` branco grande no
   centro com linhas horizontais de VHS quando o vídeo volta para antes da falha. Leitura instantânea, zero texto.
3. **Teste de estresse com o clima.** O muro "certo" ainda passa por uma chuva forte antes de ser aprovado
   (céu escurece, chuva, personagem de guarda-chuva) — a solução tem que sobreviver ao teste na tela.
4. **Corte lateral (seção) do terreno** com camadas de solo e setas: vermelhas = empuxo da terra, azuis = pressão da
   água, verdes = reação/atrito na sapata. As setas surgem uma a uma, cada uma com som.
5. **Raio-x em amarelo:** a peça que a voz nomeia vira amarela translúcida (armadura) e a palavra da legenda fica
   amarela, com o mesmo termo escrito em amarelo junto da peça.
6. **Etiquetas-pílula** brancas com ponto colorido ("• TERRA FIRME", "• BRITA", "• MANTA", "• ÁGUA PASSA", "• SEM DRENO",
   "• 6 A 10 m") presas aos objetos, pequenas, sem moldura pesada — entram com um pop curto.
7. **Partículas didáticas:** bolinhas azuis = água atravessando a brita; caem pelos canos e saem pelas barbacãs.
8. **Planos curtos e rotação contínua:** troca de ângulo a cada 1–3 s, quase sempre com movimento; muitos planos
   fechados de detalhe (cano, junta, ferro) intercalados com o plano geral do lote.
9. **CTA de palavra-chave:** "COMENTA 'CRIADOR' se você quer que eu te ensine a criar um vídeo inteiro desses em um dia"
   + nome do canal + mascote grande acenando no fim. Isca de comentário com promessa (funil para produto/curso).
10. Legenda de uma palavra no centro-baixo, branca com sombra; termo técnico em amarelo.

## Som (mapa automático: `scratchpad/sons/eventos.py`, transientes × palavras do whisper)
- Narração quase contínua (509 palavras em 142 s ≈ 3,6 pal/s, mais rápida que a nossa ~2,5).
- Efeitos colados nos eventos visuais, quase todos **por baixo da voz** (não esperam pausa): whoosh curto a cada
  seta/peça que surge, pop para etiqueta, brilho para o raio-x amarelo, rachar de tijolo, desabamento + metal
  amassando no carro, chuva em loop com o céu escuro, água jorrando dos canos, rebobinar de fita no `◀◀`, zumbido
  acelerado no `▶▶`, confete no "parabéns".
- Densidade: ~12 transientes/10 s (contando sílabas fortes da voz); os efeitos ficam em −28 a −32 LUFS sob a voz.

## Comparação de som entre as referências (mesma medição)
| ref | dur | transientes/10 s | fora da voz/10 s | perfil |
|---|---|---|---|---|
| 4 (tensão) | 74 s | 11,8 | 1,2 | voz densa, pops de interface |
| 5a (what if) | 29 s | 12,9 | 1,4 | whooshes em toda troca |
| 5c (what if, sem voz) | 74 s | 7,6 | 7,2 | só trilha + efeitos: impactos e whooshes a cada etapa |
| 6 (studio) | 30 s | 12,0 | 1,7 | 25 whooshes em 30 s: um por golpe de câmera |
| 7 (blender) | 25 s | 9,5 | 9,4 | trilha + impactos graves marcando cada etapa |
| 8 (arrimo) | 143 s | 12,0 | 1,4 | efeito em cada elemento que surge, sob a voz |
| **nosso 007a** | 65 s | — | — | **18 efeitos pontuais = 2,8/10 s** (fora os ambientes) |

**Conclusão:** estamos com 1/3 a 1/4 da densidade de efeitos das referências. Meta nova: **≥ 6 efeitos pontuais
a cada 10 s** (um por golpe de câmera, seta, etiqueta, placa, número), curtos (0,2–0,6 s) e baixos (−30 a −33 LUFS)
por baixo da voz; os grandes (desabamento, estrondo) continuam como "destaque" com a voz abaixando.

## Sons novos na biblioteca (recriados na ElevenLabs, não copiados das referências)
`transicoes/rebobinar-vhs`, `transicoes/avancar-rapido`, `graficos-ui/seta-surge`, `graficos-ui/etiqueta-pop`,
`graficos-ui/destaque-brilho`, `graficos-ui/confete-parabens`, `materiais/tijolo-racha`, `materiais/muro-desaba-carro`,
`materiais/tremor-terra`, `agua-vento-fogo/chuva-forte` (loop), `agua-vento-fogo/agua-escorre-cano`, `obras/obra-acelerada`.
(+ do 007b: `agua-vento-fogo/incendio-andar`, `materiais/placas-soltam`, `materiais/aco-cede`.)

## O que adotar (proposta, aguardando aprovação do dono)
- **Vertente PA/CF "Erro → conserto":** formato com ciclos de falha + `◀◀` + conserto (ótimo para "por que o prédio
  tem junta", "por que a ponte tem…"). Os `▶▶`/`◀◀` viram componentes do `lib/Elementos.tsx`.
- **Etiquetas-pílula 3D** presas a objetos (complementam a `Placa3D`, que é para números grandes).
- **Raio-x amarelo** na peça nomeada + palavra da legenda em amarelo (já temos o destaque de legenda; falta o material).
- **Setas de força com cor fixa** (vermelho empuxo/carga, azul água, verde reação) em todo diagrama.
- **Vítima recorrente cômica** só nos temas leves (nunca em tragédia).
- **Densidade de som ≥ 6/10 s** (acima) e `scripts/gerar-cues` gerando os pontuais a partir de golpes + elementos.
- CTA de palavra-chave ("COMENTA 'X'") só quando houver o que entregar (material, parte 2, PDF).
