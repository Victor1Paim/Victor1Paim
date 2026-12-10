# Médico Explicando → Seu Tião | Receitas do Sítio (perfil Brasil, pt-BR)

Formato: `INICIALIZACAO_PROJETO.md` · Persona: `biblia/BIBLIA.md` (PROPOSTA) · Muse: `biblia/COMANDOS_MUSE.md`
Referências analisadas: `referencias/videos-analisados/` (folhas de quadros dos 3 Reels).

## Fluxo de um post (`posts/<post>/post.json` é a fonte única)
1. `python3 scripts/voz.py gerar posts/<post>` — falas em pt-BR (Gemini TTS), duração medida
2. `python3 scripts/prompts_muse.py posts/<post>` — PROMPT_MUSE.md com os segundos de boca de cada clipe (≤10 s)
3. Muse → `posts/<post>/cenas/M1.mp4…`
4. `python3 scripts/sfx.py posts/<post>` — efeitos + trilha (ElevenLabs)
5. `python3 scripts/montar.py posts/<post>` — final.mp4 + capa (testado a seco em 10/12)
6. `python3 ../scripts/custos.py relatorio posts/<post>`

Bíblia de imagens: `python3 scripts/biblia_imagens.py` (OpenAI gpt-image-2, `persona/referencias.json`).

## Pendente para começar
- [x] Chaves no ambiente "blender": OpenAI, Gemini, ElevenLabs (testadas em 11/12)
- [ ] Aprovar persona (nome, visual, bordões) → gerar 3 variantes do rosto 01 e escolher
- [ ] Teste de voz (`voz.py testar`) → gravar `biblia/voz.json`
- [ ] Documento de apoio do Muse (imagens, movimentos, reações, cenários, roupas, elementos)
- [ ] Fonte Montserrat ExtraBold em `assets/fontes/` e faster-whisper instalado
- [ ] Checar arrobas e automação da DM por palavra-chave

## Documentos de apoio (PDF)

`python3 scripts/documentos_apoio.py tudo posts/<post>` → `entregas/Seu-Tiao_Referencias-Visuais.pdf` e `entregas/Seu-Tiao_Comandos-Muse_<post>.pdf`. Rodar de novo quando mudar a bíblia, uma imagem ou o post.

### Formato narrador (12/12)

- Quadros iniciais: `python3 scripts/quadros.py posts/<post>` (gpt-image-2, anexado em 1º no Muse).
- Sincronia não é mais necessária (ele não fala no vídeo); `scripts/boca.py` só confere se a boca ficou fechada.
- 3 PDFs por post: `documentos_apoio.py tudo posts/<post>` → bíblia mestre (referências), bíblia do vídeo e comandos do Muse.

### Estilo apresentador + POV (12/12, post 02 em diante)

- Análise quadro a quadro da referência: `referencias/ref-estilo-01/ANALISE.md`.
- Clipes em grupos A (apresentador), B (POV preparo, um ingrediente por clipe), C (segredo na lente), D (bater e servir);
  `grupos`, `cortes_planejados` (corte na palavra) e `doc` (textos da bíblia do vídeo) no post.json.
- Quadros iniciais sempre 1080×1920 (9:16 exato) e zip do Muse com `python3 scripts/pacote_muse.py posts/<post>` (< 25 MB).
- Clipe com "No face" → bloco só de mãos no Muse e âncora só de mãos no quadro inicial.
- `"legenda_estilo": "condensada"` → legenda Anton itálico, 2 palavras, ativa amarela (`montar_narrador.py`).
