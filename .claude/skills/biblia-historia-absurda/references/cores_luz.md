# Cores e luz

## Regras decididas

1. Paletas nomeadas em `src/lib/paletas.ts` (ficha `biblioteca/paletas.png`). Cor fora da paleta = erro.
2. Dia (padrão): céu `#3e7fd2`→`#b8d0ec`, sol alto lateral (az 75°, el 48°), saturação 1,08, luma mediana ~0,5.
3. Hora dourada: virada emocional, passagem de tempo, final. Contra-luz baixa, horizonte `#ffd08a`, sombra
   violeta-azulada no céu e nas fachadas.
4. Sombra em madeira e pele: quente/neutra (o Vasa mostrou que sombra azul em madeira laranja vira roxo) —
   `shade [0,36 0,32 0,32]`, `lift [0,05 0,05 0,07]` no dia.
5. Noite/interior: azul-marinho + 1 fonte quente forte (janela, lampião).
6. Contraste: tinta preta fina (0,3–0,4 % da tela) + cores médias saturadas; nada de preto chapado em área grande.
8. **Objeto que balança (navio, ponte) com sombreamento em 2 tons pisca** quando a superfície cruza o limite
   luz/sombra: usar sol alto (el ≥ 65°) e terminador suave nesses planos (erro do Vasa 001).
7. Bloom só em emissivos (sol, fogo, faísca), limiar 1,0.

## Observações da referência

> Síntese da análise visual a 2 quadros/s dos 3 reels (V1 ouriço, V2 cavalo, V3 cruzamento). É descrição, não regra:
> onde conflitar com as regras acima, valem as regras. Medidas finas de movimento não são confiáveis a 2 q/s.

Esta seção define os parâmetros de renderização, paletas e direção de arte para a integração de personagens 2D em ambientes 3D, garantindo coesão visual, legibilidade em formato vertical e impacto emocional narrativo.

---

## PARTE 1: O QUE A REFERÊNCIA FAZ

A análise das referências revela um sistema cromático e de iluminação altamente padronizado, onde a luz não apenas ilumina, mas marca o tempo, dita o tom emocional e ancora fisicamente os elementos 2D no mundo 3D.

### 1. Luminância, Saturação e Ancoragem do 2D
O estilo visual baseia-se em uma exposição equilibrada, com luminância (Luma) global sempre orbitando a marca de **0.48 a 0.50** (V1: 0.49, V2: 0.507, V3: 0.485). Isso evita brancos estourados e garante contraste legível na tela do celular. A saturação varia conforme o tema: militar/terroso (V1: 0.304), urbano vivo (V3: 0.424) a vibrante/desértico (V2: 0.581).

A ilusão do 2D convivendo com o 3D é sustentada por dois pilares cromáticos:
*   **Contorno:** Linhas externas quase pretas (ex: `#141418` em V1) que demarcam a geometria 2D.
*   **Contato:** O ponto onde o objeto toca o chão 3D atinge o Luma mais baixo da cena (ex: `#101010` a `#121216` em V1 a t=4.5s), atuando como um *Ambient Occlusion* falso ou oclusão de contato, gerando peso gravitacional.

### 2. Progressão Temporal e Direção de Arte
A direção do sol (Directional Light) e as paletas mudam drasticamente para sinalizar a narrativa:

*   **O Dia Claro (Ação e Conflito):** 
    Usado para cenas de ação ou situações-padrão. O sol é posicionado alto (geralmente vindo da direita, como em V1 a t=0.0s e V3 a t=0.0s). O céu domina com azuis intensos (V2 usa `#5AA7DA`, V3 usa `#1E8BEA` a `#2CA8F0`). O mundo 3D reflete cores locais quentes (chão dourado `#DCA32D` em V2; vermelhos vivos `#D51F35` em V3).
*   **Golden Hour / Pôr do Sol (Clímax, Resolução ou Melancolia):** 
    Transição narrativa crucial. O sol desce para o horizonte, atuando como *backlight* ou luz lateral rasante. A paleta do céu sofre *shift* total para amarelo, laranja e rosa (V2 a t=45.0s usa `#F2A46D` e `#E58FA2`; V3 a t=40.5s usa `#F8D88C`). A luz recorta as bordas dos personagens (Rim Light) em tons quentes.
*   **Noite ou Interiores (Tensão, Mistério, Foco):** 
    Uso de contraste dramático e luzes pontuais (Point Lights). V1 (t=45.0s) usa *Split Lighting* dramático entre a luz de uma vela (`#B88331`) e a lua na janela (`#1E4BA4`). V2 (t=15.0s) usa luz artificial laranja densa (`#F39B2F`) no subsolo. V3 (t=6.0s) simula luz quente de teto de escritório batendo numa "maquete", cercada por sombras profundas (`#111111`).

### 3. Comportamento das Sombras Projetadas (Shadow Mapping)
As sombras projetadas são o principal conectivo 2D/3D e nunca são puramente pretas. Elas absorvem a luz complementar do ambiente:
*   **De dia:** São curtas, nítidas e **frias** (azuis/esverdeadas). Em V1 recebem tom azul-esverdeado (`#252D38`), em V2 azul-acinzentado sob beirais (`#5B6B82`), e em V3 espelham o céu no asfalto (`#15345C`).
*   **No Pôr do Sol:** Ocorrem transformações radicais. Em V1 (t=57.0s) atingem alongamento máximo, dominando o primeiro plano. Em V2 (t=45.0s) e V3 (t=40.5s), a cor vira o grande elemento de estilo: tornam-se **roxas, magentas ou lilases** intensas (`#3F3047` em V2, `#6B3EB0` a `#A24D58` em V3) criando enorme contraste simultâneo com o céu laranja.
*   **Movimento:** Durante ação rápida (V1 a t=7.5s) ou escalas de maquete (V3), as sombras sofrem *motion blur* direcional ou desfoque de profundidade de campo, virando manchas macias.

### 4. Efeitos Visuais (Luzes Práticas e Emissivas)
Mesmo com forte luz solar natural, *flashes*, faróis e faíscas sobrepõem o ambiente com emissores de alto brilho:
*   Flashes de tiro/impacto (V1 a t=19.5s) e faíscas (V3 a t=13.5s) usam amarelos saturados extremos (`#FFF2A0`, `#F6C21A`), criando recortes brilhantes sobre asfalto frio (`#30353c`).
*   Superfícies metálicas (V1, tanque) recebem injeções de luz especular não natural, como ciano (`#5EDDD8` em t=52.5s), para evidenciar rebatimentos atmosféricos num ambiente supostamente naturalista.

---
