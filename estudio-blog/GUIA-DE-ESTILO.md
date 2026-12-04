# Guia de estilo — "vídeo limpo"

O público de blogueira de viagem/comida/lifestyle quer **ver a pessoa e o lugar**, não efeitos. Limpo não é
parado: o ritmo vem dos cortes, não dos enfeites.

## Montagem (o que mais pesa)
1. **Tira tudo que não é fala útil**: pausas > 0,45 s, "é…", "hã", "tipo", repetições, "filma aí". O `rascunho.py`
   faz o grosso; na revisão, corte as frases que não levam a lugar nenhum.
2. **Comece no melhor momento.** O primeiro segundo é a frase mais forte ou a imagem mais bonita — nunca "oi gente".
3. **Corte seco na pausa da fala** é o padrão. A cada 3–6 s troque a escala (1,00 ↔ 1,10) para o olho não cansar.
4. **Transição só quando muda de lugar**: chicote (`whip`) entre ambientes, `zoom` para entrar num detalhe. Nunca
   em todo corte.
5. **Câmera nunca parada**: o push-in leve já é automático.
6. **Feche com uma pergunta de verdade** (opinião, escolha) + `enquete` → figurinha de enquete no app.
   Nada de "comenta aí" genérico.

## Legenda
- Inter Bold, caixa normal, branca com sombra suave, 2–4 palavras por vez, sobe de leve ao entrar.
- **1–2 palavras de destaque por frase** em cor (lugar, preço, nota, o "uau"). Se tudo é destaque, nada é.
- Revisar nomes próprios e números (`trocas`). Legenda errada é o que mais tira credibilidade.

## Elementos (no máximo 1 por vez, só onde informam)
- Abertura: `mensagem` (pergunta que a pessoa vai querer responder) + `local`.
- Número/nota/preço: `selo` (já vem com punch).
- Comparação de lugares: `cartao`.
- Emoji só se **acrescenta informação** (🐙 = é polvo; 🏆 = o mais vendido; 🤔 = dúvida). Nada de 😍🔥 decorativo.
- No máximo 2 sinais por impacto (ex.: selo + estrelas). Nunca empilhar figurinha + seta + punch.

## Som
- Voz manda: −14 LUFS no final (o `render.sh` faz). Música, se houver, em ~12 % e entrando/saindo em fade.
- Whoosh discreto só no chicote; pop só em selo/cartão.

## Checklist antes de entregar
- [ ] Primeiro quadro já tem a pessoa/lugar + gancho legível.
- [ ] Nenhuma pausa morta; nenhum trecho congelado (`render.sh` mostra).
- [ ] Legenda revisada (nomes, números, acentos) e fora das áreas da interface do Instagram.
- [ ] Termina em pergunta + "Vota aqui".
- [ ] Versão `.leve.mp4` para mandar por Drive/WhatsApp, versão cheia para postar.
