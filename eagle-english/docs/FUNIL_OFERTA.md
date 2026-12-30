# Funil do infoproduto (reorganização iniciada em 03/12)

Hoje: 2 produtos soltos na Kiwify — Bagagem de Mão (2 itens) e Primeira Classe (11 itens, tudo junto).
Ideia: dividir o que já temos em degraus, cada um resolvendo uma coisa. Preços: decisão do usuário.

| Degrau | Produto | O que entra | Status |
|---|---|---|---|
| Downsell (recusou o central) | **Bagagem de Mão** | Eagle 350 Mapas Visuais + 500 Frases para o Dia a Dia | pronto |
| **Central** | **Primeira Classe** | 10 aulas gravadas · Eagle 350 Mapas · Guia de 21 Dias · Cards de Gramática · 100 Combinações de Verbos · 500 Frases · Caderno de Exercícios | pronto (só reorganizar) |
| Order bump (no checkout) | **Kit Viagem** | Cola de Viagem · Checklist Antes de Embarcar · Mapas Mentais (aeroporto, hotel…) · 100 áudios das frases de viagem | pronto (sai do central) |
| **Upsell 1** (pós-compra) | **Eagle Fé — Inglês para Cristãos** | ver abaixo | a produzir |
| Upsell 2 (depois) | Trilha por nível (mapas com áudio A1→B1) | modelo do anúncio de referência (CLAUDE.md, 03/12) | ideia |

## Eagle Fé — Inglês para Cristãos (rascunho do conteúdo)
Tudo no padrão da casa: frase curta, pronúncia escrita, tradução, áudio (Gemini Achird).
1. **Guia de Orações em Inglês** — Pai Nosso, Salmo 23, oração antes da refeição, bênção, oração da manhã/noite.
2. **30 versículos para guardar no coração** — versão **KJV ou WEB (domínio público)**; NIV/ESV/NVI têm direitos.
3. **Mapas da fé** — "No culto", "Na célula / estudo bíblico", "Viagem missionária e acampamento", "Contando seu testemunho".
4. **Devocional de 21 dias em inglês A1** — 1 versículo + 3 frases + 1 oração curta por dia.
5. **Hinos de domínio público** com pronúncia — Amazing Grace, Holy Holy Holy (nada de louvor moderno com direitos).
6. Áudio de tudo (MP3) para ouvir e repetir.

Cuidados: tom respeitoso, sem denominação específica, sem promessa espiritual ("vai abençoar sua vida financeira" etc.),
sem prometer fluência. Conferir cada versículo palavra por palavra com a fonte.

## Próximos passos
1. Usuário aprova a estrutura e os nomes.
2. Produzir o Eagle Fé (PDFs + áudios) na pasta privada do estúdio (repo público não recebe material do produto).
3. Montar na Kiwify: central + order bump + upsell + downsell; ajustar `pagina/oferta.html`, `config.js`,
   `respostas_instagram.json` (preço/curso) e as linhas pc_* da bíblia.

## PRODUTOS CRIADOS NA CAKTO (04/12/2026, via MCP, aprovado pelo usuário)

| Papel | Produto | Preço | short_id | Oferta | Checkout |
|---|---|---|---|---|---|
| Central | Eagle Primeira Classe | R$ 29,90 | TUd9VhT | kaye7ja | pay.cakto.com.br/kaye7ja |
| Order bump | Kit Viagem Eagle | R$ 14,90 | ATayLhu | 32cdxtt | pay.cakto.com.br/32cdxtt |
| Upsell | Eagle Fé (upsell) — renomeado 04/12; oferta continua "Eagle Fé: Inglês para Cristãos" | R$ 27,90 | 4ib2si5 | io4msai | pay.cakto.com.br/io4msai |
| Downsell | Eagle Fé Essencial | R$ 12,90 | 4yaB3FY | 3c4yx5t | pay.cakto.com.br/3c4yx5t |
| Entrada | Eagle Bagagem de Mão | R$ 19,90 | AGofJjm | sopjrwp | pay.cakto.com.br/sopjrwp |
| Tráfego pago direto | Eagle Fé: Inglês para Cristãos (direto) | R$ 37,00 | AR3223w | kmeuw43 | pay.cakto.com.br/kmeuw43 |

