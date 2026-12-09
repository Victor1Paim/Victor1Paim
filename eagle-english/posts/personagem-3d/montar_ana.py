"""Montagem genérica dos vídeos da Ana. python3 montar_ana.py <post> [--story]
<post>/montagem.json: {"gancho": "...", "cta": "...", "segmentos": [{"clipe": "j1" | "../ana-01-desejo/cenas/c2", "ss": 1.0,
 "fala": "j1", "leg": "...", "efeito": "ding"}, {"virada": "texto", "fala": "d5"}, ...]}
Duração de cada segmento = fim da fala + 0,4 s (clipe estica com o último quadro se for curto). O último segmento é o cartão do CTA."""
import subprocess as sp, json, sys, shutil
from pathlib import Path
P = Path(sys.argv[1]).resolve(); STORY = "--story" in sys.argv
C = json.loads((P/"montagem.json").read_text()); T = P/"tmp"; T.mkdir(exist_ok=True)
SFX = Path(__file__).resolve().parent/"../../assets/sfx"; W, H = 720, 1280
def run(*a): sp.run(["ffmpeg","-nostdin","-v","error","-y",*map(str,a)], check=True)
def dur(f): return float(sp.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","csv=p=0",str(f)]))
def aud(n):
    """Voz: tira o silêncio das pontas e encurta pausas internas > 0,25 s para 0,2 s (sem 'travadas'). Efeito: arquivo do sfx."""
    f = P/"audio"/f"{n}.wav"
    if not f.exists(): return SFX/f"{n}.wav"
    o = T/f"voz_{n}.wav"
    if not o.exists():
        run("-i", f, "-af", "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03:"
            "stop_periods=-1:stop_duration=0.25:stop_threshold=-45dB:stop_silence=0.2,"
            "areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse", o)
    return o
segs = C["segmentos"] + [{"cartao": True, "fala": "scta" if STORY else C["fala_cta"]}]
partes, t0, subs, extras = [], 0.0, [], []
for i, s in enumerate(segs):
    t_f = s.get("t", 0.12); d = round(dur(aud(s["fala"])) + t_f + s.get("folga", 0.25), 2)
    v = T/f"v{i}.mp4"
    if "clipe" in s:
        src = (P/"cenas"/f"{s['clipe']}.mp4") if "/" not in s["clipe"] else (P/(s["clipe"]+".mp4"))
        run("-ss", s.get("ss", 1.0), "-i", src, "-t", d, "-vf", f"scale={W}:{H},fps=30,tpad=stop_mode=clone:stop_duration={d},setsar=1",
            "-t", d, "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", v)
    elif s.get("cartao"):   # cena em movimento, desfocada e escurecida, com flash branco (+ camadas do CTA de story)
        src = P/"cenas"/f"{C['fundo_cta']}.mp4"; K = Path(__file__).resolve().parent/"cta"
        fundo = (f"[0]scale={W}:{H},fps=30,gblur=sigma=18,eq=brightness=-0.18:saturation=0.8,"
                 f"zoompan=z='min(1.0+0.0015*on,1.15)':d=1:s={W}x{H}:fps=30,setsar=1[f]")
        if STORY:
            fc = (fundo + ";[1]format=rgba,fade=in:st=0.3:d=0.3:alpha=1[t];[2]format=rgba,scale=w='720*(1+0.05*sin(2*PI*t/0.8))':h=-1:eval=frame,"
                  "fade=in:st=0.5:d=0.25:alpha=1[b];[f][t]overlay=0:0[x];[x][b]overlay=x='(W-w)/2':y='(H-h)/2':eval=frame,fade=in:st=0:d=0.25:color=white[o]")
            run("-stream_loop","-1","-ss",1.0,"-i",src,"-loop",1,"-i",K/"cta_story.png","-loop",1,"-i",K/"badge.png","-t",d,
                "-filter_complex",fc,"-map","[o]","-t",d,"-an","-c:v","libx264","-pix_fmt","yuv420p","-crf","18",v)
        else:
            run("-stream_loop","-1","-ss",1.0,"-i",src,"-t",d,"-filter_complex",fundo+";[f]fade=in:st=0:d=0.25:color=white[o]","-map","[o]",
                "-t",d,"-an","-c:v","libx264","-pix_fmt","yuv420p","-crf","18",v)
    else:  # virada: congela o quadro anterior escurecido + flash
        q = T/f"q{i}.png"; run("-sseof","-0.1","-i",partes[-1][0],"-frames:v",1,q)
        run("-loop",1,"-i",q,"-t",d,"-vf",f"scale={W}:{H},fps=30,eq=brightness=-0.25:saturation=0.55,fade=in:st=0:d=0.25:color=white,setsar=1","-c:v","libx264","-pix_fmt","yuv420p","-crf","18",v)
    auds = [(s["fala"], t_f)] + ([("whoosh", 0.0)] if "virada" in s else []) + ([(s["efeito"], d - 0.6)] if s.get("efeito") else [])
    ins, flt = [], []
    for k, (a, t) in enumerate(auds):
        f = aud(a); ins += ["-i", f]; vol = "0.35" if a in ("whoosh", "ding") else "1"
        flt.append(f"[{k}:a]aresample=48000,aformat=channel_layouts=stereo,afade=t=out:st={max(0,dur(f)-0.05)}:d=0.05,volume={vol},adelay={int(t*1000)}|{int(t*1000)}[a{k}]")
    flt.append("".join(f"[a{k}]" for k in range(len(auds))) + f"amix=inputs={len(auds)}:normalize=0,apad,atrim=0:{d}[o]")
    a_ = T/f"a{i}.wav"; run(*ins, "-filter_complex", ";".join(flt), "-map", "[o]", a_)
    partes.append((v, a_))
    if s.get("leg"): subs.append((t0 + t_f, t0 + d, s["leg"]))
    if "virada" in s: extras.append((t0 + 0.2, t0 + d, "C", s["virada"]))
    if s.get("cartao"):
        if False:
            pulso = "".join(f"\\t({k*700},{k*700+350},\\fscx112\\fscy112)\\t({k*700+350},{k*700+700},\\fscx100\\fscy100)" for k in range(int(d/0.7)))
            extras += [(t0 + 0.3, t0 + d, "T", "{\\pos(360,470)\\fad(200,0)}RESPONDA AQUI"),
                       (t0 + 0.5, t0 + d, "A", "{\\pos(360,620)\\fad(150,0)" + pulso + "} APRENDER "),
                       (t0 + 0.8, t0 + d, "S", "{\\pos(360,820)\\fad(200,0)}que eu te mando o link\\Npra descobrir onde\\Nvocê trava no inglês")]
        if not STORY:
            extras.append((t0 + 0.3, t0 + d, "C", C["cta"]))
    t0 += d
(T/"lista.txt").write_text("".join(f"file '{v.name}'\n" for v, _ in partes))
run("-f","concat","-safe",0,"-i",T/"lista.txt","-c","copy",T/"video.mp4")
ins = []; [ins.extend(["-i", a]) for _, a in partes]
run(*ins, "-filter_complex", "".join(f"[{k}:a]" for k in range(len(partes))) + f"concat=n={len(partes)}:v=0:a=1,loudnorm=I=-14:TP=-1.5[o]", "-map", "[o]", T/"audio.wav")
def ts(x): return f"{int(x//3600)}:{int(x%3600//60):02d}:{x%60:05.2f}"
Y = "{\\c&H0000E5FF&}"; Wt = "{\\c&H00FFFFFF&}"
def fmt(txt): return txt.replace("\n", "\\N").replace("*", Y, 1).replace("*", Wt, 1)
ass = ["[Script Info]","PlayResX: 720","PlayResY: 1280","[V4+ Styles]",
"Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
"Style: L,Poppins ExtraBold,52,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,5,0,2,60,60,330,1",
"Style: G,Poppins ExtraBold,60,&H0000E5FF,&H0000E5FF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,6,0,8,50,50,170,1",
"Style: T,Poppins ExtraBold,62,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,6,0,5,50,50,0,1",
"Style: A,Poppins ExtraBold,104,&H00141414,&H00141414,&H0000E5FF,&H0000E5FF,0,0,0,0,100,100,2,0,3,18,0,5,40,40,0,1",
"Style: S,Poppins ExtraBold,44,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,5,0,5,50,50,0,1",
"Style: C,Poppins ExtraBold,66,&H00FFFFFF,&H00FFFFFF,&H00000000,&H00000000,0,0,0,0,100,100,0,0,1,6,0,5,50,50,0,1",
"[Events]","Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
for a, b, txt in subs: ass.append(f"Dialogue: 0,{ts(a)},{ts(b)},L,,0,0,0,,{txt.upper()}")
ass.append(f"Dialogue: 0,{ts(0)},{ts(partes and dur(partes[0][0]))},G,,0,0,0,,{fmt(C['gancho'])}")
for a, b, st, txt in extras: ass.append(f"Dialogue: 0,{ts(a)},{ts(b)},{st},,0,0,0,,{fmt(txt)}")
(T/"leg.ass").write_text("\n".join(ass), encoding="utf-8"); (P/"video").mkdir(exist_ok=True)
out = P/"video"/("story.mp4" if STORY else "final.mp4")
run("-i",T/"video.mp4","-i",T/"audio.wav","-vf",f"subtitles={T/'leg.ass'}","-c:v","libx264","-crf","19","-pix_fmt","yuv420p","-c:a","aac","-b:a","160k","-shortest","-movflags","+faststart",out)
shutil.rmtree(T); print("ok", out.name, round(t0, 1), "s")
