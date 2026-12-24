"""Montagem do Ana #01 (desejo). python3 montar.py"""
import subprocess as sp, json
from pathlib import Path
P = Path(__file__).parent; T = P/"tmp"; T.mkdir(exist_ok=True); SFX = P/"../../assets/sfx"
W, H = 720, 1280
import os; STORY = os.environ.get("STORY") == "1"   # versão story: CTA "responda APRENDER"
def run(*a): sp.run(["ffmpeg","-nostdin","-v","error","-y",*map(str,a)], check=True)
def dur(f): return float(sp.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(f)]))
# (clipe, inicio, duracao, [(audio, t)], legenda, freeze)
SEG = [
 ("c1",1.0,4.4,[("d1",0.3)],"Quantas vezes você deixou de fazer alguma coisa por causa do inglês?",None),
 ("c2",2.0,3.0,[("d2",0.2)],"Apontar o cardápio, sem conseguir falar nada.",None),
 ("c3",1.2,2.6,[("d3",0.3)],"Travar no aeroporto.",None),
 ("c4",4.0,3.0,[("d4",0.3)],"Não conseguir ajudar seu filho na lição.",None),
 (None,0,2.2,[("d5",0.3),("whoosh",0.0)],"",("prev",0.55)),
 ("c6",1.0,2.0,[("d6a",0.2)],"Pedir sem medo.",None),
 ("c7",1.0,2.6,[("d6b",0.2)],"Responder sem travar.",None),
 ("c8",6.0,3.6,[("d6c",0.2),("ding",2.2)],"Ensinar quem você ama.",None),
 ("c9",2.9,3.2,[("d7",0.1)],"Não é dom. É só começar do jeito certo.",None),
 (None,0,5.6 if STORY else 5.0,[("scta" if STORY else "d8",0.3)],"",("card",0)),
]
partes, t0, subs = [], 0.0, []
for i,(c,ss,d,auds,leg,fz) in enumerate(SEG):
    v = T/f"v{i}.mp4"
    if c:
        run("-ss",ss,"-i",P/"cenas"/f"{c}.mp4","-t",d,"-vf",f"scale={W}:{H},fps=30,setsar=1","-an","-c:v","libx264","-pix_fmt","yuv420p","-crf","18",v)
    elif fz[0] == "card":  # cartão final azul-marinho da marca, entra com flash branco
        run("-f","lavfi","-i",f"color=c=0x0B1F4B:s={W}x{H}:r=30:d={d}","-vf","fade=in:st=0:d=0.25:color=white,setsar=1","-c:v","libx264","-pix_fmt","yuv420p","-crf","18",v)
    else:  # quadro congelado do segmento anterior, escurecido, com flash branco
        q = T/f"q{i}.png"; run("-sseof","-0.1","-i",partes[-1][0],"-frames:v",1,q)
        run("-loop",1,"-i",q,"-t",d,"-vf",f"scale={W}:{H},fps=30,eq=brightness=-0.25:saturation={fz[1]},fade=in:st=0:d=0.25:color=white,setsar=1","-c:v","libx264","-pix_fmt","yuv420p","-crf","18",v)
    ins, flt = [], []
    for k,(a,t) in enumerate(auds):
        f = P/"audio"/f"{a}.wav" if (P/"audio"/f"{a}.wav").exists() else SFX/f"{a}.wav"
        ins += ["-i", f]; vol = "0.35" if a in ("whoosh","ding") else "1"
        flt.append(f"[{k}:a]aresample=48000,aformat=channel_layouts=stereo,afade=t=out:st={max(0,dur(f)-0.15)}:d=0.15,volume={vol},adelay={int(t*1000)}|{int(t*1000)}[a{k}]")
    flt.append("".join(f"[a{k}]" for k in range(len(auds)))+f"amix=inputs={len(auds)}:normalize=0,apad,atrim=0:{d}[o]")
    a_ = T/f"a{i}.wav"; run(*ins,"-filter_complex",";".join(flt),"-map","[o]",a_)
    partes.append((v,a_))
    if leg: subs.append((t0+auds[0][1], t0+d, leg))
    t0 += d
lst = T/"lista.txt"; lst.write_text("".join(f"file '{v.name}'\n" for v,_ in partes))
run("-f","concat","-safe",0,"-i",lst,"-c","copy",T/"video.mp4")
ins=[]; [ins.extend(["-i",a]) for _,a in partes]
run(*ins,"-filter_complex","".join(f"[{k}:a]" for k in range(len(partes)))+f"concat=n={len(partes)}:v=0:a=1,loudnorm=I=-14:TP=-1.5[o]","-map","[o]",T/"audio.wav")
# legendas ASS
def ts(x): h=int(x//3600); m=int(x%3600//60); s=x%60; return f"{h}:{m:02d}:{s:05.2f}"
ass = ["[Script Info]","PlayResX: 720","PlayResY: 1280","[V4+ Styles]",
"Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
"Style: L,Poppins ExtraBold,52,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,5,0,2,60,60,330,1",
"Style: G,Poppins ExtraBold,60,&H0000E5FF,&H0000E5FF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,6,0,8,50,50,170,1",
"Style: C,Poppins ExtraBold,66,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,6,0,5,50,50,0,1",
"[Events]","Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
for a,b,txt in subs: ass.append(f"Dialogue: 0,{ts(a)},{ts(b)},L,,0,0,0,,{txt.upper()}")
ass.append(f"Dialogue: 0,{ts(0)},{ts(4.4)},G,,0,0,0,,QUANTAS VEZES O INGLÊS\\NTE TRAVOU?")
i5 = sum(s[2] for s in SEG[:4]); ass.append(f"Dialogue: 0,{ts(i5+0.2)},{ts(i5+2.2)},C,,0,0,0,,E SE FOSSE\\N{{\\c&H0000E5FF&}}O CONTRÁRIO?")
i9 = sum(s[2] for s in SEG[:9]); ass.append(f"Dialogue: 0,{ts(i9+0.3)},{ts(t0)},C,,0,0,0,," + ("RESPONDA\\N{\\c&H0000E5FF&}APRENDER{\\c&H00FFFFFF&}\\NQUE EU TE MANDO\\NO LINK" if STORY else "DESCUBRA ONDE\\NVOCÊ TRAVA\\N{\\c&H0000E5FF&}LINK NA BIO"))
(T/"leg.ass").write_text("\n".join(ass), encoding="utf-8")
(P/"video").mkdir(exist_ok=True)
run("-i",T/"video.mp4","-i",T/"audio.wav","-vf",f"subtitles={T/'leg.ass'}","-c:v","libx264","-crf","19","-pix_fmt","yuv420p","-c:a","aac","-b:a","160k","-shortest","-movflags","+faststart",P/("video/story.mp4" if STORY else "video/final.mp4"))
print("ok", round(t0,1), "s")
