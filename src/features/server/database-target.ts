/** Server-only provider boundary. Preview stays synthetic-only; production requires all policy and privacy approvals. */
type Env=Record<string,string|undefined>;
export type DatabasePurpose='runtime'|'migration'|'bootstrap'|'retention';
export type SupabaseTarget={provider:'supabase';purpose:DatabasePurpose;environment:'preview'|'production';syntheticOnly:boolean;projectRef:string;targetId:string;role:string;owner:string;url:string};
const keys={runtime:'EN66_RUNTIME_DATABASE_USER',migration:'EN66_MIGRATION_DATABASE_USER',bootstrap:'EN66_BOOTSTRAP_OPERATOR_USER',retention:'EN66_RETENTION_OPERATOR_USER'} as const;
const prefixes={runtime:'app',migration:'migrate',bootstrap:'bootstrap',retention:'operator'} as const;
export function isSupabaseHost(host:string){return host.endsWith('.supabase.co')||host.endsWith('.pooler.supabase.com');}
export function supabaseTarget(env:Env,purpose:DatabasePurpose):SupabaseTarget|null{
 try{
  if(env.EN66_LOCAL_PERSISTENCE==='1'||env.EN66_DATABASE_PROVIDER!=='supabase'||env.EN66_DATABASE_NAME!=='postgres')return null;
  const environment=env.EN66_ENVIRONMENT;
  const isPreview=environment==='preview'&&env.EN66_SYNTHETIC_DATA_ONLY==='1'&&env.EN66_PRODUCTION_COLLECTION_APPROVED!=='1';
  const noticeVersion=env.EN66_PRIVACY_NOTICE_VERSION??'',noticeText=env.EN66_PRIVACY_NOTICE_TEXT??'';
  const isProduction=environment==='production'&&env.EN66_SYNTHETIC_DATA_ONLY==='0'&&env.EN66_DATA_POLICY_VERSION==='m19.2'&&env.EN66_PRODUCTION_COLLECTION_APPROVED==='1'&&env.EN66_RETENTION_POLICY_APPROVED==='1'&&(env.EN66_PRIVACY_APPROVAL_REFERENCE?.trim().length??0)>=8&&/^[A-Za-z0-9._-]{8,80}$/.test(noticeVersion)&&noticeVersion!=='local-synthetic-v1'&&noticeText.trim().length>=80&&noticeText.length<=10000;
  if(!isPreview&&!isProduction)return null;
  const projectRef=env.EN66_SUPABASE_PROJECT_REF??'',targetId=env.EN66_SUPABASE_TARGET_ID??'',role=env[keys[purpose]]??'',owner=env.EN66_MIGRATION_DATABASE_USER??'';
  if(!/^[a-z0-9]{20}$/.test(projectRef)||!/^en66_migrate_[a-z0-9_]+$/.test(owner)||!new RegExp('^en66_'+prefixes[purpose]+'_[a-z0-9_]+$').test(role)||! /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(targetId))return null;
  const roles=Object.values(keys).map(key=>env[key]);if(Object.entries(keys).some(([p,key])=>!new RegExp('^en66_'+prefixes[p as DatabasePurpose]+'_[a-z0-9_]+$').test(env[key]??''))||new Set(roles).size!==4)return null;
  const u=new URL(env.DATABASE_URL??'');
  if(!['postgres:','postgresql:'].includes(u.protocol)||!u.password||u.hash||u.pathname!=='/postgres')return null;
  const allowed=new Set(['schema','sslmode','sslaccept','sslcert','connection_limit','pool_timeout','connect_timeout','pgbouncer']);
  for(const k of u.searchParams.keys())if(!allowed.has(k)||u.searchParams.getAll(k).length!==1)return null;
  if(u.searchParams.get('schema')!=='public'||u.searchParams.get('sslmode')!=='require'||u.searchParams.get('sslaccept')!=='strict')return null;
  const mode=env.EN66_SUPABASE_CONNECTION_MODE;
  if(mode==='direct'){
   if(u.hostname!==`db.${projectRef}.supabase.co`||u.port!=='5432'||decodeURIComponent(u.username)!==role||u.searchParams.has('pgbouncer'))return null;
  }else if(mode==='session'||mode==='transaction'){
   const host=env.EN66_SUPABASE_POOLER_HOST??'';
   if(!/^aws-\d+-[a-z0-9-]+\.pooler\.supabase\.com$/.test(host)||u.hostname!==host||decodeURIComponent(u.username)!==`${role}.${projectRef}`||u.port!==(mode==='session'?'5432':'6543'))return null;
   if(mode==='transaction'?(purpose!=='runtime'||u.searchParams.get('pgbouncer')!=='true'):u.searchParams.has('pgbouncer'))return null;
  }else return null;
  for(const [key,max] of [['connection_limit',4],['pool_timeout',60],['connect_timeout',60]] as const){const v=u.searchParams.get(key);if(v!==null&&(!/^[1-9]\d*$/.test(v)||Number(v)>max))return null;}
  if(!u.searchParams.has('connection_limit'))u.searchParams.set('connection_limit','1');
  if(!u.searchParams.has('pool_timeout'))u.searchParams.set('pool_timeout','10');
  return {provider:'supabase',purpose,environment,syntheticOnly:isPreview,projectRef,targetId,role,owner,url:u.toString()};
 }catch{return null;}
}
type Queryable={$queryRaw:(strings:TemplateStringsArray,...values:unknown[])=>Promise<unknown>};
/** Do not cache this across target changes; privilege and marker mismatches fail closed. */
export async function assertSupabaseIdentity(db:Queryable,target:SupabaseTarget){
 const rows=await db.$queryRaw`SELECT current_database() AS database,current_user::text AS role,session_user::text AS "sessionRole",current_schema() AS schema,
  m.project_ref AS "projectRef",m.target_id::text AS "targetId",m.environment,m.synthetic_only AS "syntheticOnly",pg_get_userbyid(c.relowner) AS owner,
  (r.rolsuper OR r.rolcreatedb OR r.rolcreaterole OR r.rolbypassrls OR r.rolreplication OR r.rolinherit) AS "unsafeRole",
  EXISTS(SELECT 1 FROM pg_auth_members WHERE member=r.oid) AS member,
  EXISTS(SELECT 1 FROM pg_class t JOIN pg_namespace n ON n.oid=t.relnamespace WHERE t.relowner=r.oid AND n.nspname='public' AND t.relname IN ('Participant','Organizer','RetentionExecution')) AS "ownsApplication"
 FROM en66_private.target_identity m JOIN pg_class c ON c.oid='en66_private.target_identity'::regclass JOIN pg_roles r ON r.rolname=current_user WHERE m.id=1` as Record<string,unknown>[];
 const v=rows[0];
 if(rows.length!==1||!v||v.database!=='postgres'||v.role!==target.role||v.sessionRole!==target.role||v.schema!=='public'||v.projectRef!==target.projectRef||v.targetId!==target.targetId||v.environment!==target.environment||v.syntheticOnly!==target.syntheticOnly||v.owner!==target.owner||v.unsafeRole!==false||v.member!==false||(target.purpose!=='migration'&&v.ownsApplication!==false))throw new Error('Database target identity mismatch');
}
const IDENTITY_CACHE_TTL_MS = 60_000;
const verifiedIdentityCache = new WeakMap<Queryable, Map<string, number>>();
function targetCacheKey(t: SupabaseTarget) {
 return `${t.url}|${t.purpose}|${t.environment}|${t.syntheticOnly}|${t.projectRef}|${t.targetId}|${t.role}|${t.owner}`;
}
export async function assertConfiguredDatabase(db:Queryable,settings:{databaseTarget?:SupabaseTarget}){
 const target=settings.databaseTarget;
 if(!target)return;
 const key=targetCacheKey(target);
 let byTarget=verifiedIdentityCache.get(db);
 const cachedUntil=byTarget?.get(key);
 if(cachedUntil && cachedUntil>Date.now())return;
 await assertSupabaseIdentity(db,target);
 if(!byTarget){byTarget=new Map();verifiedIdentityCache.set(db,byTarget);}
 byTarget.set(key,Date.now()+IDENTITY_CACHE_TTL_MS);
}
