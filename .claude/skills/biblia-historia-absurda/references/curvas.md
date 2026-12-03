# Curvas de movimento

Fonte: o "Editor de Curvas" do usuário (gráfico de velocidade estilo After Effects, presets "Da casa").
Código: `desvendando-ideias/video/src/lib/curvas.ts` (porte exato). Ficha visual: `desvendando-ideias/biblioteca/curvas.png`.

## Como ler

No editor, cada curva é uma lista de chaves com **velocidade (%/s)** e **influência (%)** de entrada e saída.
O que importa na tela é **onde fica o pico de velocidade** e **quanto do caminho já foi feito em cada momento**.
Medido no porte (valor normalizado em 10/25/50/75/90 % do tempo):

| Curva | Pico de velocidade | Em | Valor em 10/25/50/75/90 % | Caráter |
|---|---|---|---|---|
| **pico** (padrão da casa) | 6,2× a média | 49 % | .01 .05 .56 .96 .99 | parado → **chicote** → parado. Contraste máximo |
| pico_suave | 3,4× | 50 % | .01 .06 .52 .94 .99 | o mesmo, mais macio |
| arranque (tardio) | 4,0× | 85 % | .00 .02 .13 .43 .91 | segura e dispara no fim |
| freio (longo) | 4,1× | 21 % | .04 .48 .87 .97 1 | sai rápido, assenta devagar |
| geo (All Day) | 2,2× | 34 % | .03 .21 .70 .94 .99 | firme, quase simétrica |
| easy | 1,5× | 50 % | .03 .16 .50 .84 .97 | Easy Ease clássico |
| suave | 2,7× | 30 % | .03 .24 .78 .96 .99 | ease-out com arranque |
| estalo | 6,1× | 1 % | .49 .83 .97 1 1 | sai disparado (snap) |
| passa | 4,5× | 1 % | .40 .82 1.09 1.06 1.01 | ultrapassa ~9 % e volta |
| tres / p2 / p3 / segura / deriva | — | — | — | várias chaves: respira, passos em picos, pausa no meio, freia e deriva |

## Regra para nós: qual curva em qual movimento

1. **Câmera entre dois enquadramentos (deslize de 18–40 q):** `pico`. É a assinatura da casa: o olho percebe
   "parado → foi → chegou", e o meio rápido esconde o caminho. Nunca `linear`.
2. **Câmera longa de ambientação (> 60 q):** `pico_suave` — com `pico` num deslize longo o meio fica rápido demais.
3. **Toda pausa rasteja:** dentro de um plano parado, push-in de 0,15–0,35 %/q (0,6 %/q nas palavras de impacto).
   Plano totalmente parado por ≥ 12 q lê como congelado.
4. **Chegada / pouso / a câmera "encontra" o rosto:** `freio`. **Antecipação, queda, susto, coisa que dispara:** `arranque`.
5. **Objetos de cena e personagens que se deslocam (corrida, travessia):** `geo` por trecho, com 15–20 % do tempo
   parado nas viradas (os 30 marinheiros do Vasa usam isso).
6. **Legenda e elementos gráficos entrando:** `estalo` em 3 q (escala .86 → 1.06 → 1.0), nunca fade lento.
7. **Impacto / ricochete de objeto:** `passa` (ultrapassa e volta), tremor de câmera que troca de sinal a cada
   quadro e some em 7 q.
8. **Uma ação em etapas** (empurra, empurra, empurra): `p2`/`p3` — cada passo é um pico, com respiro entre eles.

Código: `mover(f, a, b, "pico", de, para)`, `mover3(...)`, `prog(f, a, b, curva)`.
