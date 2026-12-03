Aqui estão as notas técnicas sobre expressões, transições e acting com base nos dados fornecidos:

# NOTAS TÉCNICAS: EXPRESSÕES, TRANSIÇÕES E ACTING (V3)

## 1. Catálogo de Expressões Base (Design 2D)
As expressões faciais são construídas com geometria simples e alto contraste emocional, sem microexpressões complexas.

*   **Raiva / Esforço Físico:** Sobrancelhas acentuadas em "V", olhos comprimidos (fendas horizontais ou fechados apertados) e boca larga retangular ou com dentes cerrados.
    *   *Exemplos:* Homem puxando poste (t=0.0), senhora roxa (t=13.0), manifestante amarelo (t=13.0, t=49.0).
*   **Calma / Satisfação / Indiferença:** Olhos modelados como arcos fechados em curvas suaves ou semicerrados pelas pálpebras, sobrancelhas neutras (relaxadas) e sorriso pequeno/fechado em curva para cima.
    *   *Exemplos:* Engenheiro (t=4.5), homem_cachecol_laranja (t=26.5), idoso_cachecol (t=52.0). Esta expressão é "à prova de balas", mantendo-se inalterada mesmo perante tráfego perigoso.
*   **Surpresa / Choque:** Olhos redondos muito abertos (círculos) e bocas pequenas em "O" perfeito.
    *   *Exemplos:* Grupo de cidadãos reagindo à transformação urbana (t=16.0), jovem de cabelo preto quase atropelada (t=53.5).
*   **Confusão / Preocupação:** Pálpebras pesadas/caídas, sobrancelhas assimétricas ou erguidas no centro, boca reta ou curvada para baixo.
    *   *Exemplos:* Motorista do hatchback (t=42.0 a t=43.0), criança da cesta (t=24.5).

## 2. Mecânica de Transições e Timing (a 30 fps)
A animação adota um estilo "stepped" ou de corte rápido, com transições abruptas e pouca interpolação visível quadro a quadro.

*   **Velocidade de Mudança:** Mudanças drásticas de emoção ocorrem em cerca de 1 intervalo de amostragem (**0,5s ou 15 quadros**). 
    *   *Exemplo:* A jovem passa de indiferente para choque total abrindo a boca em "O" instantaneamente entre t=53.0 e t=53.5.
    *   *Exemplo:* A criança e a senhora passam de calmas para emburradas/decepcionadas entre t=24.0 e t=24.5 (15 quadros).
*   **Ausência de Antecipação e Piscadas:** O *rig* facial é minimalista. Não há registro de piscadas (*blinks*) funcionais ou antecipação (olhar para baixo antes de sorrir) nos personagens secundários e principais ao longo dos ciclos. Os rostos permanecem praticamente congelados em *loops* (ex: ciclistas entre t=29.5 e t=31.5).
*   **Mudança Coletiva (Multidões):** A transição narrativa flui pela ação coletiva em vez de *morphs* individuais. A multidão muda de grito furioso para espanto (bocas abertas para bocas em O) em aproximadamente **30 quadros (1,0s)** entre t=14.5 e t=15.5, enquanto cartazes baixam simultaneamente.

## 3. Acting de Corpo e Espacialidade
O *acting* corporal suporta a falta de articulação facial complexa através de silhuetas exageradas.

*   **Tensão e Dinamismo:** Corpos inclinados em diagonais fortes para frente, braços esticados. O homem puxando o poste em t=0.0 usa a alavanca do corpo todo; manifestantes (t=13.0, t=49.0) sacodem cartazes acima da cabeça com o braço rigidamente erguido.
*   **Relaxamento:** Eixos corporais perfeitamente verticais. Braços caídos próximos ao corpo ou mãos nos quadris. O *shrug* (encolher de ombros) do homem de cachecol laranja (t=26.5 a t=27.5) leva fluidos **30 quadros** para se abrir completamente.
*   **Movimento vs. Ameaça:** O idoso em t=53.0 executa uma esquiva de marcha-à-ré, cruzando as pernas em um passo para trás sem perder o eixo vertical nem o sorriso, criando um contraste dramático com o choque ("boca em O") da jovem ao seu lado.
*   **Motion Blur como Gesto:** Em vez de *acting* de pernas detalhado, o deslocamento rápido na cena (ex: ciclista em t=20.0 e t=55.5; pedestre em t=37.0) é resolvido visualmente com pesados borrões horizontais (*motion blur*), simplificando a animação das extremidades.