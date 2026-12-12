# UGC herdado do Saúde sem Sermão → Move Again 50+

Fonte: branch `saude-sem-sermao/modelagem-conteudo-ofertas` (revisao-dos-videos-de-referencia.md, camera-tia-rose.md, referencias-tia-rose/, custos.jsonl).
**Muse não aparece em nenhum arquivo do branch** — o que foi gerado no Muse ficou só no Muse.

## Como o UGC da Tia Rose foi montado
1. **Referências:** 3 vídeos virais (canela, pulmões+bebida, xarope) decupados quadro a quadro: ação já no quadro 0, objeto se transformando num enquadramento fixo, legenda branca/amarela em blocos, mix −14 LUFS.
2. **Persona:** retrato frontal aprovado = identidade; prancha de 6 ângulos, prancha de corpo/figurino (3 looks), prancha de 3 cenários fixos.
3. **Regra de geração:** anexar retrato frontal + 1 ref de ângulo; 1 expressão + 1 gesto por plano; conferir 1º/meio/último quadro.
4. **Roteiro UGC em 3 planos de ~6 s:** fala para a lente + demonstração na mão (maquete) → corte no gesto para a dica → fecho com pergunta.
5. **Teste barato primeiro:** gerar só o plano 1 (movimento + lip sync) e aprovar antes de pagar os outros.
6. **Animatic** com 2 quadros fotorrealistas + narração Gemini + SFX locais para validar montagem.

## Ferramentas e custos reais (custos.jsonl)
| Etapa | Ferramenta | Usos | US$ |
|---|---|---|---|
| Imagens/capas/carrosséis | gpt-image-2 | 50 | 2,55 (~US$ 0,05/img) |
| Voz | gemini-3.8-flash-tts | 41 | 0,51 (~US$ 0,012/locução) |
| Vídeo animado | HyperFrames (HTML) | — | 0 |
| Planos com movimento | OpenHiggsfield (projeto atual: **não usar Higgsfield**) | — | — |

## Adaptação para Move Again (EUA, inglês)
- Mesma estrutura de 3 planos, persona 50+ falando para o celular, demonstração com cadeira.
- Lip sync/avatar: **HeyGen (MCP, créditos do plano)** no lugar do Higgsfield; voz Gemini TTS (US$ ~0,01) ou ElevenLabs.
- Compliance: personagem IA = "Dramatization. AI-generated", nunca depoimento de resultado.