- Order bump ligado: Kit Viagem no checkout da Primeira Classe (bump 6on6UXc, "Sim, quero o Kit Viagem").
- Eagle Fé (direto) para anúncio (04/12, pedido do usuário): mesmo conteúdo do Eagle Fé completo, R$ 37 (o upsell de R$ 27,90 continua sendo
  o "desconto" de quem já comprou). Bump Kit Viagem (AXbF8PS). Upsell pós-compra = Primeira Classe (configurar no painel).
- A API devolveu os 5 como "active" (mesmo pedindo waiting_config) e SEM entrega de conteúdo: subir o material no painel antes de divulgar.
- Falta no painel: entrega (área de membros/arquivos) de cada produto; aba Upsell/Downsell da Primeira Classe → página de upsell (Eagle Fé)
  com o botão do "Gerador de Upsell"; recusou → página de downsell (Eagle Fé Essencial).
- Falta produzir o material do Eagle Fé (pasta privada do estúdio, versículos só KJV/WEB conferidos palavra por palavra).
- Os links pay.cakto.com.br/<oferta> seguem o padrão da Cakto; conferir no painel antes de usar na página.

## MAPA DO FUNIL (04/12, aprovado)
- Primeira Classe (R$ 29,90): bump Kit Viagem ✅ · upsell Eagle Fé (upsell) R$ 27,90 · downsell Eagle Fé Essencial R$ 12,90.
- Eagle Fé direto (R$ 37, anúncio): bump Kit Viagem ✅ · upsell Primeira Classe · downsell Bagagem de Mão.
- Bagagem de Mão (R$ 19,90, à vista): bump Kit Viagem ✅ (953XmGT) · sem upsell (repetiria material).
- Kit Viagem, Eagle Fé (upsell) e Essencial: nunca divulgar link, só dentro do funil.
- Páginas de upsell/downsell (4) a montar no Vercel; parcelamento máx. 3x (Primeira Classe e Fé direto).
- **05/12:** preços trocados a pedido do usuário: Kit Viagem R$ 9,90 → R$ 14,90; Bagagem de Mão R$ 14,90 → R$ 19,90 (à vista, sem 3x).

## ÁREAS DE MEMBROS (05/12/2026, via API, aprovado pelo usuário)
Entrega "Cakto Members V3" ativada pelo usuário nos 6 produtos. Áreas criadas (publicadas, vazias); seções/módulos/aulas em RASCUNHO.
Arquivos (PDF, ZIP, vídeo) o usuário anexa pelo painel (API não faz upload).

| Produto | Área | Conteúdo criado |
|---|---|---|
| Primeira Classe | 52a1433e-4910-481e-a4db-8d1aa3e51dfd | e-books "Materiais de apoio" (7 PDFs, no topo) · curso "Aulas em vídeo": módulo Aulas (01–10, vídeo) |
| Kit Viagem | 64c88252-dfe8-4875-9f46-a9b1cc6a5fe1 | e-books "Materiais de viagem" · curso "Áudios das frases" → 1 aula "Baixe os 100 áudios" (6 ZIPs como arquivos) |
| Bagagem de Mão | 145523bb-99b0-4c68-b396-8860dcaa5765 | e-books "Eagle Bagagem de Mão" |
| Eagle Fé (upsell) | 57a54b30-93c4-4dd4-9829-59438bc0105c | e-books "Materiais" · curso "Áudios" → 1 aula "Baixe os áudios" (ZIPs quando prontos) |
| Eagle Fé Essencial | 7879fac1-3637-4cce-92a3-22deb5a00480 | e-books "Eagle Fé Essencial" |
| Eagle Fé (direto) | c6f06b38-e489-4e27-95b5-439265963b81 | igual ao upsell |

