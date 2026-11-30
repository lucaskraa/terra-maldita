"""Offline audition of an alternative neural voice engine. Never overwrites shipping MP3s."""
import json, pathlib, subprocess, tempfile, hashlib
import numpy as np
import soundfile as sf
from kokoro import KPipeline
from faster_whisper import WhisperModel
root=pathlib.Path("assets/voices")
manifest=json.loads(pathlib.Path("tools/screen-dialogue.json").read_text())
out=pathlib.Path("screen-audio");out.mkdir(exist_ok=True)
p=KPipeline(lang_code="p",repo_id="hexgrad/Kokoro-82M")
asr=WhisperModel("small",device="cpu",compute_type="int8",cpu_threads=2)
cast={"Protagonista":("pm_alex",1.0),"Raimundo":("pm_santa",.94),"Seu Raimundo":("pm_santa",.94),"Seu Antônio":("pm_santa",.97),"João":("pm_alex",.95),"Marcos":("pm_alex",1.06),"Dona Lúcia":("pf_dora",1.0),"Dona Celina":("pf_dora",1.04),"Dona Amélia":("pf_dora",.87),"Dona Irene":("pf_dora",.94),"O assobio":("pf_dora",.90)}
def ff(args):subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y",*map(str,args)],check=True)
def words(t):
 import re,unicodedata
 return re.findall(r"[a-z0-9]+", "".join(c for c in unicodedata.normalize("NFD",t.lower()) if not unicodedata.combining(c)))
def wer(a,b):
 a,b=words(a),words(b);p=list(range(len(b)+1))
 for j,x in enumerate(a,1):
  q=[j]
  for i,y in enumerate(b,1):q.append(min(q[i-1]+1,p[i]+1,p[i-1]+(x!=y)))
  p=q
 return p[-1]/max(1,len(a))
report=[];seen=set();comparisons=[]
for row in manifest["lines"]:
 name=row["character"];voice,speed=cast[name];text=row["text"];id=row["id"]
 try:
  parts=[np.asarray(a,dtype=np.float32) for _,_,a in p(text,voice=voice,speed=speed*.96,split_pattern=r"\n+") if a is not None]
  if not parts:raise ValueError("empty synthesis")
  wav=np.concatenate(parts);duration=len(wav)/24000
  if duration<.3 or duration>40 or not np.isfinite(wav).all():raise ValueError("invalid generated audio")
  with tempfile.TemporaryDirectory() as tmp:
   original=pathlib.Path(tmp)/"raw.wav";sf.write(original,wav,24000)
   target=out/(id+".mp3")
   ff(["-i",original,"-af","highpass=f=75,loudnorm=I=-19:TP=-2:LRA=9","-ac","1","-ar","24000","-b:a","96k",target])
   seg,_=asr.transcribe(str(target),language="pt",beam_size=4,condition_on_previous_text=False)
   hyp=" ".join(s.text for s in seg);score=wer(text,hyp)
   report.append({"id":id,"character":name,"voice":voice,"speed":speed,"duration":duration,"wer":score,"text":text,"transcript":hyp,"sha256":hashlib.sha256(target.read_bytes()).hexdigest(),"accepted":score<=max(.22,1/max(1,len(words(text))))})
   if name not in seen and row["file"]:
    seen.add(name)
    pair=out/("AB-"+id+".mp3")
    ff(["-i",root/row["file"],"-i",target,"-filter_complex","[0:a]aformat=sample_rates=24000:channel_layouts=mono[a];[1:a]aformat=sample_rates=24000:channel_layouts=mono[b];anullsrc=r=24000:cl=mono:d=1[s];[a][s][b]concat=n=3:v=0:a=1[o]","-map","[o]","-b:a","96k",pair])
    comparisons.append({"file":pair.name,"character":name,"order":"current, 1 second pause, Kokoro"})
 except Exception as e:report.append({"id":id,"character":name,"accepted":False,"error":str(e)})
(out/"report.json").write_text(json.dumps({"engine":"Kokoro-82M pt-BR","comparisons":comparisons,"lines":report},ensure_ascii=False,indent=2))
print("Audition:",len(report),"lines;",sum(x["accepted"] for x in report),"ASR accepted;",len(comparisons),"A/B samples")
if not any(x["accepted"] for x in report):raise SystemExit(1)
