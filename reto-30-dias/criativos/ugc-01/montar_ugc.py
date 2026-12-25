import json,subprocess
S='/tmp/claude-0/s/559474585051/scratchpad/'
segs=[('r1',5.2,8.9,'¿TÚ TAMBIÉN?'),('e2',0.2,3.2,'30 DÍAS · EN CASA · 15–30 MIN'),('r3',3.9,9.7,'SIN GIMNASIO · SIN EQUIPOS'),
      ('r4',0.4,9.2,'3 NIVELES'),('e5',0.6,4.0,'CADA DÍA YA ESTÁ ARMADO'),('r6',0.5,8.2,'EMPIEZA HOY')]
F='/usr/share/fonts/opentype/inter/Inter-Bold.otf'
inp=[];fc=[];caps=[];t0=0
def at(s):return f'0:{int(s//60):02d}:{s%60:05.2f}'
for i,(n,a,b,card) in enumerate(segs):
    d=b-a; inp+=['-ss',str(a),'-t',f'{d:.2f}','-i',f'clips/{n}.mp4']
    c=card.replace(':','\\:')
    fc.append(f"[{i}:v]scale=1080:1920:flags=lanczos,setsar=1,fps=30,unsharp=5:5:0.6,drawtext=fontfile={F}:text='{c}':fontsize=58:fontcolor=0x1F3A5F:box=1:boxcolor=0xFFFFFF@0.94:boxborderw=24:x=(w-tw)/2:y=300[v{i}];[{i}:a]aresample=48000,afade=t=in:d=0.08,afade=t=out:st={d-0.1:.2f}:d=0.1[a{i}]")
    w=[x for x in json.load(open(S+n+'.json'))['words'] if x.get('type')=='word' and a<=x['start']<b]
    for k in range(0,len(w),4):
        g=w[k:k+4]; caps.append((t0+g[0]['start']-a, t0+min(g[-1]['end'],b)-a+0.05,' '.join(x['text'] for x in g)))
    t0+=d
fc.append(''.join(f'[v{i}][a{i}]' for i in range(len(segs)))+f'concat=n={len(segs)}:v=1:a=1[cv][ca0];[ca0]loudnorm=I=-14:TP=-1[ca]')
with open('ugc01.ass','w') as f:
    f.write('[Script Info]\nPlayResX: 1080\nPlayResY: 1920\n\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding\nStyle: C,Inter ExtraBold,76,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,1,0,0,0,100,100,0,0,1,6,2,2,80,80,520,1\n\n[Events]\nFormat: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text\n')
    for s,e,t in caps: f.write(f'Dialogue: 0,{at(s)},{at(e)},C,,0,0,0,,{t}\n')
fc.append('[cv]subtitles=ugc01.ass[vo]')
subprocess.run(['ffmpeg','-v','error','-y']+inp+['-filter_complex',';'.join(fc),'-map','[vo]','-map','[ca]','-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','ugc-01-reto-es.mp4'],check=True)
print('ok',t0)
