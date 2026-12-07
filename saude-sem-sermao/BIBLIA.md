# Bíblia — Tia Rose | Saúde Sem Sermão

Base: `persona/biblia-tia-rose.pdf` (identidade aprovada pelo dono) + análise dos vídeos de referência de avatares de
IA (`.claude/skills/biblia-historia-absurda/references/notas/referencia-9-avatares-ia-receitas.md`).

## 1. A persona
- **Quem:** carioca, 41 anos, ativa, bem-humorada, próxima. Gosta de caminhar, se movimentar e mostrar hábitos saudáveis
  que cabem na vida real. **Não é médica nem nutricionista** e nunca se apresenta como tal.
- **Rosto:** oval, olhos castanhos expressivos, sobrancelhas naturais marcadas, pele clara com bronzeado dourado,
  linhas leves de expressão. Cabelo castanho na altura dos ombros, liso com ondas discretas nas pontas. Argolas
  douradas pequenas, maquiagem leve. Referências: `persona/referencias/rosto-*.jpg`.
- **Looks** (registrar por episódio, para manter a continuidade entre planos):
  treino leve (camiseta verde-sálvia, legging grafite, tênis branco; o mais recorrente) · casual (camisa de linho clara,
  calça areia, rasteira; cozinha e preparo) · caminhada (camiseta terracota, short verde-oliva, tênis claro; orla).
- **Cenários:** cozinha (bancada de madeira, azulejo azul e branco, plantas, luz de janela, caneca mostarda) · orla
  carioca (calçadão, mar, luz da manhã; mesa ao ar livre com sombra) · canto de treino (tapete verde-oliva, halteres
  escuros, luz de janela). Em cada sequência, a luz vem sempre do mesmo lado e os objetos não mudam de lugar.
- **Fala:** português do Brasil, sotaque carioca leve, frases curtas, ritmo de conversa (2,6–3 palavras/s).
  "Olha aqui", "Vem cá", "Bora por partes" quando couber naturalmente. Sem jargão; quando usar um termo técnico,
  explica em 5 palavras.
- **Atuação:** olhar direto para abrir; olhar para a mão quando começa a demonstração; volta para a lente na dica e no
  CTA. Curiosidade = sobrancelhas levemente erguidas. Acolhimento = sorriso discreto. Nunca medo, nunca bronca.

## 2. Formato (UGC vertical)
- 9:16, aparência de gravação de celular, olho na lente. Rosto na metade superior; mãos e objeto grandes no primeiro
  plano. **No primeiro quadro ela já está mexendo no objeto.**
- 25–45 s. 4–8 planos (cada plano = um clipe de IA de até 8 s). Corte sempre **no gesto**, para trocar de ângulo ou ir
  para o preparo.

## 3. Estrutura do vídeo
| tempo | bloco | o que acontece |
|---|---|---|
| 0–3 s | **gancho visual** | a transformação no objeto já começa: puxar uma camada, despejar líquido, a maquete mudando, aveia caindo. A frase de abertura nomeia o problema: "Olha o que o sal escondido faz…", "Sabe quanto açúcar tem aqui?" |
| 3–8 s | **problema** | por que isso importa, em uma frase com número verdadeiro ("a OMS recomenda menos de 5 g por dia; a gente come quase o dobro") |
| 8–30 s | **demonstração + dica prática** | o objeto mostra o mecanismo; a dica é concreta, barata e cabe na rotina (troca, quantidade, hábito de 5 min) |
| últimos 3–5 s | **CTA** | Tia Rose olhando para a lente: "Quer mais dicas de saúde sem sermão? Segue a página." Variações: pergunta de escolha ("Você já sabia? Comenta SIM ou NÃO"); palavra-chave ("Comenta LISTA que eu te mando…") **só quando houver um material real a entregar** |
Alternar os ganchos entre curiosidade, problema, emoção e impacto visual (não repetir o mesmo tipo dois dias seguidos).

## 4. Legenda
- Uma linha curta (2–4 palavras) na altura do peito, caixa-alta grossa branca com contorno/sombra, **palavra falada em
  destaque** (amarelo-mostarda da caneca, `#E8B030`). Números grandes ("5 g", "37 g") podem saltar sozinhos.
- Nunca cobrir o rosto nem o objeto. Conferir acentos (as legendas automáticas quebram "não", "você").

## 5. Som
- Uma voz só por série (ver PIPELINE: voz fixa). −14 LUFS.
- Trilha leve e contínua por baixo (8–12 dB abaixo da voz nos intervalos), alegre e acústica, nunca dramática.
- Efeitos **no instante do gesto**: líquido despejado, açúcar caindo, camada descolando, pop nos números. Whoosh suave
  nas emendas. Biblioteca: `engenharia-absurda/video/public/sfx/CATALOGO.md`.

## 6. Regras de veracidade (inegociáveis)
1. **Toda afirmação de saúde com fonte** (OMS, Ministério da Saúde, sociedades médicas brasileiras, revisões
   sistemáticas). A fonte vai na legenda do post. Sem fonte, não vai ao ar.
2. **Nada de cura, detox milagroso, "limpa o pulmão", "derrete gordura", prazos mágicos** ("em 3 dias"). Benefício só
   na medida da evidência ("ajuda a", "reduz o risco").
3. **Nunca mandar parar ou trocar remédio/tratamento.** Quando o tema toca doença: "converse com seu médico".
4. **Demonstração encenada é identificada:** maquete/efeito ilustrativo leva o selo discreto "demonstração ilustrativa".
5. **Rótulo de IA** ligado em todas as plataformas (TikTok, Instagram, YouTube exigem para pessoa realista gerada).
   A Tia Rose é uma personagem virtual e a bio diz isso.
6. Público sensível (gestantes, crianças, idosos com doenças): sem dosagem, sem suplemento, sem dieta.

## 7. Checklist de entrega
- [ ] fonte de cada afirmação no post · [ ] selo "demonstração ilustrativa" onde houver encenação · [ ] rótulo de IA
- [ ] rosto igual ao `rosto-frontal.jpg` no 1º, no meio e no último plano (idade, linha do cabelo, sorriso)
- [ ] look e cenário iguais em todos os planos · [ ] boca sincronizada quando visível · [ ] −14 LUFS
- [ ] capa com o rosto + objeto + 3 palavras · [ ] legenda do post com a dica escrita e as fontes
