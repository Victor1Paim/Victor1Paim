#!/usr/bin/env python3
"""CTA da legenda (05/12: curto e sempre pro link da bio = quiz; antes: pedido de comentário com palavra-chave). Cada palavra pedida bate com uma palavra-chave do robô
(scripts/respostas_instagram.json), que responde no direct. Sem público específico (mãe, viagem…) por enquanto: pedido do usuário.
Uso: python3 scripts/cta_comentario.py AAAA-MM-DD <09h|12h|19h>   → imprime a linha da legenda e a palavra pedida.
No código: from cta_comentario import escolher; linha, palavra = escolher("2026-12-04", "12h")
"""
import sys
from datetime import date

VARIACOES = [   # 05/12 (pedido do usuário): CTA CURTO, sempre pro LINK DA BIO (quiz). Sem "comenta X que te mando no direct".
    ("BIO", "🎯 Descubra onde você trava no inglês: teste de 1 minuto no link da bio!"),
    ("BIO", "👉 Faz o teste rápido no link da bio e descobre o jeito mais fácil pra você."),
    ("BIO", "📲 Teste de 1 minuto pra destravar seu inglês: link na bio!"),
]
SLOTS = {"09h": 0, "12h": 2, "19h": 4}   # deslocamentos diferentes: os 3 posts do dia nunca pedem a mesma palavra


def escolher(data, slot):
    n = date.fromisoformat(data).toordinal()
    palavra, linha = VARIACOES[(n + SLOTS.get(slot, 0)) % len(VARIACOES)]
    return linha, palavra


if __name__ == "__main__":
    linha, palavra = escolher(sys.argv[1], sys.argv[2])
    print(linha)
    print("palavra:", palavra)
