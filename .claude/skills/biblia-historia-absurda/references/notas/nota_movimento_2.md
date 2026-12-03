Aqui estão as notas técnicas baseadas na análise dos dados do vídeo, focadas em métricas e observações concretas:

### NOTAS TÉCNICAS: Animação V2 "Cavalo de Pau"

**1. Direção de Câmera e Cinematografia**
*   **Métricas e Estrutura:** Vídeo vertical (proporção 9:16) composto por 1599 quadros a 30 fps (~53,3s). Possui 16 cortes com durações muito variadas, alternando planos rápidos (0,3s a 0,63s em t=41.93s e 42.23s) e tomadas extremamente longas sem cortes (15,24s de duração entre t=15.23s e 30.47s).
*   **Movimentação:** 
    *   *Travellings laterais:* Dominantes nas cenas de marcha (t=8.0s a 12.0s; t=28.0s a 35.0s). A câmera acompanha o centro da caixa em velocidade constante, gerando paralaxe suave no fundo 3D.
    *   *Cortes transversais (Cross-section):* Fortemente utilizados (t=15.0s-26.0s e t=39.0s-41.0s). Câmera em projeção ortográfica/lateral reta travada no eixo vertical para mostrar superfície e subsolo simultaneamente, sem deformação de perspectiva.
    *   *Câmera Rápida:* Uso de *Whip pan/tilt* para baixo em t=3.0s, resultando num pico de *motion blur* direcional.
    *   *Tilts e Push-ins:* *Push-in* suave (t=0.5s-1.0s e 5.5s-7.0s) e *tilt* descendente lento (t=48.0s a 50.0s) para focar no buraco de fuga.
*   **Profundidade de Campo (DoF):** Foco rígido nos personagens 2D em primeiro plano. Elementos 3D de fundo (cabanas, floresta) recebem desfoque/suavização atmosférica constante. Exceção notável em t=1.0s, com microfone nítido e intenso desfoque de arcos concêntricos no primeiro plano.

**2. Movimentação de Personagens 2D**
*   **Rigging e Física:** Personagens funcionam como blocos rígidos, sem *squash and stretch* ou deformações corporais complexas. O movimento tem mediana geral baixa (0.0266), com 50 quadros totalmente congelados durante o vídeo.
*   **Ciclos de Caminhada:** Animação minimalista estilo "pernas-palito". Passos dados por alternância de pernas cruzadas a cada ~15 quadros (0,5s). Os troncos e braços que seguram a caixa permanecem estáticos para simular esforço linear.
*   **Saltos e Impactos:** Resolvidos com translação, rotação de corpo inteiro e pesado *motion blur* vertical/diagonal em vez de quadros de animação intercalados (saltadores em t=12.5s a 14.5s; personagem saindo da caixa em t=53.0s). O *p90 de movimento* alcança 0.0554, refletindo esses surtos de desfoque.
*   **Ações e Expressões:** Animação *pose-to-pose* bruta. Quedas resultam em pausas rígidas (escavador deitado imóvel entre t=18.0s e 19.5s). Inexistência de ciclos de piscar de olhos; as pálpebras alternam apenas por corte entre olhos fechados/arregalados. Gotas de suor são aplicadas como elementos gráficos estáticos e não animados.

**3. Interação, Timing e Estilo Visual**
*   **Objeto Central (Caixa de Madeira):** Move-se em translação pura e desliza nos *travellings*. A ilusão de peso é ancorada pela falta de oscilação vertical da caixa (mantém altura constante no enquadramento) e pelos braços paralisados dos carregadores.
*   **Insertos:** O mapa animado (t=51.0s-52.8s) usa *pan/zoom* diagonal contínuo com um *overlay* de texto estático ancorado na tela.
*   **Paleta de Cores:** Identidade focada em tons terrosos e de madeira (`#ddb169` cobrindo 22,7% e `#f4aa2b` com 13,2%), sombras/contornos escuros marcados (`#1d1d12` em 11,5% e `#432e13` em 12,4%) e pontos focais de azul no uniforme dos guardas (`#5da5d9` em 8,4%).