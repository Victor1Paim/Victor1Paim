> **07/12/2026: canal ARQUIVADO.** O dono trocou o Engenharia Absurda pelo **Tia Rose | Saúde Sem Sermão** (`saude-sem-sermao/`). Não seguir o calendário abaixo sem pedido do dono; ele fica como registro e para reaproveitar ferramentas.

# Passagem de bastão: Engenharia Absurda (pausado em 06/12/2026 para seguir no Codex)

Branch: `claude/friendly-faraday-axanna` (repo Victor1Paim/Victor1Paim). Idioma com o dono: português do Brasil.
**APIs, chaves e ambiente: `engenharia-absurda/APIS-E-AMBIENTE.md`.** Comece por `engenharia-absurda/README.md` e pela bíblia `.claude/skills/biblia-historia-absurda/` (SKILL.md e notas).

## Regras do dono (valem sempre)
- Qualidade acima de tempo. Render final 1440×2560: `scale 1.3333333333333333` (16 casas; 1.3333 dá erro de altura).
- **Um vídeo renderizando por vez** (nem stills de outro vídeo enquanto um renderiza).
- Sem transição de sobreposição como padrão; câmera fluida; SFX cena a cena; voz abaixa sob efeito grande ("destaque").
- Tema com mortes: tom sério, sem humor, sem cena de impacto/queda/vítima, sem teoria da conspiração; capa sem mascote (`semMascote`).
- Cadência aprovada: calendário v4 (`pautas/calendario-30-dias.md`), **2 vídeos/dia (12h e 19h)**. **Ao terminar os 2
  vídeos do dia, entregar e ESPERAR aprovação do dono antes de seguir.**
- Nunca commitar chaves. Gemini (voz): chave lida de arquivo passado como argumento. ElevenLabs (SFX/música): cabeçalho
  `xi-api-key`; no ambiente Claude ela vinha injetada por proxy; no Codex, ponha a chave numa variável de ambiente local
  e adapte `scripts/sfx.py` (hoje envia `proxy-injected`). Não usar Higgsfield.

## Onde paramos (dia 4 do calendário)
### 12h: 007 parte 2, Torres Gêmeas: por que caíram mesmo assim (69,0 s) — PRONTO PARA RENDER
- Código: `video/src/videos/torres2/` (story.ts = planos, golpes de câmera, cortes; world.ts = cenas 3D; Torres2.tsx =
  camadas 2D). Composição `Torres007b` (Root.tsx). Modelos: `public/modelos/torres.glb` + `torres2.glb` (Blender, com
  AO assado e shape keys `cede`/`curva`; fonte em `blender/torres2.py`).
- Voz: `public/torres2/voz.wav` (+ `palavras.json`, `texto.txt`). SFX: `public/torres2/sfx/` + `cues.json`
  (gerado por `public/torres2/sfx/gerar-cues.py`, que também escreve `public/torres2/golpes.json`).
- Stills conferidos em todas as cenas (fumaça, coluna com placas caindo, 600 °C, andares acendendo, pisos cedendo com
  exagero ×2,5 de diagrama, memorial de luz à noite, prédio de hoje com placas 3D, CTA).
- O render foi interrompido no 1º bloco. Para fazer do zero:
  ```bash
  cd engenharia-absurda/video && mkdir -p out/v007b && setsid nohup scripts/fila-video.sh Torres007b out/v007b public/torres2 out/v007b/torres-007-parte2-final.mp4 2070 > out/v007b/fila.log 2>&1 < /dev/null &
  scripts/vigia.sh out/v007b
  ```
  (`out/` não vai para o git; recrie `out/v007b/fila.sh` copiando o de outro vídeo: blocos de 150 quadros 0-149 … 1950-2069,
  depois `scripts/montar-blocos.sh out/v007b public/torres2/voz.wav public/torres2/sfx/cues.json out/v007b/torres-007-parte2-final.mp4 "<blocos>"`.)
- Depois do render: `python3 scripts/medir-ritmo.py <mp4>` (metas: parados ≤ 40 %, ≥ 5 eventos fortes/10 s),
  detectar-mosaico, capa (`{"limpo":true}`, sem mascote), post `posts/007-torres-parte2.md` com fontes NIST
  (nist.gov/node/405816 para as mudanças de código).
- Pendente na mixagem: os novos sons gerados (incendio-andar, placas-soltam, aco-cede) entram na biblioteca com
  `python3 scripts/biblioteca-sfx.py` ao fim.

