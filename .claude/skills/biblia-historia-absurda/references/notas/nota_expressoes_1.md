# NOTAS TÉCNICAS: Expressões e Transições (V1 Ouriço Tcheco)

**Contexto:** Análise da animação vertical de personagens 2D (com contorno) integrados a um ambiente 3D, rodando a uma base referencial de 30 fps.

## 1. Catálogo de Expressões
As expressões são construídas com geometria facial acentuada, focando em formas claras para leitura rápida:

*   **Esforço e Raiva:** Olhos fortemente espremidos ou semicerrados inclinados. Sobrancelhas em "V" pronunciado. Boca reta baixa, aberta torta ou com dentes cerrados. Cor de pele muda para vermelho/lilás em picos de raiva (ex: `comandante_tanque` em t=30.0 e t=41.5).
*   **Surpresa e Susto (Choque):** Olhos circulares e muito arregalados (às vezes substituídos por "X" em dor aguda, t=45.5). Sobrancelhas altas. Boca em "O" (frequentemente um oval vertical preto).
*   **Alegria e Confiança:** Olhos fechados em formato de meia-lua para cima. Bochechas rosadas marcadas (hex `#F3B7BA`, visível no `tanquista_esquerda` em t=16.0). Boca grande aberta ou sorriso contido nos cantos.
*   **Tédio, Cansaço e Apatia:** Pálpebras caídas, pesadas ou semicerradas (quase fechadas). Sobrancelhas horizontais ou levemente caídas. Boca pequena reta, assimétrica ou curvada para baixo. Rosto sem alteração de cor.

## 2. Transições e Timings (a 30 fps)
A animação contrasta transições cômicas instantâneas com progressões graduais de esforço físico. Não há registro de piscadas de antecipação ("blinks") antes das viradas de cabeça ou mudanças de humor nos dados analisados.

*   **Transições Abruptas (1 quadro / ~0.033s):** Usadas para reações cômicas ou choque imediato.
    *   *Exemplos:* `sentinela_bau_esquerda` passa de apatia para susto em t=2.0; `oficial_de_boina` de riso aberto para susto em t=15.5; `comandante_tanque` alterna de sorriso para rosto vermelho de ordem (t=30.0) e retorna à apatia lilás logo depois (t=30.5); `apresentador_piloto` assusta-se com a inclinação do tanque em t=54.5.
*   **Transições Graduais (3 a 4 quadros / ~0.100s - 0.133s):** Usadas para acumulo de tensão ou ciclos de fala/dor.
    *   *Exemplos:* `oficial_centro` aumentando tensão de montagem entre t=0.0 e t=1.5 (4 quadros); `comandante_monoculo` abrindo a boca para falar e fechando (t=16.0 a t=18.0); evolução do pulo, dor e careta do `ladrao_de_pijama` entre t=45.0 e t=46.0 (aprox. 3 quadros amostrados).
*   **Seguradas/Estáticas:** Personagens de fundo mantêm a mesma expressão por longos períodos para contrastar com a ação. O `viajante-maleta` fica imóvel de t=24.0 a t=27.0.

## 3. Acting de Corpo
O acting reforça as expressões faciais através da postura e relação com os adereços (props):
*   **Tensão/Trabalho:** Corpos curvados fortemente para a frente ou lateralmente. Cotovelos dobrados. Agarre firme em cabos de ferramentas ou peças de aço (`ferreiro_centro` gerando clarão amarelo-branco em t=19.5; `soldado_cavador` escorado na diagonal em t=10.0).
*   **Triunfo/Euforia:** Troncos eretos, braços levantados acima da cabeça, mãos espalmadas (grupo esquerda e `comandante_tanque` em t=38.0).
*   **Recuo/Susto:** Encolhimento do corpo, ombros elevados, pernas tensionadas para evitar queda (`apresentador_piloto` em t=54.5) ou retraimento físico ao barulho do disparo (guardas laterais em t=31.0).
*   **Apatia Mecânica:** Postura relaxada, braços soltos, movimentos protocolares. O `oficial_mala` (t=62.5) levanta a mão ao quepe em gesto de desculpa sem alterar a expressão monótona.

## 4. Momento Narrativo
A dinâmica de expressões dita a narrativa visual:
1.  **Construção:** Contraste extremo (esforço/raiva intensos de quem trabalha *versus* tédio/olhos pesados de quem vigia).
2.  **Aproximação e Disparo:** Sorrisos confiantes e posturas eretas no tanque, gerando pânico (olhos arregalados, encolhimento) nos soldados locais nas margens (t=31.0 - t=36.0).
3.  **Impacto e Rescaldo:** Pico de euforia com olhos fechados e braços altos (t=38.0), quebrado imediatamente por surpresa (boca em "O") e raiva (sobrancelhas em "V") ao constatar um problema (t=40.0 em diante). A cena termina em ironia com a calma apática do burocrata (`oficial_mala`) frente ao desespero do comando do tanque.