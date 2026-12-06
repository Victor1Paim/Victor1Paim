import sys,json,base64,urllib.request,subprocess,numpy as np,time
from faster_whisper import WhisperModel
k=open(sys.argv[1]).read().strip(); pasta=sys.argv[2]; primeira=sys.argv[3]; ultima=sys.argv[4]; txt=open(sys.argv[5]).read().strip()
W=WhisperModel("small",device="cpu",compute_type="int8")
d="Narrate in Brazilian Portuguese as a captivating storyteller, warm and lively, measured pace, clear pauses between sentences, dramatic pauses before twists, dry irony on punchlines, and an upbeat friendly tone on the final call to action:"
for tent in range(3):
    body=json.dumps({"contents":[{"parts":[{"text":f"{d} {txt}"}]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":"Puck"}}}}}).encode()
    try: r=json.load(urllib.request.urlopen(urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro-preview-tts:generateContent",body,{"Content-Type":"application/json","x-goog-api-key":k}),timeout=600))
    except urllib.error.HTTPError as e: print("erro",e.code,e.read()[:150]); time.sleep(10); continue
    raw=base64.b64decode(r["candidates"][0]["content"]["parts"][0]["inlineData"]["data"]); fn=f"{pasta}/take_{tent}.wav"
    subprocess.run(["ffmpeg","-v","error","-y","-f","s16le","-ar","24000","-ac","1","-i","-",fn],input=raw)
    a=subprocess.run(["ffmpeg","-v","error","-i",fn,"-f","f32le","-ac","1","-ar","16000","-"],capture_output=True).stdout
    t=" ".join(s.text.strip() for s in W.transcribe(np.frombuffer(a,np.float32),language="pt",beam_size=5)[0])
    ok=t.lower().startswith(primeira) and ultima in t.lower()[-25:]
    print(fn,f"{len(raw)/48000:.1f}s","OK" if ok else "VERIFICAR",len(t.split()),"pal\n   ",t,flush=True)
