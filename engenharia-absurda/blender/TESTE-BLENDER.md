# Teste do Blender: modelar no Blender, renderizar no nosso pipeline

Objetivo (decisão de 04–05/12/2026): avaliar o modelo híbrido. Modelamos e simulamos no **Blender** (no computador do
dono, GalaxyBook4) e exportamos para o pipeline Remotion + three.js (`engenharia-absurda/video/`), que já tem o
visual do canal calibrado (contorno de nanquim, sombra em dois tons). O render final continua no pipeline.

## Para a sessão do Claude Code no computador do dono
1. Confirme o Blender: `blender --version` (no Windows, se não estiver no PATH:
   `"C:\Program Files\Blender Foundation\Blender <versão>\blender.exe" --version`).
2. Leia a skill `biblia-historia-absurda` (`.claude/skills/biblia-historia-absurda/SKILL.md`) e o roteiro
   `engenharia-absurda/roteiros/005-bc-fortaleza.md`.
3. **Peça do teste: o túnel do Banco Central**, um trecho de 12 m modelado por script Python do Blender
   (`blender --background --python engenharia-absurda/blender/tunel.py`):
   - seção de ~1,8 m de altura × 1,9 m de largura, paredes de terra irregulares (displacement suave, não liso);
   - quadros de escora de madeira a cada 1,6 m (dois esteios + viga, tábuas com bordas chanfradas);
   - fio elétrico com lâmpadas a cada 4 m; um ar-condicionado de janela numa parede; pedrinhas no chão;
   - escala em metros, eixo +X ao longo do túnel, origem no começo do trecho.
4. **Exporte em glTF binário** (`engenharia-absurda/video/public/modelos/tunel.glb`), com:
   - materiais simples (cor base + textura difusa), sem nós complexos: o pipeline aplica o próprio sombreamento;
   - normais corretas, sem faces duplicadas/coplanares (bíblia: nada de z-fighting), malha < 200 mil triângulos.
5. Renderize também 1 imagem de comparação no Blender (Eevee, 1080×1920, câmera dentro do túnel olhando ao longo do
   eixo) em `engenharia-absurda/blender/tunel-blender.png`.
6. `git add` + commit + `git push origin claude/friendly-faraday-axanna`. A sessão na nuvem importa o `.glb` no
   pipeline e compara lado a lado com o túnel atual (feito por código).

## Critérios da comparação
Legibilidade no celular, textura da terra e da madeira, contorno de nanquim funcionando nas bordas, tempo de render
por quadro no pipeline (não pode subir mais que ~20 %), e o quanto o modelo ajuda as próximas cenas.

## Resultado (05/12/2026)
- Modelo `tunel.glb` (32 mil triângulos, 10 materiais, 3 texturas) gerado por `tunel.py` no Blender 5.3 do dono.
- Importado no pipeline (`World.usarTunelGlb`, prop `{"tunelGlb": true}` na série BC): materiais convertidos para o
  sombreamento de dois tons; o contorno do InkPass funciona nas bordas do modelo.
- **Ganho visual claro** (madeira chanfrada com veio, cascalho, teto de tábuas, ar-condicionado modelado) e **tempo de
  render igual** (~14–17 s por quadro em meia escala, nos dois).
- Recomendação: modelo híbrido — peças complexas e cenários "herói" no Blender (glTF), render final no pipeline.
