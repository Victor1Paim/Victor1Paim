# NOTAS TÉCNICAS: ANATOMIA E DESIGN DE PERSONAGENS 2D EM MUNDO 3D

## 1. Proporções e Anatomia Base
*   **Escala Total:** A altura dos personagens varia entre 2,5 e 4 cabeças, com média predominante de 3 cabeças.
*   **Cabeça:** Formato circular ou ovalado superdimensionado. A largura representa entre 1,1 a 1,4 vezes a largura do tronco. Corresponde de 1/3 a 1/2 da altura total do personagem.
*   **Tronco:** Pequeno, retangular ou oval, extremamente compacto, sem definição muscular.
*   **Membros (Braços e Pernas):** Estilo "palito". Linhas finas contínuas, sem articulações anatômicas. Pernas são quase exclusivamente pintadas de preto (`#111111` a `#1A1A1A`).
*   **Mãos e Pés:** Altamente simplificados. Mãos como pequenos círculos, traços ou luvas arredondadas. Pés mínimos, muitas vezes achatados.

## 2. Lineart e Contorno
*   **Estilo:** Traço sólido, sem variação de pressão, garantindo estabilidade vetorial na animação a 30 fps.
*   **Cor:** Preto ou cinza muito escuro absoluto (`#111111`, `#151515`, `#171717`, `#1B1B1B`).
*   **Espessura Mensurável:** 
    *   Contorno externo principal: 4 a 6 px (personagens em primeiro e médio plano).
    *   Contorno externo reduzido: 2 a 3 px (personagens ao fundo/desfocados).
    *   Detalhes internos (rugas, dobras, óculos): 2 a 3 px.

## 3. Expressões e Rostos
*   **Olhos:** Circulares pequenos, ovais grandes ou pontos. Na maioria, as pupilas não são detalhadas; idosos e narradores frequentemente usam óculos circulares grandes de aro marrom/preto.
*   **Sobrancelhas:** Finas e arqueadas (calma/narrador) ou grossas em "V" inclinado para baixo (manifestantes/raiva).
*   **Boca e Nariz:** Boca varia de uma linha curva (sorriso fechado) a formas de meia-lua grandes para gritos. Narizes são mínimos (um traço curto) ou totalmente ausentes. Sem orelhas visíveis.

## 4. Guarda-Roupa e Distinção de Papéis
*   **Protagonistas/Narradores (Idosos calmos):** Uso de camadas. Casacos azul-marinho (`#1E3B5C`, `#1F3D66`), cachecóis laranjas (`#F36A21`), suéteres amarelo-mostarda e calças pretas.
*   **Multidão/Manifestantes:** Cores de bloqueio vibrantes e conflitantes. Muito roxo (`#6B3EB0`) e amarelo (`#F6C21A`). Crianças vestem listras horizontais turquesa (`#18A9B5`) e laranja (`#F28A3B`).
*   **Autoridades (Prefeitos/Oficiais):** Ternos pretos/cinza escuro (`#1D1D1D`), camisas brancas (`#F2F2F2`), gravatas vermelhas (`#B3262E`) e correntes/medalhas de ouro (`#D8A22E`).
*   **Moradoras/Idosas:** Blusas/vestidos roxos (`#5B3FA0`), coque grisalho (`#BFC0C5`) e cestas de compras marrons.
*   **Ciclistas:** Peças esportivas ou casuais predominantemente amarelas (`#FFD34D`, `#F2C230`) sob bicicletas azul-escuras ou pretas.

## 5. Catálogo de Personagens (Hex Colors Base)
| Personagem | Pele | Cabelo/Detalhe | Peça Principal | Acessório |
| :--- | :--- | :--- | :--- | :--- |
| **Homem Cachecol (Protagonista)**| `#F3E4D7` | Faixas `#E8E0CF` | Casaco Azul `#173E66` | Cachecol `#F36A21` |
| **Autoridade (Medalha)** | `#F1F1EA` | Cinza (Careca) | Terno Preto `#1D1D1D` | Gravata `#B8202E` |
| **Senhora Cesta** | `#F1F1EA` | Grisalho `#BFC0C5` | Roxo `#5B3FA0` | Cesta `#B98235` |
| **Menina Manifestante** | Clara | Castanho `#7A3F1B` | Turquesa `#18A9B5`| Laranja `#F28A3B` |
| **Ciclista Base** | `#F6E6C8` | Loiro `#F3C21E` | Amarelo `#F2C230`| Bike `#1D3F73` |

## 6. Regras de Criação de Novos Personagens
1.  **Regra de Proporção:** A altura total deve estar entre 2,5 e 4 cabeças. A cabeça **deve obrigatoriamente** ser maior que a largura do ombro/tronco (mínimo 1,1x).
2.  **Regra de Membros:** Não desenhar músculos. Utilizar apenas linhas pretas sólidas para representar pernas e braços.
3.  **Regra de Contorno (Outline):** Aplicar traço absoluto escuro (ex: `#111111`) em 100% da silhueta. Usar 4 a 6 px de espessura para garantir leitura no fundo 3D, mantendo o "peso" da linha idêntico quadro a quadro (sem trepidação a 30 fps).
4.  **Regra de Cor (Semiótica):** Usar tons Laranja/Mostarda para narradores/foco de ação; Azul-marinho para apaziguadores/base técnica; Roxo/Amarelo brilhante e Vermelho para multidão em conflito/reação de susto.