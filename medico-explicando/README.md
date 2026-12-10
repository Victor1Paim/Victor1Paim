# Médico Explicando → Don Chema | Recetas del Rancho (perfil LATAM, em espanhol)

Formato: `INICIALIZACAO_PROJETO.md` · Persona: `biblia/BIBLIA.md` (PROPOSTA) · Muse: `biblia/COMANDOS_MUSE.md`
Referências analisadas: `referencias/videos-analisados/` (folhas de quadros dos 3 Reels).

## Fluxo de um post (`posts/<post>/post.json` é a fonte única)
1. `python3 scripts/voz.py gerar posts/<post>` — falas em espanhol (Gemini TTS es-US), duração medida
2. `python3 scripts/prompts_muse.py posts/<post>` — PROMPT_MUSE.md com os segundos de boca de cada clipe (≤10 s)
3. Muse → `posts/<post>/cenas/M1.mp4…`
4. `python3 scripts/sfx.py posts/<post>` — efeitos + trilha (ElevenLabs)
5. `python3 scripts/montar.py posts/<post>` — final.mp4 + capa (testado a seco em 10/12)
6. `python3 ../scripts/custos.py relatorio posts/<post>`

Bíblia de imagens: `python3 scripts/biblia_imagens.py` (OpenAI gpt-image-2, `persona/referencias.json`).

## Pendente para começar
- [ ] Chaves no ambiente da sessão: OpenAI (api.openai.com), ElevenLabs (api.elevenlabs.io), Gemini (generativelanguage.googleapis.com)
- [ ] Aprovar persona (nome, visual, bordões) → gerar 3 variantes do rosto 01 e escolher
- [ ] Teste de voz (`voz.py testar`) → gravar `biblia/voz.json`
- [ ] Documento de apoio do Muse (imagens, movimentos, reações, cenários, roupas, elementos)
- [ ] Fonte Montserrat ExtraBold em `assets/fontes/` e faster-whisper instalado
- [ ] Checar arrobas e automação da DM por palavra-chave
