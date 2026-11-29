"""Promote only alternative recordings verified for the exact current dialogue text.
Preserve all original files and save the prior manifest for rollback."""
import json, pathlib, hashlib, shutil, subprocess
root=pathlib.Path("assets/voices");p=root/"manifest.json";m=json.loads(p.read_text())
out=pathlib.Path("voice-audition");report=json.loads((out/"report.json").read_text())
by={x["id"]:x for x in report["lines"]}
backup=root/"manifest-before-kokoro.json"
if not backup.exists():shutil.copy2(p,backup)
changed=[];skipped=[]
for row in m["lines"]:
 x=by.get(row["id"])
 if not x or not x.get("accepted") or x.get("text")!=row["text"]:
  skipped.append(row["id"]);continue
 src=out/(row["id"]+".mp3")
 if hashlib.sha256(src.read_bytes()).hexdigest()!=x["sha256"]:raise ValueError("Hash mismatch "+row["id"])
 dest=root/("kokoro-"+row["id"]+".mp3");shutil.copy2(src,dest)
 duration=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration","-of","default=nw=1:nk=1",str(dest)]))
 if not .25<duration<50:raise ValueError("Bad duration "+row["id"])
 row.update(file=dest.name,version="kokoro-82m",duration=duration,sha256=hashlib.sha256(dest.read_bytes()).hexdigest())
 changed.append(row["id"])
p.write_text(json.dumps(m,ensure_ascii=False,indent=2)+"\n")
print(json.dumps({"replaced":changed,"kept":skipped,"missing":[x["id"] for x in m["lines"] if not x["file"]]},ensure_ascii=False))
