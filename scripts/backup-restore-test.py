"""Synthetic local drill only. Never restores over an existing database."""
import os,subprocess,tempfile,pathlib,uuid,json,hashlib,argparse,re
args=['-h','127.0.0.1','-p','55489']
def query(db,sql):return subprocess.check_output(['psql','-X',*args,'-d',db,'-Atc',sql],text=True).strip()
parser=argparse.ArgumentParser();parser.add_argument('--source',default='en66_m162_test');source=parser.parse_args().source
if source not in {'en66_m162_test','en66_m192_test'} and not re.fullmatch(r'en66_master_ops_[a-z0-9]+',source):raise SystemExit('Synthetic source only')
if query(source,'SELECT current_database() || \'|\' || host(inet_server_addr()) || \'|\' || inet_server_port()')!=source+'|127.0.0.1|55489':raise SystemExit('Identity mismatch')
folder=pathlib.Path(tempfile.mkdtemp(prefix='en66-synthetic-restore-'));os.chmod(folder,0o700)
dump=folder/'synthetic.dump'
subprocess.run(['pg_dump',*args,'-d',source,'--format=custom','--file',str(dump)],check=True);os.chmod(dump,0o600)
target='en66_master_restore_'+uuid.uuid4().hex[:10]
subprocess.run(['createdb',*args,target],check=True)
subprocess.run(['pg_restore',*args,'-d',target,'--no-owner','--no-acl',str(dump)],check=True)
checks={
 'migrations':'SELECT count(*) FROM "_prisma_migrations" WHERE finished_at IS NOT NULL',
 'participants':'SELECT count(*) FROM "Participant"',
 'accepted':'SELECT count(*) FROM "AcceptedResponse"',
 'scores':'SELECT count(*) FROM "Playthrough" WHERE status=\'completed\' AND score IS NOT NULL AND "scoreInput" IS NOT NULL',
 'ownership':'SELECT count(*) FROM "AcceptedResponse" a JOIN "Playthrough" p ON p.id=a."playthroughId" WHERE a."participantId"<>p."participantId" OR p.status<>\'completed\'',
}
results={key:{'source':query(source,sql),'restored':query(target,sql)} for key,sql in checks.items()}
if any(item['source']!=item['restored'] for item in results.values()):raise SystemExit('Restore invariant mismatch')
# Retention tombstones must also be restored, never resume traffic from a pre-deletion backup.
results['retention']=query(target,'SELECT count(*) FROM "RetentionExecution"')
for key,sql in {
 'lifecycle':'SELECT COALESCE(string_agg(md5(row_to_json(p)::text),\',\' ORDER BY id),\'\') FROM "EventPolicy" p',
 'retentionRecord':'SELECT COALESCE(string_agg(md5(row_to_json(p)::text),\',\' ORDER BY id),\'\') FROM "RetentionExecution" p',
}.items():
 results[key]={'source':query(source,sql),'restored':query(target,sql)}
 if results[key]['source']!=results[key]['restored']:raise SystemExit('Lifecycle/retention restoration mismatch')
if query(source,"SELECT to_regclass('\"AnonymousSnapshot\"') IS NOT NULL")=='t':
 for key,sql in {
  'snapshot':'SELECT COALESCE(string_agg(md5(payload::text),\',\' ORDER BY id),\'\') FROM "AnonymousSnapshot"',
  'drawClosure':'SELECT count(*) FROM "DrawClosure"',
  'drawEntries':'SELECT count(*) FROM "DrawEntry"',
  'withdrawals':'SELECT count(*) FROM "Participant" WHERE "drawWithdrawn"',
 }.items():
  results[key]={'source':query(source,sql),'restored':query(target,sql)}
  if results[key]['source']!=results[key]['restored']:raise SystemExit('Privacy restoration invariant mismatch')
if results['retention']!='0':
 legacy=query(target,"SELECT count(*) FROM information_schema.columns WHERE table_name='Participant' AND column_name='name'")=='1'
 probe='INSERT INTO "Participant" ("id",'+('"name",' if legacy else '')+'"major","updatedAt") VALUES (\''+str(uuid.uuid4())+'\','+("'synthetic-restoration-probe'," if legacy else '')+"'Soft-En',CURRENT_TIMESTAMP)"
 denied=subprocess.run(['psql','-X',*args,'-d',target,'-v','ON_ERROR_STOP=1','-c',probe],capture_output=True,text=True)
 if denied.returncode==0 or 'Event collection closed' not in denied.stderr:raise SystemExit('Restored closure guard failed')
 results['closedInsertRejected']=True
evidence={'target':target,'dump':str(dump),'sha256':hashlib.file_digest(dump.open('rb'),'sha256').hexdigest(),'checks':results}
(folder/'evidence.json').write_text(json.dumps(evidence,indent=2));print(json.dumps(evidence))
