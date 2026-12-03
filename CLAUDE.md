# Halftone

Canal de séries em capítulos (@halftone.tv1). Série atual: **Ano Zero · T1 A Virada**.

- Projeto de vídeo (Remotion): `halftone/` — leia `halftone/README.md`.
- Bíblia: `halftone/series/ano-zero/biblia.md` · Plano-mestre: `halftone/docs/plano-mestre-novela-tiktok.md`.
- Geração de mídia (placas, vozes, música): skill `openmontage` → submódulo `ferramentas/OpenMontage`.
- Montagem: Remotion em `halftone/`; HyperFrames (skills `hyperframes*`) quando pedido.
- Não usar Higgsfield.
- Sessão nova: rodar `scripts/preparar-sessao.sh` (submódulo + npm ci + pip + yt-dlp).
- Skills do projeto em `.claude/skills/` — origem e adaptações em `.claude/skills/FONTES.md`. Instagram (`ig-*`): perfil de voz em `engenharia-absurda/instagram/voice.md`.
- Antes de entregar um episódio: `cd halftone && npm run checar -- series/ano-zero/t1/epNN/ep.json`.
- Segundo canal: **Engenharia Absurda** (TikTok @engenharia.absurda, Instagram @engenharia_absurda) — histórias reais de engenharia que parecem mentira, ~60 s, personagens 2D com contorno preto em cenários 3D. Pasta `engenharia-absurda/` — comece por `engenharia-absurda/README.md`. Bíblia de produção: skill `biblia-historia-absurda`. Independente do Halftone. (O antigo Desvendando Ideias foi abandonado; arquivo em `engenharia-absurda/arquivo-desvendando-ideias/`.)
- Idioma de trabalho com o usuário: português do Brasil.
