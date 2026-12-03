# Formato-base: História Real Absurda (canal Engenharia Absurda)

O formato principal do canal nos curtos. Referência de linguagem: `referencias/segment-zero.md`.
Skill de produção: `cartoon-3d-short` (`.claude/skills/cartoon-3d-short/`), com as adaptações abaixo.

## A promessa

Uma história **real** que parece mentira, contada em ~1 minuto, com a explicação simples de **por que** aconteceu.

## Especificação

| Item | Valor |
|---|---|
| Duração | 55–70 s (alvo 60 s) |
| Roteiro | 160–180 palavras em português (~3 pal/s) |
| Visual | Personagens 2D "cabeça de feijão" com contorno preto, em cenários 3D coloridos com contorno de desenho |
| Câmera | Deslizando o tempo todo, poucos cortes secos, desfoque de fundo nos closes |
| Legenda | Uma palavra por vez, branca, negrito, com sombra, logo abaixo do centro |
| Voz | Um narrador fixo (Gemini TTS), contador de história, animado sem gritar |
| Som | Trilha original baixa + efeitos nas viradas; mix final a −14 LUFS |
| Formato | 1080×1920, 30 fps (export final 1440×2560 se o render aguentar) |

## Roteiro em 7 batidas

1. **Gancho (0–4 s):** a ação absurda, sem o porquê. Sem "olá", sem data.
2. **"Veja bem" → contexto:** quem, onde, e por que a solução óbvia não servia.
3. **O cético / o orgulho:** alguém ri, duvida ou insiste no erro.
4. **Escalada:** 2–4 batidas, cada uma um pouco maior.
5. **A analogia do dia a dia, em pergunta:** "Já tentou ficar de pé numa canoa?"
6. **A virada visual.**
7. **Fecho que volta ao gancho:** frase curta de efeito. Sem resumo, sem moral, sem "siga".

Regras: frases curtas, presente narrativo; nunca narrar o que a imagem já mostra; toda piada é fato pesquisado.

## Regras do canal que valem aqui

- Fatos com fonte anotada no topo do roteiro; números e datas em duas fontes (plano, seção 7).
- Hipótese nunca vira fato; versões disputadas não entram como certeza.
- Fonte no comentário fixado.
- Copiar a fórmula da referência, nunca a história, a ordem dos planos, a marca ou os personagens.

## Diferenças em relação à skill original

A skill `cartoon-3d-short` foi escrita para outro canal. Aqui: **português**, **com legenda** (uma palavra),
voz Gemini, e sem o cartão de "comente" no fim.
