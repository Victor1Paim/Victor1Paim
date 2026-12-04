# Cenários, objetos e texturas

## Regras decididas

1. **O mundo 3D TEM contorno preto** (passe `InkPass`: silhuetas, saltos de profundidade e vincos), ~3–5 px perto,
   ~3 px longe, quase preto. Personagens e efeitos ficam na camada `NOINK` (têm o próprio traço).
2. Textura visível em todo plano: tábuas com veios e juntas escuras, tijolo, pedra, paralelepípedo, grama pintada,
   lona com trama, ferro escuro com um brilho. Pintar em canvas HD (1–2k) com juntas como tinta escura (`paint.ts`).
3. Detalhe onde a câmera chega perto (corrimão, portinholas, cordas, escotilhas); longe, formas simples + névoa.
4. Elementos estruturais (tábuas de borda, frisos, molduras, estacas) como geometria, não só textura.
5. Névoa = cor do horizonte; dia 40→420 m. Margem/cidade ao fundo em silhueta azulada.
6. Sombra de contato sob todo personagem (blob) + sombras reais do sol no 3D.
7. Objetos-herói (navio, tanque, máquina) ocupam 60–85 % da largura nos planos de ênfase.
8. Insertos explicativos (corte transversal, raio-X, maquete) usam a paleta `RAIOX` ou um corte com terra/camadas
   pintadas.
10. **Faixas, frisos e corrimãos longos são UMA peça contínua**, nunca caixas em segmentos (o contorno desenha cada
   pedaço e vira pontilhado — erro do Vasa 001).
11. Superestruturas (castelos, cabines) seguem a curva do casco; caixa reta mais larga que o casco aparece "colada".
12. Câmera sempre ≥ 1,5 m de cordas, mastros e amuradas (atravessar cordame = erro do Vasa 001).
13. **Superfícies finas (casco, muretas, conveses) com `side: DoubleSide`** e pontas fechadas (roda de proa,
    espelho de popa): senão somem quando vistas pelo avesso (erro do Vasa 001).
14. **Nunca duas superfícies na mesma altura** (piso sobre estrutura): a de baixo termina alguns cm antes, senão
    pisca de um quadro para o outro (z-fighting).
9. Cuidado com objeto colado na lente (cabrestante do Vasa): checar cada câmera com fotograma de 0,5×.

## Observações da referência

> Síntese da análise visual a 2 quadros/s dos 3 reels (V1 ouriço, V2 cavalo, V3 cruzamento). É descrição, não regra:
> onde conflitar com as regras acima, valem as regras. Medidas finas de movimento não são confiáveis a 2 q/s.

### SEÇÃO DA BÍBLIA DE PRODUÇÃO: CENÁRIOS, OBJETOS E TEXTURAS

Esta seção define os parâmetros visuais e técnicos para a construção do mundo 3D (cenários, *props* e texturas) renderizado via Three.js + Remotion, garantindo integração perfeita com a animação 2D.

---



**Direção de Arte, Contorno e Contraste**
O padrão mais rígido da referência é a ausência total de contornos (outlines) nos elementos 3D. O traço preto espesso é uma regra estrita apenas para personagens e elementos 2D (textos/UI). O cenário 3D atua como um diorama volumétrico, fosco e colorido. Essa quebra de linguagem é o que faz o 2D saltar aos olhos. 

**Ambientes, Arquitetura e Cortes Transversais (Cross-sections)**
A construção do espaço utiliza repetição modular para criar escala e profundidade (V1: postes e casas se repetindo até o horizonte; V2: cabanas de prisão padronizadas ao longo do pátio; V3: estradas e faixas de cruzamento se cruzando em grade). 
Um recurso recorrente é o "Raio-X" ou corte transversal do terreno em planos detalhados (V1 t=9.0s; V2 t=15.0s). Quando a câmera desce ao subsolo (trincheiras, túneis), a terra revela estratificação: uma fatia de grama plana no topo, seguida por terra escavada em cores sólidas, entremeada por geometria de raízes, pedras e escoras de madeira.

**Vegetação, Chão, Céu e Água**
A natureza não busca realismo fotográfico, mas legibilidade tátil (estilo *low-poly* ou blocos simplificados).
*   **Vegetação:** Pinheiros são criados empilhando triângulos arredondados (V1) ou formas facetadas (V2). Árvores de destaque quebram o padrão de cor (ex: árvore amarela no meio de pinheiros verdes escuros em V2). 
*   **Chão e Água:** Estradas de terra ou asfalto (V1, V3) usam cores sólidas claras (ex: bege #CBB99D) ou cinza esburacado, detalhadas apenas nas bordas com tufos geométricos de grama. A água (V1 t=24.0s) é uma malha plana de cor sólida (azul-esverdeado #3F8190) sem reflexos complexos.
*   **Céu:** Tons sólidos ou gradientes muito suaves. Ocasionalmente, transições abruptas de cor (azul para laranja intenso) são usadas para ditar o clima da cena (V2 t=45.0s).

**Objetos, Veículos e Geometria**
A geometria dita a textura. Em vez de pintar madeiras realistas, ripas horizontais são modeladas (V2). Em tanques e caixas, relevos como rebites, escotilhas e vincos são geometria real (V1 t=42.0s; V2 t=24.0s). Os objetos são massivos e ocupam até 85% do quadro em planos fechados, reforçando o formato vertical. No cruzamento sem semáforo (V3), os veículos em rota de colisão são blocos sólidos e robustos, priorizando silhueta em vez de micro-detalhes.

**Texturas e Pintura (Desgaste e Cores)**
As texturas usam materiais foscos (matte) baseados em cores saturadas (estilo *cel-shaded* ou pintura plana). O detalhamento/desgaste é cirúrgico: ferrugem pintada *apenas* nas arestas metálicas do ouriço tcheco (V1), ou rachaduras verticais desenhadas diretamente no bloco amarelo-ocre da terra no subsolo (V2 t=40.5s). Não há texturas baseadas em fotografias (PBR realista).

**Profundidade, Névoa e Iluminação**
O 3D tem a função de ancorar o 2D e gerar imensidão. 
*   **Sombras e Luz:** Elementos 3D projetam sombras duras/direcionais no chão para situar os personagens (V2 t=3.0s). Luzes locais volumétricas (hologramas em *add/screen* ou faróis em V1, lâmpadas quentes no túnel em V2 t=45.0s) tingem as texturas foscas e valorizam o relevo.
*   **Atmosfera e Câmera:** O fundo é tingido por névoa (fog), perdendo saturação (azul-acinzentado) para dar escala (V1). O recurso de *Parallax* e o *Depth of Field* (desfoque do primeiro plano, como a guarita em V1 t=7.5s) são extensamente usados para simular lentes fotográficas.

---
