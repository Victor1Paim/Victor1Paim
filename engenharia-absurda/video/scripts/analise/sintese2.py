import json,os,time,urllib.request,urllib.error
sub=json.load(open("sub.json")); met=json.load(open("metricas.json"))
cortes={v:json.load(open(f"cortes_v{v}.json")) for v in (1,2,3)}
fala={v:" ".join(f"{w['word']}@{w['start']:.1f}" for w in json.load(open(f"../drive/w{v}.json"))["words"]) for v in (1,2,3)}
NOME={"1":"V1 ouriço tcheco","2":"V2 cavalo de pau","3":"V3 cruzamento sem semáforo"}
TEMAS={
 "personagens":("ANATOMIA E DESIGN DE PERSONAGENS: proporções, cabeça, tronco, membros, mãos, pés, contorno, roupas/acessórios que distinguem papéis, catálogo de personagens com cores hex, regras para criar novos.", lambda v:{"personagens":sub[v]["pers"]}),
 "expressoes":("EXPRESSÕES E TRANSIÇÕES: catálogo de expressões (olhos, sobrancelhas, boca), momento narrativo, como mudam (quadros, piscada, antecipação), acting de corpo.", lambda v:{"linha_do_tempo":sub[v]["exprs"][::2],"transicoes":[b["transicoes_de_expressao"] for b in sub[v]["blk"]]}),
 "movimento":("MOVIMENTO de personagens (caminhada, corrida, gestos, reações, impactos, timing) e de CÂMERA (tipos, velocidade, easing, duração, cortes x deslizes, roll, push-in, profundidade de campo).", lambda v:{"camera_por_quadro":sub[v]["cam"][::2],"movimento":[b["movimento"] for b in sub[v]["blk"]],"metricas":met[v],"cortes":cortes[int(v)]}),
 "cenarios":("CENÁRIOS, OBJETOS E TEXTURAS: ambientes, arquitetura, vegetação, chão, céu, água, objetos; como texturas são pintadas e detalhadas; contorno no cenário; profundidade/névoa; como valorizar textura.", lambda v:{"cenarios":sub[v]["cen"],"tecnicas":[b["tecnicas"] for b in sub[v]["blk"]]}),
 "cores_luz":("CORES E LUZ: paletas por momento, hora do dia, sol, cor das sombras, recorte, saturação, contraste, cor como tempo/emoção, regras com hex.", lambda v:{"luz":sub[v]["luz"],"paleta_medida":met[v]["palette"],"luma":met[v]["luma_median"],"sat":met[v]["sat_median"]}),
 "encenacao":("ENCENAÇÃO, SINCRONIA E EFEITOS: narração → imagem (gancho, contexto, cético, escalada, analogia, virada, fecho), tempo palavra→reação, legendas, insertos (raio-X, corte, mapa, maquete), partículas/flashes, transições, abertura e final.", lambda v:{"fala_com_tempos":fala[int(v)],"efeitos":sub[v]["efe"],"sincronia":[b["sincronia_fala_imagem"] for b in sub[v]["blk"]],"tecnicas":[b["tecnicas"] for b in sub[v]["blk"]]}),
}
def gpt(prompt):
    body=json.dumps({"model":"gemini-pro-latest","messages":[{"role":"user","content":prompt}]}).encode()
    for k in range(12):
        try:
            r=urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",body,{"Content-Type":"application/json","Authorization":"Bearer "+os.environ["GEMINI_API_KEY"]})
            return json.load(urllib.request.urlopen(r,timeout=900))["choices"][0]["message"]["content"]
        except urllib.error.HTTPError as e:
            if e.code not in (401,429,500,502,503): print(e.read()[:300],flush=True); raise
            print("retry",e.code,flush=True); time.sleep(30+15*k)
for tema,(desc,sel) in TEMAS.items():
    notas=[]
    for v in ("1","2","3"):
        fn=f"nota_{tema}_{v}.md"
        if not os.path.exists(fn):
            p=f"""Analise os dados quadro a quadro do vídeo de referência {NOME[v]} (animação vertical: personagens 2D com contorno em mundo 3D) e escreva NOTAS TÉCNICAS sobre: {desc}
Português do Brasil, Markdown, concreto e mensurável (tempos em s, quadros a 30 fps, proporções, hex). Até 650 palavras. Não invente.
DADOS: {json.dumps(sel(v),ensure_ascii=False)}"""
            open(fn,"w").write(gpt(p)); print("nota",tema,v,flush=True)
        notas.append(f"## {NOME[v]}\n"+open(fn).read())
    fn=f"sec_{tema}.md"
    if not os.path.exists(fn):
        p=f"""Você escreve uma seção da BÍBLIA DE PRODUÇÃO de um canal brasileiro que fará vídeos verticais de ~60 s neste estilo (personagens 2D com contorno preto em mundo 3D colorido, motor three.js + Remotion).
TEMA: {desc}
Junte as notas dos 3 vídeos de referência abaixo numa seção única: primeiro "O que a referência faz" (padrões comuns, com exemplos citando V1/V2/V3 e tempos), depois "Regras para nós" (imperativas, numeradas, mensuráveis). Português do Brasil, Markdown, sem generalidades, sem citar o nome do canal de referência. Até 1300 palavras.
NOTAS:
{chr(10).join(notas)}"""
        open(fn,"w").write(gpt(p)); print("secao",tema,flush=True)
