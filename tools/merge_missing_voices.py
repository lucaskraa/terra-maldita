import json,pathlib,hashlib,subprocess,shutil
root=pathlib.Path("assets/voices"); p=root/"manifest.json"; m=json.loads(p.read_text()); src=pathlib.Path("build/voice-candidate")
for j in src.glob("*.json"):
 if j.name.endswith(".qa.json"):continue
 data=json.loads(j.read_text())
 for x in m["lines"]:
  if x["file"]:continue
  r=data.get(x["scriptKey"])
  if not r:continue
  f=src/r["file"];assert f.is_file()
  target=root/f.name;shutil.copy2(f,target)
  x.update(file=f.name,text=r["text"],version="v127",sha256=hashlib.sha256(target.read_bytes()).hexdigest(),duration=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=nw=1:nk=1",str(target)])))
p.write_text(json.dumps(m,ensure_ascii=False,indent=2)+"\n")
print("Recorded",sum(bool(x["file"]) for x in m["lines"]),"/",len(m["lines"]))
