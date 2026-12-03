#!/usr/bin/env python3
"""Variações do pedido de comentário nas legendas (03/12). Cada palavra pedida bate com uma palavra-chave do robô
(scripts/respostas_instagram.json), que responde no direct. Sem público específico (mãe, viagem…) por enquanto: pedido do usuário.
Uso: python3 scripts/cta_comentario.py AAAA-MM-DD <09h|12h|19h>   → imprime a linha da legenda e a palavra pedida.
No código: from cta_comentario import escolher; linha, palavra = escolher("2026-12-04", "12h")
"""
import sys
from datetime import date

VARIACOES = [
    ("APRENDER", "Comenta \"APRENDER\" que eu te mando no direct o teste de 1 minuto pra destravar seu inglês 📩"),
    ("QUERO", "Comenta \"QUERO\" e eu te mando no direct onde você trava no inglês 📩"),
    ("TESTE", "Comenta \"TESTE\" pra receber no direct o teste rápido de 1 minuto 📩"),
    ("LINK", "Quer o link do teste? Comenta \"LINK\" que eu te mando no direct 📩"),
    ("EU QUERO", "Comenta \"EU QUERO\" que eu te envio no direct o caminho pra destravar seu inglês 📩"),
    ("CURSO", "Curtiu o jeito de aprender? Comenta \"CURSO\" que eu te explico no direct como funciona 📩"),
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
