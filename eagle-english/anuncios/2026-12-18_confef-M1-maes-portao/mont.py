import subprocess as sp
F="/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"
P="/tmp/claude-0/s/268335855284/scratchpad/hg/pags/"
# (src, ini, fim, legenda linhas)
seg=[("v1",0,5.53,["Amiga, me dá um conselho?","Meu filho terminou o ensino","médio e tá sem rumo."]),
("v2",0,8.71,["Menina, eu tava igualzinha.","Abriu o concurso do CONFEF,","aqui em Brasília.","Só pede ensino médio."]),
("v1",5.53,9.45,["Concurso? Ele nem sabe","por onde começar a estudar..."]),
("v2",8.71,21.30,["Achei um material que separa","o edital tema por tema,","marca a pegadinha da banca","e traz questão real com gabarito."]),
("v2",21.30,32.86,["Ele começou a estudar essa semana.","Salário do edital: R$ 4.240,","40 h por semana, carteira assinada."]),
("v1",9.45,12.29,["Então manda pra mim,","que eu mostro pro meu hoje."])]
def esc(s): return s.replace("\\","\\\\").replace(":","\\:").replace("'","\u2019").replace(",","\\,").replace("%","\\%")
parts=[]
for i,(src,a,b,lin) in enumerate(seg):
    d=b-a; vf=[]
    if src=="v1": vf.append("crop=963:1720:58:200,scale=1080:1920")
    y0=1330
    for k,l in enumerate(lin):
        vf.append(f"drawtext=fontfile={F}:text='{esc(l)}':fontsize=54:fontcolor=white:borderw=7:bordercolor=black:x=(w-tw)/2:y={y0+k*72}")
    if i==0: vf.append(f"drawtext=fontfile={F}:text='DE MÃE PRA MÃE\\: me dá um conselho?':fontsize=46:fontcolor=black:box=1:boxcolor=0xFFD23F:boxborderw=22:x=(w-tw)/2:y=260")
    vf.append(f"drawtext=fontfile={F}:text='Cena encenada · personagens':fontsize=30:fontcolor=white@0.85:box=1:boxcolor=black@0.45:boxborderw=10:x=w-tw-30:y=60")
    out=f"s{i}.mp4"
    if i==3:
        # 2a metade: páginas do material
        sp.run(["ffmpeg","-v","error","-y","-ss",str(a),"-t",str(d),"-i",f"{src}.mp4","-loop","1","-t","2.6","-i",P+"p-03.png","-loop","1","-t","2.6","-i",P+"p-05.png",
         "-filter_complex",f"[1]scale=980:-1,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=0xF3EFE6,setsar=1,fps=25[a];[2]scale=980:-1,pad=1080:1920:(ow-iw)/2:(oh-ih)/2:color=0xF3EFE6,setsar=1,fps=25[b];[a][b]concat=n=2:v=1,setpts=PTS+5.5/TB[pg];[0:v]setsar=1[v0];[v0][pg]overlay=enable='between(t,5.5,10.7)':eof_action=pass,{','.join(vf)}[v]",
         "-map","[v]","-map","0:a","-c:v","libx264","-preset","fast","-crf","20","-r","25","-c:a","aac","-ar","44100","-ac","2",out],check=True)
    else:
        sp.run(["ffmpeg","-v","error","-y","-ss",str(a),"-t",str(d),"-i",f"{src}.mp4","-vf",",".join(vf),"-c:v","libx264","-preset","fast","-crf","20","-r","25","-c:a","aac","-ar","44100","-ac","2",out],check=True)
    parts.append(out)
# tela final
sp.run(["ffmpeg","-v","error","-y","-f","lavfi","-i","color=c=0x10213F:s=1080x1920:d=3:r=25","-f","lavfi","-i","anullsrc=r=44100:cl=stereo","-t","3",
 "-vf",f"drawtext=fontfile={F}:text='Pacote CONFEF':fontsize=84:fontcolor=0xFFD23F:x=(w-tw)/2:y=700,drawtext=fontfile={F}:text='Edital tema por tema · questões reais da banca':fontsize=40:fontcolor=white:x=(w-tw)/2:y=830,drawtext=fontfile={F}:text='Toque em Saiba mais':fontsize=64:fontcolor=black:box=1:boxcolor=0xFFD23F:boxborderw=28:x=(w-tw)/2:y=1000,drawtext=fontfile={F}:text='Material independente · sem vínculo com o CONFEF ou a Quadrix':fontsize=32:fontcolor=white@0.8:x=(w-tw)/2:y=1700",
 "-c:v","libx264","-preset","fast","-crf","20","-c:a","aac","-shortest","fim.mp4"],check=True)
parts.append("fim.mp4")
open("lista.txt","w").write("".join(f"file '{p}'\n" for p in parts))
sp.run(["ffmpeg","-v","error","-y","-f","concat","-safe","0","-i","lista.txt","-c:v","libx264","-preset","medium","-crf","21","-c:a","aac","-b:a","160k","-movflags","+faststart","final.mp4"],check=True)
