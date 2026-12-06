# Montagem: transições, câmera e impacto

Fonte: pesquisa "Direção, montagem e implementação para vídeos curtos verticais de engenharia animada" (Manus,
04/12/2026; original em `engenharia-absurda/pesquisa/`). Os números são **pontos de partida para testar**, não
benchmarks comprovados. A 30 fps, 1 q = 33 ms. Implementação: `video/src/lib/montagem.ts`.

## Regras decididas
1. **Corte seco é o padrão.** Corte na pausa da fala quando muda a ideia, **no pico do gesto** quando a ação conduz
   (testar ±1–3 q). Transição estilizada só quando acrescenta orientação, contraste ou sentido.
2. **Cota por vídeo de 60 s:** 2–4 transições estilizadas, 1–3 acentos de impacto (freeze, câmera lenta, punch-in
   ou tremor) e **no máximo 1 flash** (fotossensibilidade). Em cada impacto, no máximo 2 sinais juntos
   (ex.: tremor + texto em estalo; nunca tremor + flash + aberração + linhas + texto).
3. **Duração dos planos:** 15–45 q (0,5–1,5 s) em sequência rápida; 45–90 q (1,5–3 s) quando a ação ou o diagrama
   pede leitura. Variar; nunca cortar num intervalo fixo. Mudança de linguagem visual (escala, direção, composição,
   diagrama ou silêncio visual) a cada 3–6 s; não precisa ser efeito.
4. **Gramática de plano:** geral vertical para situar → inteiro/médio para a ação → detalhe para o mecanismo →
   reação/subjetivo para a consequência. Contra-plongée = poder/escala; plongée = fragilidade.
5. **Escala antes do movimento:** coisa gigante sempre com pessoa ou objeto conhecido no mesmo quadro, linhas
   verticais e primeiro plano; tilt/grua até revelar; parar o movimento o bastante para ler.
6. **Geografia:** manter eixo (180°), direção de tela e linha de olhar entre planos; cruzar o eixo só de propósito.
   Eye trace: o ponto de interesse do plano seguinte começa perto de onde o anterior terminou.
7. **Vertical de verdade:** compor em 9:16 (não recortar horizontal); sujeito e texto na faixa central; nada de
   panorâmica lateral longa que deixa o sujeito escapar; sem FOV extremo em rosto; legenda nunca sobre a ação
   essencial.
8. **J-cut / L-cut:** o som (ambiente ou fala) da cena seguinte entra 6–15 q antes do corte (J), ou o da anterior
   continua 6–15 q depois (L). Em vez de transição visual, muitas vezes basta isso.
9. **Fato x visualização:** diagrama que é esquemático leva rótulo ("esquema"); não desenhar mecanismo, força ou
   número sem fonte.
10. **Determinismo:** todo estado deriva do quadro (nada de relógio ou deltas acumulados); mudar FOV →
    `updateProjectionMatrix()`.

## Energia de quadro (referência 6, 06/12/2026) — obrigatório a partir do vídeo 009
Medição: `python3 scripts/medir-ritmo.py <video>` (detalhes em `notas/referencia-6-studio.md`).
- **Metas:** quadros quase parados ≤ 40 % (hoje ~90 %); ≥ 5 eventos de movimento forte por 10 s (hoje ~1,5).
  Conferir num corte de baixa resolução antes do render final; abaixo da meta, voltar à decupagem.
- **Um golpe por segundo:** punch-in de 4–8 quadros, whip com desfoque, micro-tremor de câmera de mão, troca de
  plano a cada 2–3 s (nunca um plano parado por mais de ~3 s sem algo novo entrar).
- **Cortes de 1–2 quadros na palavra-chave:** corte seco para o detalhe e volta ao plano.
- **Texto no mundo:** números e nomes também em placas 3D que caem com quique e saem voando.
- **Revelação maquete → cor** (Como Funciona): o objeto aparece cinza e ganha cor quando a explicação chega.
- **Fim em loop:** o último plano volta à composição do primeiro quadro, com whoosh de "rebobinar".
- **Selo fixo** no canto durante o vídeo todo ("PARTE 1/2", "E SE?", "COMO FUNCIONA").
- **Som:** um whoosh/brilho curto em cada golpe de câmera; trilha contínua (LRA ~2 LU), sem silêncio.

## Catálogo de transições (30 fps)
| Técnica | Quando | Duração / curva | Risco |
|---|---|---|---|
| Corte seco / no movimento | padrão; no pico do gesto | instantâneo, ajustar ±1–3 q | pose ou direção incoerente confunde |
| Match cut | ligar forma, cor, posição, escala ou movimento (ex.: xícara → prédio visto de cima) | forma legível 2–4 q de cada lado | sem alinhamento parece erro |
| Whip pan (chicote) | ligar lugares com energia | acelera 4–8 q, corta no borrão máximo, desacelera 4–8 q (ease-in cúbico / ease-out) | direção e velocidade dos dois planos precisam bater |
| Zoom-through | entrar num objeto e sair na cena seguinte | aproxima 6–12 q até ocluir, revela e desacelera 6–12 q | atravessar geometria (near-plane) |
| Wipe por objeto em 1º plano | algo da cena cobre a tela (poste, viga, pessoa) | oclusão 6–15 q | objeto sem motivo chama atenção |
| Máscara geométrica | troca de capítulo/insert | 6–15 q | enfeite sem função |
| Morph | duas formas com pontos correspondentes | 8–20 q | forma "derrete" |
| Smash cut | contraste brusco (calmo → caos) | corte seco após pausa | perde força se repetido |
| Flash | acento de impacto | pico 1–2 q | fotossensibilidade: 1 por vídeo no máximo |
| Glitch | quebra de realidade | 2–6 q | atrapalha texto/rosto |

