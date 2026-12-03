# Áudio

Regras do usuário (inegociáveis): **áudio limpo, sem sons desnecessários, sem cortes nas transições.**

## Voz
- Gerador: **Gemini TTS** (decisão do canal). Enquanto a chave não estiver liberada para a API nativa do Gemini
  (ver "Credenciais"), o teste usa `gpt-4o-mini-tts` voz `onyx` como substituta — marcar isso em toda entrega.
- Direção para o TTS: "Narrador brasileiro de vídeos curtos de história, contador de histórias carismático.
  Português do Brasil, sotaque neutro. Animado sem gritar, ritmo ágil e constante, frases curtas, leve sorriso na
  voz." + uma instrução específica para a virada (pausa curta, ironia seca).
- Ritmo alvo: ~2,5–3 palavras/s em português (a referência faz ~3,9 em inglês). 15 s ≈ 33–40 palavras; 60 s ≈ 160–180.
- Escolha entre candidatas: transcrever cada uma com Whisper; descartar a que errar palavra; preferir pausas de
  0,3–0,7 s entre frases (são os pontos de corte).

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
- OpenAI: injetada pelo proxy do ambiente (`Authorization: Bearer`).
- Gemini: salva no ambiente para `generativelanguage.googleapis.com` como Bearer — funciona no endpoint compatível
  com OpenAI (`/v1beta/openai/...`) para texto, mas o áudio do TTS só sai pela API nativa, que exige o cabeçalho
  `x-goog-api-key`. Para liberar: nas configurações do ambiente, mudar o cabeçalho do segredo para `x-goog-api-key`
  (sem prefixo) ou criar a variável `GEMINI_API_KEY`.
