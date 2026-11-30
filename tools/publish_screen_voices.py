import json,pathlib,hashlib,subprocess,shutil
root=pathlib.Path("assets/voices"); p=root/"manifest.json"; m=json.loads(p.read_text()); new=json.loads(pathlib.Path("tools/screen-dialogue.json").read_text()); out=pathlib.Path("screen-audio"); report=json.loads((out/"report.json").read_text()); by={x["id"]:x for x in report["lines"]}; merged={x["id"]:x for x in m["lines"]}
for row in new["lines"]:
 x=by.get(row["id"])
 if not x or not x.get("accepted") or x.get("text")!=row["text"]:continue
 src=out/(row["id"]+".mp3")
 if hashlib.sha256(src.read_bytes()).hexdigest()!=x["sha256"]:raise ValueError(row["id"])
 dst=root/(row["id"]+".mp3");shutil.copy2(src,dst); row.update(file=dst.name,version="screen-kokoro",sha256=x["sha256"],duration=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=nw=1:nk=1",str(dst)])));merged[row["id"]]=row
m["lines"]=list(merged.values());p.write_text(json.dumps(m,ensure_ascii=False,indent=2)+"\n")
print("New recorded",sum(bool(merged[x["id"]]["file"]) for x in new["lines"]),"/",len(new["lines"]))