### 19h: E se ninguém mais pintasse a Torre Eiffel? (primeiro "E se?") — A FAZER
- Fórmula em `formato-e-se.md`. Reaproveitar `blender/torre.py` (torre 25k tris) e a Paris do 006 (`src/videos/eiffel/`).
- Pesquisa já feita (usar como estimativa, dizer na tela que é estimativa):
  - Pintada ~a cada 7 anos desde 1892 (20 campanhas); ~60 t de tinta, aplicada à mão; campanhas de 18 meses a 3 anos;
    entre campanhas, ~15 t de tinta se perdem com o tempo. Ferro pudlado: dura "para sempre" se mantido (site oficial).
  - Eiffel: a pintura é "o elemento essencial da conservação de uma obra metálica".
  - Corrosão em ar urbano (ISO 9223, categorias C2–C3): algumas centésimas de mm por ano no aço/ferro nu; a ferrugem
    ocupa várias vezes o volume do metal e força as juntas e os rebites (onde a água para é o ponto fraco).
  - 2022–2024: relatórios de ferrugem e repintura parcial (só ~30 % repintado até abril/2024).
  - Etapas sugeridas: +1 ano (cor some, manchas nos cantos) · +10 (ferrugem onde a água para: juntas, rebites) ·
    +50 (ferrugem entre chapas incha, rebites estouram, fecha ao público) · +100 (peças finas perdem milímetros) ·
    +300 (estimativa: partes do topo já teriam sido removidas/cedido; engenheiros não dão um ano exato).
  - Fontes: toureiffel.paris (painting-eiffel-tower; news/130-years/how-long-can-tower-last; news/works/major-work-
    maintain-tower-future), theartnewspaper.com 08/04/2024, ISO 9223.
- Depois dos dois: entregar e esperar aprovação do dia 5.

## Melhorias aprovadas (referências 6 e 7) já em código
- `video/src/lib/ritmo.ts` (câmera de mão + golpes punch/whip/tremor + cortes de 1–2 quadros), `lib/placa3d.ts`
  (placas 3D que caem com quique), `Selo` em `lib/Elementos.tsx`, grão (NoiseEffect), AO assado no Blender
  (`blender/comum.py: assar_ao`) e `shade.ts` com aoMap (o conversor do world precisa passar `aoMap`).
- Métrica: `scripts/medir-ritmo.py`. Bíblia: `references/notas/referencia-6-studio.md`, `referencia-7-blender-8-etapas.md`.

## Ferramentas
- Blender na nuvem: `pip install bpy==5.3.0` num venv; `venv/bin/python blender/rodar.py <script>.py [--sem-render]`.
  Sem GPU: conferência em Cycles CPU (Eevee cai).
- Render em blocos: `scripts/render-blocos.sh <Comp> <pasta> "<blocos>" 1.3333333333333333` (precisa Chromium:
  `--browser-executable`), montagem `scripts/montar-blocos.sh`.
- Voz Gemini (`gemini-2.5-pro-preview-tts`, voz Puck): `scripts/voz/gerar-narrador.py` (narrador) e
  `scripts/voz/gerar-serio.py` (tom sério). Uso: `python3 gerar-serio.py <arquivo-da-chave> <pasta> <1ª palavra> <última> <texto.txt>`;
  depois silenceremove + loudnorm −14,3 + 0,9 s de folga e alinhamento com faster-whisper (`palavras.json`).
- SFX: `scripts/sfx.py public/<v>/sfx < lista.json` (biblioteca primeiro; 186+ sons em `public/sfx`).

## Referência 8 (muro de arrimo) — analisada em 06/12, aguardando o dono aprovar as propostas
- Nota: `.claude/skills/biblia-historia-absurda/references/notas/referencia-8-muro-arrimo.md` (estrutura erro → falha
  → ◀◀ → conserto, ▶▶/◀◀ na tela, etiquetas-pílula, raio-x amarelo, setas por cor, CTA de palavra-chave).
- Som de todas as referências medido (`video/scripts/mapear-sons.py`): meta nova ≥ 6 efeitos pontuais/10 s.
- 15 sons novos na biblioteca (`public/sfx/CATALOGO.md`, 201 no total), recriados na ElevenLabs.

## Em aberto com o dono
- Anúncios Meta: perguntado se eram para a Eagle English ou para o canal (sem resposta).
