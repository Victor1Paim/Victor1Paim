# Estúdio Blog — vídeos limpos para blogueiros

Edição de stories/reels 9:16 para criadores de viagem, comida e lifestyle: a pessoa manda os vídeos brutos
falando pra câmera, e sai um vídeo **limpo** (sem pausas e vícios de fala, legenda elegante, cortes com ritmo,
poucos elementos e só onde informam). Nasceu dos stories do Japão (`stories-japao/`) e usa as regras de
montagem e movimento da bíblia do Engenharia Absurda. Guia de estilo: [`GUIA-DE-ESTILO.md`](GUIA-DE-ESTILO.md).

## Fluxo (4 comandos)

```bash
cd estudio-blog
scripts/novo.sh praia-do-rosa ~/brutos/IMG_01.mp4 ~/brutos/IMG_02.mp4   # 1. cria projetos/praia-do-rosa/v1.mp4, v2.mp4
python3 scripts/transcrever.py praia-do-rosa                            # 2. faster-whisper local → v1.palavras.json + v1.txt
python3 scripts/rascunho.py praia-do-rosa --max 45                      # 3. corte "auto": tira pausas/vícios, alterna escala
scripts/render.sh praia-do-rosa                                         # 4. saida/praia-do-rosa-auto.mp4 (+ .leve.mp4 ≤ 9 MB + .jpg)
```

Depois do rascunho, a edição fina é no `projetos/<nome>/projeto.json` (ou ao vivo com `npm run studio`):
reordenar/cortar trechos, escolher onde entra chicote ou zoom, pôr gancho, local, selo e enquete.

## projeto.json

```jsonc
{
  "titulo": "Praia do Rosa",
  "tema": "limpo",                 // "limpo" (padrão) ou "energetico" (caixa alta, quique — estilo reels)
  "cor": "#ffe08a",                // opcional: cor das palavras em destaque (cor da marca da cliente)
  "fontes": { "1": "v1.mp4", "2": "v2.mp4" },
  "destaques": ["praia", "R$ 40"], // palavras que ganham cor na legenda
  "trocas": { "Rosa,": "Rosa," },  // correções da transcrição (palavra → como deve aparecer)
  "musica": "trilha.mp3",          // opcional, na pasta do projeto; "volMusica": 0.12
  "cortes": [
    {
      "nome": "story-1",           // vira a composição "praia-do-rosa-story-1"
      "tema": "limpo",             // opcional: sobrepõe o tema do projeto
      "segs": [                    // trechos do bruto, na ordem do vídeo final
        { "v": 1, "a": 0.0, "b": 4.2 },                       // corte seco
        { "v": 1, "a": 4.2, "b": 8.1, "z": 1.1, "fy": 0.4 },  // mesmo plano, escala 1,1 (muda a linguagem)
        { "v": 2, "a": 0.5, "b": 5.0, "entra": "whip", "lado": 1 }  // mudou de lugar: chicote
      ],
      "efeitos": [ /* ver abaixo */ ]
    }
  ]
}
```

`t`, `a`, `b` são sempre **segundos no vídeo bruto** (o motor converte para o vídeo final), exceto
`mensagem`, `gancho` e `local`, que usam segundos do vídeo final (abertura).

| efeito | para quê | campos |
|---|---|---|
| `mensagem` | gancho de abertura em balão de conversa (digitando… → texto) | `ate`, `nome`, `texto`, `emoji?` |
| `gancho` | gancho em tarjas (1–2 linhas) | `ate`, `linhas` |
| `local` | etiqueta de lugar com pino | `de`, `ate`, `texto` |
| `punch` | zoom em mola no momento-chave | `v`, `t`, `ate?` (1.1), `dur?` |
| `selo` | número/nota em destaque (com punch) | `v`, `t`, `ate`, `linhas: ["NOTA","8,5"]`, `topo?` |
| `enquete` | "Vota aqui ↓" no fim (pôr a figurinha de enquete no app) | `v`, `t`, `texto?` |
| `fig` | emoji-figurinha (só se informa algo) | `v`, `t`, `dur`, `emoji`, `x`, `y`, `tam?` |
| `cartao` | cartão-postal animado (`rio` / `osaka`) | `v`, `t`, `dur`, `qual`, `x`, `y` |
| `anel` | círculo que segue um objeto | `v`, `pontos` (lista ou nome de .json), `rotulo`, `larguraFonte?` |
| `estrelas`, `seta` | brilho / seta subindo | `v`, `t`, `x`, `y` (`seta`: `dur`, `texto`) |

Tela: 1080×1920. Área segura no story: evitar y < 220 e y > 1650 (interface do Instagram).

## Exemplo

`projetos/exemplo-japao/` (vídeos não versionados): `takoyaki` e `osaka-rio` no tema limpo,
`osaka-rio-energetico` no visual dos stories originais e `auto` (saída crua do `rascunho.py`).

## Instalação

`node_modules` é link para `../gta6-clipes/modelo/node_modules` (mesmo Remotion 4.0.538). Python: `faster-whisper`,
`numpy` (o `scripts/preparar-sessao.sh` da raiz já instala). Fontes Inter (OFL) e sons em `projetos/_comum/`.
