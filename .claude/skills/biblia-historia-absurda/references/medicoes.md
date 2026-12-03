# Medições brutas dos 3 reels de referência

Medido em 03/12/2026 sobre os MP4 (720×1280, 30 fps). Script: análise por quadro a 180×320 (diferença média entre quadros, luma, saturação, % de pixels quase pretos), cortes por histograma de cor, paleta por k-means (12 cores).

| Vídeo | Cortes | Plano médio | Movimento mediano / p90 (dif. média por quadro) | Quadros parados | Luma mediana | Saturação mediana | Tinta (% pixels < 8 % luma) |
|---|---|---|---|---|---|---|---|
| V1 ouriço (64,2 s) | 4 | 12.8 s (máx 43.4) | 0.031 / 0.0778 | 1 | 0.49 | 0.304 | 0.33 % |
| V2 cavalo (53,4 s) | 16 | 3.1 s (máx 15.2) | 0.0266 / 0.0554 | 50 | 0.507 | 0.581 | 0.41 % |
| V3 cruzamento (59,6 s) | 6 | 8.5 s (máx 13.7) | 0.0429 / 0.0818 | 3 | 0.485 | 0.424 | 0.33 % |

**Leitura:** a imagem está sempre em movimento (só 1–50 quadros parados em ~1800); trocas de plano são quase todas por deslize/dissolvência (4–16 cortes duros por vídeo); a tinta ocupa ~0,3–0,4 % da tela (linhas finas, não manchas pretas); luma ~0,5 e saturação 0,3–0,58 (V2 areia/dourado é o mais saturado).

Loudness integrado: −14,1 / −14,2 / −14,2 LUFS.

Tempos de corte (s):
- V1 ouriço (64,2 s): 43.43, 43.73, 48.33, 48.63
- V2 cavalo (53,4 s): 0.4, 1.83, 3.07, 4.7, 12.47, 15.23, 30.47, 31.8, 38.27, 41.3, 41.93, 42.23, 44.4, 46.4, 50.27, 52.8
- V3 cruzamento (59,6 s): 5.63, 18.4, 29.1, 33.47, 45.37, 45.83

Paletas medidas: ver `desvendando-ideias/biblioteca/paletas.png` (faixas inferiores) e `REFERENCIA` em `src/lib/paletas.ts`.
