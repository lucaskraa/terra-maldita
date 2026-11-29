"""Generate static neural voice clips for Terra Maldita (CPU; no API key)."""
import json, pathlib, subprocess, tempfile, unicodedata
import numpy as np
import soundfile as sf
from kokoro import KPipeline

ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=ROOT/'assets'/'voices'
OUT.mkdir(parents=True, exist_ok=True)
CAST={
 'Protagonista':('pm_alex',1.00,0),
 'Raimundo':('pm_santa',.90,-1),
 'Seu Raimundo':('pm_santa',.90,-1),
 'Seu Antônio':('pm_santa,am_michael',.91,-.6),
 'Marcos':('pm_alex,am_puck',1.08,.6),
 'Dona Lúcia':('pf_dora',.98,0),
 'Dona Celina':('pf_dora,af_heart',1.02,.4),
 'Dona Amélia':('pf_dora,if_sara',.88,-1.4),
 'O assobio':('pf_dora,af_nicole',.82,-2.0),
}
def key(name,text):
 return unicodedata.normalize('NFC',name+'|'+text.strip())
def main():
 lines=json.loads((ROOT/'tools'/'voice_lines.json').read_text(encoding='utf-8'))
 pipe=KPipeline(lang_code='p',repo_id='hexgrad/Kokoro-82M',device='cpu')
 index={}
 for i,line in enumerate(lines):
  name,text=line['name'],line['text']
  voice,speed,pitch=CAST[name]
  chunks=[]
  for _,_,audio in pipe(text,voice=voice,speed=speed,split_pattern=r'\n+'):
   if audio is not None:
    chunks.append(np.asarray(audio.detach().cpu() if hasattr(audio,'detach') else audio,dtype=np.float32))
  if not chunks: raise RuntimeError(f'No audio for {name}: {text}')
  signal=np.concatenate(chunks)
  filename=f'v071-{i:03d}.mp3'
  with tempfile.TemporaryDirectory() as tmp:
   wav=pathlib.Path(tmp)/'clip.wav'
   sf.write(wav,signal,24000)
   ratio=2**(pitch/12)
   af=f'asetrate={24000*ratio:.4f},aresample=24000,atempo={1/ratio:.6f},highpass=f=75,lowpass=f=10000,loudnorm=I=-19:TP=-2:LRA=7'
   subprocess.run(['ffmpeg','-nostdin','-hide_banner','-loglevel','error','-y','-i',str(wav),'-af',af,'-ac','1','-ar','24000','-b:a','64k',str(OUT/filename)],check=True)
  if (OUT/filename).stat().st_size<1000: raise RuntimeError(f'Invalid clip {filename}')
  index[key(name,text)]=filename
  print(name,filename,flush=True)
 if len(index)!=len(lines): raise RuntimeError('Incomplete voice catalog')
 (OUT/'index.json').write_text(json.dumps(index,ensure_ascii=False,indent=2),encoding='utf-8')
if __name__=='__main__': main()
