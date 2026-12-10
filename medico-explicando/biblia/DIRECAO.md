# Direção — cortes, movimentos, ângulos e transições (Seu Tião)

Fontes (só o princípio, adaptado a clipes UGC de até 10 s do Muse):
- **Estúdio Blog** (`origin/claude/estudio-blogueiros:estudio-blog/GUIA-DE-ESTILO.md`, `src/curvas.ts`): "limpo não é
  parado", corte seco na pausa, troca de escala a cada 3–6 s, transição só quando muda de lugar.
- **Canal 3D / Engenharia Absurda** (`origin/claude/friendly-faraday-axanna:.claude/skills/biblia-historia-absurda/
  references/montagem.md` e `movimento.md`): gramática de plano, eixo de 180°, corte no pico do gesto, J/L-cut,
  cota de impactos, troca de cena "dentro do mundo" (algo passa na frente da lente) em vez de cartela.
- **Tia Rose** (`origin/saude-sem-sermao/modelagem-conteudo-ofertas:saude-sem-sermao/camera-tia-rose.md`):
  push-in de descoberta, recuo para revelar, eixo entre persona e objeto.

## 1. Gramática de plano (a ordem que conta a receita)

| Plano | Enquadramento | Para quê | Onde no Reel |
|---|---|---|---|
| **Médio** (cintura para cima) | Seu Tião atrás da mesa, rosto no terço de cima, mesa e copo à frente | Fala, promessa, CTA | M2, M5 |
| **Médio-close** (peito para cima) | Rosto grande, objeto levantado ao lado do rosto | Segredo, reação, piscadela | M4 |
| **Detalhe** (mãos/copo) | Frontal ou 30–45° na mesa | Ingrediente entrando, líquido, cor | M3 |
| **De cima** (top-down) | Mesa vista de cima, mãos entrando no quadro | Preparo no liquidificador, ingredientes lado a lado | M3b |
| **Gancho/metáfora** | Médio com o objeto-metáfora em primeiro plano | Transformação (açúcar derretendo etc.) | M1 |

Sequência padrão: **gancho (objeto) → médio (promessa) → detalhe/de cima (receita) → médio-close (segredo) → médio (CTA)**.
Nunca dois planos seguidos com a mesma escala e o mesmo ângulo (vira "pulo").

## 2. Ângulos e eixo

- Lente na **altura do peito/olhos** dele (1,3–1,6 m). Nada de contra-plongée forte (vira "poder"/caricatura) nem
  plongée no rosto (fragiliza). Exceção: o plano de cima da mesa.
- **Eixo de 180°:** Seu Tião sempre no centro-esquerda, **copo/liquidificador à direita da mesa** em todos os clipes do
  vídeo. Se ele aponta para a direita, o plano seguinte abre com o detalhe à direita (eye trace).
- **Luz sempre da esquerda** (sol da manhã). Repetir no prompt quando o Muse inverter.
- Lente equivalente 35–50 mm no médio/close; nada de grande-angular no rosto.

## 3. Movimento de câmera (pedir no Muse; nunca giro, drone ou zoom rápido)

| Movimento | Quando | Prompt (inglês) |
|---|---|---|
| **Push-in lento** (padrão) | Promessa, segredo, CTA | `slow gentle push-in toward his face, about 8% closer over the clip` |
| **Recuo para revelar** | Gancho que revela a metáfora ou o copo pronto | `starts on a close-up of the {objeto} and slowly pulls back to reveal him behind the table` |
| **Câmera quase parada de celular** | Detalhe e de cima | `handheld smartphone, almost static, very subtle natural sway` |
| **Acompanhar o gesto** | Ingrediente entrando | `the camera gently follows his hand down to the glass` |

"Câmera nunca parada": todo plano tem push-in leve ou balanço de mão. Plano 100 % congelado > 0,4 s só no freeze do segredo.

## 4. Cortes (na montagem, HyperFrames)

1. **Corte seco é o padrão**: no **pico do gesto** (mão soltando o ingrediente, colher no copo) quando a ação conduz;
   na **pausa da fala** quando muda a ideia. Ajuste fino ±1–3 quadros.
2. **Duração:** planos de 1,5–3 s na receita; até 4–5 s na fala da promessa/CTA. Variar, nunca intervalo fixo.
3. **Troca de escala a cada 3–6 s** (médio ↔ detalhe ↔ médio-close). Se um clipe longo não muda, **punch-in de
   corte** 1,00 → 1,10 no meio da frase (no clipe do Muse, pedir push-in; na montagem, trocar para outro clipe).
4. **Corte de 1–2 quadros na palavra-chave**: flash do detalhe (canela caindo) e volta ao rosto.
5. **J/L-cut**: o som do próximo plano (líquido, liquidificador) entra 6–15 quadros antes do corte; a voz pode
   continuar sobre o detalhe (L-cut). Isso substitui transição visual na maioria das emendas.
