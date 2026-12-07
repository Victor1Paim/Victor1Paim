# Pipeline — como um vídeo da Tia Rose é feito

## Ferramentas
| etapa | ferramenta | estado |
|---|---|---|
| roteiro e pesquisa | Claude/Codex + fontes oficiais | ok |
| quadros-chave (início/fim de cada plano) | **Gemini Image** (`gemini-3-pro-image`; barato: `gemini-3.1-flash-image`) com as referências da persona → `scripts/gerar-imagem.py` | **testado** (rosto fiel, `persona/testes/teste1-cozinha.png`) |
| clipes (movimento + fala + boca) | **Veo 3.1** pela API Gemini, quadro inicial e final, 8 s, 9:16, áudio nativo → `scripts/gerar-video.py` | pronto; **falta ativar faturamento** no Google AI Studio (a chave atual não lista o Veo) |
| alternativa aos clipes | Kling 2.x (início/fim + lip-sync), Seedance, Runway Gen-4 | conta à parte |
| voz fixa da Tia Rose | ElevenLabs: criar a voz (Voice Design: "mulher carioca, 41 anos, calorosa, sotaque carioca leve") e passar o áudio de cada clipe pelo **Voice Changer** (fala para fala), que mantém o tempo e a boca do Veo e unifica o timbre. Alternativa: Gemini TTS (vozes femininas: Kore, Aoede, Leda, Sulafat) + lip-sync (Sync.so, HeyGen, Kling) | chave ElevenLabs já usada no projeto |
| legenda, trilha, efeitos, montagem | Remotion do projeto (`engenharia-absurda/video`: `Legenda`, `mix-sfx.py`, biblioteca de 201 sons, faster-whisper para os tempos) ou CapCut | ok (adaptar uma composição "UGC": clipes em sequência + legenda) |
| CTA automático por DM | ManyChat (Instagram) | quando houver material a entregar |
| publicação | rótulo de IA ligado; fontes na legenda | — |
## Fluxo testado em 07/12/2026 (vídeo `testes/teste-001-acucar-na-lata.mp4`, 13,5 s)
1. **Voz:** Gemini TTS `gemini-2.5-pro-preview-tts`, voz **Kore** (a mais fiel na transcrição; Aoede trocou palavras),
   instrução "mulher carioca de 41 anos, calorosa…"; o texto inteiro numa tomada só e cortado por plano (faster-whisper).
2. **Quadros:** `scripts/gerar-imagem.py` com rosto + look + cenário da pasta `persona/referencias/` (rosto fiel nos 3).
3. **Animação (Higgsfield):** Seedance 2.5, `mode: omni_reference`, `start_image` = quadro, `audio_references` = voz do
   plano, 5 s, 9:16, 720p → **35 créditos** (volta 50 % de cashback). Ele faz a transformação muito bem (refrigerante
   virando cubos de açúcar), mas fala com a **voz dele**.
4. **Voz fixa na boca:** Sync Lipsync 3 (`sync_so`) com a voz Kore, só no trecho da fala (`segments`), `sync_mode: cut_off`
   → **~18 créditos** por plano. O resto do plano (o efeito) fica intocado.
5. **Montagem:** `scripts/montar.py plano.json saida.mp4` (cortes, legenda palavra a palavra em mostarda, selo
   "demonstração ilustrativa", efeitos ElevenLabs, trilha ElevenLabs Music a −27 dB, −14 LUFS).
Custo do teste: 3 × 35 + 3 × 18 ≈ 160 créditos (≈ 105 líquidos com o cashback). Rede do ambiente: liberar
`upload.higgsfield.ai`, `d2ol7oe51mr4n9.cloudfront.net` e `d8j0ntlcm91z4.cloudfront.net`.

## Passo a passo de um episódio
1. **Pauta → roteiro** (`roteiros/NNN-tema.md`): fala por plano (≤ 8 s cada, ~20 palavras), a ação do objeto no plano,
   o look e o cenário, as fontes.
2. **Quadros:** para cada plano, o quadro inicial (e o final, se houver transformação):
   `python3 scripts/gerar-imagem.py q01-ini.png "<cena>" persona/referencias/rosto-frontal.jpg persona/referencias/look-casual.jpg persona/referencias/cenario-cozinha.jpg`
   Conferir rosto, mãos (5 dedos), objeto e continuidade com o plano anterior. Refazer o que falhar (é barato).
3. **Clipes:** `python3 scripts/gerar-video.py q01.mp4 q01-ini.png "<movimento>. She says in Brazilian Portuguese with a light carioca accent: \"<fala>\"" [q01-fim.png]`
   Prompt de movimento: o gesto com começo, meio e resultado ("pours the soda slowly; the liquid turns into a pile of
   sugar cubes"), câmera de celular quase parada, luz igual ao quadro. 2–4 tentativas por plano é normal.
4. **Voz:** juntar o áudio dos clipes → Voice Changer da ElevenLabs com a voz da Tia Rose → conferir com o faster-whisper.
5. **Montagem:** emendar no gesto, legenda palavra a palavra, trilha, efeitos no instante do gesto, selo "demonstração
   ilustrativa", −14 LUFS. Capa: rosto + objeto + 3 palavras.
6. **Checklist** da `BIBLIA.md` §7 antes de publicar.

## Custos (estimativa, conferir na fatura)
- Quadro no Gemini Image: centavos de dólar por imagem.
- Veo 3.1: cobrado por segundo de vídeo; um episódio de 30–40 s com 2–3 tentativas por plano usa ~1,5–2 min gerados.
  Usar o modelo *fast* nos testes e o normal só no plano final. Alerta de orçamento no Google Cloud obrigatório.
