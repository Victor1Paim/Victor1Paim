#!/bin/bash
# Gera os quadros de uma história: scripts/gerar_quadros.sh historias/<pasta> [quadros...]
# Usa as fichas de personagens/ como referência (x=Xande, b=Bolota, l=Lua). 4 em paralelo.
cd "$(dirname "$0")/.." || exit 1
H=$1; shift
E=$(cat estilo.txt); S=../eagle-english/scripts/imagem_gemini.py
QS=${@:-$(python3 -c "import json;print(' '.join(json.load(open('$H/quadros.json'))))")}
mkdir -p $H/quadros
gera() {
  q=$1
  read -r chars desc < <(python3 -c "import json;c,d=json.load(open('$H/quadros.json'))['$q'];print(c or '-',d)")
  refs=""; nomes=""
  [[ $chars == *x* ]] && refs+="personagens/xande.png," && nomes+="XANDE the boy, "
  [[ $chars == *b* ]] && refs+="personagens/bolota.png," && nomes+="BOLOTA the baby dragon, "
  [[ $chars == *l* ]] && refs+="personagens/lua.png," && nomes+="LUA the Moon, "
  pre=""; [ -n "$refs" ] && pre="Use the attached reference sheets for ${nomes%, } and keep their designs exactly (same face, hair, colors, proportions, outfit). "
  args=(); [ -n "$refs" ] && args=(--ref "${refs%,}")
  echo "$pre Wide 16:9 storybook scene. $desc $E" > $H/quadros/$q.prompt.txt
  python3 $S "$(cat $H/quadros/$q.prompt.txt)" $H/quadros/$q.png --post $H --proporcao 16:9 "${args[@]}" 2>&1 | tail -1
}
export -f gera; export H E S
printf "%s\n" $QS | xargs -P 4 -I{} bash -c 'gera {}'
