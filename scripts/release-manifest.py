"""Produce a manifest only; never stages, archives, uploads, or deploys anything."""
import subprocess,pathlib,hashlib,json,os
root=pathlib.Path(__file__).resolve().parents[1]
paths=set(subprocess.check_output(['git','ls-files','-co','--exclude-standard','-z'],cwd=root).decode().split('\0'))-{''}
excluded={'.git','.next','node_modules','test-results','playwright-report','screenshots','recordings'}
files=[]
for name in sorted(paths):
 p=pathlib.Path(name)
 if any(part in excluded for part in p.parts) or (p.name.startswith('.env') and p.name!='.env.example') or p.suffix in {'.dump','.zip','.webm','.tsbuildinfo','.log'}:continue
 file=root/p
 if not file.is_file():continue
 files.append({'path':name,'bytes':file.stat().st_size,'sha256':hashlib.file_digest(file.open('rb'),'sha256').hexdigest()})
output=pathlib.Path('/private/tmp/en66-release-manifest.json')
output.write_text(json.dumps({'head':subprocess.check_output(['git','rev-parse','HEAD'],cwd=root,text=True).strip(),'files':files,'collection':'synthetic-only; production disabled'},indent=2))
print(json.dumps({'manifest':str(output),'files':len(files),'bytes':sum(item['bytes'] for item in files)}))
