import json, pathlib, hashlib, subprocess, shutil, os
root=pathlib.Path("assets/voices")
p=root/"manifest.json"
m=json.loads(p.read_text())
for directory in [pathlib.Path("recovered125"),pathlib.Path("recovered124")]:
 if not directory.exists(): continue
 for j in directory.rglob("*.json"):
  if j.name.endswith(".qa.json"): continue
  data=json.loads(j.read_text())
  for row in m["lines"]:
   x=data.get(row["scriptKey"])
   if not isinstance(x,dict): continue
   src=next(directory.rglob(x["file"]),None)
   if not src or not src.is_file(): continue
   shutil.copy2(src,root/src.name)
   row.update(file=src.name,text=x["text"],version=src.name.split("-")[0])
for row in m["lines"]:
 if not row["file"]: continue
 f=root/row["file"]
 assert f.is_file(), f
 row["sha256"]=hashlib.sha256(f.read_bytes()).hexdigest()
 row["duration"]=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=noprint_wrappers=1:nokey=1",str(f)]))
 assert .25<row["duration"]<50
p.write_text(json.dumps(m,ensure_ascii=False,indent=2)+"\n")
print("Available:",sum(bool(x["file"]) for x in m["lines"]),"/",len(m["lines"]))
print("Missing:",[x["id"] for x in m["lines"] if not x["file"]])
