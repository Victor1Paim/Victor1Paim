# Fluxo de produção (projeto `engenharia-absurda/video`)

Modelo vivo: `src/videos/vasa-teste/` (15 s, 3 planos, 30 marinheiros, almirante, multidão, navio completo).

## 0. Preparar
```bash
cd engenharia-absurda/video && npm ci
```
Chromium: `/opt/pw-browsers/chromium` (nuvem). WebGL por software: `--gl=angle`.

## 1. Roteiro
`engenharia-absurda/roteiros/NNN-nome.md`: fatos com fonte no topo; tabela batida | narração | imagem.
Nunca descrever na imagem o que a narração já diz.

## 2. Voz → `public/<video>/voz.wav` + `palavras.json`
Ver `audio.md` (geração, escolha, tratamento, alinhamento por palavra).

## 3. Planos → `src/videos/<video>/story.ts`
- `W`: tempos das palavras-chave (s). `LEAD = 2` quadros de antecipação.
- `SHOTS`: `{id, a, b, light, ride}` — cortes nas pausas da fala; `ride: true` = câmera presa ao objeto que balança.
- Câmeras por chaves `{f, dur, curva, pos, look, fov}` avaliadas com `curvas.ts`; `creep()` = push-in contínuo.
- `dofAt(f)`: desfoque (cInf px a 1080): close 12–16, médio 9–12, geral 4–6, aéreo 0.
- Física da história (balanço, corrida, queda) como funções puras do tempo.

## 4. Mundo → `world.ts`
- Céu (5 paradas por elevação), nuvens pintadas, sol relativo à câmera de abertura do plano (congelado no plano),
  névoa = cor do horizonte, mar com o shader do template.
- Geometria com `Batch`/`boxGeo`/`lam` (`build.ts`); todo material é `twoTone` (luz e sombra em dois tons).
- Texturas pintadas em canvas (`paint.ts`: `planksHD`, `beamHD`, `stoneHD`, `cobbleHD`, `grassHD`, `roofHD`,
  `facadeHD`) ou novas com `ctex()` — ex.: `sternTex()` do Vasa.
- Cores claras e quentes em madeira: albedo escuro + sombra fria = roxo (erro corrigido no Vasa).

## 5. Elenco → `stage()` em `world.ts`
- `person(cam, who, x, y, z, view, frontOpts, sideOpts)` desenha o personagem num cartão iluminado.
- `viewOf()` decide frente/lado e espelho pela direção do movimento; `lidAt()` dá as piscadas; `blob()` a sombra de
  contato. Em superfície que inclina, passar `roll` no cartão.
- Expressões trocam `LEAD` quadros antes da palavra.

## 6. Composição → `<Video>.tsx`
Pós: contorno → desfoque de lente → bloom (só emissivos) → tone map NEUTRAL → grade. Legenda de uma palavra
(`Legenda`), flash branco de 4 q no corte de virada, `<Audio>` da voz. Registrar em `src/Root.tsx`.

## 7. Checar e renderizar
```bash
npx remotion still src/index.ts <Comp> out/<v>/s_0100.png --frame=100 --scale=0.5 --gl=angle --browser-executable=/opt/pw-browsers/chromium --props='{"mudo":true}'
```
Folha de contato de 6 quadros (2 por plano) a cada rodada; corrigir: câmera dentro de objeto, mastro/objeto
tapando o assunto, cor fora da paleta, personagem cortado.
```bash
npx remotion render src/index.ts <Comp> out/<v>/final.mp4 --codec=h264 --crf=18 --gl=angle --browser-executable=/opt/pw-browsers/chromium --concurrency=2 --timeout=600000
```
Na máquina da nuvem (4 núcleos, WebGL por software, ~4 s/quadro): `--concurrency=4` estoura o tempo e
`--concurrency=2` deixa ~8 % dos quadros em **mosaico** (a imagem repetida em faixas). Depois de todo render:
1. detectar mosaico (correlação da imagem com ela mesma deslocada 1/5 da altura > 0,9 — ver `scripts/`);
2. refazer os quadros ruins um a um com `node scripts/refazer-quadros.mjs <Comp> <pasta> <q1,q2,a-b>` (faz um
   quadro de aquecimento antes, porque o 1º quadro de cada sessão sai com cor errada);
