Aqui estão as notas técnicas sobre cores e iluminação baseadas nos dados fornecidos, formatadas para aplicação direta na direção de arte.

### 1. Visão Geral de Luma, Saturação e Proporções
*   **Luminância (Luma):** `0.485` — Valor médio equilibrado, indicando cenas bem expostas sem estourar os brancos de forma generalizada.
*   **Saturação:** `0.424` — Saturação moderada-alta, garantindo vivacidade aos elementos urbanos 2D sem perder a base realista do ambiente 3D.
*   **Paleta Dominante (Área Global):** A base do mundo é construída sobre tons quentes e terrosos, liderados por Vermelho Escuro (`#80454D`, 14,4%), Cinza Escuro (`#443D40`, 12,6%) e Terracota (`#C57051`, 11,7%), contrastados com Azul-Celeste (`#3792DA`, 5,9%) para o céu.

### 2. Paletas por Momento e Hora do Dia
A animação transita não apenas no tempo do dia, mas em "escalas" de mundo (a cidade revelada como maquete).

*   **Dia Claro (t=0.0 a 4.5s; 9.0 a 18.0s; 30.0 a 39.0s):**
    *   *Sol:* Alto, vindo predominantemente da direita/frente.
    *   *Cores:* Azul intenso no céu (`#1E8BEA` a `#2CA8F0`), verdes altamente saturados nos semáforos/vegetação (`#20C45A`, `#4EA64E`) e vermelhos vivos nos carros e fachadas (`#D51F35`, `#EB2D56`).
*   **Iluminação Interna / "Mundo Real" (t=6.0 a 7.5s | quadros 180-225):**
    *   *Luz:* Ausência de sol direto. Iluminação quente de teto de escritório recai sobre a "maquete".
    *   *Cores:* Amarelos e laranjas quentes (`#E9D4A8`, `#D95B35`) com pretos/sombras profundas do ambiente externo (`#111111`, `#1E1E1E`).
*   **Golden Hour e Pôr do Sol (t=19.5 a 28.5s; 40.5 a 58.5s):**
    *   *Sol:* Baixo no horizonte (fundo ou laterais), gerando *flare* e *bloom* intenso no centro-direita.
    *   *Cores:* O céu transita de azul para amarelo-rosado (`#F8C878`, `#F8D88C`). Luz dourada extrema banha fachadas e faróis (`#F6C66C`, `#E8894A`).

### 3. Sombras, Recortes e Contrastes
O recorte dos personagens 2D no mundo 3D é ancorado pelas sombras projetadas, que mudam drasticamente de comportamento:

*   **Luz de Dia:** Sombras curtas, nítidas e compactas sob veículos e calçadas. Assumem tons azulados escuros pelo reflexo do céu (`#15345C`, `#1E3B5C`, `#24305D`). Contraste alto e limpo.
*   **Luz de Pôr do Sol:** Sombras tornam-se diagonais, alongadas e mais suaves, atravessando faixas e tijolos. A cor da sombra vira um elemento estilístico roxo/magenta/lilás (`#6B3EB0`, `#5D315C`, `#A24D58`, `#7C4053`).
*   **Escala de Maquete:** Sombras perdem definição (borrões nas bordas gerados por movimento/profundidade de campo), pequenas sob os prédios de brinquedo.

### 4. A Cor como Tempo e Emoção
*   **Ação e Caos:** Nos momentos diurnos de conflito ou manifestação (t=13.5 a 15.0s), o contraste aumenta. Faíscas amarelas (`#F6C21A`) criam pontos de tensão visual contra o fundo claro (`#F1F1F1`).
*   **Resolução e Passagem de Tempo:** A transição abrupta para o final da tarde imprime melancolia e desfecho. O calor visual (`#F2A45B`, `#C96A42`) reduz a agressividade do vermelho puro do dia (`#E51B48`), unificando todos os elementos sob um filtro dourado.

### 5. Regras Técnicas (Gabarito Hexadecimal)
Para manter a coesão, os materiais seguem estas âncoras cromáticas:
*   **Céu Diurno Limpo:** `#1E8BEA` a `#2CA8F0`
*   **Céu Pôr do Sol (Fundo):** Amarelo-creme `#F8D88C` e Rosa `#D99AAF`
*   **Sombras Diurnas (Asfalto):** Azul marinho `#15345C`
*   **Sombras Fim de Tarde:** Roxo/Lilás `#5D315C` a `#7A4054`
*   **Luzes Artificiais / *Bloom* (Faróis/Faíscas):** Amarelo vivo `#F6C21A` a `#E7C43A`
*   **Tons Quentes de Construção (Alvenaria):** `#C57051` a `#C9473A` (sofrem transição para laranjas `#C96A42` na Golden Hour).