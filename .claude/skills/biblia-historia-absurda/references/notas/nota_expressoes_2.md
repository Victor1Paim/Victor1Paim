# NOTAS TÉCNICAS: Expressões, Transições e Acting (Animação 2D/3D)

## 1. Catálogo de Expressões Faciais
A animação utiliza um sistema modular de traços faciais para troca rápida (snappy) de emoções.

*   **Olhos:** 
    *   *Esforço/Felicidade:* Fechados em arcos (meia-lua), pálpebras pesadas ou traços retos (horizontais).
    *   *Medo/Alerta:* Círculos arregalados grandes com pupilas pequenas.
    *   *Tensão:* Estreitos, espremidos/apertados em traços diagonais.
*   **Sobrancelhas:**
    *   *Autoridade (Guardas):* Formato em "V" ou retas inclinadas para baixo.
    *   *Susto/Apreensão:* Fortemente arqueadas para cima.
    *   *Esforço:* Contraídas e comprimidas próximas aos olhos.
*   **Bocas:**
    *   *Neutras/Focadas:* Reta curta, pequena e franzida.
    *   *Alegria/Farsa:* Sorriso em curva "U", sorriso largo, ou sorriso retangular mostrando dentes alinhados travados.
    *   *Pânico/Exaustão:* Aberta tremida, dentes em grade (quadrados cerrados), ou forma escura caída.
*   **Modificadores (Props faciais):** Gotas de suor nas têmporas (azul hex `#7EC9FF`), variando de uma a duas gotas para medir o nível de exaustão.

## 2. Acting de Corpo e Postura
O acting corporal reforça a emoção isolando blocos de movimento:

*   **Autoridade (Guarda):** Tronco rígido vertical, pernas retas juntas. Braços cruzados em "X" sobre o peito ou mão na cintura com um braço estendido apontando.
*   **Esforço e Carga (Prisioneiros/Carregadores):** Tronco inclinado para a frente em relação à carga. Braços alinhados em tensão segurando varas, ou um braço segurando a vara e o outro cruzado diagonalmente sobre o peito. Ciclo de caminhada com pernas finas alternadas em passo cruzado largo.
*   **Ação/Salto:** Corpo suspenso em diagonal, braços colados para trás (aerodinâmica), pernas esticadas e separadas com rastro de borrão (blur).
*   **Acuação/Confinamento:** Corpos em posição fetal ou encolhida nos túneis subterrâneos. Braços e pernas finos em ângulos rígidos suportando peso, ou joelhos cruzados por nervosismo (t=30.0s).

## 3. Transições e Dinâmica Temporal (a 30 fps)
A animação adota um estilo de substituição (pose-a-pose/snappy), minimizando in-betweens.

*   **Velocidade de Transição:** A grande maioria das mudanças de expressão ocorre em **1 quadro** (~0.033s). 
    *   *Exemplos:* Guarda passa de neutro para sorriso quadrado (t=37.0s); escavador passa de esforço para susto com olhos circulares (t=21.5s - 22.0s); sorriso artificial para pânico (t=30.0s).
*   **Transições Graduais:** Raras. Ocorrem atreladas ao movimento do corpo. O menino afundando no buraco leva **4 quadros** (t=48.0s a 50.0s) para ir de alerta a medo, acompanhando o afundamento físico da silhueta.
*   **Piscadas (Blinks):** Praticamente ausentes. Os personagens passam longos blocos (ex: 8 quadros de caminhada) com olhos desenhados fechados. Foi notada apenas 1 possível piscada em t=11.0s, que retorna ao estado base no quadro seguinte.
*   **Antecipação:** Em vez de antecipação facial (squash/stretch), a animação usa *acúmulo visual*. O suor aparece (t=34.0s) e aumenta para duas gotas em 3 quadros (t=35.5s) antes do colapso de exaustão; a contração corporal (pernas cruzadas, espremer-se contra o colega) antecipa a boca aberta de pânico.

## 4. Momentos Narrativos e Variação Expressiva
*   **Falsa Normalidade (t=3.0s a 11.5s):** Sorrisos relaxados e olhos em meia-lua disfarçam a fuga. Corpos eretos.
*   **Esforço Subterrâneo (t=16.0s a 27.5s):** Contraste direto. Bocas cerradas em grade, olhos comprimidos, corpos horizontais amassados por pedras/areia.
*   **Farsa Extrema (t=32.0s a 35.5s):** Contradição proposital na mesma pose: bocas sorrindo com dentes travados, olhos fechados fingindo calma, mas com suor explícito (`#7EC9FF`).
*   **Descoberta/Pânico (t=46.0s a 50.0s):** Fim do disfarce. Máximo de expansão facial (olhos totalmente arregalados, pupilas focadas para cima) contrastando com corpos encolhidos sumindo no cenário.