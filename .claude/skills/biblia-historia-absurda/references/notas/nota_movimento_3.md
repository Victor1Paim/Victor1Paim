Aqui estão as notas técnicas baseadas na análise dos dados do vídeo, focadas na interação entre elementos 2D e o ambiente 3D.

### VISÃO GERAL E MÉTRICAS
*   **Duração e Formato:** 1785 quadros (59,5s) a 30 fps. Animação vertical mista (personagens 2D tipo *cutout* com contorno sobre ambientes 3D).
*   **Ritmo de Edição:** 7 planos principais (cortes detectados em 5.63s, 18.4s, 29.1s, 33.47s, 45.37s e 45.83s).
*   **Colorimetria e Exposição:** Luma mediano de 0.485. Paleta dominada por tons urbanos quentes (`#80454d` a 14.4%, `#c57051` a 11.7%) e pontos focais frios como veículos turquesa/azuis (`#3792da` a 5.9%).

---

### MOVIMENTO DE PERSONAGENS E OBJETOS (2D/3D)

*   **Técnica de Rigging 2D:** Personagens possuem articulações rígidas (pivôs focados em ombros e cotovelos), mantendo-se chapados de frente para a câmera. A locomoção real é evitada em favor de deslizamentos ou *bobs* corporais simples.
*   **Ciclos de Caminhada:** Extremamente limitados. Entre 4.0s e 5.0s (30 quadros), há um passo simples para trás. Entre 53.0s e 55.5s (75 quadros), um idoso executa uma caminhada de costas arrastada, cruzando uma perna em 1s e reequilibrando-se, sem balanço pendular dos braços. 
*   **Gestos e Reações (Timing):**
    *   *Arrancada de Poste:* Ação explosiva auxiliada por recuo de câmera (0.5s).
    *   *Encolher de Ombros:* Homem de cachecol executa o gesto entre 26.0s e 27.5s (45 quadros). A ação é interpolada usando cerca de 3 a 4 quadros-chave para transmitir lentidão proposital.
    *   *Aceno:* Idosa levanta o braço do quadril até a cabeça de 44.0s a 44.5s (15 quadros), sem ciclo de retorno.
*   **Dinâmica de Veículos 3D e Impactos:** Os carros se movem com trajetórias lineares firmes. O impacto da colisão ocorre no quadro 11.0s, com desprendimento instantâneo de peças para o asfalto em 0.5s (15 quadros). Veículos laterais ou ciclistas em primeiro plano (ex: 54.5s a 55.5s) são renderizados com severo *motion blur* horizontal/direcional, alongando suas geometrias. 
*   **Mutações de Cenário:** Entre 18.0s e 19.0s (30 quadros), a avenida transforma-se em praça, alterando a textura do asfalto para tijolos em 1 quadro, seguido pela aparição sucessiva de marcações e gramado no quadro seguinte.

---

### MOVIMENTO DE CÂMERA E ÓPTICA

*   **Lentes e Profundidade de Campo (DoF):** Lentes grandes-angulares a médias são usadas. Há aplicação constante de DoF raso: o fundo 3D mantém *blur* atmosférico e *bloom* (estouro de luz do pôr do sol/faróis, visível em 24.0s e 25.0s), ajudando a ancorar os elementos 2D focados no primeiro plano.
*   **Câmera em Veículos (Travellings):** Uso intenso de *travelling* frontal *tailing* (seguindo a traseira de carros), posicionado de 1 a 2 metros acima do teto do veículo (ex: 8.0s–12.0s com carro turquesa; 36.0s–39.5s com carro rosa). Nesses planos, a câmera é estabilizada, sem *roll* ou vibrações de motor.
*   **Tracking e Parallax Lateral:** Entre 48.0s e 55.5s, a câmera faz um *travelling* lateral de 7.5s à altura do peito, gerando paralaxe evidente em multicamadas: personagens 2D em plano médio nítido e fundo urbano 3D deslizando com desfoque de movimento horizontal (velocidade de cena p90 de 0.0818).
*   **Posicionamento Aéreo (Crane/Tilt):** Recuos em *crane up* para planos gerais altos angulados entre 35º e 75º para baixo (ex: 17.0s, 20.0s). O ângulo zenital oblíquo no terço final (56.0s a 59.5s) estabiliza o caos rodoviário em volta de um ponto fixo central.
*   **Transições:*
    *   *Crossfades/Sobreposições:* Usados para elipses temporais e espaciais. Em 29.0s, o cruzamento desvanece mantendo o "fantasma" do personagem 2D sobreposto ao eixo da rua durante a troca. Transição idêntica ocorre aos 45.0s.
    *   *Whip-pan (Deslize):* Corte camuflado por panela rápida na horizontal (32.5s a 33.0s).