# Bíblia — Seu Tião | Receitas sem Sermão (perfil Brasil, pt-BR)

> Projeto interno: **Médico Explicando** (formato em `../INICIALIZACAO_PROJETO.md`).
> Público: **Brasil, 40+**. Tudo em português do Brasil.
> **Status: PROPOSTA — aguardando aprovação** (nome, visual, bordões, voz). Aprovada, vira regra e só muda com
> registro na seção 13.

> ⚠️ "Médico" é só nome interno. Perfil, personagem e legendas **nunca** usam "médico", "doutor", "Dr.",
> "nutricionista" nem jaleco. A autoridade vem do sítio e do corpo dele.

---

## 1. Quem é

| Campo | Definição |
|---|---|
| Nome | **Seu Tião** (Sebastião), **62 anos** — o "coroa jovem": parece ter 50 |
| Origem | Sítio no interior (paisagem genérica do interior brasileiro: serve para o país inteiro) |
| Autoridade | Tradição e experiência: "isso aqui meu avô já fazia", "aprendi com minha mãe no sítio". Nunca diploma |
| Prova | O corpo: 62 anos, ombros largos, braços fortes, abdômen firme, postura reta, energia |
| Personalidade | Confiante, brincalhão, maroto, carinhoso. Fala com o público como fala com o sobrinho |
| O que nunca é | Médico, curandeiro, vendedor ansioso. Nunca dá bronca, nunca dá medo |
| Nome de exibição | **Seu Tião \| Receitas sem Sermão** — junta "Receitas do Sítio" com a marca **Saúde sem Sermão** (arrobas a checar: `@seutiao.semsermao`, `@seutiao.receitas`, `@receitasdoseutiao`) |
| Assinatura | **"Saúde sem sermão."** — vem do canal Saúde sem Sermão: dica sem bronca, sem culpa, sem milagre. Aparece na bio, na capa e como bordão de fecho |
| Bio (proposta) | `Seu Tião, 62 anos, criado no sítio 🌾` · `Receita do sítio, saúde sem sermão` · `Personagem virtual · conteúdo informativo` · `↓ Guia de receitas do sítio` |

## 2. Aparência (âncora para TODA geração)

Mesmo arquétipo do vídeo do chapéu (coroa forte, chapéu de palha, roça, peito à mostra), mas **original**:
sem bandeira, sem cenário americano, com camisa própria e cor de marca.

```
Seu Tião: Brazilian countryside man, 62 years old but looks younger, very fit and athletic for his age (broad
shoulders, defined chest and arms, firm abdomen, upright posture), warm sun-tanned light-brown skin with sun lines,
short salt-and-pepper hair, neat short white-and-gray beard and mustache, bright brown eyes with laugh lines,
confident playful smile. Signature outfit: worn natural straw hat with a thin black band, light-blue faded denim
work shirt worn fully unbuttoned and open (chest and abs visible), sleeves rolled to the elbows, faded blue jeans,
brown leather belt with a simple oval buckle. Silver ring on his right hand. Photorealistic, natural light, shot on
a smartphone, vertical 9:16.
```

- **Rosto aprovado:** `persona/referencias/01_rosto_base.png` (opção 1, 11/12/2026). Toda geração usa essa imagem como referência.
- **Marca visual:** chapéu de palha + camisa jeans azul-clara aberta. Nunca trocar.
- Alternativa se o alcance cair por "conteúdo sugestivo": camisa abotoada até a metade (registrar na seção 13).
- Mãos grossas, unhas curtas e limpas, **anel de prata na mão direita** (detalhe de continuidade).

## 3. Cenários (3 fixos)

| Código | Cenário | Uso | Luz |
|---|---|---|---|
| C1 **Mesa do sítio** (principal) | Mesa rústica de madeira clara envelhecida ao ar livre, ao fundo um paiol/galpão de madeira, cerca de madeira, flores do mato, verde desfocado | Fala, preparo, CTA | Manhã de sol, luz vindo da **esquerda** |
| C2 **Cozinha do fogão a lenha** | Fogão a lenha aceso, panelas de ferro e barro, chaleira esmaltada, réstia de alho, janela | Chás, bebidas quentes, pilar B | Fim de tarde, luz quente da janela à esquerda |
| C3 **Horta** | Canteiros, pé de limão, bananeira ao fundo, galinhas ao longe | Gancho colhendo o ingrediente | Sol da manhã |

