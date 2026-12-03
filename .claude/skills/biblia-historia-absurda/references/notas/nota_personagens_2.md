# NOTAS TÉCNICAS: Anatomia e Design de Personagens 2D

## 1. ANATOMIA E PROPORÇÕES
O estilo visual baseia-se em figuras 2D hiper-simplificadas inseridas em um mundo 3D. 
*   **Proporção Geral:** Varia de acordo com o papel. Prisioneiros, crianças e carregadores possuem de **2 a 3 cabeças** de altura. Guardas e assistentes de pé chegam a **3,5 a 4,5 cabeças**.
*   **Cabeça:** Circular ou oval, desproporcionalmente grande (1/3 a 1/2 da altura total; aprox. 1,2x a largura do tronco).
*   **Pescoço:** Inexistente (cabeça conectada diretamente ao tronco).
*   **Tronco:** Formas geométricas curtas (cápsula, retângulo, gota ou oval).
*   **Membros (Braços e Pernas):** Linhas de espessura constante ("palitos").
*   **Mãos e Pés:** Mãos sem dedos detalhados (terminações retas ou pequenos círculos). Pés reduzidos a pequenos traços, pontos ou ovais simplificados.
*   **Rosto:** 
    *   *Nariz e Orelhas:* Ausentes (com raras exceções onde a orelha é coberta).
    *   *Olhos:* Circulares grandes brancos com pupilas minúsculas (para espanto/observação) ou fechados em forma de arcos, fendas horizontais ou traços.
    *   *Boca:* Pequena; traços curvos, zigue-zague ou retângulos abertos mostrando dentes cerrados horizontais/verticais (esforço).
    *   *Cabelo:* Massas sólidas, ocasionalmente com riscos de brilho claro (ex: `#EDEDED`).

## 2. DESIGN DE CONTORNO (LINKSART)
*   **Cor:** Preto, cinza escuro ou castanho muito escuro (ex: `#111111`, `#141414`, `#1B1712`, `#1A1714`).
*   **Espessura Mensurável:** **3 a 5 px** para o perímetro do rosto e corpo; **2 a 3 px** para braços, pernas e linhas internas.
*   **Comportamento:** O contorno sofre distorção e desfoque (motion blur) em movimentos rápidos (ex: salto de obstáculos).

## 3. DISTINÇÃO DE PAPÉIS (ROUPAS E ACESSÓRIOS)
*   **Prisioneiros e Civis:**
    *   Uniforme base: Camisetas brancas/cremes e shorts azul-marinho.
    *   Acessórios: Faixas horizontais ou diagonais no peito.
    *   Detalhe de Esforço: Gotas de suor azuis (ex: `#8FD7FF`, `#8DDCFF`, `#7EC8F5`) nas têmporas.
*   **Guardas:** 
    *   Uniformes estruturados que alongam o corpo (troncos verticais).
    *   Acessórios: Quepe com faixa escura e ponto central vermelho; fones de ouvido grandes (guarda-escuta); cintos pretos com fivela.
*   **Prisioneiros de Subsolo/Túnel:**
    *   Roupas em tons terrosos escuros ou pretos para camuflagem na terra, com botões claros contrastantes.

## 4. CATÁLOGO DE PERSONAGENS E CORES (HEX)
*   **Prisioneiro Padrão / Trabalhador:**
    *   Pele: `#F4E4BE` ou `#F5EEDC`
    *   Camiseta: `#F2EBD8` ou `#F7F1DD`
    *   Shorts: `#17275F` ou `#1F2F63`
    *   Cabelos: Preto (`#171717`), Castanho (`#5A2F1D`), Ruivo (`#C86724`)
*   **Guarda (Escuta / Padrão):**
    *   Pele: `#F4E4BE`
    *   Uniforme: Azul-acinzentado (`#5B729B` ou `#3D587D`)
    *   Quepe: Base `#596B8F`, Ponto Vermelho `#E02D2D`
*   **Guarda (Alemão / Costas):**
    *   Casaco/Capacete: Azul-claro (`#BFD8ED` / `#B8D5E8`)
    *   Calças: Marrom (`#6A3F2E`)
    *   Cinto/Botas: `#111111`
*   **Prisioneiro de Túnel (Rastejando):**
    *   Uniforme escuro: `#151716`
    *   Botões: `#D6C9A1`

## 5. REGRAS PARA CRIAR NOVOS PERSONAGENS
1.  **Anatomia Obrigatória:** Mantenha a cabeça grande (mínimo 1/3 da altura), omita o pescoço, nariz e orelhas. Os membros devem ser traços lineares sem volume muscular.
2.  **Limite de Traço:** Use outlines de `3 a 5 px` para formas sólidas e rebaixe para `2 px` nos membros (braços/pernas). Em caso de animação rápida a 30 fps, aplique desfoque na borda do traço.
3.  **Expressão Simplificada:** Se o personagem estiver fazendo força, use olhos em fendas horizontais ou arcos invertidos, boca retangular e adicione uma gota de suor azul-claro (`#8FD7FF`). Se estiver observando, use círculos brancos gigantes com pupilas minúsculas.
4.  **Paleta Restrita:** 
    *   *Submissos (Prisioneiros):* Branco sujo/creme para cima, azul escuro para baixo.
    *   *Autoridade (Guardas):* Tons de azul cadete, cinza e marrom, com acessórios angulares (cintos/quepes).
    *   *Pele:* Sempre tons de creme planos, sem sombreamento ou blush nas bochechas.