# Stories Japão (teste)

Stories 9:16 a partir dos vídeos do Drive (pasta compartilhada), montados com as regras da bíblia do
Engenharia Absurda (branch `claude/friendly-faraday-axanna`: `references/montagem.md`, `movimento.md`, `retencao.md`, `lib/curvas.ts`).

- `src/Story.tsx`: motor (cortes secos com troca de escala, chicote e zoom-through entre lugares, punch-in em mola,
  push-in contínuo, legenda em blocos com palavra-chave em amarelo, gancho, etiqueta de local, selo, anel rastreado, aviso de enquete).
- `src/Root.tsx`: os dois stories (`Takoyaki`, `RodaGigante`) — segmentos e efeitos.
- Fontes em `public/v1..v3.mp4` (não versionados). `node_modules` é link para `../gta6-clipes/modelo/node_modules`.

Render: `npx remotion render src/index.ts Takoyaki saida/Takoyaki.mp4` e depois loudnorm −14 LUFS no ffmpeg.
