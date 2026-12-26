# uso: python3 montar_angulo.py C  (segmentos em CFG abaixo)
import json,subprocess,sys
S='/tmp/claude-0/s/559474585051/scratchpad/'
CFG={'C':[('C1',0.5,6.3,'¿SIEMPRE LO DEJAS?'),('C2',1.4,7.8,'VIDEOS SUELTOS, SIN ORDEN'),('C3',3.0,9.4,'3 NIVELES · TEST DEL DÍA 1'),
          ('C4',0.2,6.0,'SUBES CUANDO ESTÉS LISTA'),('C5',2.1,7.5,'MIRA EL PLAN EN EL ENLACE')],
     'A':[('A1',2.4,6.0,'¿NO TIENES TIEMPO?'),('A2',1.7,7.8,'TRABAJO, CASA, TODO...'),('A3',0.5,7.9,'15 A 30 MIN · CADA DÍA ARMADO'),
          ('A4',0.1,5.5,'MIENTRAS SE CALIENTA EL CAFÉ'),('A5',0.2,3.3,'MIRA EL PLAN POR DENTRO')],
     'E':[('E1',1.7,5.9,'20 MINUTOS SOLO PARA TI'),('E2',3.6,9.6,'ANTES: CANSADA AL DESPERTAR'),('E3',4.0,8.9,'YA SÉ QUÉ HACER CADA DÍA'),
          ('E4',0.1,4.7,'EL RESTO DEL DÍA VA DISTINTO'),('E5',1.5,5.8,'MIRA EL PLAN EN EL ENLACE')],
     'F':[('F1',0.1,4.4,'¿PAGAS GIMNASIO Y NO VAS?'),('F2',3.6,9.3,'YOUTUBE: SIN ORDEN'),('F3',2.8,8.4,'30 DÍAS · 3 NIVELES · DÍA ARMADO'),
          ('F4',0.2,6.0,'SIN TRÁFICO, SIN LLUVIA'),('F5',1.3,7.1,'EL ENLACE ESTÁ AQUÍ ABAJO')],
     'D':[('D1',3.6,7.8,'EL PLAN POR DENTRO'),('D2',0.5,5.0,'CADA DÍA DICE QUÉ TOCA'),('D3',0.8,7.1,'17 EJERCICIOS ILUSTRADOS'),
          ('D4',1.9,7.9,'VERSIÓN FÁCIL Y DIFÍCIL'),('D5',3.9,7.0,'TOCA EL ENLACE')],
     'B':[('B1',3.5,7.9,'TENGO 20 MINUTOS'),('B2',3.6,8.6,'¿20 MINUTOS ALCANZAN?'),('B3',0.7,6.2,'30 DÍAS · MI NIVEL · SIN EQUIPOS'),
          ('B4',0.5,5.2,'SIN SALIR DE CASA'),('B5',2.4,7.9,'UN RATITO PARA TI')]}
FIX={'1 000':'mil','Ahora, ahora':'Ahora abro'}
ang=sys.argv[1]; segs=CFG[ang]
F='/usr/share/fonts/opentype/inter/Inter-Bold.otf'
inp=[];fc=[];caps=[];t0=0
def at(s):return f'0:{int(s//60):02d}:{s%60:05.2f}'
for i,(n,a,b,card) in enumerate(segs):
    d=b-a; inp+=['-ss',str(a),'-t',f'{d:.2f}','-i',f'clips/{n}.mp4']
    c=card.replace(':','\\:')
    fc.append(f"[{i}:v]scale=1080:1920:flags=lanczos,setsar=1,fps=30,unsharp=5:5:0.6,drawtext=fontfile={F}:text='{c}':fontsize=54:fontcolor=0x1F3A5F:box=1:boxcolor=0xFFFFFF@0.94:boxborderw=24:x=(w-tw)/2:y=300[v{i}];[{i}:a]aresample=48000,afade=t=in:d=0.08,afade=t=out:st={d-0.1:.2f}:d=0.1[a{i}]")
    w=[x for x in json.load(open(S+n+'.json'))['words'] if x.get('type')=='word' and a<=x['start']<b]
    for k in range(0,len(w),4):
        g=w[k:k+4]; t=' '.join(x['text'] for x in g)
        for o,r in FIX.items(): t=t.replace(o,r)
        caps.append((t0+g[0]['start']-a, t0+min(g[-1]['end'],b)-a+0.05,t))
    t0+=d
fc.append(''.join(f'[v{i}][a{i}]' for i in range(len(segs)))+f'concat=n={len(segs)}:v=1:a=1[cv][ca0];[ca0]loudnorm=I=-14:TP=-1[ca]')
ass=f'angulo-{ang}.ass'
with open(ass,'w') as f:
    f.write('[Script Info]\nPlayResX: 1080\nPlayResY: 1920\n\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding\nStyle: C,Inter ExtraBold,76,&H00FFFFFF,&H00FFFFFF,&H00000000,&H80000000,1,0,0,0,100,100,0,0,1,6,2,2,80,80,520,1\n\n[Events]\nFormat: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text\n')
    for s,e,t in caps: f.write(f'Dialogue: 0,{at(s)},{at(e)},C,,0,0,0,,{t}\n')
fc.append(f'[cv]subtitles={ass}[vo]')
out=f'angulo-{ang}-reto-es.mp4'
subprocess.run(['ffmpeg','-v','error','-y']+inp+['-filter_complex',';'.join(fc),'-map','[vo]','-map','[ca]','-c:v','libx264','-crf','20','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k',out],check=True)
print('ok',out,round(t0,1))
