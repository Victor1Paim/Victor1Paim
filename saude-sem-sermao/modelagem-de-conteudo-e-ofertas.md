# Modelagem de conteúdo e ofertas

O Saúde Sem Sermão já tem um formato vertical de 40 a 70 segundos, com Tito representando as dúvidas do público e o narrador explicando a ciência. Os [guias de estilo](guia-de-estilo.md) e [retenção](guia-de-retencao.md) orientam voz, ritmo, identidade e CTA. No primeiro piloto, vale adaptar um recurso de cada vez para observar seu efeito.

## O que aproveitar dos outros projetos

| Referência | Método observado | Adaptação para o Saúde Sem Sermão |
| --- | --- | --- |
| [Engenharia Absurda](https://github.com/Victor1Paim/Victor1Paim/tree/claude/friendly-faraday-axanna/engenharia-absurda) | História surpreendente, explicação visual e personagens 2D em cenários 3D com Remotion e three.js. | Tito apresenta uma situação cotidiana. Uma demonstração curta dá forma à explicação do narrador, com ilustrações ou diagramas próprios. |
| [Eagle English](https://github.com/Victor1Paim/Victor1Paim/tree/claude/eagle-english/eagle-english) | Temas reaproveitados entre vídeos e carrosséis, cartões HTML para texto preciso e CTA para o produto. | Transformar o roteiro em carrossel com pergunta, explicação e resumo. Usar o mesmo CTA quando ele fizer sentido nos dois formatos. |
| [The Quiet Hours](https://github.com/Victor1Paim/Victor1Paim/tree/claude/epic-bardeen-p0g669/canal-terror) | Narração temporizada, planos em JSON, trilha e legenda em etapas, com render preliminar em 540p. | Usar a voz para marcar os cortes e o som para conduzir a atenção. Em temas urgentes, mostrar a orientação principal no começo. |
| [Estúdio de Ofertas](https://github.com/Victor1Paim/Victor1Paim/tree/estudio-ofertas/ofertas) | Briefing e pesquisa antes da oferta, depois copy, página e divulgação. | Conectar cada vídeo a uma necessidade concreta e mostrar uma amostra real do que a pessoa recebe na oferta. |

## Quando chegarem os vídeos

1. Marcar os tempos do primeiro quadro, gancho, primeira mudança visual, virada, resposta e CTA. Anotar o que a imagem, a legenda e o som fazem em cada ponto.
2. Escolher o que adaptar ao canal. Escrever três ganchos e montar uma decupagem com tempo, fala, imagem, movimento, som e fonte das afirmações de saúde.
3. Usar o mesmo tema e a mesma explicação em duas versões, variando um elemento como primeiro quadro ou ritmo de cortes. Comparar retenção inicial, tempo médio, conclusão e cliques quando houver CTA.
4. Ler a peça final no celular para conferir legendas, volume, legibilidade e a correspondência entre a fala e as fontes.

| Tarefa | Produção rápida | Produção repetível |
| --- | --- | --- |
| Cortar, animar e legendar | CapCut ou DaVinci Resolve para prototipar o ritmo. | HyperFrames para cenas em HTML, Remotion para componentes reutilizáveis e three.js quando o 3D ajuda a explicar. |
| Criar planos | Canva ou Figma para cartões e gráficos. | ImageGen para fundos próprios e Higgsfield para planos curtos quando o movimento importa. |
| Voz e montagem | Gravar narrador e Tito e editar em trilhas separadas. | Gemini TTS ou ElevenLabs para voz, Whisper para alinhar legendas e FFmpeg para exportar versões. |

## Primeira hipótese de oferta

- **Público** — pessoas que passam boa parte do dia sentadas e querem encaixar pausas na rotina.
- **Gratuito** — checklist de pausas com uma página, ligado ao conteúdo sobre levantar durante o dia.
- **Produto inicial** — kit digital para planejar pausas, com agenda semanal editável, opções de lembretes e um exemplo preenchido.
- **Promessa** — ajudar a organizar pausas em função dos horários da pessoa. A amostra preenchida demonstra a entrega.
- **Validação** — mostrar o checklist e a amostra em conteúdos relacionados. Medir cliques, downloads e interesse pelo kit antes de definir preço, garantia e página de venda.

A [análise dos três vídeos, a proposta de persona e o piloto](persona-e-piloto.md) detalham a adaptação das referências enviadas.

A [direção de câmera da Tia Rose](camera-tia-rose.md) adapta aproximação, ângulo e continuidade da Engenharia Absurda ao teste sobre aveia e colesterol.
