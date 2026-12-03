Aqui estão as notas técnicas detalhadas sobre cores e luz do vídeo, baseadas exclusivamente nos dados fornecidos.

# NOTAS TÉCNICAS: CORES E LUZ (2D/3D Blend)

## 1. Visão Geral e Volumetria
O vídeo apresenta uma média de luma de **0.49** (exposição perfeitamente equilibrada) e saturação global de **0.304** (moderada-baixa), indicando um visual majoritariamente naturalista e focado em tons terrosos e militares.
*   A âncora do estilo "2D com contorno em mundo 3D" é sustentada pelo tom quase preto `#141418` (8,5% da paleta global), usado para demarcar limites e criar o recorte das figuras sobre o fundo.
*   Os tons dominantes são neutros/frios nas sombras: cinza azulado escuro `#4a4f56` (15,1%), carvão `#333234` (11,6%) e cinza médio `#6a6c69` (10,9%), equilibrados por tons quentes de solo/fundo como cáqui `#9f8e78` (11,3%) e dourado `#ceb17c` (8,2%).

## 2. Progressão de Iluminação (Time of Day) e Emoção

O vídeo usa a direção do sol e a cor como marcadores temporais e de tensão narrativa:

*   **t=0.0s a 10.5s (Quadros 0 a 315) - Dia Claro (Ação):**
    *   **Sol:** Alto vindo da direita. Sombras projetadas para a esquerda/frente.
    *   **Paleta:** Luz quente (`#F1F1EA`) com sombras azuladas (`#4EA2DD`, `#214B8F`).
    *   **Comportamento:** Há forte ênfase gráfica. A partir de **t=7.5s**, as sombras sofrem *motion blur*, perdendo a legibilidade geométrica e virando manchas no chão em decorrência da movimentação.
*   **t=12.0s a 18.0s (Quadros 360 a 540) - Dia Suave:**
    *   **Sol:** Reposicionado para cima/esquerda. Luz macia, sombras frias esverdeadas sob folhas e tanque (`#2F6F3E`). Redução no contraste direcional. Em **t=18.0s**, uma transição para o preto `#000000` fecha o quadro.
*   **t=43.5s a 46.5s (Quadros 1305 a 1395) - Quebra Noturna (Tensão/Introspecção):**
    *   **Luz:** Baixa luminosidade. Oposição dramática (Split Lighting) em **t=45.0s**: luz quente de vela/lâmpada (`#B88331`) à direita contra luz fria de janela (`#1E4BA4`) à esquerda.
    *   **Sombras:** Múltiplas e curtas no chão, tons roxos escuros (`#17151D`, `#2A2226`). O personagem recebe recortes claros e escuros diretos.
*   **t=57.0s a 63.0s (Quadros 1710 a 1890) - Tarde Dourada (Clímax/Resolução):**
    *   **Sol:** Baixo, vindo da esquerda.
    *   **Paleta:** Extrema saturação outonal (`#DDA242`, `#E9A755`, `#82D64B`).
    *   **Comportamento:** As sombras atingem seu alongamento máximo no eixo inferior-direito, dominando o primeiro plano da tela vertical e cruzando a estrada.

## 3. Fontes de Luz Práticas (VFX) e Highlights
A iluminação não depende apenas do sol (Directional Light), interagindo com luzes pontuais (Point Lights) e reflexos especulares:

*   **Flashes de Disparo/Impacto (t=19.5s e 31.5s):** A luz natural é sobreposta por flashes amarelos muito saturados (`#FFF2A0`, `#ffc93a`). No quadro a 31.5s, as faíscas criam linhas duras e brilhantes que cortam o asfalto frio (`#30353c`).
*   **Faróis do Tanque (t=30.0s a 42.0s):** Funcionam como emissores brancos/amarelos pálidos constantes (`#ffffff`, `#efe2c6`), criando halos visíveis mesmo sob forte luz solar lateral.
*   **Reflexos Metálicos:**
    *   Em **t=4.5s**, realces quentes cortam o metal (`#E8D8B8`).
    *   Em **t=52.5s a 54.0s** (Quadros 1575 a 1620), ocorre uma injeção inesperada de luz Ciano (`#5EDDD8`, `#67DDD7`) refletindo nas superfícies do tanque, sugerindo rebatimento de um céu aberto ou elemento externo.

## 4. Regras de Sombreamento
1.  **Contraste Quente/Frio:** Ao longo das cenas diurnas (ex: t=24.0s, t=36.0s), a face iluminada mantém tons pastéis quentes (`#B8A98D`, `#E0A139`), enquanto as sombras de oclusão ou projetadas invariavelmente recorrem a subtons azul-esverdeados ou azul-acinzentados (`#3F8190`, `#252D38`).
2.  **Densidade sob Objetos:** O contato do tanque e do ouriço tcheco com o solo gera os tons mais próximos do preto na paleta (Luma muito baixo), variando entre `#101010` (t=4.5s) e `#121216` (t=40.5s), servindo de base sólida para os modelos no ambiente 3D.