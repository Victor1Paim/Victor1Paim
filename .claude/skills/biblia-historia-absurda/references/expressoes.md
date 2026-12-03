# Expressões e transições

## Regras decididas

1. Catálogo fixo (18): ver `biblioteca/expressoes.png` e `FACE` em `toon.ts`. Não inventar rosto fora do catálogo.
2. A troca cai **0–3 quadros antes** da palavra que a motiva (`LEAD = 2`).
3. Troca seca (1 quadro) é permitida em reações cômicas fortes (choque, gargalhada); nas demais, esconder a troca
   numa piscada (2 quadros fechados) ou passar por uma expressão-ponte de 3–6 q (`TRANSICOES` em `elenco.ts`).
4. Piscadas: 4 quadros (meia, fechada, fechada, meia), a cada 0,5–2,3 s, dessincronizadas entre personagens (`lidAt`).
5. Corpo acompanha o rosto: susto = recuo/olhar; riso = inclinação 3–6°; bronca = braço levantado (`wave`).
6. Multidão reage em conjunto mas com 1–4 q de defasagem e expressões alternadas (riso/sorriso/olhos fechados).

## Observações da referência

> Síntese da análise visual a 2 quadros/s dos 3 reels (V1 ouriço, V2 cavalo, V3 cruzamento). É descrição, não regra:
> onde conflitar com as regras acima, valem as regras. Medidas finas de movimento não são confiáveis a 2 q/s.

Esta seção define o padrão de animação comportamental para personagens 2D inseridos no ambiente 3D (via Three.js e Remotion). O foco é a leitura imediata em telas verticais, priorizando poses fortes e trocas instantâneas de estado em vez de interpolações complexas. 

---

## PARTE 1: O que a referência faz

A análise dos vídeos referenciais revela um sistema modular de animação facial e corporal projetado para o humor de contraste e restrições de tempo curtas (~60s). A base referencial de tempo é de 30 fps.

### 1. Catálogo de Expressões Geométricas
As expressões não buscam anatomia, mas símbolos gráficos de leitura em frações de segundo.

*   **Choque, Susto e Pânico:** Caracterizado pela expansão máxima. Olhos tornam-se círculos perfeitos e grandes (às vezes substituídos por "X" em dor aguda, V1 t=45.5). Sobrancelhas disparam para cima. A boca é um "O" perfeito (oval vertical preto). *Exemplos:* Multidão reagindo (V3 t=16.0); jovem quase atropelada (V3 t=53.5); descoberta do túnel (V2 t=46.0 a t=50.0).
*   **Esforço e Raiva:** Caracterizado pela compressão. Sobrancelhas em "V" agudo. Olhos espremidos, diagonais ou fendas horizontais. Bocas largas retangulares ou com dentes em "grade" (cerrados). *Exemplos:* Homem puxando poste (V3 t=0.0); escavadores amontoados (V2 t=16.0 a t=27.5).
*   **Calma, Apatia ou Falsa Alegria:** A expressão "à prova de balas". Olhos em meia-lua (fechados para cima) ou pálpebras pesadas. Sobrancelhas retas. Sorrisos curtos ou bocas pequenas assimétricas. *Exemplos:* Burocrata impassível (V1 t=62.5); idoso no trânsito (V3 t=52.0); prisioneiros disfarçando a fuga (V2 t=3.0 a t=11.5).

### 2. Modificadores de Estado (Props Faciais)
Quando a geometria do rosto atinge seu limite, a referência usa modificadores externos simples para elevar o nível da emoção:
*   **Cor da Pele:** Muda de tom de pele normal para vermelho ou lilás sólido para indicar picos de raiva/pressão (V1: `comandante_tanque` em t=30.0 e t=41.5; V3: senhora roxa em t=13.0).
*   **Suor (Acúmulo Visual):** Gotas azuis (`#7EC9FF`) nas têmporas substituem a antecipação facial de exaustão. Em V2 (t=34.0 a t=35.5), o personagem finge calma (sorriso e olhos em meia lua), mas o suor aparece e escala para duas gotas antes do colapso.

### 3. Mecânica de Transições e Timings
O estilo dispensa a fluidez clássica em favor do *snappy* (corte seco) e *stepped* (em blocos).

*   **Transições de 1 Quadro (~0.033s):** A imensa maioria das mudanças emocionais é instantânea. O personagem "estala" de uma emoção para outra para gerar comédia. *Exemplos:* Guarda passa de neutro para sorriso quadrado (V2 t=37.0); sentinela vai da apatia ao susto (V1 t=2.0).
*   **Transições Graduais (3 a 15 quadros):** Reservadas apenas para o ganho de tensão muscular ou ciclos de dor vinculados ao corpo. *Exemplos:* Tensão de montagem do oficial (V1 t=0.0 a t=1.5, 4 quadros); menino afundando no buraco e mudando a expressão conforme o corpo desce (V2 t=48.0 a t=50.0).
*   **Zero Piscadas (No Blinks):** Os rostos operam como máscaras. Não há piscadas para manter o personagem vivo, nem o ato de fechar os olhos antes de virar o rosto (antecipação facial). Personagens passam longos segundos estáticos (V1 `viajante-maleta` t=24.0 a t=27.0).

### 4. Acting de Corpo e Espacialidade
Como os rostos são máscaras estáticas que mudam abruptamente, o corpo fornece a direção de força da cena.
*   **Verticais de Apatia/Autoridade:** Corpos a 90 graus do chão. Pernas juntas, braços cruzados ou pendentes. Movimentos protocolares que não quebram o eixo (V3: idoso esquivando do carro sem perder a verticalidade em t=53.0; V2: guardas rígidos).
*   **Diagonais de Tensão:** Troncos inclinados acentuadamente para frente. Uso do corpo todo como alavanca. (V3: homem poste; V1: ferreiro; V2: carregadores de terra).
*   **Omissão por Motion Blur:** Extremidades em movimento veloz (pernas correndo/pedalando) não são animadas quadro a quadro. O corpo inteiro entra em suspensão aerodinâmica e recebe forte borrão horizontal de movimento (V2: saltos; V3: ciclista em t=20.0 e t=55.5).

### 5. Momento Narrativo e Contraste
A narrativa de 60s é sempre conduzida pelo contraste no mesmo quadro. Um grupo apresenta euforia/calma (V1 t=38.0) enquanto, no mesmo momento, o grupo ao lado apresenta pânico encolhido. A evolução típica é: Falsa Calma -> Acúmulo de Tensão Física -> Choque Instantâneo Coletivo -> Rescaldo Irônico (alguém que permanece apático no caos).

---
