import json,base64,os,sys,glob,concurrent.futures as cf,urllib.request,time
D=os.path.dirname(os.path.abspath(__file__))+"/../drive"; A=os.path.dirname(os.path.abspath(__file__))
MODEL=sys.argv[1] if len(sys.argv)>1 else "gpt-5.5"
PROMPT="""Você é um diretor de animação fazendo engenharia reversa de um estilo para uma BÍBLIA DE PRODUÇÃO.
Vídeo vertical de animação: personagens 2D com contorno em cenários 3D. Recebe {n} quadros consecutivos (2 por segundo), tempos {t0:.1f}s–{t1:.1f}s.
Narração neste trecho: "{fala}"
Responda SOMENTE JSON válido, em português, com este formato:
{{"quadros":[{{"t":<seg>,"novo_plano":bool,"plano":"tipo (plano geral/médio/close/inserto/aéreo/corte transversal etc.)","camera":"movimento e direção (travelling, push-in, orbita, pan, tilt, roll, zoom, parada), ângulo e altura da lente","foco":"o que está em foco, se há desfoque de fundo",
"personagens":[{{"id":"apelido estável","papel":"...","forma":"cabeça (formato, proporção), corpo, membros, mãos, pés, altura em cabeças","rosto":"olhos (formato, tamanho, pupila, posição), sobrancelhas, boca, nariz, orelhas, bochechas","roupa_e_cores":"peças com cores em hex aproximado","contorno":"cor/espessura do traço","expressao":"emoção + desenho exato de olhos/sobrancelha/boca","pose_acao":"o que o corpo faz"}}],
"cenario":"lugar, época, arquitetura, vegetação, chão, céu, profundidade","objetos":["..."],"luz":"hora do dia, direção do sol, sombras, tons de luz e sombra","cores_dominantes":["#hex",...],"efeitos":"legenda (texto e estilo), marca d'água, partículas, linhas de som, raio-X, flashes, etc."}}],
"transicoes_de_expressao":"como as expressões mudam entre os quadros e em quantos quadros",
"movimento":"como personagens e câmera se movem ao longo do trecho (velocidade, ciclos de caminhada, balanço, piscadas, tremores)",
"sincronia_fala_imagem":"como a imagem ilustra cada parte da narração",
"tecnicas":"truques de encenação/animação/3D notáveis para reproduzir"}}
Seja preciso e concreto (medidas relativas, cores hex, contagem). Não invente o que não é visível."""
def words(i):
    w=json.load(open(f"{D}/w{i}.json"))["words"]; return w
def job(i,k,files,W):
    out=f"{A}/visao/v{i}_{k:03d}.json"
    if os.path.exists(out): return out
    t0=k*4; t1=t0+len(files)/2
    fala=" ".join(x["word"] for x in W if t0<=x["start"]<t1)
    content=[{"type":"text","text":PROMPT.format(n=len(files),t0=t0,t1=t1,fala=fala)}]
    for j,f in enumerate(files):
        content.append({"type":"text","text":f"quadro t={t0+j/2:.1f}s"})
        content.append({"type":"image_url","image_url":{"url":"data:image/jpeg;base64,"+base64.b64encode(open(f,"rb").read()).decode(),"detail":"high"}})
    body=json.dumps({"model":MODEL,"messages":[{"role":"user","content":content}],"response_format":{"type":"json_object"}}).encode()
    for tent in range(4):
        try:
            r=urllib.request.Request("https://api.openai.com/v1/chat/completions",body,{"Content-Type":"application/json","Authorization":"Bearer "+os.environ.get("OPENAI_API_KEY","x")})
            d=json.load(urllib.request.urlopen(r,timeout=600))
            txt=d["choices"][0]["message"]["content"]; json.loads(txt)
            open(out,"w").write(txt); return out
        except Exception as e:
            err=getattr(e,"read",lambda:b"")()[:300]; print("erro",i,k,e,err,flush=True); time.sleep(10*(tent+1))
os.makedirs(f"{A}/visao",exist_ok=True)
jobs=[]
for i in (1,2,3):
    fs=sorted(glob.glob(f"{D}/f{i}/*.jpg")); W=words(i)
    for k in range(0,len(fs),8): jobs.append((i,k//8,fs[k:k+8],W))
lim=int(sys.argv[2]) if len(sys.argv)>2 else len(jobs)
with cf.ThreadPoolExecutor(8) as ex:
    for r in ex.map(lambda a:job(*a),jobs[:lim]): print("ok",r,flush=True)
