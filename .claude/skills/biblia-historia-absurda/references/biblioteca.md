# Biblioteca visual

Fichas geradas do próprio código — se o desenho mudar, rode de novo e elas mudam junto:
```bash
cd engenharia-absurda/video && npm run biblioteca   # salva em engenharia-absurda/biblioteca/*.png
```

| Ficha | Conteúdo | Fonte no código |
|---|---|---|
| `elenco.png` | elenco do canal (Vasa 1628 + cidadãos e criança) | `ELENCO` em `src/lib/elenco.ts` |
| `expressoes.png` | 16 expressões com quando usar | `EXPRESSOES` + `FACE` em `src/lib/toon.ts` |
| `transicoes.png` | 4 sequências de troca de expressão com quadros | `TRANSICOES` |
| `ciclos.png` | andar de lado e de frente (8 fases) e piscada (4 q) | `bodySide`/`bodyFront` |
| `paletas.png` | paletas nomeadas + paletas medidas da referência | `src/lib/paletas.ts` |
| `curvas.png` | 17 curvas de movimento (velocidade, valor, espaçamento) | `src/lib/curvas.ts` |

## Como usar (para a IA e para a equipe)
- **Antes de desenhar uma cena:** abrir `elenco.png` e `paletas.png`; usar só personagens e cores de lá.
- **Personagem novo:** acrescentar em `ELENCO` (um acessório que distinga a silhueta) e rodar a biblioteca.
- **Expressão nova:** acrescentar em `FACE` (toon.ts) e em `EXPRESSOES`; conferir na ficha.
- **Chapéus disponíveis:** `shako`, `shako_tall`, `cap`, `hair`, `tophat`, `bonnet`, `felt` (feltro aba larga,
  séc. XVII), `knit` (gorro de lã), `crown` (coroa).
- **Expressões:** neutral, smile, smile_closed, grin, laugh, smug, stern, suspicious, angry, nervous, shock, sad,
  pained, dazed, relief, relief_open, whistle, lick.