3. extrair os quadros do MP4, trocar os refeitos e reencodar com a voz (h264 crf 18, AAC).
Numa máquina com GPU nada disso é necessário.

## 8. Pacote de publicação (obrigatório em toda entrega)
- **Capa** 1080×1920: `npx remotion still src/index.ts marca-capa ../posts/NNN-nome-capa.png --props='{"titulo":"…","destaque":"…"}'`.
  Título dentro da faixa y 240–1680 (o grid do Instagram corta 3:4).
- **Legendas curtas** por plataforma em `engenharia-absurda/posts/NNN-nome.md`: TikTok (1 linha + 5 hashtags),
  Instagram (1 linha + "Fonte nos comentários" + hashtags), YouTube Shorts (título ≤ 60 caracteres + #shorts,
  descrição de 2 linhas com fontes), comentário fixado com as fontes. Rótulo de IA ligado nas três.

## 9. QA final
- Duração, 1080×1920, 30 fps; loudness −14 LUFS / pico ≤ −1,5 dBTP.
- Folha de contato de 1 quadro/s; olhar cada corte e cada troca de expressão.
- Fatos conferidos; fonte no comentário fixado.

## Resolução final (decisão do dono, 04/12/2026)
- Vídeos 001–004: 1080×1920. **A partir da série do Banco Central (005): 1440×2560** — render com
  `scripts/render-blocos.sh <Comp> <pasta> "<blocos>" 1.3333` (≈1,8× o tempo). Qualidade acima de prazo:
  nunca baixar resolução, antisserrilhado ou efeitos para ganhar tempo. Quadros de teste podem ser em escala menor.

## Um vídeo por vez (decisão do dono, 04/12/2026)
- Nunca produzir dois vídeos ao mesmo tempo: enquanto um renderiza, não gerar quadros de teste nem render de outro
  (disputam o processador e atrasam os dois). Pode-se escrever roteiro, pesquisar e gerar voz/sons em paralelo.

## Blender híbrido (aprovado pelo dono em 05/12/2026)
- Peças e cenários "herói" (túnel, cofre, veículos, navios, aviões) são modelados por script Python no Blender e
  exportados em glTF para `video/public/modelos/`; o render final continua no pipeline, com sombreamento de dois tons
  e InkPass.
- **O Blender roda na própria nuvem** (desde 05/12/2026, sem o PC do dono): `pip install bpy==5.3.0` num venv e
  `venv/bin/python engenharia-absurda/blender/rodar.py <script>.py [--sem-render]` (equivale a `blender --background
  --python`). Sem GPU, o Eevee fecha o processo: a imagem de conferência sai no Cycles (CPU, ~30–60 s). Utilidades
  comuns em `blender/comum.py` (texturas pintadas em numpy, caixa/cilindro chanfrados, checagem de malha, exportação).
- Peças prontas da série BC: `tunel.glb`, `cofre.glb` (objetos `dinheiro`, `buraco`, `tampa_buraco`, `teto`),
  `casa.glb` (nós `casa` e `quarto`; `placa_face` recebe o texto; `quarto_teto`, `sacos`), `cegonha.glb`
  (`carro_solto` > `fundo_falso`). Importação: `World.usarModelos` (BC). Placa com texto: a UV do glTF vem com V
  invertido e a face vista de −Z, então a textura de canvas vai com `flipY = false` e `repeat.x = −1`.
- Roteiros de modelagem em `engenharia-absurda/blender/` (padrão: `TESTE-BLENDER.md`, `MODELAR-BC.md`, script
  `tunel.py`). Importação: carregar o glTF ANTES de montar a cena (delayRender fora do ThreeCanvas) e converter os
  materiais para `twoTone(MeshLambertMaterial)` — ver `World.usarTunelGlb` (série BC).
- Teste do túnel: ganho visual claro, tempo de render igual.
- **Blender ao máximo** (referência 7, `notas/referencia-7-blender-8-etapas.md`): bake de oclusão (AO) nas texturas
  (testado na nuvem: 2,7 s/objeto), sujeira/rachaduras/desgaste a partir do AO e da curvatura, kits de cena
  reaproveitáveis por tema, luzes práticas emissivas, atmosfera (fachos, neblina em camadas), clima em partículas,
  brilho especular em desenho para metal/molhado, granulação no pós. Render final no Blender só em planos-herói curtos.
