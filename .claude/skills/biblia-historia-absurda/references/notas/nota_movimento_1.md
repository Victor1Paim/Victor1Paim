Aqui estão as notas técnicas baseadas na análise dos dados do vídeo (1922 quadros, ~64s a 30 fps):

### NOTAS TÉCNICAS: Animação e Cinematografia

#### 1. Movimento de Personagens (2D) e Objetos
*   **Estilo de Animação:** Personagens 2D com contornos aplicados em cenários e veículos 3D. A animação corporal é do tipo *limited* (pose-a-pose), frequentemente operando como *sprites* ou recortes com deslizamento posicional em vez de articulações complexas.
*   **Ciclos de Caminhada:** Ausentes na maior parte do vídeo. Apenas no terço final nota-se deslocamento clássico: o "soldado_oval" executa 1 passo completo por segundo (t=50.0 a 51.0), com alternância de pernas finas; o "oficial_mala" faz aproximação frontal com passos curtos e balanço mínimo (t=60.0 a 63.5).
*   **Gestos e Reações (Timing):**
    *   *Comédia (t=14.5 a 15.5):* O oficial no tanque ri, inclinando-se em um deslocamento rápido (cerca de 1 largura de cabeça) para a direita/baixo em ~1s, simulando quase queda.
    *   *Celebração (t=37.0):* Comandante faz um ciclo rápido de 3 quadros com braços erguidos após o impacto.
    *   *Dor/Física (t=45.0):* Personagem pisa em brinquedo, resultando em um salto vertical brusco de 0.5s com forte *motion blur* vertical, estabilizando em arco (t=45.5).
    *   *Gestos táticos (t=62.5):* Oficial transita o braço de repouso para saudação em 0.5s, caindo em seguida.
*   **Impactos e Ambientes:** 
    *   O obstáculo principal ("ouriço") assenta no chão em t=2.0 levantando poeira. Atingido pelo tanque (t=36.5), ele sofre rotação visual em ~0.5s, sem ser achatado.
    *   Disparos do canhão ocorrem em pulsos rápidos de meio segundo (clarão em t=30.5, faíscas em t=31.0 e 31.5).
    *   A bandeira tcheca tem animação de fluídos em *loop* de aproximadamente 1 oscilação por segundo.

#### 2. Câmera e Composição (3D)
*   **Tipos de Plano e Altura:** Predominância de enquadramento vertical com composição simétrica (tanque centralizado). Lente majoritariamente posicionada entre 1,4m e a altura do canhão/peito.
*   **Movimento e Velocidade:** Movimento contínuo e suave na maior parte do tempo (Mediana de desvio temporal: `0.031`), com a câmera operando em recuos estabilizados para anular a aproximação dos tanques. 
*   **Aceleração (*Easing*) e *Motion Blur* (P90: `0.0778`):**
    *   *Pan* rápido (t=6.0 a 7.0) e elevação diagonal (t=20.5 a 21.5) causam desfoque direcional intenso nos cantos.
    *   *Push-in* acelerado (t=11.0) gera *blur* radial/linear ao cruzar obstáculos em X visualmente.
*   **Cortes vs. Deslizes:** O vídeo é estruturado em blocos de tomada única sem cortes convencionais (0s a 43.43s), onde as transições ocorrem por *travellings* velozes que recontextualizam a cena espacialmente. Ocorre uma vinheta preta gradual animada verticalmente (t=18.0) imitando binóculos.
*   **Montagem Curta:** O único bloco de cortes secos (`cortes: 43.43, 43.73, 48.33, 48.63`) acontece na inserção cômica do brinquedo, alternando entre grandes planos (15.4s) e *inserts* de close extremo ultracurtos (0.3s e 4.6s).
*   **Ângulos e Roll:** Ausência de *roll* (câmera mantém horizonte paralelo). Ângulos variam de eixo frontal ortográfico para *plongée* de 45 graus com altura de 12 a 15 metros (t=24.0).
*   **Profundidade de Campo (DoF):** Câmera utiliza *DoF* pictórico raso no ambiente. Primeiro e médio planos focados; fundos (vilas, colinas, florestas 3D) constantemente com desfoque atmosférico (*soft blur*). Exceção: macros do brinquedo em t=48.0 possuem *DoF* curtíssimo.

#### 3. Integração e Paleta
*   **Cores Predominantes:** Clima bélico e fosco (Luma mediana `0.49`, saturação `0.30`). Fundos dominados por cinzas/chumbo (`#4a4f56` 15.1%, `#333234` 11.6%) e tons terra/verde oliva (`#617036` 7.4%, `#9f8e78` 11.3%).
*   **Overlay Gráfico:** Entre t=53.0 e 55.0, painéis holográficos ciano (`#67a1b2` 2.3%) e setas amarelas são sobrepostos ao tanque com desfoque de movimento linear horizontal, quebrando o fotorrealismo de renderização do 3D.