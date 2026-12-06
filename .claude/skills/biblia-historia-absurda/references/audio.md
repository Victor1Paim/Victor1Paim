# Áudio

Regras do usuário (inegociáveis): **áudio limpo, sem sons desnecessários, sem cortes nas transições.**

## Voz (Gemini TTS)
- **Modelo:** `gemini-2.5-pro-preview-tts` (API nativa, `generateContent`, `responseModalities: ["AUDIO"]`, saída PCM
  16 bits 24 kHz mono → converter com `ffmpeg -f s16le -ar 24000 -ac 1`). Testado em 03/12/2026.
  - `gemini-3.8-flash-tts` **lê a instrução de estilo em voz alta** e não aceita `systemInstruction` — não usar.
  - `gemini-2.5-flash-preview-tts` funciona também (reserva).
- **Direção:** uma frase curta em inglês terminada em dois-pontos antes do texto:
  `Narrate in Brazilian Portuguese as a charismatic storyteller, upbeat but not shouting, brisk steady pace, a short pause and dry irony on the last sentence: <texto>`
- **Validação obrigatória:** transcrever cada take (faster-whisper local) e só aceitar se começar pela primeira palavra
  do roteiro e terminar na última (o modelo às vezes lê a direção). Até 3 tentativas por voz.
- Vozes testadas: Puck, Charon, Fenrir, Orus (Orus errou "convés" uma vez). Voz do canal: **Puck** (escolhida em 03/12/2026, depois de testar Fenrir). Direção que funcionou: "Narrate in Brazilian Portuguese as a captivating storyteller, warm and lively, measured pace, clear pauses between sentences, dramatic pause before the last sentence, said with dry irony:" — 33 palavras em ~12,8 s.
- **Chave:** API nativa exige o cabeçalho `x-goog-api-key`. O formulário de credenciais da sessão só salva
  `Authorization: Bearer` — e um segredo Bearer salvo para `generativelanguage.googleapis.com` faz o Google recusar
  qualquer chave ("API keys are not supported by this API"). Por isso o ambiente `Victor1Paim-gemini` NÃO tem esse
  segredo; a chave vai na variável de ambiente `GEMINI_API_KEY` (configurar em Edit do ambiente) e o código a manda
  em `x-goog-api-key`.
- Ritmo alvo: ~2,5–3 palavras/s em português. 15 s ≈ 33–40 palavras; 60 s ≈ 160–180.
- Reserva sem Gemini: `gpt-4o-mini-tts` voz `onyx` (OpenAI; exige créditos).

## Tratamento (cadeia ffmpeg do teste)
```
-t <fim da fala + 0,1> -i voz_bruta.wav
-af "highpass=f=70,lowpass=f=15000,afade=t=in:d=0.012,afade=t=out:st=<fim-0,1>:d=0.1,adelay=300:all=1,
     apad=whole_dur=<duração do vídeo>,loudnorm=I=-14:TP=-1.5:LRA=7,aresample=48000"
```
- `-t` na ENTRADA (na saída ele corta o `apad`). Nunca usar `afade=t=out:st=0` (zera tudo).
- 0,3 s de respiro antes da primeira palavra; o fim do vídeo fica em silêncio limpo, sem cauda de ruído.
- Final: −14 LUFS integrado, pico ≤ −1,5 dBTP (a referência mede −14,1/−14,2 LUFS).

## Tempo das palavras
- `faster-whisper` local (`small`, `word_timestamps=True`, `language="pt"`) no áudio JÁ tratado → `palavras.json`.
  O Whisper da API dá tempos mais grosseiros; serve para checar a transcrição.
- Corrigir à mão a primeira palavra (o alinhador tende a pô-la em 0,00 s mesmo com o respiro).

## Montagem
- **Cortes de imagem caem nas pausas da fala**, nunca no meio de uma palavra.
- Nada de efeito sonoro gratuito. Efeito só quando a imagem tem um impacto que a narração não cobre, e sempre com
  fade de entrada/saída ≥ 10 ms (sem estalo).
- Trilha (quando houver): uma só por vídeo, contínua por cima dos cortes (nunca recomeça a cada plano), com ducking
  sob a voz (−12 a −15 dB) e fades de ≥ 0,5 s.
- Conferir no final: `ffmpeg -i final.mp4 -af ebur128=peak=true -f null -` e ouvir/olhar as junções de plano.

## Credenciais
- OpenAI: segredo do ambiente antigo `Victor1Paim` (Bearer). Sem créditos em 03/12/2026.
- Gemini: variável `GEMINI_API_KEY` no ambiente `Victor1Paim-gemini`, enviada em `x-goog-api-key`. Nunca commitar a chave.

