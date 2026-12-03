# Origem das skills instaladas

Copiadas dos repositórios abaixo (primeira leva em 24/10/2026; segunda em 03/12/2026). Cada pasta traz a licença
de origem em `LICENSE.origem`. Para atualizar, clone o repositório de novo e copie a pasta da skill por cima.

| Repositório (commit) | Skills |
|---|---|
| heygen-com/hyperframes (`5f03aa8`, 03/12) | hyperframes, hyperframes-cli, hyperframes-registry, media-use, remotion-to-hyperframes, motion-doctrine, captions-overlay, cut-the-curve, seam-craft, **reverse-any-video, slideshow, style-sampling, oversized-cursor** |
| remotion-dev/remotion (`a64a027`) | remotion-best-practices, remotion-create, remotion-render, remotion-studio, remotion-captions, remotion-multimedia, remotion-docs, remotion-upgrade, remotion-markup, remotion-interactivity |
| OpenMontageInc/OpenMontage (antes calesthio/OpenMontage; `e01dbf4` e `ba0f204`, 03/12) | openmontage (ponte para o submódulo `ferramentas/OpenMontage`), elevenlabs, text-to-speech, sound-effects, music, speech-to-text, ffmpeg, flux-best-practices; **video-download, video-understand, video-edit, visual-style, motion-graphics, svg-character-animation, character-animation-qa, music-to-video** |
| browser-use/browser-use (`f109c38`, 03/12) | browser-use, open-source, qa |
| JuliusBrussee/caveman (`1f951fb`) | caveman, ultracave, caveman-commit, caveman-review, caveman-help, investigate-first, lean-build, surgical-patch, safe-refactor, verify-and-stop, migration |
| RobMitt/grill-me-skill (`31d61d6`) | grill-me |
| blader/humanizer (`a32f244`) | humanizer |
| mromidev/claude-animated-shorts (`e3b817b`) | cartoon-3d-short (pasta inteira: references com frames de referência e templates) |
| Jakeschincariol/instagram-agent-skill (`d03c56b`) | ig-audit, ig-caption, ig-carousel, ig-comment, ig-dm, ig-human, ig-plan, ig-profile, ig-reel, ig-reply, ig-repurpose, ig-story, ig-viral |

Adaptações:
- Skills `ig-*`: o perfil de voz saiu de `~/.claude/instagram/` (não sobrevive à sessão na nuvem) para
  `desvendando-ideias/instagram/`. Modelo em `desvendando-ideias/instagram/voice.md` — preencher.
- `yt-dlp` (yt-dlp/yt-dlp) não é skill: é a ferramenta usada pela skill `video-download`; instalada via pip por
  `scripts/preparar-sessao.sh`.

Deixadas de fora: skills internas de desenvolvimento de cada repositório, as que dependem de contas
de nuvem (Caveman Cloud, Browser Use Cloud, x402, remote-browser) e `remotion-saas`/`remotion-maps`;
`figma` e `changelog-video` (HyperFrames, de uso interno); o resto do catálogo do OpenMontage (provedores
específicos, three.js, gsap etc. — continuam disponíveis dentro do submódulo).
`cjpais/Handy` não tem skill: é um app de desktop de ditado (fala→texto) para rodar no seu computador, não na
sessão na nuvem. O repositório `higgsfield-ai/higgsfield` não tem skills e o projeto não usa Higgsfield.
