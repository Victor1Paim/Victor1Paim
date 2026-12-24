import subprocess
F='/usr/share/fonts/opentype/inter/Inter-SemiBold.otf'; FB='/usr/share/fonts/opentype/inter/Inter-Bold.otf'
sc=[('c1-calendario',3.5,['Cada diciembre','prometemos lo mismo.']),
    ('c2-tenis',3.0,['Esta vez,','sin esperar al lunes.']),
    ('c3-porta',3.0,['Sin esperar','a sentirme lista.']),
    ('c4-sombra-corre',3.0,['Un paso.','Después otro.']),
    ('c5-sombra-casa',3.2,['15 minutos. En casa.','A mi ritmo.']),
    ('c6-final',4.8,None)]
T=0.5; inp=[]; fc=[]; 
for i,(n,d,txt) in enumerate(sc):
    L=d+(T if i<len(sc)-1 else 0); fr=round(L*30)
    inp+=['-i',f'cenas/{n}.png']
    z=f"[{i}:v]scale=1188:2112,zoompan=z='1+0.07*on/{fr}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d={fr}:s=1080x1920:fps=30,setsar=1,trim=end_frame={fr}"
    if txt:
        for k,t in enumerate(txt):
            st=0.35+0.45*k
            z+=f",drawtext=fontfile={F}:text='{t}':fontsize=78:fontcolor=white:shadowcolor=black@0.7:shadowx=0:shadowy=3:x=(w-tw)/2:y={330+k*105}:alpha='min(1,max(0,(t-{st})/0.5))'"
    else:
        z+=f",drawtext=fontfile={FB}:text='Reto 30 Días en Casa':fontsize=92:fontcolor=white:shadowcolor=black@0.7:shadowy=3:x=(w-tw)/2:y=360:alpha='min(1,max(0,(t-0.3)/0.6))'"
        z+=f",drawtext=fontfile={F}:text='Este año no empiezo el lunes.':fontsize=60:fontcolor=white:shadowcolor=black@0.7:shadowy=3:x=(w-tw)/2:y=500:alpha='min(1,max(0,(t-1.0)/0.6))'"
        z+=f",drawtext=fontfile={F}:text='Empiezo hoy.':fontsize=60:fontcolor=white:shadowcolor=black@0.7:shadowy=3:x=(w-tw)/2:y=580:alpha='min(1,max(0,(t-1.6)/0.6))'"
        z+=f",drawtext=fontfile={FB}:text='EMPIEZA HOY  →':fontsize=52:fontcolor=0x2B2622:box=1:boxcolor=0xFFFFFF@0.95:boxborderw=28:x=(w-tw)/2:y=1500:alpha='min(1,max(0,(t-2.4)/0.5))'"
    fc.append(z+f"[v{i}]")
prev='v0'; off=0
for i in range(1,len(sc)):
    off+=sc[i-1][1]
    out=f'x{i}'; fc.append(f"[{prev}][v{i}]xfade=transition=fade:duration={T}:offset={off:.2f}[{out}]"); prev=out
inp+=['-i','musica.mp3']
cmd=['ffmpeg','-v','error','-y']+inp+['-filter_complex',';'.join(fc),'-map',f'[{prev}]','-map',f'{len(sc)}:a','-af','afade=t=out:st=18.8:d=1.2,loudnorm=I=-14:TP=-1','-c:v','libx264','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','virada-01-es.mp4']
subprocess.run(cmd,check=True); print('ok')
