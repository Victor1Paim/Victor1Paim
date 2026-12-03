Aqui estão as notas técnicas sobre Cores e Luz baseadas nos dados fornecidos:

# NOTAS TÉCNICAS: CORES E LUZ

## 1. Visão Geral e Métricas Globais
A animação equilibra personagens 2D contornados em um ambiente 3D estilizado.
*   **Luminância (Luma):** `0.507` (iluminação de médio-contraste, bem balanceada).
*   **Saturação:** `0.581` (paleta vibrante e quente).
*   **Proporções Dominantes (Top 5):** Tons de areia/ouro (`#ddb169` - 22.7%); Laranja solar (`#f4aa2b` - 13.2%); Marrom escuro (`#432e13` - 12.4%); Sombras profundas (`#1d1d12` - 11.5%); Azul do céu (`#5da5d9` - 8.4%). 
*   *Total da paleta quente/terrosa:* >60% do tempo de tela.

## 2. Evolução Temporal e Hora do Dia (a 30 fps)

*   **Fase 1: Dia Ensolarado (0.0s a 43.5s | Quadros 0 a 1305)**
    *   **Céu e Ambiente:** Azul claro constante (ex: `#5AA7DA`, `#58A9DE`). O solo de areia reflete amarelo dourado intenso (`#DCA32D`, `#F2EBD8`).
    *   **Luz:** Sol direcional quente, variando de topo/esquerda (0.0s) para direita (12.0s). 
    *   **Recorte 2D/3D:** Personagens 2D projetam sombras 3D longas e macias no chão arenoso. O contraste principal é térmico (Azul do céu vs. Amarelo/Laranja do chão).

*   **Fase 2: Contraste Subterrâneo (Intercalado de 15.0s a 40.5s)**
    *   O subsolo apresenta iluminação artificial, criando um halo localizado. A luz torna-se um laranja luminoso/estilizado (`#F39B2F`, `#F2A11A`), separando a emoção diurna (aberta) do mistério do túnel (fechado/focal).

*   **Fase 3: Entardecer / Pôr do Sol (45.0s a 49.5s | Quadros 1350 a 1485)**
    *   Mudança abrupta de tempo/emoção. O sol baixa ao fundo direito.
    *   **Luz:** Backlight (luz de fundo). Personagens ficam em sombra frontal quase como silhuetas, com bordas quentes (rim light). 
    *   **Céu:** Transição para laranja, rosa e pêssego (`#F2A46D`, `#F7B06F`, `#E58FA2`).

*   **Fase 4: Gráficos / Mapa (51.0s a 52.5s | Quadros 1530 a 1575)**
    *   Iluminação gráfica uniforme e difusa. Criação de relevo 3D falso via sombras projetadas suaves sob as rotas/textos. 

## 3. Comportamento das Sombras (Cor e Contraste)
As sombras não são pretas; elas absorvem as cores complementares do ambiente, ancorando o 2D no mundo 3D.
*   **Sombras de Dia:** Cinza-marrom (`#5B3A19`), esverdeadas (`#5B6A3D`, `#2F5425`) ou cinza-azuladas (`#5B6B82`), esfriando as áreas sob a cabana e beirais.
*   **Sombras de Entardecer:** Mudança dramática para roxo escuro (`#44364A`, `#3F3047`). Proporciona um alto contraste emocional e dramático contra o céu laranja.

## 4. Regras de Dicionário Hexadecimal (Color Key)
*   **Céu Diurno:** `#69A9E8`, `#5AA7DA`, `#58A9DE`, `#68B7E3` (Azul análogo, saturado).
*   **Chão/Areia Iluminada:** `#E8B75C`, `#F0A41D`, `#DCA85A`, `#E8B867` (Dourado/Amarelo).
*   **Madeira Iluminada:** `#6A3A1B`, `#9D4A20`, `#D59A4A`.
*   **Luz de Túnel (Artificial):** `#F39B2F`, `#F6C04A`, `#E08321` (Laranja denso).
*   **Céu Pôr do Sol:** `#F2A46D`, `#E58FA2` (Laranja/Rosa).
*   **Sombras Pôr do Sol:** `#44364A`, `#3F3047` (Roxo denso).
*   **Elementos do Mapa Gráfico:** Água/Fundo em Teal (`#6FB1A0`, `#79B4A4`), Terra em Areia (`#F3C96B`), Linhas/Rotas em Vermelho (`#E14935`). Brancos absolutos (`#FFFFFF`) usados apenas para recorte de tipografia/ícones sobrepostos.