6. **Sempre cortar o 1º segundo** de cada clipe do Muse (respiro pedido no prompt) e nunca usar o último 0,5 s.

## 5. Transições (cota por Reel de 25–30 s)

- **No máximo 2 transições estilizadas e 1–2 acentos de impacto** por vídeo; no máximo 2 sinais juntos num impacto.
- Preferir transição **dentro da cena** (do Canal 3D): a mão ou o pano de prato passa na frente da lente
  (*wipe por objeto*), o copo levantado cobre a câmera e revela o próximo plano, o líquido despejado vira o próximo
  copo (*match cut* de forma/cor).

| Momento | Transição | Duração | Som |
|---|---|---|---|
| Dentro do mesmo cenário | **Corte seco no gesto** (mão soltando, tampa fechando) | — | o som do próprio gesto + ambiente contínuo |
| Troca de cenário (cozinha → varanda) | **Fusão curta** = passagem de tempo ("abafa 10 minutos") | 10–12 q | ambiente de um cenário cruza com o do outro |
| Fim | **Loop**: último plano volta à caneca do 1º | — | — |

**Regra 12/12 (dono: "muitos erros de transição e efeitos"):** nada de freeze, zoom digital, pop, ding, whoosh,
selo pulsando, palavra gigante "pulando". O corte acontece dentro do clipe já em movimento (o clipe parte do quadro
inicial, então não há salto). Texto entra com fade/deslize curto (6–8 q) e sai do mesmo jeito.

Tabela antiga (v1, descontinuada):

| Momento | Transição | Duração | Som |
|---|---|---|---|
| Gancho → promessa | Corte seco no fim da transformação | — | "pop" na palavra gigante |
| Receita → segredo | Freeze 0,3 s + push-in 1,0→1,12 | 8–10 q | "ding" |
| Segredo → CTA | Wipe pela mão/chapéu passando na frente da lente | 6–15 q | whoosh curto |

Proibido: cartelas que cobrem a tela, glitch, flash repetido, zoom digital rápido, rotação.

## 6. Energia de quadro (meta)

- Algo novo a cada 2–3 s (gesto, corte, texto, som); nada de 3 s parados sem novidade.
- Texto na tela só onde informa: título do gancho, etiquetas da receita, selo do CTA (nunca selo de aviso). Nunca
  empilhar figurinha + seta + texto.
- Legenda nunca sobre o rosto, as mãos ou o copo (faixa de 1180–1400 px de altura em 1080×1920).

## 7. Som casado com o corte

- Efeito **no quadro do gesto** (líquido, canela, colher, liquidificador, tapinha no chapéu). Whoosh só no wipe.
- Trilha contínua por baixo, sem buraco de silêncio; voz −14 LUFS no final.
- **Conferência obrigatória** (`scripts/conferir_audio.py`): toda fala antes da montagem e o vídeo final depois.
  Tique, estalo, corte seco, fala colada no início/fim ou palavra faltando = **regerar antes de produzir**.

## 7b. Estilo apresentador + POV (desde o post 02)

- **Corte na palavra:** no POV, cada clipe de ingrediente começa ~2 quadros antes da palavra do ingrediente na
  narração (tempo da palavra no Whisper da voz). Os cortes planejados estão em `cortes_planejados` no post.json.
- Só **cortes secos / de salto** dentro do POV; nenhuma fusão (um cenário só).
- O segredo sempre **até a lente** e em foco, ≥2 s na tela.
- O CTA vai sobre o apresentador em ação (brinde/gole/aponta), nunca sobre plano parado.
- Trilha a −25 dB (audível nas pausas), sons de preparo diegéticos por baixo da voz.

## 7c. Menos cortes, mais movimento (regra do dono, desde o post 04)

- **6 a 7 planos por vídeo** (não 11–12). Cada clipe do Muse tem até 10 s: usar **3–6 s seguidos** do mesmo clipe,
  deixando o movimento acontecer inteiro (a mão pega, leva, solta) em vez de picotar.
- **Maioria POV** (preparo de cima, mãos dele): ~4–5 planos POV + 1 gancho + 1 CTA com o apresentador.
- Um clipe POV pode cobrir **2 ingredientes** na mesma tomada (ex.: pega a beterraba, solta, pega a cenoura,
  solta): o corte só acontece quando muda o assunto (preparo → segredo → servir → CTA).
- O "corte na palavra" continua, mas agora vale para a **entrada do plano**; dentro do plano, a ação é contínua e a
  palavra cai no gesto.

## 8. Checklist de direção antes do render

- [ ] Sequência de escalas varia (nenhum par igual seguido)
- [ ] Eixo mantido: ele à esquerda/centro, copo à direita, luz da esquerda
- [ ] Cortes no gesto ou na pausa; 1º segundo dos clipes removido
- [ ] ≤ 2 transições estilizadas, ≤ 2 acentos; loop no fim
- [ ] Efeitos no quadro do gesto; trilha sem buraco
- [ ] `conferir_audio.py` APROVADO nas falas e no final
