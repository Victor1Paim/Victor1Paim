# Memória herdada do Estúdio Dev (branch estudio-dev, 24/12/2026)

# Aprendizados

- Narração Gemini TTS: gerar 2 tomadas por modelo e passar `scripts/checar_audio.py` (Whisper + silêncio digital + pausas). gemini-3.8-flash-tts às vezes lê a instrução de estilo em voz alta; 2.5-pro-preview-tts deu a tomada mais limpa. Sincronizar cenas pelos tempos das palavras.
- Narração com corte: transcrever com Whisper (tempos por palavra) + RMS/espectro para achar o trecho; o "s" final da TTS do outro chat (voz Gemini fenrir) veio separado por silêncio digital. Correção: mover o fragmento para junto da palavra e jogar o silêncio para depois, mantendo a duração e a sincronia.
- Fotos de pratos com IA: `impressos/gerar_fotos.py` (estilo único no prompt, 6 em paralelo, retry). Miniaturas 240px em `pratos/mini/`; originais 640px fora do deploy (`.vercelignore`). ~US$ 0,07 por imagem 1024² medium.
- Modo escuro forçado (Chrome/Samsung no Android) inverte cores de sites claros. Sites com identidade clara: `<meta name="color-scheme" content="only light">` + `color-scheme: only light` em `:root`/`html` + fundo explícito no `html`. Teste: Chromium com `--blink-settings=forceDarkModeEnabled=true`.
- Cache: nunca cache longo em JS/CSS sem versão. Barra Deck usa `?v=<hash>` no index.html + `max-age=0, must-revalidate` para css/js (vercel.json). Ao editar CSS/JS, atualizar o `?v=` (hash md5 de 8 caracteres).
- Quando o usuário manda um cardápio antigo, confirmar antes se é para misturar com o atual. A fonte da verdade do Barra Deck é o PDF 2026.
- Copy: nunca colocar escassez não confirmada ("se a produção esgotar") nem promessas operacionais (aquecer, travessa, chefs) sem o cliente confirmar.
- Remotion aqui: o Chrome do render não confia no certificado do proxy → fontes do Google falham. Baixar fontes para `public/` (script) e usar `@remotion/fonts`.
- Voz: OpenAI `gpt-4o-mini-tts` (proxy já tem a chave) + Whisper `verbose_json` com tempos por palavra para sincronizar cenas. Gemini só existe no `.env` do notebook (branch eagle-english).
- Fotos recortadas do PDF são de baixa resolução: em vídeo, usar dentro de moldura com fundo desfocado, nunca em tela cheia.
- Deploy na Vercel daqui: `npx vercel login` (link de autorização que o usuário abre) → `vercel link --yes --project <nome>` → `vercel deploy --prod --yes`. Conectar o GitHub falha se a conta Vercel não tiver login pelo GitHub; o deploy pela CLI funciona igual. Criar `.vercelignore` com `.env*` antes (o `link` cria `.env.local` com token).
- CSS: `.field { display: grid }` sobrescreve o atributo `hidden`; sempre incluir `[hidden] { display: none !important; }`.
- Scripts Python longos dentro de heredoc no Bash podem ser barrados pela checagem de segurança; salvar o script em arquivo e rodar.
- Cardápio em PDF achatado (uma imagem por página): recortar logo e fotos com PIL; fundo creme da logo removido por distância de cor.
- Detector do `impeccable` acusa "cream palette" e "serif itálico"; manter quando vêm da identidade do cliente.
- Checklist premium reaproveitável para sites de pedido: ver decisão de 18/12/2026 (Barra Deck). Nunca atrasar `window.open` (spinner antes de redirecionar) — navegadores bloqueiam pop-up fora do clique; mostrar o estado depois de abrir.
- Folhas de produção A4: tabela por praça com colunas de horário = paisagem; cartão por pedido (retirada/entrega) = retrato. Cada divisão começa em página própria. Nunca colocar valor em R$.
- Conferência de comandas em foto: ler tudo, validar preço × quantidade e somas, comparar com uma segunda leitura por código do pedido, procurar foto repetida por md5 e foto com dois pedidos. Contar pedidos, não fotos.
- PDF pelo Chromium: a borda direita de tabelas com 100% de largura sai cortada; dar 2 px de respiro na seção.
- Rotas de entrega: geocodificar só rua e número (Nominatim, sem nome de cliente), matriz de tempos no OSRM e limitar cada viagem por volume estimado de embalagens.

## 18/12/2026 — Barra Deck: acabamento premium (checklist de página de vendas)
- Aplicado: título do topo com máscara (linhas sobem do recorte), botões com mola + seta que recua/avança, alvos de toque 48 px, esqueleto com brilho nas fotos, zoom da foto do prato saindo do ponto do toque (fotos 640 agora publicadas), "Abrindo o WhatsApp…" no envio (abre na hora, sem atraso, para não cair no bloqueio de pop-up), pulso no total, FAQ abrindo com altura suave, categorias com encaixe e bordas esmaecidas no celular, revelar sem piscar acima da dobra + sequência de 70 ms, `utm_source` vai como "Origem" no fim da mensagem.
- Não aplicado (não cabe em pedido sem pagamento): caixa de preço/parcelas, checkout, pixel/API de conversões. Números que contam: sem número real útil.
