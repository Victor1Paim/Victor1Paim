# Barra Deck · Eventos

Página de buffet e eventos com 10 cardápios e simulador (pedido vai para o WhatsApp). Estático, sem build.

- Rodar: `python3 -m http.server` nesta pasta.
- Cardápios e preços: `assets/js/dados.js` (preços valem para eventos no clube; fora, sob consulta; mínimo de 30 pessoas).
- Publicar teste: `vercel deploy` no projeto `barra-deck-eventos`. Não publicar em `barradeck.vercel.app` sem ok do cliente.
- Antes de ir ao ar: tirar o `noindex` do `index.html`.
- Fotos de `assets/img/eventos` são reais; as de `cardapios` são ilustrativas (`ferramentas/gerar_fotos.py`), menos `coquetel` e `mar`.
