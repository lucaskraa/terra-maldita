"""Dublagem cinematográfica: vozes sintéticas originais, sem imitar pessoas reais.
Cada personagem é gerado em um job isolado. Nenhum modelo roda no navegador.
"""
import argparse, gc, json, os, pathlib, re, subprocess, tempfile, unicodedata
import numpy as np
import soundfile as sf
import torch
from qwen_tts import Qwen3TTSModel
from faster_whisper import WhisperModel

ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=ROOT/'build'/'voice-candidate'
OUT.mkdir(parents=True,exist_ok=True)
CAST={
 'protagonista':('Protagonista','Young adult Brazilian man, 23 years old, from southern Brazil. Mid register, warm and conversational, curious and slightly hesitant. Sounds like an amateur YouTube investigator talking to his camera, not a professional announcer. Natural unstressed syllables and ordinary Brazilian Portuguese.'),
 'raimundo':('Raimundo','Brazilian man around 60, riverside boat pilot from Pará. Deep, dry, relaxed voice, modest northern Brazilian Portuguese accent, short pauses and understated concern. Everyday conversation, no theatrical bass or exaggerated regional stereotype.'),
 'antonio':('Seu Antônio','Brazilian fisherman around 55, Pará. Mid-low register, slightly weathered, reserved, speaking quietly as if remembering a troubling event. Natural conversational Brazilian Portuguese.'),
 'lucia':('Dona Lúcia','Brazilian woman around 48 from Pará, warm rounded middle register, welcoming but sincerely concerned. Ordinary spontaneous conversation in Brazilian Portuguese, not commercial narration.'),
 'celina':('Dona Celina','Brazilian woman around 42, medium-high clear voice, matter of fact and slightly worried. Natural northern Brazilian Portuguese, casual pacing and gentle emphasis.'),
 'marcos':('Marcos','Brazilian young adult man around 21, brighter and lighter than protagonist, informal, skeptical, slightly amused then uncertain. Native Brazilian Portuguese and casual rhythm.'),
 'amelia':('Dona Amélia','Brazilian elderly woman around 75, low soft female voice, slight natural breath and age-related texture, measured but conversational. Quiet, stern, mysterious without melodramatic witch acting. Native Brazilian Portuguese.'),
 'assobio':('O assobio','Brazilian adult woman speaking softly from a distance, unnervingly calm, subdued airy tone, natural Brazilian Portuguese, intelligible, no screaming or exaggerated pitch.')
}
def canonical(name):
 return 'Raimundo' if name=='Seu Raimundo' else name
def norm(s):
 s=unicodedata.normalize('NFD',s.lower())
 s=''.join(c for c in s if unicodedata.category(c)!='Mn')
 s=re.sub(r'\bdeixe[- ]me\b','deixa eu',s)
 s=re.sub(r'\bdeixem e\b','deixa eu',s)
 return re.findall(r'[a-z0-9]+',s)
def wer(ref,hyp):
 a,b=norm(ref),norm(hyp)
 row=list(range(len(b)+1))
 for i,x in enumerate(a,1):
  r=[i]
  for j,y in enumerate(b,1):r.append(min(r[-1]+1,row[j]+1,row[j-1]+int(x!=y)))
  row=r
 return row[-1]/max(1,len(a))
def key(name,text):
 return unicodedata.normalize('NFC',name+'|'+text.strip())
def model(name):
 return Qwen3TTSModel.from_pretrained(name,device_map='cpu',dtype=torch.float32,attn_implementation='sdpa')
