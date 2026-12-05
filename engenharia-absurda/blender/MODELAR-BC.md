# Modelagem no Blender: série do Banco Central (Fortaleza, 2005)

Fluxo híbrido aprovado (05/12/2026): peças "herói" modeladas por script Python no Blender do computador do dono
(sem abrir a interface: `blender --background --python <script>`), exportadas em glTF binário para
`engenharia-absurda/video/public/modelos/`. O render final é no pipeline (nuvem). Siga o padrão de
`engenharia-absurda/blender/tunel.py` (o teste aprovado).

## Regras para todas as peças
- Escala em metros, Y para cima no glTF (o exportador converte do Z do Blender), origem indicada em cada peça.
- Materiais simples: cor base + 1 textura difusa pintada (ruído, tábuas, juntas), sem nós complexos; o pipeline
  aplica o sombreamento de dois tons e o contorno de nanquim.
- Bordas chanfradas (bevel pequeno) nas peças de madeira/metal: o contorno lê melhor.
- Nada de faces duplicadas ou coplanares (z-fighting), normais para fora, < 150 mil triângulos por peça.
- **Nada de logotipos, marcas ou cédulas reais**: dinheiro = maços genéricos (papel bege/amarelado com cinta).
- Para cada peça: um render Eevee 1080×1920 de conferência em `engenharia-absurda/blender/<peca>-blender.png`.

## Peças
1. **`cofre.glb`**: sala-forte de 12 × 10 × 4 m (origem no centro do piso). Paredes de concreto revestidas de chapas
   de aço com rebites, porta-cofre circular grande numa parede (fechada), piso de concreto. Paletes de madeira com
   maços de dinheiro genéricos empilhados (4 × 3 paletes) e um **buraco** no piso (≈1,5 m) com bordas quebradas e
   vergalhões aparecendo: exporte o buraco como objeto separado chamado `buraco` (o pipeline liga/desliga por
   parte) e os maços como `dinheiro`.
2. **`casa.glb`**: casa térrea simples de Fortaleza (12 × 10 m, origem no centro do piso, frente para −Z): reboco
   pintado, telhado de telha cerâmica, porta, duas janelas com grade, calçada. Placa na fachada em branco (o
   pipeline escreve "GRAMA SINTÉTICA"), rolos de grama sintética na calçada (cilindros verdes com textura de fios).
   Interior: um quarto com piso de taco, monte de terra e um poço quadrado (≈1 × 1 m) com escada de madeira
   descendo; exporte o interior como objeto `quarto` (o pipeline usa o interior separado).
3. **`cegonha.glb`**: caminhão-cegonha brasileiro anos 2000 (origem no chão, entre os eixos, frente para +X):
   cabine, carreta de dois andares com rampas e 6 carros genéricos (sedã/picape, cores variadas, sem marca).
   Um carro solto ao lado com porta-malas aberto e um **fundo falso** aberto mostrando maços (objeto `fundo_falso`).

## No fim
`git add engenharia-absurda/blender engenharia-absurda/video/public/modelos` + commit + push no branch
`claude/friendly-faraday-axanna`. A sessão na nuvem importa, ajusta o tom e mostra a comparação.
