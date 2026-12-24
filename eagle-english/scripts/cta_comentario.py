#!/usr/bin/env python3
"""CTA da legenda (05/12 noite, pedido do usuário): SÓ DUAS palavras-chave.
  INGLÊS   = padrão (todo post)       · APRENDER = aulas (Aula do verbo)
Combina com o clipe do fim dos vídeos (assets/cta_produto/cta_comenta_ingles.mp4 / cta_comenta_aprender.mp4)
e com o robô (scripts/respostas_instagram.json, regra "aprender" pega "ingl" e "aprender"), que manda o teste no direct.
Uso: python3 scripts/cta_comentario.py AAAA-MM-DD <slot> [aula]  → imprime a linha da legenda e a palavra.
"""
import sys

LINHAS = {
    "INGLÊS": '💬 Quer aprender inglês? Comenta "INGLÊS" aqui embaixo que eu te mando no direct o link pra destravar!',
    "APRENDER": '💬 Quer aprender inglês do jeito fácil? Comenta "APRENDER" aqui embaixo que eu te mando no direct!',
}


def escolher(data=None, slot=None, aula=False):
    palavra = "APRENDER" if aula else "INGLÊS"
    return LINHAS[palavra], palavra


if __name__ == "__main__":
    linha, palavra = escolher(aula="aula" in sys.argv[3:])
    print(linha)
    print("palavra:", palavra)