def checked(wav,sr,text,asr):
 wav=np.asarray(wav,dtype=np.float32).reshape(-1)
 if not np.isfinite(wav).all() or len(wav)<sr*.35:return None
 seconds=len(wav)/sr
 if seconds<max(.35,len(norm(text))/5.5) or seconds>max(12,len(norm(text))*.9+3):return None
 if np.max(np.abs(wav))<.015 or np.sqrt(np.mean(wav**2))<.003:return None
 with tempfile.TemporaryDirectory() as tmp:
  p=pathlib.Path(tmp)/'check.wav';sf.write(p,wav,sr)
  segments,_=asr.transcribe(str(p),language='pt',beam_size=5,condition_on_previous_text=False,vad_filter=False,hotwords='Matinta Pereira, Pará, trapiche, Raimundo, Dona Amélia, Rastro Noturno')
  hyp=' '.join(s.text for s in segments)
 score=wer(text,hyp)
 print('ASR',round(score,3),repr(hyp),flush=True)
 # Short lines: at most one word error; longer lines: at most 22% WER.
 if score>max(.22,1/max(1,len(norm(text)))):return None
 return wav,score,hyp
def encode(wav,sr,path):
 with tempfile.TemporaryDirectory() as tmp:
  p=pathlib.Path(tmp)/'clip.wav';sf.write(p,wav,sr)
  subprocess.run(['ffmpeg','-nostdin','-hide_banner','-loglevel','error','-y','-i',str(p),'-af','highpass=f=65,loudnorm=I=-18:TP=-1.8:LRA=9','-ac','1','-ar','24000','-b:a','80k',str(path)],check=True)
 if path.stat().st_size<1500:raise RuntimeError('Invalid output '+str(path))
def main():
 parser=argparse.ArgumentParser();parser.add_argument('actor',choices=CAST);args=parser.parse_args()
 torch.set_num_threads(min(4,os.cpu_count() or 2))
 name,persona=CAST[args.actor]
 lines=json.loads((ROOT/'tools'/'voice_lines.json').read_text(encoding='utf-8'))
 items=[(i,x) for i,x in enumerate(lines) if canonical(x['name'])==name]
 asr=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=2)
 design=model('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign')
 reference='Eu tava aqui em casa, mexendo no computador. Aí apareceu uma mensagem falando da Matinta Pereira. Deixa eu ver isso direito.'
 instruction=persona+' Casual native Brazilian Portuguese, friendly and understated. Speak as in a spontaneous handheld video, with natural pauses and contractions. No advertising voice, no exaggerated pitch, no background music.'
 ref=None
 for attempt in range(5):
  torch.manual_seed(8200+list(CAST).index(args.actor)*100+attempt)
  ws,sr=design.generate_voice_design(text=reference,language='Portuguese',instruct=instruction,max_new_tokens=512)
  result=checked(ws[0],sr,reference,asr)
  if result is not None:ref=(result[0],sr);break
 if ref is None:raise RuntimeError('Reference voice failed intelligibility gate')
 del design;gc.collect()
 clone=model('Qwen/Qwen3-TTS-12Hz-0.6B-Base')
 prompt=clone.create_voice_clone_prompt(ref_audio=ref,ref_text=reference,x_vector_only_mode=False)
 index={};report=[]
 for i,line in items:
  text=line['text'];result=None
  for attempt in range(7):
   torch.manual_seed(9100+i*17+attempt)
   wavs,sr=clone.generate_voice_clone(text=text,language='Portuguese',voice_clone_prompt=prompt,max_new_tokens=512,temperature=.70 if attempt>=3 else .85)
   result=checked(wavs[0],sr,text,asr)
   if result is not None:break
  if result is None:raise RuntimeError('Dialogue failed intelligibility gate: '+text)
  wav,score,hyp=result
  filename=f'v091-{i:03d}.mp3';encode(wav,sr,OUT/filename)
  index[key(line['name'],text)]=filename
  report.append({'actor':name,'line':i,'wer':score,'transcript':hyp,'duration_seconds':round(len(wav)/sr,2)})
 (OUT/f'{args.actor}.json').write_text(json.dumps(index,ensure_ascii=False,indent=2),encoding='utf-8')
 (OUT/f'{args.actor}.qa.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
if __name__=='__main__':main()
