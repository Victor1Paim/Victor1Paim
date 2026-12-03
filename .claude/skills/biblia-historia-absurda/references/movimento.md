# Movimento de personagens e câmera

## Regras decididas

Personagens
1. Andar: 2 passos/s (ciclo de 30 q), pé de apoio plantado, quique vertical 3–7 %, inclinação 1–7° na direção do
   movimento; corrida = mesma estrutura com passada 1,5–1,8×. Figurante distante pode deslizar com ciclo simples.
2. Trajetos com curva `geo` por trecho, 15–20 % do tempo parado nas viradas.
3. Gestos em 3–4 poses dentro de 15–30 q, com curva `pico`/`estalo`.
4. Impacto: o objeto usa `passa` (ultrapassa e volta); câmera treme trocando de sinal a cada quadro, some em 7 q.
5. Personagem nunca fica 100 % congelado mais de 12 q: piscada, respiração do cartão ou push-in da câmera.

Câmera (doutrina de curvas em `curvas.md`)
6. Movimento contínuo: deslizes de 18–40 q com `pico`; ambientação longa com `pico_suave`; toda pausa rasteja
   (push-in 0,15–0,35 %/q).
7. Troca de lugar por movimento (deslize, push-in, chicote) sempre que der; corte seco só em salto de lugar/tempo
   e sempre numa pausa da fala. Referência: 0–16 cortes duros por minuto.
8. Roll: 0 no plano comum; 4–5° como acento (deslize dramático) e o horizonte inclina junto quando a câmera "está"
   num objeto que balança (Vasa, plano 1).
9. Altura: plano comum com a lente na altura do peito/olhos (1,3–1,8 m); aéreo 12–20 m com mergulho 30–45°.
10. Profundidade de campo: close 12–16 px (cInf a 1080), médio 9–12, geral 4–6, aéreo 0; foco nos olhos de quem fala.

## Observações da referência

> Síntese da análise visual a 2 quadros/s dos 3 reels (V1 ouriço, V2 cavalo, V3 cruzamento). É descrição, não regra:
> onde conflitar com as regras acima, valem as regras. Medidas finas de movimento não são confiáveis a 2 q/s.

Esta seção define os parâmetros técnicos e estilísticos para a animação de personagens (2D *cutout*) e operação de câmera (3D) utilizando Three.js e Remotion. O formato base é vertical (9:16), 30 fps, com duração de ~60 segundos.

---

## PARTE 1: O QUE A REFERÊNCIA FAZ

### 1. Movimento de Personagens e Objetos (2D/3D)
O estilo geral descarta a fluidez fotorrealista tradicional em favor de uma animação *pose-to-pose* limitada, rígida e altamente funcional, que trata os personagens 2D como recortes de papelão (*sprites*) deslizando pelo mundo 3D.

*   **Locomoção e Ciclos de Caminhada:** Extremamente minimalistas e frequentemente substituídos por deslizamento (*sliding*) do corpo inteiro. Quando existem, usam alternância simples de "pernas-palito" a cada ~15 quadros (0.5s), mantendo o tronco e os braços completamente estáticos.
    *   *Exemplos:* Passos rápidos do oficial (V1: t=60.0-63.5), marcha carregando caixa (V2: t=8.0-12.0) e caminhada de costas do idoso (V3: t=53.0-55.5). Em V2, há 50 quadros onde os personagens ficam totalmente congelados.
*   **Física, Impactos e Motion Blur:** Não há *squash and stretch* (compressão e esticamento) nas geometrias. Impactos, quedas e saltos rápidos são resolvidos com translação bruta aliada a pesado *motion blur* direcional renderizado pelo motor, substituindo quadros intermediários (*in-betweens*). 
    *   *Exemplos:* Salto brusco por pisar no brinquedo em 0.5s com *blur* vertical (V1: t=45.0), saltadores sem articulação (V2: t=12.5-14.5), impacto de colisão desprendendo peças em 0.5s (V3: t=11.0).
*   **Gestos, Expressões e Timing:** Ações cômicas ou pontuais são rápidas (0.5s a 1.0s). O *rigging* usa pivôs simples (ombros/cotovelos).
    *   *Exemplos:* Inclinação para rir durando 1s (V1: t=14.5), *loop* rápido de 3 quadros para celebração (V1: t=37.0), e encolher de ombros interpolado com apenas 3 a 4 quadros-chave para transmitir lentidão (V3: t=26.0-27.5). Quedas geram pausas dramáticas rígidas (V2: t=18.0-19.5).

### 2. Comportamento de Câmera e Óptica (3D)
A câmera é tratada como um observador estabilizado e mecânico, priorizando tomadas longas e recontextualização espacial através de velocidade, em vez de montagem tradicional.

*   **Cortes vs. Deslizes (Transições):** O padrão é agrupar a ação em tomadas contínuas muito longas. A câmera muda de cenário usando *travellings* velozes, *push-ins* acelerados ou *whip-pans* que causam desfoque de movimento natural, ocultando a transição. Cortes secos são raros e usados especificamente para ritmo cômico.
    *   *Exemplos:* Blocos longos sem corte (V1: 0s-43.4s; V2: 15.2s de tomada única). Transição por chicote/panela rápida (V3: t=32.5-33.0). Cortes secos ultracurtos apenas para macro de comédia (V1: cortes com 0.3s de duração em t=43.4).
*   **Travellings, Velocidade e Easing:** A câmera acompanha os sujeitos centralizados com velocidade linear rigorosa para anular a aproximação, gerando paralaxe suave no fundo.
    *   *Exemplos:* Câmera seguindo a traseira de carros fixada 1 a 2 metros acima do teto (V3: t=8.0-12.0 e t=36.0-39.5). Acompanhamento lateral de personagens mantendo a caixa no centro exato da tela (V2: t=28.0-35.0).
*   **Tipos de Plano, Altura e Roll:** Composição sempre simétrica verticalmente. A câmera nunca inclina lateralmente (*Zero Roll*). A altura oscila entre planos terrestres e aéreos matemáticos.
    *   *Exemplos:* Lente a 1.4m do chão (V1/V2/V3). Câmera em *plongée* (mergulho) de 35º a 45º, içada a 12-15 metros (V1: t=24.0; V3: t=17.0). Cortes transversais ortográficos perfeitamente retos no eixo Y (V2: t=15.0-26.0).
*   **Profundidade de Campo (DoF):** Existe uma regra pictórica absoluta na separação de planos.
    *   *Exemplos:* Os personagens 2D em primeiro e médio plano estão sempre em foco cirúrgico, enquanto os ambientes 3D (vilas, praças) recebem *soft blur* atmosférico constante. A exceção são planos de inserção (macros), que usam DoF curtíssimo (V1: t=48.0; V2: t=1.0).

---
