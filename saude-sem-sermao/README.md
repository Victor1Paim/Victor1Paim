# Tia Rose | Saúde Sem Sermão

Canal principal desde 07/12/2026 (substitui o Engenharia Absurda, que fica arquivado em `engenharia-absurda/`).
Vídeos verticais curtos (25–45 s) em formato UGC: uma persona virtual, a **Tia Rose** (carioca, 41 anos), fala com quem
está do outro lado do celular e demonstra uma ideia de saúde com um **objeto que o público vê mudar**. A dica
prática vem da cena. Sem sermão, sem milagre.

## Onde está cada coisa
| arquivo | o quê |
|---|---|
| `BIBLIA.md` | persona, formato, estrutura do vídeo, legenda, som, regras de veracidade |
| `PIPELINE.md` | ferramentas e passo a passo (quadro → clipe → voz → legenda → montagem), custos e o que já funciona |
| `pautas.md` | banco de pautas com a afirmação, a demonstração e a fonte a conferir |
| `roteiros/` | roteiros prontos para produzir |
| `persona/biblia-tia-rose.pdf` | bíblia visual original da personagem |
| `persona/referencias/` | rosto (frontal, 3/4, expressões), 3 looks, 3 cenários — **anexar em toda geração** |
| `persona/testes/` | testes de geração aprovados |
| `scripts/gerar-imagem.py` | quadro-chave da Tia Rose com o Gemini Image, usando as referências (testado: rosto fiel) |
| `scripts/gerar-video.py` | clipe de 8 s com o Veo a partir do quadro (pronto, falta faturamento no Google AI Studio) |

Chaves e ambiente: `engenharia-absurda/APIS-E-AMBIENTE.md` (as mesmas variáveis: `GEMINI_API_KEY`, `ELEVENLABS_API_KEY`).
