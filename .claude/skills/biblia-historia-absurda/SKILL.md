---
name: biblia-historia-absurda
description: Bíblia de produção do canal Engenharia Absurda para o formato História Real Absurda (~60 s vertical, personagens 2D com contorno preto em cenários 3D, legenda de uma palavra, narração). Contém a análise quadro a quadro de 3 reels de referência (personagens, expressões e transições, movimento de personagem e câmera, cenários e texturas, cores e luz, encenação e sincronia), a doutrina das curvas de movimento da casa, as regras de áudio limpo e o fluxo de produção com o projeto engenharia-absurda/video (Remotion + three.js). Use ao roteirizar, desenhar, animar, montar, mixar ou revisar qualquer vídeo do canal, ao criar personagens/cenas novos, ou quando o usuário falar em "bíblia", "estilo do canal", "como os vídeos são feitos".
---

# Bíblia — História Real Absurda

Leia esta página inteira antes de produzir; abra a referência do tema que vai mexer.

## As 12 leis (resumo de tudo)

1. **História real, absurda, com causa física visível** e uma analogia do dia a dia. Fatos com fonte (2 fontes para
   número e data). Fórmula de 7 batidas em `engenharia-absurda/formato-base.md`.
2. **Uma só linguagem visual:** cabeça branca em feijão, contorno preto (#141217), pernas de palito, mão = ponto;
   quem distingue o personagem é a silhueta do acessório (chapéu, bigode, óculos, cor). → `references/personagens.md`
3. **Rosto é traço preto** (olhos, sobrancelhas, boca); sem blush, sem brilho no olho. Toda troca de expressão
   passa por piscada (2 q) ou expressão-ponte e cai **0–3 q antes da palavra**. → `references/expressoes.md`
4. **Mundo 3D pintado à mão com contorno de desenho:** tábuas, tijolos, pedras, grama, lona — textura visível em
   todo plano, com juntas escuras pintadas; névoa da cor do horizonte. → `references/cenarios.md`
5. **Cor conta o tempo:** dia azul/saturado padrão; hora dourada para virada e final; sombras frias mas nunca
   roxas em madeira (sombra quente em madeira). → `references/cores_luz.md`
6. **A câmera nunca para; corte seco é o padrão:** deslizes com a curva `pico` da casa, push-in nas pausas, corte
   na pausa ou no pico do gesto. Por vídeo: 2–4 transições estilizadas, 1–3 impactos, no máximo 1 flash; planos de
   0,5–1,5 s (rápido) a 1,5–3 s (leitura); mudança de linguagem visual a cada 3–6 s; escala antes do movimento.
   **Meta medida (referência 6, 06/12/2026): um golpe visual a cada ~1 s — quadros parados ≤ 40 % e ≥ 5 eventos
   fortes por 10 s em `scripts/medir-ritmo.py` antes do render final** (os vídeos 004–008 mediram ~90 % parados).
   → `references/montagem.md` + `references/movimento.md` + `references/curvas.md` + `references/notas/referencia-6-studio.md`
7. **Personagens se movem com peso:** caminhada de 2 passos/s com pé plantado, balanço 3–7 %, inclinação 1–7°,
   impacto com tremor que troca de sinal a cada quadro e some em 7 q. → `references/movimento.md`
8. **A imagem nunca narra o que a voz já diz:** ela mostra o detalhe, a reação ou a consequência.
   → `references/encenacao.md`
9. **Legenda de uma palavra** (em teste contra blocos de 2–5 palavras): Montserrat ExtraBold branca, sombra,
   ~61 % da altura, estalo de 3 q, nunca sobre a ação essencial.
10. **Áudio limpo:** voz tratada (−14 LUFS, pico −1,5 dBTP), sem efeito gratuito, cortes só nas pausas, nada de
    estalo nas junções. → `references/audio.md`
11. **Gancho e fecho:** 0–3 s = consequência absurda em andamento + texto no 1º quadro nomeando a anomalia; uma
    resposta parcial a cada 5–8 s; 45–65 s no total; ~125–145 palavras/min. O fecho volta ao gancho e o **CTA
    (~3–4 s)** entra por cima da última cena, que continua rodando: **uma** pergunta da história que peça escolha
    **com justificativa** + no máximo "manda pra quem…"; Engenheiro no canto, ícones e @ só na tela. Nada de
    engagement bait, nem o "COMMENT ZERO" da referência. → `references/retencao.md` + `references/encenacao.md` 8b
12. **Copiar a fórmula, nunca a obra:** histórias, personagens, enquadramentos e marca da referência não entram.

## Onde está cada coisa

- Montagem (transições, câmera, impacto, cotas): `references/montagem.md`
- Retenção, CTA, publicação e testes: `references/retencao.md`


| O quê | Onde |
|---|---|
| Projeto de vídeo do canal (Remotion + three.js) | `engenharia-absurda/video/` (`npm run dev`, `npm run biblioteca`) |
| Curvas de movimento (porte do Editor de Curvas) | `engenharia-absurda/video/src/lib/curvas.ts` |
| Desenho dos personagens (Pen, corpos, rostos, chapéus) | `engenharia-absurda/video/src/lib/toon.ts` |
| Elenco, expressões, transições | `engenharia-absurda/video/src/lib/elenco.ts` |
| Paletas nomeadas | `engenharia-absurda/video/src/lib/paletas.ts` |
| **Biblioteca visual** (fichas PNG geradas do código) | `engenharia-absurda/biblioteca/` — ver `references/biblioteca.md` |
| Vídeo-teste (modelo de cena completa) | `engenharia-absurda/video/src/videos/vasa-teste/` |
| Template original (ponte, referência técnica) | `.claude/skills/cartoon-3d-short/` e `src/videos/bridge/` |
| Análise da referência (fórmula de roteiro) | `engenharia-absurda/referencias/segment-zero.md` |
| Medições brutas (cortes, cor, movimento) | `references/medicoes.md` |

## Fluxo de um vídeo → `references/pipeline.md`
Pauta → fatos/fontes → roteiro (7 batidas, ~3 pal/s) → voz + `palavras.json` → plano de planos em `story.ts`
→ mundo e elenco → fotogramas de checagem (0,5×) → render → QA (cor, cortes, áudio) → entrega.
