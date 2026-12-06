# APIs e ambiente para produzir no Codex

As chaves **não ficam no git** (o repositório inteiro vai para o GitHub). Cadastre-as como variáveis de ambiente /
segredos do ambiente do Codex, ou num arquivo `engenharia-absurda/video/.env` (já ignorado pelo git; modelo em
`video/.env.example`). Os scripts leem as variáveis abaixo.

| Variável | Serviço | Para quê | Onde pegar | Scripts |
|---|---|---|---|---|
| `GEMINI_API_KEY` | Google AI Studio (Gemini) | **narração** (TTS `gemini-2.5-pro-preview-tts`, voz **Puck**); análise de vídeo opcional | https://aistudio.google.com/apikey | `video/scripts/voz/gerar-narrador.py`, `gerar-serio.py` (passe `-` no lugar do arquivo da chave), `scripts/analise/sintese2.py` |
| `ELEVENLABS_API_KEY` | ElevenLabs | **efeitos sonoros** (`/v1/sound-generation`, modelo `eleven_text_to_sound_v2`) e **trilhas** (`/v1/music`) | elevenlabs.io → Profile → API keys | `video/scripts/sfx.py`, `video/scripts/musica.py` |
| `OPENAI_API_KEY` (opcional) | OpenAI | voz reserva (`gpt-4o-mini-tts`, voz `onyx`); análise de quadros | platform.openai.com/api-keys | `scripts/analise/visao.py`, `sintese.py` |

Sem chave da ElevenLabs, `sfx.py` usa só a biblioteca (`public/sfx`, 201 sons, ver `CATALOGO.md`) e lista o que falta.

## Rede que o ambiente precisa alcançar
- `generativelanguage.googleapis.com` (voz Gemini) · `api.elevenlabs.io` (sons/trilhas) · `api.openai.com` (opcional)
- `huggingface.co` (o faster-whisper baixa o modelo `small` na 1ª vez) · registros npm e PyPI.
- Bloqueado/indisponível na nuvem do Claude: `dl.fbaipublicfiles.com` (modelos do demucs, separação de voz). Se o Codex
  alcançar, `pip install demucs` + `demucs --two-stems=vocals` separa voz × efeitos das referências.

## Programas
- Node 22 + `npm ci` em `engenharia-absurda/video` (Remotion 4.0.538, three.js). Render precisa de Chromium:
  `export CHROMIUM=/caminho/do/chromium` (os scripts usam `${CHROMIUM:-/opt/pw-browsers/chromium}`), com `--gl=angle`.
- ffmpeg/ffprobe · Python 3 com `faster-whisper numpy scikit-learn`.
- Blender sem interface (opcional, para modelar): `python3 -m venv .blender-venv && .blender-venv/bin/pip install bpy==5.3.0`;
  rodar `.blender-venv/bin/python engenharia-absurda/blender/rodar.py engenharia-absurda/blender/<script>.py [--sem-render]`.
  Sem GPU, a conferência usa Cycles na CPU (Eevee cai sem GPU).
- Tudo isso: `scripts/preparar-sessao.sh` (idempotente).

## Fluxo de um vídeo (comandos)
1. Voz: `python3 scripts/voz/gerar-serio.py - /tmp/voz "<1ª palavra>" "<última>" public/<v>/texto.txt` → escolher o take OK →
   `python3 scripts/voz/preparar-voz.py /tmp/voz/take_0.wav public/<v>` (gera `voz.wav` + `palavras.json`).
2. Cenas: `src/videos/<v>/` (story.ts, world.ts, Componente.tsx) + registrar em `src/Root.tsx`.
3. Conferência: `scripts/stills.sh <Comp> <pasta> <quadros...>` (um vídeo por vez).
4. Sons: `python3 scripts/sfx.py public/<v>/sfx < lista.json` e `cues.json` (ver `public/torres2/sfx/gerar-cues.py`).
5. Render final: `setsid nohup scripts/fila-video.sh <Comp> out/<v> public/<v> out/<v>/<nome>-final.mp4 <quadros> > out/<v>/fila.log 2>&1 &`
   e `scripts/vigia.sh out/<v>`.
6. Conferir: `python3 scripts/medir-ritmo.py <mp4>`, `python3 scripts/detectar-mosaico.py <mp4>`, loudness −14 LUFS.
7. Biblioteca: `python3 scripts/biblioteca-sfx.py`.
