import subprocess, numpy as np, json, sys, colorsys
from sklearn.cluster import KMeans
W,H=180,320
def frames(p):
    pr=subprocess.Popen(["ffmpeg","-v","error","-i",p,"-vf",f"scale={W}:{H}","-f","rawvideo","-pix_fmt","rgb24","-"],stdout=subprocess.PIPE)
    while True:
        b=pr.stdout.read(W*H*3)
        if len(b)<W*H*3: break
        yield np.frombuffer(b,np.uint8).reshape(H,W,3).astype(np.float32)/255
out={}
for i in (1,2,3):
    prev=None; rows=[]; samples=[]
    for n,f in enumerate(frames(f"v{i}.mp4")):
        mx=f.max(2); mn=f.min(2); sat=np.where(mx>0,(mx-mn)/np.maximum(mx,1e-6),0)
        luma=(0.2126*f[...,0]+0.7152*f[...,1]+0.0722*f[...,2])
        d=float(np.abs(f-prev).mean()) if prev is not None else 0
        # ink: share of near-black pixels
        ink=float((luma<0.08).mean())
        cap=f[int(H*.55):int(H*.75),int(W*.15):int(W*.85)]
        rows.append(dict(f=n,t=round(n/30,3),diff=round(d,4),luma=round(float(luma.mean()),3),p5=round(float(np.percentile(luma,5)),3),sat=round(float(sat.mean()),3),ink=round(ink,4)))
        if n%15==0: samples.append(f[::4,::4].reshape(-1,3))
        prev=f
    diffs=np.array([r['diff'] for r in rows])
    cuts=[rows[k]['t'] for k in range(1,len(rows)) if diffs[k]>0.12 and diffs[k]>4*np.median(diffs[max(0,k-15):k+15])]
    km=KMeans(12,n_init=4,random_state=0).fit(np.concatenate(samples))
    cnt=np.bincount(km.labels_,minlength=12)/len(km.labels_)
    pal=sorted([( '#%02x%02x%02x'%tuple(int(c*255) for c in km.cluster_centers_[k]), round(float(cnt[k]),3)) for k in range(12)],key=lambda x:-x[1])
    still=sum(1 for d in diffs if d<0.002)
    out[i]=dict(frames=len(rows),cuts=cuts,motion_median=round(float(np.median(diffs)),4),motion_p90=round(float(np.percentile(diffs,90)),4),
        frozen_frames=still,luma_median=round(float(np.median([r['luma'] for r in rows])),3),sat_median=round(float(np.median([r['sat'] for r in rows])),3),
        ink_median=round(float(np.median([r['ink'] for r in rows])),4),palette=pal)
    json.dump(rows,open(f"../analise/frames_v{i}.json","w"))
    print(i,json.dumps(out[i]))
json.dump(out,open("../analise/metricas.json","w"),indent=1)