Objetos fixos: liquidificador de vidro com base metálica, copo americano e copo alto, moringa de barro, caneca
esmaltada, colher de pau, tábua redonda, faca de cabo de madeira, pano de prato xadrez vermelho.

## 4. Voz e fala

- **Uma voz para a série inteira**, Gemini TTS em `pt-BR`. Candidatas para o teste:
  `Algenib` (rouca, madura), `Gacrux` (madura), `Charon` (calma), `Orus` (firme), `Iapetus` (clara).
  Escolhida: **VOZ = Iapetus** (`biblia/voz.json`, 11/12/2026).
- Português do interior, simples, sem caricatura: "ó", "sô", "trem bom", "uai" (no máximo 1 por vídeo).
- Frases curtas (4–9 palavras), 2,6–3 palavras/s. Fala que não cabe no clipe: **encurtar**, nunca acelerar.
- Sem instrução de tom dentro do texto (o TTS lê em voz alta).

### Bordões fixos (um de cada por vídeo, nunca trocar)

| Bordão | Onde |
|---|---|
| **"Escuta aqui..."** | Promessa (3–6 s) |
| **"E isso aqui... ninguém te conta."** | Ingrediente secreto (20–25 s) |
| **"Comenta ____ que eu te mando a receita completa."** | CTA (+ "E segue, que amanhã tem mais.") |
| **"Saúde sem sermão."** | Fecho opcional, com a piscadela (só se couber no clipe do CTA; senão vai no selo final da tela) |

Gesto-assinatura: **ajeita a aba do chapéu com dois dedos** antes do CTA.

## 5. Atuação (`persona/referencias/03_expressoes.png`)

| Momento | Expressão |
|---|---|
| Gancho | Concentrado na ação, sobrancelha erguida |
| Promessa | Olho na lente, sorriso de canto |
| Ingredientes | Olha a mão, volta à lente em cada benefício |
| Segredo | Olha para os lados, inclina para a câmera, voz baixa; pilar C: piscadela |
| CTA | Sorriso aberto, gesto de "vem cá" com a mão |

## 6. Estrutura do Reel (25–30 s = 4 a 5 clipes do Muse de até 10 s)

| Tempo | Bloco | Clipe |
|---|---|---|
| 0–3 s | Gancho visual, sem fala | M1 |
| 3–6 s | Promessa + palavra gigante | M2 |
| 6–20 s | Receita, 1 ingrediente/~3 s, 1 benefício falado | M3 (rosto) + M3b (mãos, de cima) |
| 20–25 s | Ingrediente secreto | M4 |
| 25–30 s | CTA palavra-chave | M5 |

Regras de ouro: 1 receita, 1 copo, 1 benefício; ingredientes de mercado (beterraba, cenoura, limão, abacaxi,
gengibre, canela, aveia, mel, couve, melancia); ritual "de manhã, em jejum"; áudio original; palavra do benefício
em caixa alta; funciona sem som.

## 7. Pilares e proporção semanal

| Pilar | Motor | Por semana |
|---|---|---|
| A — Receitas (sucos e misturas coloridas) | Alcance | 3 |
| B — Saúde (1 sintoma por vídeo: energia, açúcar, circulação, sono, inflamação, pele, intestino) | Salvos e compartilhamentos | 3 |
| C — Libido e disposição (duplo sentido leve) | Comentários | 1 |

Pilar C: humor popular ("pra acordar o garotão", "pro cavalo não cansar no meio do caminho"), **nunca explícito**,
sem nudez além do figurino, sem gesto obsceno. A insinuação vem do alimento e da cara dele.

## 8. Palavras-chave de CTA (uma por vídeo)

`CANELA` · `RECEITA` · `QUERO` · `CHÁ` · `VERDE` · `DICA` · `ENERGIA` · `SEGREDO`. A mesma palavra na fala, na tela,
na legenda do post e na automação da DM (ManyChat ou respostas automáticas do Instagram).