## Efeitos sonoros (ElevenLabs) — desde o 001 v3
- Gerar: lista `public/<video>/sfx/lista.json` → `python3 scripts/sfx.py public/<video>/sfx < lista.json`
  (modelo `eleven_text_to_sound_v2`; chave injetada pelo proxy em api.elevenlabs.io — nunca no repositório;
  a chave é a que começa com `sk_`, não o ID de 64 caracteres). Pedir sempre "no music, no voices".
- Mixar: `cues.json` (efeito, início, fim, alvo LUFS, fades) → `python3 scripts/mix-sfx.py cues.json in.mp4 out.mp4`.
  Vídeo copiado (sem re-render). Cada efeito nivelado ao seu alvo; o leito abaixa sozinho sob a voz
  (sidechain ratio 3, release 350 ms); voz +1 dB; limiter 0,84 → total ≈ −14 LUFS.
- Alvos que funcionaram no Vasa: leitos (mar, murmúrio, museu) −31 a −33 LUFS; impactos (vento, água, vivas,
  naufrágio) −20 a −22; corrida −22. Efeito só onde a cena mostra a fonte; insertos 2D ficam sem leito.
- Conferir: transcrição faster-whisper idêntica à da versão sem efeitos; loudness final −14 ±0,5.

### Efeitos cena a cena (001 v4) — o método
1. Listar todo acontecimento visível com o quadro exato (story.ts/world.ts/overlays: STOP, estalos, flashes,
   `linha2`, `ouro`, puffs, splashes, insertos, ícones do CTA) e conferir em folha de quadros a 10 fps.
2. Um efeito próprio para cada ação (portinholas abrindo ≠ canhão ≠ vento); leitos só onde a cena mostra a fonte.
3. Medir onde o som começa e onde bate o pico em cada arquivo (`onsets.json`) e posicionar o pico no quadro.
4. Ambientes com "murmúrio" podem trazer palavras: passar o faster-whisper (com VAD) em todo efeito; pedir "no voices".
5. Folha `out/v001/sincronia-sfx.png`: quadro do acontecimento + forma de onda só dos efeitos (−1 a +1,5 s).
6. Armadilha do ffmpeg: `afade` com d=0 vira fade de 1 s e apaga sons curtos — mínimo 5 ms.

### Biblioteca de efeitos (low cost) — desde 04/12/2026
- Todo efeito gerado vai para `video/public/sfx/<categoria>/` com catálogo (`catalogo.json` + `CATALOGO.md`:
  descrição, duração, pico, loop, vídeo de origem). Categorias: ambiente, pessoas, agua-vento-fogo,
  maquinas-estruturas, transicoes, graficos-ui.
- **Enquanto a chave da ElevenLabs durar (decisão do dono, 04/12/2026):** gerar normalmente efeitos novos e
  específicos para cada cena (nome próprio na `lista.json`), sem forçar reaproveitamento, e salvar tudo na
  biblioteca ao fim de cada produção. Reusar da biblioteca só quando o som existente servir igual.
- **Quando a chave acabar:** 1) procurar no `CATALOGO.md`; 2) adaptar/sintetizar o que faltar. `scripts/sfx.py` já
  copia da biblioteca quando o nome existe e só chama a ElevenLabs para o resto.
- **Depois de cada produção:** `python3 scripts/biblioteca-sfx.py` (idempotente; não duplica arquivos iguais).
- Sem chave da ElevenLabs: o canal segue só com a biblioteca; som que faltar → sintetizar com ffmpeg (ex.: bipe
  contínuo `sine=880`) ou adaptar um parecido (trecho, velocidade, filtro).
- Nos cues, usar direto: `"dir": "public/sfx"`, `"s": "transicoes/whoosh-sobe"`.

### Efeito de destaque (a voz abaixa para o estrondo passar), desde 04/12/2026
- No cue: `"destaque": true` (opcional `"baixa": -9` dB, `"segura": 0.5` s depois do pico). O efeito não passa pelo
  sidechain; a VOZ desce em 80 ms até 0,1 s antes do pico do efeito, segura e volta em 250 ms (medido no Vasa:
  −8 dB por ~0,8 s).
- 1–3 por vídeo: explosões, estrondo sônico, impacto da virada. De preferência numa pausa da fala; se a voz
  continua por cima, `"baixa": -6` para não perder a palavra.
- Sons do mês já gerados: `video/public/sfx/LISTA-DESEJOS.md` (aviação, guerra, espaço, materiais, obras…).

### Densidade de efeitos (referências 4–8), desde 06/12/2026
Medido com `scripts/mapear-sons.py <wav> <saida.json>` (transientes × palavras do whisper). As referências têm 7–13
eventos/10 s; nós tínhamos ~3/10 s. Meta: **≥ 6 efeitos pontuais a cada 10 s**, curtos e baixos (−30 a −33 LUFS) por
baixo da voz: um por golpe de câmera, seta, etiqueta, placa ou número; os grandes continuam como "destaque".
Detalhes e sons novos: `notas/referencia-8-muro-arrimo.md`.
