# Decisões

| Data | Decisão | Motivo |
|---|---|---|
| 2026-12-16 | Barra Deck: Natal encerrado manualmente (prazo antecipado de 16/12 23h59 para 16/12 00h); faixa grande "Encomendas de Natal encerradas" no topo + pop-up de aviso (1x por visitante, chave `barradeck-aviso-natal`); Réveillon segue até 20/12 e já vem marcado no pedido | Pedido do usuário |
| 2026-12-11 | Barra Deck: site desativado; página de encomendas pausadas publicada no mesmo projeto Vercel (links e QR codes continuam abrindo algo útil). Deploy via token Vercel salvo em Network secrets (api.vercel.com), pois o login por link da CLI falhou com invalid_client | Pedido do usuário |
| 2026-11-19 | Barra Deck: GSAP 3.15 (local em assets/vendor, sem CDN) para 1) item voando ao carrinho 2) total animado 3) abertura do topo 5) cascata do cardápio. Lenis descartado (pouco ganho no celular, conflito com âncoras/gaveta) | Pedido do usuário |
| 2026-11-17 | Barra Deck: nº do pedido `BD-DDMM-HHMM-XX – Ocasião` (dia/mês e hora do envio + 2 dígitos aleatórios). Sem numeração sequencial (site sem banco de dados) | Pedido do usuário (opção 1) |
| 2026-11-17 | Barra Deck: pedidos de Natal (retirada 24/12, prazo 10/12) e Réveillon (retirada 31/12, prazo 20/12); mesmo cardápio e horário 10h–15h. Ocasião obrigatória no pedido; nº do pedido leva "– Natal"/"– Réveillon"; data some do pedido após o prazo | Pedido do usuário |
| 2026-11-17 | Barra Deck: fotos realistas geradas por IA (OpenAI gpt-image-2) para os 41 pratos sem foto real + 5 capas de categoria; fotos reais mantidas (pudim, cheesecake frutas vermelhas, pavê Oreo). Custo ≈ US$ 3,19 | Pedido do usuário; site já avisa "fotos meramente ilustrativas" |
| 2026-11-16 | Barra Deck: formulário espelha a comanda de papel (cliente, telefone, recebimento, data, horário, endereço em campos, ponto de referência); só nome e telefone obrigatórios; botão de envio verde WhatsApp #1A9E57 | Pedido do usuário (foto da comanda) |
| 2026-11-16 | Barra Deck: **seguir exatamente o PDF 2026** (`Ceia_de_Natal_2026_Barra_Deck.pdf`); principais SEM acompanhamento. Revertido o acréscimo do cardápio antigo | Usuário pediu explicitamente |
| 2026-11-16 | Barra Deck: nova copy ("O fogão é nosso. A noite é sua.", CTA "Montar minha ceia", fechamento "Sabor de casa, capricho de restaurante") + seção Dúvidas | Pesquisa de copy do usuário; só fatos confirmados (sem chefs, kits por pessoa, aquecimento) |
| 2026-11-16 | Barra Deck: acompanhamentos dos principais vindos do cardápio anterior (lombo, maminha, tender, bacalhaus, chester, pernil); preços/pesos/itens de 2026 mantidos | Pedido do usuário; o PDF 2026 dizia "sem acompanhamento" |
| 2026-11-16 | Barra Deck publicado via Vercel CLI (sem integração GitHub) | Conta Vercel sem conexão GitHub; login por autorização do usuário |
| 2026-11-16 | Barra Deck: site estático (HTML/CSS/JS, sem build) na Vercel | Página única; deploy e manutenção mais simples |
| 2026-11-16 | Barra Deck: pedido → WhatsApp (21) 98171-6022, sem pagamento; entrega/taxa sob consulta | Pedido do cliente |
| 2026-11-16 | Memória em `estudio-dev/memoria/` em vez do claude-mem | claude-mem guarda em `~/.claude-mem`, apagado ao fim da sessão na nuvem; exige conta |
| 2026-11-13 | Pesquisa de Reddit/X via prompts para o usuário colar fora | Reddit bloqueia o servidor (403) e a busca; chaves não cadastradas |
| 2026-11-13 | Skills de terceiros instaladas (ver `.claude/skills/TERCEIROS.md`) | Pedido do usuário |
| 2026-11-13 | Stack padrão: Astro (páginas/sites), Next.js + Supabase (apps), Expo (mobile) | Rápido, barato de hospedar, ecossistema maduro |
| 2026-11-13 | Estúdio Dev em branch separado `estudio-dev` | Pedido do usuário |

## 18/12/2026 — Barra Deck: acabamento premium (checklist de página de vendas)
- Aplicado: título do topo com máscara (linhas sobem do recorte), botões com mola + seta que recua/avança, alvos de toque 48 px, esqueleto com brilho nas fotos, zoom da foto do prato saindo do ponto do toque (fotos 640 agora publicadas), "Abrindo o WhatsApp…" no envio (abre na hora, sem atraso, para não cair no bloqueio de pop-up), pulso no total, FAQ abrindo com altura suave, categorias com encaixe e bordas esmaecidas no celular, revelar sem piscar acima da dobra + sequência de 70 ms, `utm_source` vai como "Origem" no fim da mensagem.
- Não aplicado (não cabe em pedido sem pagamento): caixa de preço/parcelas, checkout, pixel/API de conversões. Números que contam: sem número real útil.

## 18/12/2026 — Barra Deck: Réveillon prorrogado
- Prazo das encomendas de Réveillon passou de 20/12 para **26/12 às 23h59** (pedido do cliente). Retirada continua 31/12.

## 21/12/2026 — Barra Deck: produção do Natal
- 93 comandas (fotos no Drive) lidas e consolidadas. Planilha e PDF de produção em `estudio-dev/privado/barra-deck-natal-producao/` (fora do git: dados de clientes).
- Leitura de fotos de comanda: OCR com gpt-5.5 via proxy + checagem soma x total; diferenças nas entregas = taxa de entrega.

## 30/12/2026 — Barra Deck: site de eventos (pós-Réveillon)
- Preços das 10 propostas valem em 2027 **para eventos no clube**. Fora do clube: consultar no WhatsApp. Mínimo de 30 pessoas.
- Site mostra "a partir de" por pessoa e estimativa no simulador.
- Fotos reais do Drive usadas só em ângulos sem rosto reconhecível (sem autorização de imagem confirmada; nada de crianças).
