import json,urllib.request,concurrent.futures as cf
dados={f"V{v}":json.load(open(f"resumo_v{v}.json")) for v in (1,2,3)}
met=json.load(open("metricas.json")); cortes={v:json.load(open(f"cortes_v{v}.json")) for v in (1,2,3)}
ctx=json.dumps({"analise_quadro_a_quadro":dados,"metricas_medidas":met,"cortes":cortes},ensure_ascii=False)
TEMAS={
 "personagens":"ANATOMIA E DESIGN DE PERSONAGENS: proporções (altura em cabeças), formato de cabeça, tronco, membros, mãos, pés, contorno (cor/espessura, variação), como roupas e acessórios distinguem papéis, catálogo de todos os personagens vistos com descrição reutilizável e cores hex, regras para criar personagens novos no mesmo estilo.",
 "expressoes":"EXPRESSÕES E TRANSIÇÕES: catálogo de cada expressão vista (desenho exato de olhos, sobrancelhas, boca), em que momento narrativo aparece, como uma expressão muda para outra (quantos quadros, se há piscada, antecipação, troca seca), piscadas, fala/boca, acting de corpo que acompanha.",
 "movimento":"MOVIMENTO: de personagens (caminhada, corrida, gestos, reações, impactos, squash, tremores, timing em quadros) e de CÂMERA (tipos de movimento, velocidade, easing, duração, cortes x deslizes, roll, push-in, órbita, troca de plano por movimento, profundidade de campo).",
 "cenarios":"CENÁRIOS, OBJETOS E TEXTURAS: tipos de ambiente, arquitetura, vegetação, chão, céu, água, objetos de cena; como as texturas são pintadas (madeira, tijolo, grama, metal, tecido, areia), nível de detalhe, contorno no cenário, profundidade e névoa, como valorizar textura em cada plano.",
 "cores_luz":"CORES E LUZ: paletas por vídeo e por momento, hora do dia, direção do sol, sombras (cor), luz de recorte, saturação, contraste, como a cor marca passagem de tempo ou emoção, regras práticas com hex.",
 "encenacao":"ENCENAÇÃO, SINCRONIA E EFEITOS: como cada parte da narração vira imagem (gancho, contexto, cético, escalada, analogia, virada, fecho), tempo entre palavra e reação, legendas (posição, fonte, tamanho, ritmo), insertos (raio-X, corte transversal, mapa, maquete), linhas de som/partículas/flashes, transições entre cenas, abertura e final.",
}
import os,time,urllib.error
def call(tema,desc):
    if os.path.exists(f"sec_{tema}.md"): return tema
    prompt=f"""Você escreve a BÍBLIA DE PRODUÇÃO de um canal brasileiro que vai produzir vídeos verticais de ~60 s no estilo analisado abaixo (personagens 2D com contorno preto em mundo 3D colorido). Use os dados quadro a quadro de 3 vídeos de referência (V1 ouriço tcheco, V2 cavalo de pau, V3 cruzamento sem semáforo) e as métricas medidas.
TEMA DESTA SEÇÃO: {desc}
Regras: português do Brasil; Markdown; seja concreto e mensurável (quadros a 30 fps, proporções, hex, %); separe "o que a referência faz" (com exemplos citando V1/V2/V3 e tempos) de "regra para nós" (imperativa, aplicável num motor three.js/Remotion); nada genérico; não invente o que os dados não mostram; não cite o nome do canal de referência. Máximo ~1400 palavras.
DADOS:
{ctx}"""
    body=json.dumps({"model":"gpt-5.5","messages":[{"role":"user","content":prompt}]}).encode()
    r=urllib.request.Request("https://api.openai.com/v1/chat/completions",body,{"Content-Type":"application/json","Authorization":"Bearer "+os.environ.get("OPENAI_API_KEY","x")})
    for k in range(8):
        try: d=json.load(urllib.request.urlopen(r,timeout=900)); break
        except urllib.error.HTTPError as e:
            if e.code!=429: raise
            print("429, esperando",flush=True); time.sleep(40+20*k)
    open(f"sec_{tema}.md","w").write(d["choices"][0]["message"]["content"]); return tema
with cf.ThreadPoolExecutor(1) as ex:
    for t in ex.map(lambda kv:call(*kv),TEMAS.items()): print("ok",t,flush=True)
