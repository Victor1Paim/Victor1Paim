# 001 — Vasa: erros de renderização (QA de 03/12/2026)

Método: detector de cintilação por pixel e de saltos fora dos cortes (`video/out/v001/qa/`), mais inspeção de
quadros seguidos em tamanho real. Quadros a 30 fps.

| # | Onde | Erro | Causa | Correção |
|---|---|---|---|---|
| 1 | Plano 2, q 247–250 (8,2–8,3 s) e todo trecho com balanço | **Convés pisca** claro ↔ laranja de um quadro para o outro | sombreamento em 2 tons troca luz/sombra num limite seco; com o navio rolando, a normal do convés cruza esse limite | sol mais alto nos planos com balanço (el ≥ 65°) e terminador suave (`uTerm` maior) |
| 2 | Plano 1, q 34–36 (1,1 s) | Câmera **atravessa o cordame/amurada**: corda gigante cruza a tela | câmera subindo colada no costado de estibordo, onde os ovéns se prendem | manter a câmera ≥ 1,5 m para dentro da amurada; checar distância a cordas |
| 3 | Planos 7–8 (27–36 s), visto da proa | **Faixas douradas e vermelhas do costado viram "contas"/pontilhado** | faixas feitas de caixas por segmento com vão entre elas; o contorno desenha cada pedaço | faixa contínua (uma tira por lado, seguindo o casco) |
| 4 | Planos 7–8 | **Corrimão dourado vira fileira de bolinhas** | mesmo problema: segmentos com vãos | corrimão contínuo (tubo único ao longo da borda) |
| 5 | Planos 7–8 | **Castelo de proa é uma caixa reta mais larga que o casco** e fica para fora na proa afinada | caixa retangular sem seguir a curva do casco | castelo seguindo `halfB(x)` como o convés |
| 6 | Planos 7–8 | **Bloco amarelo** na proa (figura do leão) lê como caixa | figura de proa simplificada demais (paralelepípedo) | leão em formas (corpo + cabeça + juba) ou tirar |
| 7 | Planos 1–3 | Cais ao fundo parece **areia lisa** (paralelepípedo some de longe) | textura do cais sem contraste à distância | mais contraste nas juntas / cor mais cinza |
| 8 | Plano 5 | Rei não aparece | posição fora do enquadramento | reposicionar |
| 9 | Plano 12 (museu) | Escuro e visitantes quase invisíveis | luz de dia barrada pelas paredes, névoa escura | luz quente própria do museu |

Sem defeito: mosaico (0/1971), áudio (−13,9 LUFS), cortes (todos nas pausas), insertos 2D, CTA.