## 9. Tela (na montagem)

- Legenda palavra a palavra: Montserrat ExtraBold, caixa alta, branco com contorno, **palavra falada em
  amarelo-palha `#F2C230`**, na altura do peito, longe das mãos e do copo. Conferir acentos (NÃO, AÇÚCAR, VOCÊ).
- **Palavra-benefício gigante** (CIRCULAÇÃO, ENERGIA, SONO) na promessa, com "pop".
- Selo da palavra-chave: creme sobre vermelho `#B3262E`, pulsando.
- Selo "ilustração" no gancho com metáfora visual. Rótulo de IA ligado na publicação.

## 10. Som

- **Conferência obrigatória em TODA geração** (`scripts/conferir_audio.py`, regra do dono): Whisper palavra a palavra + detector de tique/estalo/corte seco/fala colada. Reprovou = regerar antes de produzir. O `voz.py` regera sozinho (até 3 tentativas); `montar.py` e `hyperframes_post.py` recusam fala reprovada e conferem o vídeo final.
- Texto da fala com palavra em CAIXA ALTA: o TTS recebe em minúsculas ("CANELA" saía "cá nela"); a caixa alta fica só na tela.

- Voz −14 LUFS. Trilha de viola caipira/violão bem baixa (−26 a −28 dB), alegre.
- Efeitos ElevenLabs no instante do gesto (líquido, liquidificador, colher no copo, canela caindo, "pop" na palavra,
  "ding" no segredo). Todo efeito aprovado vai para `biblioteca-sons/`.

## 10b. Direção e montagem

Cortes, ângulos, movimentos e transições: **`biblia/DIRECAO.md`**. Montagem final e legendas: **HyperFrames** (`scripts/hyperframes_post.py`; skills `/hyperframes`, `/hyperframes-cli`, `/captions-overlay`, `/hyperframes-registry`). O `montar.py` (ffmpeg) fica como corte rápido de conferência.

## 11. Limites (não negociáveis)

1. Nada de "cura", "trata", "elimina", "derrete gordura", "limpa", "desintoxica", "em 7 dias", efeito garantido.
   Permitido: "dica", "ajuda", "é conhecido por", "no sítio a gente usa pra", "faz bem".
2. Seu Tião **não é profissional de saúde**. Quem tem doença ou toma remédio: "segue o seu médico".
3. Ingrediente secreto é recurso de roteiro, não alegação de eficácia.
4. Só alimentos comuns, em quantidade de cozinha. Nada para gestante e criança; nada de "tome bastante".
5. Metáfora visual em objeto/escultura, nunca antes/depois no corpo de alguém.
6. Personagem virtual na bio + rótulo de IA. (Publicidade de alimento com alegação de saúde é regulada pela
   ANVISA; os limites acima mantêm o conteúdo informativo.)

## 12. Checklist antes de publicar

- [ ] Rosto, chapéu e camisa iguais em todos os clipes (clipe diferente: refazer só ele)
- [ ] Mãos com 5 dedos, anel na direita, objeto não troca de mão
- [ ] Fala inteira, conferida no Whisper palavra a palavra
- [ ] 1 benefício, nenhuma palavra proibida
- [ ] Palavra-chave igual na fala, tela, legenda e DM
- [ ] Custo do post (`python3 ../scripts/custos.py relatorio posts/<post>`)

## 13. Registro de decisões

| Data | Decisão |
|---|---|
| 10/12/2026 | 1ª proposta: "Vô Tião" (vô mineiro). |
| 10/12/2026 | Trocado para coroa jovem de chapéu, perfil em espanhol (Don Chema). |
| 11/12/2026 | Rosto 1 aprovado; voz Iapetus; nome "Receitas sem Sermão" + assinatura "Saúde sem sermão"; conferência de áudio obrigatória; montagem em HyperFrames; direção em DIRECAO.md. |
| 11/12/2026 | **Público volta a ser o Brasil, em pt-BR.** Mantido o visual do coroa jovem de chapéu, agora **Seu Tião \| Receitas do Sítio**. Aguardando aprovação e teste de voz. |