## Movimentos de câmera (pontos de partida)
| Movimento | Comunica | Parâmetros |
|---|---|---|
| Tilt / grua vertical | altura, escala | tilt 20–45° ou grua 0,5–1,5 m em 48–72 q |
| Push-in | atenção, descoberta | avança 5–12 % da distância em 24–48 q, ease-in/out |
| Pull-back | revelar contexto/escala | recua 10–20 % em 36–72 q, desacelera no fim |
| Travelling lateral | paralaxe, acompanhar | 5–15 % da largura em 24–48 q |
| Órbita / arco | mudar a relação espacial | 15–45° em 48–96 q |
| Dolly zoom (Vertigo) | desorientação proposital (a virada) | dolly 5–10 % da distância com zoom que compensa |
| Câmera na mão | urgência | ±0,2–0,7° e 0,2–1 % do quadro, envelope curto |
| Subjetiva (POV) | alinhar o olhar com a ação | 24–48 q como insert |
| Lente | — | equivalente 35–50 mm (FOV vertical ~27–38° no 9:16) para médio/close; 24–28 mm (~46–53°) para escala |

## Impacto
- **Punch-in:** mola de 1 → 1,18 (zoom da câmera), com limite; usar na reação ou no número.
- **Tremor:** determinístico, `exp(−idade/τ)`, 2 senos de frequência fixa, deslocamento limitado; zera depois da
  janela (≈ 7 q, como na lei 7).
- **Freeze:** 4–8 q entre preparação e resultado. **Câmera lenta / speed ramp:** acelera no deslocamento,
  desacelera no ponto que informa.
- Aberração cromática e linhas de velocidade são acento, nunca tratamento contínuo.

## Receita (molde) de 60 s
0–3 s pergunta visual em andamento (push-in sutil) → 3–7 s situar com escala (tilt/grua) → 7–12 s plano médio do
mecanismo (segurar para ler) → 12–18 s diagrama em camadas (corte guiado pela fala) → 18–24 s vista de cima,
estados inicial e final (órbita curta ou whip motivado) → 24–31 s número com punch-in → 31–39 s o movimento
principal (speed ramp moderado) → 39–46 s detalhe (zoom-through só com continuidade) → 46–52 s comparação
antes/depois (corte simples, tempo de leitura) → 52–57 s recapitulação em 3 batidas (J/L cut) → 57–60 s fecho
com câmera quieta e pergunta.

## Referências de montagem (só o princípio, nunca a obra)
Kurzgesagt (progressão de escala guiada pela narração), The Infographics Show (máscaras geométricas como
transição), Real Engineering (órbita/aproximação revelando componentes), Animagraffs (vista explodida em ordem
causal e volta ao conjunto), The B1M (barras e grades legíveis), Mark Rober (replay da ação em velocidades
diferentes com seta), TED-Ed (metáfora visual, duplicação para escala).

## Transições temáticas de sobreposição (`video/src/lib/Transicoes.tsx`): **NÃO são o padrão**

**Decisão do dono (04/12/2026):** o canal mantém a linguagem dos vídeos de referência — um vídeo único e fluido,
câmera sempre em movimento, trocas de cenário limpas **dentro do mundo 3D** (atravessar uma nuvem/fumaça que existe
na cena, seguir o objeto em movimento, algo do cenário passando na frente da lente, corte no movimento, match cut).
As transições de sobreposição abaixo (cartelas que cobrem a tela) ficam só **para teste**, quando o dono pedir.
Os sons pares continuam úteis como som do evento real (passar por nuvem, fumaça, água…).

### Catálogo (só para teste)
Contam como "transição estilizada" na cota (2–4 por vídeo). Cobrem a tela no quadro do corte (n = 10 q de cada
lado) e revelam a cena seguinte; traço de desenho, sem flash. Demo: composição `TransicoesDemo`
(`out/transicoes-demo.mp4`). Som par na biblioteca, com o **pico alinhado ao corte** (t = corte − pico do som).

| Tipo | Para histórias de | Som (`public/sfx/…`) |
|---|---|---|
| `nuvem` | aviação, céu, voo, clima | `transicoes/trans-nuvem` |
| `fumaca` | guerra, explosão, incêndio, fábrica | `transicoes/trans-fumaca` |
| `planta` | obra, projeto, "como foi feito", arquiteto | `transicoes/trans-papel` |
| `warp` | espaço, foguete, salto no tempo | `transicoes/trans-warp` |
| `onda` | navio, mar, ponte sobre água, enchente | `transicoes/trans-agua` |
| `engrenagem` | máquinas, motores, invenções, fábrica | `transicoes/trans-engrenagem` |

Regra: uma família temática por vídeo (ex.: Semana da Guerra = `fumaca`), no máximo 2 tipos diferentes no mesmo
vídeo; nunca duas transições temáticas seguidas sem um corte seco entre elas.

## Plateia (sons em `public/sfx/plateia/`)
Para dar reação humana à história: `plateia-oooh` (revelação impressionante), `plateia-aaah` (susto/virada),
`plateia-risada`/`risadinha` (ironia do fecho), `palmas-*`/`plateia-comemora` (inauguração, sucesso, recorde),
`plateia-vaia` (plano absurdo), `plateia-tambor` (antes de um número), `plateia-tensao`/`silencio` (suspense).
Sempre por baixo da voz (alvo −28 a −24 LUFS) ou como destaque numa pausa; no máximo 2 reações de plateia por vídeo.