Regra (05/12, pedido do usuário): aula na Cakto = só vídeo. PDF vai em seção de e-book; ZIP de áudio vai como arquivo de UMA aula "Baixe os áudios".
Nomes (05/12, aprovado): áreas renomeadas para o nome do produto, com texto de apresentação; seções de e-book do Bagagem, Fé (upsell e direto) e Essencial = "Materiais"; seções de áudio do Fé = "Áudios". E-book só se cria no painel (capa 400x600 + PDF obrigatórios; a API não cria nem renomeia e-book).
Publicado (05/12, ~01h, aprovado): PC (7 e-books + 10 aulas com vídeo), Kit (3 e-books + aula com 6 ZIPs), Bagagem (2), Essencial (2), seção de e-books do Fé upsell e direto (5 cada, ordem 30 Versículos → Orações → Devocional → Mapas → Hinos). Pendente: seção "Áudios" do Fé (upsell e direto) em rascunho até os ZIPs ficarem prontos. Capas dos e-books: uma por e-book (gemini-2.5-flash-image, US$ 0,58).
- **Nomes para o cliente (05/12, aprovados, expressões bíblicas):** R$ 37 direto `201609ec` = "Eagle Fé: Palavra Viva" (Hb 4:12) · R$ 27,90 upsell `ee1c835a` = "Eagle Fé: Luz para o Caminho" (Sl 119:105) · R$ 12,90 Essencial `ce7b1687` = "Eagle Fé: Semente de Mostarda" (Mt 17:20). Sem "(upsell)"/"(direto)". Áreas de membros mantêm o nome antigo. Falta renomear as ofertas `kmeuw43`, `io4msai` e `3c4yx5t` no painel (a API não edita oferta). Evitar "Pão Diário" (marca de ministério).
- **Ofertas renomeadas (05/12, Chrome, conferido pela API):** kmeuw43 = Eagle Fé: Palavra Viva · io4msai = Eagle Fé: Luz para o Caminho · 3c4yx5t = Eagle Fé: Semente de Mostarda. Links reais do checkout no painel: pay.cakto.com.br/kmeuw43_1414089 · io4msai_1413927 · 3c4yx5t_1413928 (usar estes nas páginas).

- **05/12 — Parcelamento:** Parcelamento Inteligente DESLIGADO (checkout e Recuperação) no PC e no Palavra Viva, porque a taxa 4,99% + R$2,49 cai em cada parcela e quem paga é o vendedor. Vale o parcelamento comum do cartão (até 5x no PC, até 6x no Palavra Viva), com **juros pagos pelo cliente**. Nunca escrever "sem juros" em CTA, criativo ou página. Texto: "parcela em até 5x no cartão" / "10% OFF no Pix".
- **05/12 — Painel (Chrome, conferido):** Pix 10% em PC (R$ 26,91), Palavra Viva (R$ 33,30) e Bagagem (R$ 17,91). Cartão (juros do cliente): PC até 5x de R$ 6,88 (R$ 34,40), Palavra Viva até 6x de R$ 7,16 (R$ 42,96), Bagagem 1x. Kit Viagem em Idiomas; checkout pay.cakto.com.br/32cdxtt_1413926. Pós-compra: PC → /up-luz, Palavra Viva → /up-pc, Bagagem → /obrigado. Links de página de vendas cadastrados (Ver Links). Upsell no cartão 1x. Pendente: colar os 4 códigos do Gerador de Upsell nas páginas e o pixel 2778028599303901 + token CAPI nos 6 produtos.
- **Texto de anúncio com preço:** "R$ 29,90 ou até 5x de R$ 6,88 no cartão · 10% OFF no Pix (R$ 26,91)"; nunca "sem juros".

## 05/12 — Quiz do Eagle Fé (`/fe-teste`)
- https://eagle-viagem.vercel.app/fe-teste — 6 perguntas (o que move · devocional · nível · o que segura · minutos · momento sonhado),
  resultado com perfil + versículo KJV do perfil (pronúncia + tradução nossa) + "imagina" → Palavra Viva (R$ 37, até 6x, 10% OFF Pix)
  e, como opção menor, Semente de Mostarda (R$ 12,90, checkout do downsell). Pixel: Lead `quiz_fe`. Link também no topo de /fe.
- Copy quente pela fé, mas sem prometer bênção/cura/prosperidade pela compra, sem número/depoimento inventado e sem urgência falsa.
- Uso: anúncio de público cristão e link de stories/direct com UTM (`?utm_source=instagram&utm_medium=stories&utm_campaign=quiz_fe`).
