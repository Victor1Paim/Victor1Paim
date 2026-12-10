# Kit do perfil: Saúde sem Sermão → Seu Tião | Receitas sem Sermão

O perfil atual **Saúde sem Sermão** vira a casa do Seu Tião. A marca continua (é o bordão dele: "Saúde sem sermão."), e o rosto, a voz e o formato passam a ser os do Seu Tião. Imagens em `perfil/imagens/`.

---

## 1. Passo a passo da virada (fazer nesta ordem, no mesmo dia)

1. **Arquivar, não apagar**, os posts antigos que não combinam com o Seu Tião (outro rosto, outro estilo). Arquivar tira do grid sem perder os números. Mantenha só o que for receita/saúde no mesmo tom.
2. Trocar a **foto de perfil** (seção 2).
3. Trocar **nome**, **bio** e **categoria** (seção 3).
4. Subir as **capas dos destaques** (seção 4). Os destaques podem começar com 1 story cada.
5. Postar o **Reel 02 (suco vermelho)** com a capa e a legenda da seção 6, e o Reel 01 (chá do avô) no dia seguinte.
6. **Fixar** os 3 posts da seção 5 assim que existirem.
7. Na publicação de cada Reel: ativar o **rótulo de IA** ("Informação de IA") na configuração. No vídeo não vai aviso nenhum.

**@ (nome de usuário):** se o @ atual já tiver seguidores, **mantenha** (trocar o @ não perde seguidores, mas quebra links antigos). Se for trocar, opções na ordem: `@seutiao.semsermao`, `@seutiao.receitas`, `@receitasdoseutiao` (conferir disponibilidade no app).

---

## 2. Foto de perfil

| Opção | Arquivo | Leitura |
|---|---|---|
| **A · Recomendada** | `perfil-a-amarelo.png` | Rosto + chapéu sobre amarelo-palha da marca. Lê melhor em tamanho pequeno (comentários, busca). |
| B | `perfil-b-suco.png` | Na cozinha erguendo o copo de suco. Bonita, mas fica confusa no círculo pequeno. |
| C | `perfil-c-vermelho.png` | Piscadela sobre vermelho da marca. Boa alternativa para datas especiais. |

Subir o PNG inteiro (o Instagram recorta o círculo central; tudo que importa já está dentro dele).

---

## 3. Nome, bio, categoria e link

**Nome (campo pesquisável):**
```
Seu Tião | Receitas sem Sermão
```

**Bio (143 de 150 caracteres):**
```
62 anos, criado no sítio 🌾
Sucos, chás e receitas da roça, sem bronca e sem milagre
Saúde sem sermão.
Personagem virtual · conteúdo informativo
```
A última linha é a transparência do personagem de IA no perfil (a bíblia manda; protege de denúncia em conteúdo de saúde). Ela fica **só na bio**, nunca no vídeo. Se preferir tirar, troque por: `Receita nova todo dia ↓`.

**Categoria:** Criador de conteúdo digital.
**Link:** nenhum por enquanto (não há produto). Quando houver um guia de receitas, entra aqui e a última linha da bio vira `↓ Guia de receitas do sítio`.
**Botões de contato:** desligados.

---

## 4. Destaques (capas em `perfil/imagens/destaque-*.png`)

| Ordem | Nome do destaque | Capa | O que vai dentro |
|---|---|---|---|
| 1 | SEU TIÃO | `destaque-seu-tiao.png` (vermelho) | Quem é ele: 3 stories ("62 anos, criado no sítio", "receita sem bronca", "segue que todo dia tem") |
| 2 | RECEITAS | `destaque-receitas.png` (amarelo) | Print/recorte de cada receita postada |
| 3 | SUCOS | `destaque-sucos.png` (vermelho) | Repost dos Reels de suco |
| 4 | CHÁS | `destaque-chas.png` (amarelo) | Repost dos Reels de chá |

Cores alternadas amarelo/vermelho: é a paleta da marca (`#F2C230` e `#B3262E`, texto creme `#FAF2DE`).

---

## 5. Os 3 fixados

1. **Reel 02 · Suco vermelho** (gancho mais forte: a couve que revive).
2. **Reel 01 · Chá do avô** (mostra o lado "tradição").
3. **Apresentação do Seu Tião**: Reel curto (a produzir) com ele na varanda, narração: "Eu sou o Tião, sessenta e dois anos, criado no sítio. Aqui é receita da roça, sem bronca e sem milagre. Saúde sem sermão." Até existir, fixar só os dois primeiros.

---

## 6. Post 02 · Suco vermelho

**Capa:** `posts/02-suco-vermelho/capa.jpg` (1080×1920). Prévia do recorte do feed: `capa-feed.jpg`. No app: "Editar capa" → "Adicionar da galeria".

**Legenda (curta, copiar inteira):**
```
O suco que eu tomo antes do café 🌾 A receita tá no comentário fixado 👇

#receitasdositio #sucodebeterraba #receitacaseira
```

**Comentário fixado** (comentar logo depois de publicar e fixar: segurar o comentário → Fixar):
```
RECEITA DO SUCO VERMELHO (1 copo grande)
• ½ beterraba
• 1 cenoura
• suco de 2 laranjas
• 1 copo de água gelada
• o segredo: 1 dedinho de gengibre

Bate tudo bem, coa se quiser e toma antes do café.

Salva pra fazer amanhã cedo e segue o Seu Tião: todo dia tem receita do sítio.

Dica de tradição, não substitui orientação médica. Quem tem pedra nos rins, diabetes, gastrite ou toma anticoagulante: pergunta pro seu médico antes.
```
A legenda fica curta e chama para o comentário; a receita completa e o aviso de saúde ficam no comentário fixado, que aparece no topo dos comentários.

**Configuração da publicação:** rótulo de IA ligado · compartilhar no Facebook opcional · áudio original (não trocar a trilha) · horário: 6h30–7h30 ou 19h–20h (quem faz receita de manhã salva à noite).

---

## 7. Padrão visual do grid (todo post daqui pra frente)

- **Capa:** foto do Seu Tião com o produto da receita na mão, título em 2 linhas no topo (Anton itálico: linha branca + linha de destaque amarela), selo vermelho "SEU TIÃO · RECEITA DO SÍTIO" embaixo. Gerar com `python3 scripts/capa.py <base> posts/<post>/capa.jpg "LINHA" "*DESTAQUE"`.
- O título fica **dentro do recorte 3:4** do feed (o script já respeita).
- Rosto sempre no terço do meio, olhando a lente. Um post sem rosto na capa só se o resto do grid tiver.
- Cores: amarelo-palha, vermelho, creme. Nada de verde neon, nada de selo de aviso.

## 8. Stories da virada (opcional, no dia da troca)

1. Foto nova do Seu Tião: "Agora quem cuida daqui sou eu 🌾" + enquete "Já me conhecia? SIM / AGORA".
2. 5 s do Reel 02: "Amanhã cedo tem receita nova" + figurinha de lembrete.
3. "O que você quer que eu ensine?" + caixa de perguntas (vira pauta).
