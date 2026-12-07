# Halftone

Canal de séries em capítulos (@halftone.tv1). Série atual: **Ano Zero · T1 A Virada**.

- Projeto de vídeo (Remotion): `halftone/` — leia `halftone/README.md`.
- Bíblia: `halftone/series/ano-zero/biblia.md` · Plano-mestre: `halftone/docs/plano-mestre-novela-tiktok.md`.
- Geração de mídia (placas, vozes, música): skill `openmontage` → submódulo `ferramentas/OpenMontage`.
- Montagem: Remotion em `halftone/`; HyperFrames (skills `hyperframes*`) quando pedido.
- Higgsfield: liberado pelo dono em 07/12/2026 só para a animação da Tia Rose (Seedance 2.5 + Sync Lipsync). Fora disso, não usar.
- Sessão nova: rodar `scripts/preparar-sessao.sh` (submódulo + npm ci + pip + yt-dlp).
- Skills do projeto em `.claude/skills/` — origem e adaptações em `.claude/skills/FONTES.md`. Instagram (`ig-*`): perfil de voz em `engenharia-absurda/instagram/voice.md`.
- Antes de entregar um episódio: `cd halftone && npm run checar -- series/ano-zero/t1/epNN/ep.json`.
- Canal principal (desde 07/12/2026): **Tia Rose | Saúde Sem Sermão** — persona virtual carioca de 41 anos, vídeos UGC verticais de saúde com demonstração num objeto (Gemini Image + Veo + ElevenLabs). Pasta `saude-sem-sermao/` — comece por `saude-sem-sermao/README.md` e `BIBLIA.md`. Toda afirmação de saúde com fonte; nada de cura/detox; rótulo de IA.
- **Engenharia Absurda** (3D, histórias de engenharia): ARQUIVADO em 07/12/2026, trocado pelo canal acima. Material e ferramentas (Remotion, sons, voz) continuam em `engenharia-absurda/` e são reaproveitados.
- Idioma de trabalho com o usuário: português do Brasil.
