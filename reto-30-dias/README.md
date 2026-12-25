# Reto 30 Días en Casa (projeto LATAM) — iniciado 24/12/2026

Produto para mulheres da América Latina (espanhol), modelado do guia "Calistenia 30 Dias" (`referencias/calistenia-30-dias-pt.pdf`).
Independente do Halftone, Desvendando Ideias e Saúde Exterior. Decisões perguntadas uma de cada vez, nunca presumidas.

## Modelagem (do PDF → LATAM)
- Mantém: 3 níveis, 3 fases de 10 dias (2→3 voltas, 8→12 rep, 20→40 s), circuitos A/B/C de 5 estações, 15–30 min,
  17 exercícios com versão por nível, calendário, teste dia 1/dia 30, página de segurança e "não promete resultado".
- Muda: espanhol neutro; nome "Reto 30 Días en Casa"; ângulo de "año nuevo, nuevas actitudes" (constância, energia,
  sentir-se bem) em vez de "perder X kg"; sem antes/depois.
- Regras de anúncio (emagrecimento é categoria vigiada na Meta): nada de antes/depois, promessa de kg ou frase sobre o
  corpo de quem assiste; público 18+.

## Kiwify (loja do Victor)
- Área de membros: **Reto 30 Días en Casa** · club `2ae68c98-e3a1-4486-ba0b-f27b27ee6a8d` · turma "Grupo A" `201234f2-8d11-44b6-893f-57ed96d80b15`
- Curso `0530d7ae-ea10-4252-8572-22c2881f5a8d`: 6 módulos, 44 aulas em RASCUNHO (Empieza aquí · Fase 1 · Fase 2 · Fase 3 · Biblioteca de ejercicios · Seguimiento).
- Produto: `e3620890-fff1-11f1-86bb-9d0ea3d65bf3` · US$ 9,90 · idioma ES · garantia 7 dias · checkout https://pay.kiwify.com/KCsP4AT
- Bump Recetario 30 Días: produto `fb784340-fff1-11f1-8533-a3a4d6fd2e19` · US$ 6,90 (ES, 7 dias). Kiwify exige mínimo US$ 5,00 por produto.
- Bump Rutina Express 10 min: `12c93220-fff2-11f1-8853-970e0b62a5e0` · US$ 5,90 · link KDYorz8
- Bump Planner Imprimible: `138ca930-fff2-11f1-a2d8-7b71613b4382` · US$ 5,00 · link XhLh1v9 (Recetario: link AJIrAsM)
- 3 bumps ligados ao checkout do Reto (24/12): Recetario (1), Rutina Express (2), Planner (3).
- Upsell Reto 60 Días · Nivel 2: `5627bf50-fff2-11f1-8533-a3a4d6fd2e19` · US$ 14,90 · link HpL9xc2
- Downsell Reto 60 Días (PDF): `56e4f4d0-fff2-11f1-8853-970e0b62a5e0` · US$ 7,90 · link BzzcUhh
- O fluxo de upsell de 1 clique (mostrar depois da compra e o downsell se recusar) se configura no Dashboard da Kiwify; o conector não faz isso.
- Pendente: apagar os 2 módulos de exemplo da Kiwify ("Configurando as Aulas", "Organizando o Conteúdo"); escrever as aulas; produto/preço (decisão).

## Página de vendas (modelar)
- Usar a skill **dev-senior** (vinda do branch estudio-dev): HTML + Tailwind estático na Vercel, acabamento premium do Barra Deck (título com máscara, botões com mola, revelar sem piscar, FAQ suave, toque 48 px), visual Casa Activa (azul-marinho + laranja), Lighthouse ≥ 90.
- Modelar também a página de vendas para o público LATAM: espanhol neutro, preço na moeda escolhida, checkout Kiwify. Usar as skills pagina-de-vendas e criar-oferta quando chegar a hora.

## Ofertas extras (criar na Kiwify depois de preço/moeda)
Ideias para validar na decisão 3 (formato guia, sem promessa de kg):
- **Order bump 1:** "Recetario 30 Días" — comidas simples y rápidas para acompañar el reto (receta como comida para incluir na rotina, nunca "quema grasa").
- **Order bump 2:** "Rutina Express 10 min" — versão curta para os dias corridos.
- **Order bump 3:** "Planner imprimible" — calendário, lista de compras e checklist de água/sono.
- **Upsell:** "Reto 60 Días · Nivel 2" — continuação com fases 4 a 6 e variações.
- **Downsell:** o upsell em versão só PDF, mais barato.
- Checklist Kiwify: product_create (kind club, área 2ae68c98…) → bump_create ×2–3 → offer_create (upsell/downsell) → cupom de ano novo (ex. AÑONUEVO) → pixel Meta.

## Criativo da virada (prazo ~29/12)
Calendário 2026 → 2027 · tênis amarrado no escuro · porta abrindo · só a sombra correndo ao amanhecer ·
"Este año no empiezo el lunes. Empiezo hoy." Sem rosto, sem corpo.

## Decisões
| # | Decisão | Escolha |
|---|---|---|
| 1 | Idioma/mercado | ✅ Espanhol, LATAM (24/12/2026) |
| 2 | Moeda | ✅ USD para toda LATAM (24/12/2026) |
| 3 | Preço do principal | ✅ US$ 9,90 (24/12/2026); bumps ✅ US$ 6,90 · 5,90 · 5,00; upsell ✅ US$ 14,90 · downsell ✅ US$ 7,90 |
| 4 | Nome e marca | ✅ **Hoy Empiezo** (marca) · produto "Reto 30 Días · Hoy Empiezo"; visual: logo opção C "Atardecer" (degradê laranja #FF6A2B → rosa #FF2E63, roxo-escuro #2D1457, fonte Archivo Black) — `marca/logo-oficial-*.png`; escolhido por Claude a pedido do usuário (25/12/2026) |
| 5 | Plataforma de venda | ✅ Hotmart (pagamentos locais LATAM), configurada pelo usuário via Claude do Chrome; Kiwify fica de reserva (25/12/2026) |
| 6 | @ do Instagram | ⬜ (sugestão @hoyempiezo.reto; conferir se está livre) |

## Referência "vitrine" (24/12) — `referencias/vitrine/`
- Já existe versão em espanhol do guia ("Reto de Calistenia 30 Días", marca **Casa Activa**, azul-marinho + laranja, capa com mulher fazendo prancha, mockup tablet+celular+fichas, selo "Sin equipo", faixa "30 días · 17 ejercicios ilustrados · 3 niveles").
- Copy pronta em espanhol: título SEO, 13 etiquetas, descrição "qué incluye", aviso de saúde. Reaproveitar na página de vendas e nas aulas.
- Ideia nova: **pacote com 5 guias de treino em casa** (sugestão USD 24,90) → candidato a upsell ou a order bump "lleva los 5".
- Pendente: confirmar se o PDF em espanhol existe (se sim, vira a entrega principal e economiza a tradução); decidir nome/marca (Casa Activa?).

## Produtos extras (PDFs, 25/12) — `produtos/`
- planner-imprimible-30-dias.pdf (9 p.) · rutina-express-10-min.pdf (6 p.) · recetario-30-dias.pdf (8 p., 15 receitas) · reto-60-dias-nivel-2.pdf (9 p.)
- Gerados por `base.py` + um script por produto (HTML → PDF, visual Casa Activa). Para editar: mudar o .py e rodar de novo.
- Pendente: anexar cada PDF na entrega do produto na Kiwify (painel) · diferenciar upsell (Reto 60 completo, ex.: área de membros/vídeos) do downsell (só PDF).
