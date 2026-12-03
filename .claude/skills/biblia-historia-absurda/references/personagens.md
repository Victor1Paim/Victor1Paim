# Personagens

## Regras decididas

1. Construção (código `src/lib/toon.ts`): cabeça branca em feijão (h/l ≈ 0,94, coroa um pouco pontuda), sem pescoço,
   tronco-feijão, braços e pernas de traço único, mão = ponto de tinta. Altura ≈ 3,5 cabeças no adulto; criança 2,5–3.
2. Contorno preto `#141217`, mais grosso do lado da sombra (traço que afina e engrossa, não monoline duro); ~5 px no
   personagem em close a 1080 de largura, ~3 px ao fundo. Membros com o mesmo traço.
3. Rosto: só olhos, sobrancelhas e boca em traço preto; sem nariz, sem orelha, sem blush, sem brilho no olho.
   Bigode e óculos são acessórios de identidade.
4. Pele/cabeça: off-white `#fbf6ee` (variações em `SKINS`). O cartão recebe a luz da cena (cardShade): leve degradê
   lateral e crescente pintado — não é chapado puro, mas nunca tem sombra dura no rosto.
5. Identidade pela silhueta do acessório (chapéu, coroa, gorro, bigode, óculos, cachecol) + uma cor de roupa forte.
   Multidão: cores variadas e saturadas; autoridade: escuro com detalhe dourado/vermelho; trabalhador: lona/creme.
6. Gota de suor azul-clara `#9fd4ff` só no "nervoso".
7. Personagem novo = entrada em `ELENCO` + `npm run biblioteca` + conferir em `biblioteca/elenco.png`.

## Observações da referência

> Síntese da análise visual a 2 quadros/s dos 3 reels (V1 ouriço, V2 cavalo, V3 cruzamento). É descrição, não regra:
> onde conflitar com as regras acima, valem as regras. Medidas finas de movimento não são confiáveis a 2 q/s.

A identidade visual das referências baseia-se no contraste absoluto entre personagens 2D hiper-simplificados e mundos 3D coloridos. O design é pensado para otimizar a leitura rápida em telas verticais (aspect ratio 9:16) em vídeos curtos de ~60 segundos.

### Anatomia e Proporções Base
A construção anatômica ignora o realismo em favor de formas geométricas legíveis:
*   **Escala e Cabeça:** O tamanho da cabeça dita a hierarquia e o papel. Trabalhadores, prisioneiros e crianças variam de 2 a 3 cabeças de altura total, enquanto figuras de autoridade (guardas, prefeitos) ou assistentes variam de 3,5 a 4,5 cabeças (ex: V1 [0:12], V3 [0:25]). A cabeça é sempre desproporcional: representa de 1/3 a 1/2 da altura total e sua largura é de 1,1x a 1,4x maior que a largura do tronco.
*   **Tronco e Pescoço:** O pescoço é totalmente inexistente. A cabeça repousa diretamente sobre troncos reduzidos a cápsulas, gotas ou retângulos sem qualquer definição muscular. Guardas possuem troncos alongados verticalmente, enquanto civis têm troncos compactos.
*   **Membros e Extremidades:** Braços e pernas são estritamente no estilo "palito" (linhas finas e contínuas). Não há articulações desenhadas para cotovelos ou joelhos. Mãos são terminadas em retas, pequenos círculos ou luvas arredondadas. Pés são achatados, ovais simples ou pequenos traços (ex: o salto da cerca em V1 [0:33]).
*   **Rosto:** Orelhas e narizes são sumariamente omitidos (ou reduzidos a um microtraço em raríssimas exceções). 

### Expressões Faciais Simplificadas
*   **Olhos:** Mudam drasticamente conforme a ação. Em estado de observação ou surpresa, são círculos brancos gigantes com pupilas minúsculas (V1 [0:15]). Em situações de esforço físico, viram fendas horizontais curtas ou arcos invertidos. Idosos e narradores frequentemente vestem óculos redondos enormes de aro escuro (V3 [0:05]).
*   **Boca e Detalhes:** Sorrisos fechados são linhas curvas simples; gritos são meias-luas gigantes; dentes cerrados em retângulos representam força física. Gotas de suor azuis (ex: `#8FD7FF`) nas têmporas são o único recurso para denotar cansaço (V2 [0:41]).

### Design de Contorno (Lineart)
A estabilidade vetorial do contorno é vital para não haver trepidação (boiling) durante a animação a 30 fps via Remotion/Three.js.
*   **Cores Sólidas:** Os contornos usam preto ou cinza extremamente escuro (ex: `#111111`, `#151515`).
*   **Espessura:** Varia pelo plano de profundidade. O perímetro de personagens em primeiro/médio plano exige de 4 a 6 px. Detalhes internos (óculos, dobras) e membros palito usam de 2 a 3 px. Personagens ao fundo caem para 2 a 3 px no outline externo.
*   **Comportamento Cinemático:** Em movimentos muito rápidos, o outline perde a rigidez e ganha desfoque de movimento (motion blur) direto no traço 2D para dar sensação de velocidade no ambiente 3D (V1 [0:48]).

### Guarda-Roupa, Semiótica de Papéis e Catálogo Hex
As cores distinguem rapidamente quem é quem na narrativa visual:
*   **Narradores e Protagonistas:** Design em camadas, transmitindo calma ou foco. Casacos azul-marinho (`#173E66`), suéteres amarelo-mostarda e cachecóis de contraste vibrante (laranja `#F36A21`). Pele base: `#F3E4D7`.
*   **Autoridades (Prefeitos/Oficiais/Guardas):** Estruturas rígidas. Guardas vestem azul-acinzentado (`#3D587D`) ou azul-claro (`#BFD8ED`), calças marrons (`#6A3F2E`) e quepes (base `#596B8F` com ponto vermelho `#E02D2D`). Oficiais civis usam ternos pretos (`#1D1D1D`), gravatas vermelhas (`#B3262E`) e medalhas de ouro (`#D8A22E`).
*   **Trabalhadores, Prisioneiros e Civis Base:** Uniformes em cores pálidas e desbotadas para indicar submissão. Camisetas cremes (`#F7F1DD`) e shorts azul-marinho (`#17275F`). Pele: `#F5EEDC`. Pernas quase sempre pintadas de preto (`#111111`).
*   **Multidão e Manifestantes:** Bloco de cores conflitantes para gerar caos visual. Roxo intenso (`#6B3EB0`), amarelo (`#F6C21A`), turquesa (`#18A9B5`) e laranja.
*   **Infiltrados/Subsolo:** Tons terrosos ou pretos absolutos (`#151716`) para camuflagem contra o cenário 3D.

---
