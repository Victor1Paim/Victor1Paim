# usage: build_ad.py avatar.mp4 subs.srt HOOKTEXT out.mp4 brolldir
import sys,re,subprocess,os
av,srt,hook,out,br=sys.argv[1:6]
def ts(s):h,m,x=s.replace(',','.').split(':');return int(h)*3600+int(m)*60+float(x)
cues=[]
for b in open(srt).read().strip().split('\n\n'):
    l=b.strip().split('\n')
    if len(l)>=3:a,c=l[1].split(' --> ');cues.append((ts(a),ts(c),' '.join(l[2:])))
dur=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',av]))
def start(word):
    for a,c,t in cues:
        if word.lower() in t.lower(): return a
    raise SystemExit('missing '+word)
T=[0,start('Joints'),start('Move Again'),start('forty'),start('chair version') if any('chair version' in t for _,_,t in cues) else start('every one'),start('Ten to'),start('routine you'),start('No equipment'),start('quiz') if any('quiz' in t.lower() for _,_,t in cues) else start('Take the'),dur]
segs=[('av',None),('img','b1-sofa'),('av',None),('img','b2-guia'),('img','b3-cadeira'),('img','b5-calendario'),('img','b4-cama'),('img','b6-parede'),('av',None)]
cards=[hook.upper(),'JOINTS LOVE MOTION','MOVE AGAIN 50+','40 GENTLE MOVES','A CHAIR VERSION FOR EVERY MOVE','10–15 MIN · 4-WEEK PLAN','START BEFORE YOU GET UP','NO EQUIPMENT','TAKE THE 3-QUESTION QUIZ']
inputs=[];fc=[];n=0
for i,(k,v) in enumerate(segs):
    d=T[i+1]-T[i]
    fr=round(T[i+1]*30)-round(T[i]*30)
    if k=='av':
        inputs+=['-ss',str(T[i]),'-t',str(d),'-i',av]
        fc.append(f'[{n}:v]crop=iw:ih*0.80:0:ih*0.06,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,fps=30,trim=end_frame={fr},setpts=PTS-STARTPTS[v{i}]')
    else:
        inputs+=['-i',f'{br}/{v}.png']
        fc.append(f'[{n}:v]scale=1188:2112,zoompan=z=\'1+0.06*on/{fr}\':x=\'iw/2-iw/zoom/2\':y=\'ih/2-ih/zoom/2\':d={fr}:s=1080x1920:fps=30,setsar=1,trim=end_frame={fr}[v{i}]')
    n+=1
fc.append(''.join(f'[v{i}]' for i in range(len(segs)))+f'concat=n={len(segs)}:v=1:a=0[cat]')
F='/usr/share/fonts/opentype/inter/Inter-Bold.otf'
dt=[]
for i,c in enumerate(cards):
    c=c.replace("'","’").replace(':','\\:')
    dt.append(f"drawtext=fontfile={F}:text='{c}':fontsize={70 if i==0 else 58}:fontcolor=0x2B2622:box=1:boxcolor=0xFAF7F2@0.94:boxborderw=26:x=(w-tw)/2:y={300 if i==0 else 330}:enable='gte(t,{T[i]:.2f})*lt(t,{T[i+1]-0.03:.2f})'")
# captions ASS
ass=os.path.splitext(out)[0]+'.ass'
def at(s):h=int(s//3600);m=int(s%3600//60);return f'{h}:{m:02d}:{s%60:05.2f}'
with open(ass,'w') as f:
    f.write('[Script Info]\nPlayResX: 1080\nPlayResY: 1920\n\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding\nStyle: C,Inter SemiBold,84,&H00F2F7FA,&H00F2F7FA,&H0022262B,&H8022262B,0,0,0,0,100,100,0,0,1,5,2,2,70,200,540,1\n\n[Events]\nFormat: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text\n')
    for a,c,t in cues: f.write(f'Dialogue: 0,{at(a)},{at(c)},C,,0,0,0,,{t}\n')
fc.append('[cat]'+','.join(dt)+f",subtitles={ass}[vo]")
cmd=['ffmpeg','-v','error','-y']+inputs+['-i',av,'-filter_complex',';'.join(fc),'-map','[vo]','-map',f'{n}:a','-af','loudnorm=I=-14:TP=-1','-c:v','libx264','-crf','19','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest',out]
subprocess.run(cmd,check=True);print('ok',out,dur)
