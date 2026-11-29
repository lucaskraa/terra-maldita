"""Publish only validated voice artifacts; keep previous clips intact."""
import argparse,json,pathlib,shutil,unicodedata
p=argparse.ArgumentParser();p.add_argument('source');p.add_argument('--complete',action='store_true');args=p.parse_args()
src=pathlib.Path(args.source);dst=pathlib.Path('assets/voices');dst.mkdir(parents=True,exist_ok=True)
expected={unicodedata.normalize('NFC',x['name']+'|'+x['text'].strip()):i for i,x in enumerate(json.loads(pathlib.Path('tools/voice_lines.json').read_text()))}
index={};report=[]
for manifest in sorted(src.rglob('*.json')):
 if manifest.name.endswith('.qa.json'):continue
 qa=manifest.with_name(manifest.stem+'.qa.json')
 if not qa.exists():continue
 data=json.loads(manifest.read_text());checks=json.loads(qa.read_text())
 by_line={x['line']:x for x in checks}
 for k,v in data.items():
  if k not in expected or k in index:raise RuntimeError('Invalid or duplicate dialogue '+k)
  i=expected[k];assert v in (f'v080-{i:03d}.mp3',f'v081-{i:03d}.mp3')
  f=manifest.parent/v;assert f.stat().st_size>1500 and i in by_line
  shutil.copy2(f,dst/v);index[k]=v;report.append(by_line[i])
assert index,'No validated clips available'
if args.complete:assert set(index)==set(expected),'Missing dialogue'
name='cinematic' if args.complete else 'cinematic-preview'
(dst/(name+'.json')).write_text(json.dumps(index,ensure_ascii=False,indent=2),encoding='utf-8')
(dst/(name+'-qa.json')).write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(f'{len(index)}/{len(expected)} validated dialogue clips')
