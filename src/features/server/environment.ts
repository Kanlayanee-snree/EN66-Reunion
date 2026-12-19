import {supabaseTarget,isSupabaseHost} from './database-target';
import {safeLocalDatabaseUrl} from './http-boundary';
import {isDemoServer} from './demo-mode';
/** Collection remains synthetic until owner-approved notice and production authorization exist. */
export function serverEnvironment(env:Record<string,string|undefined>){
 if(isDemoServer(env))return null;
 const url=env.DATABASE_URL??'';const origin=env.EN66_APP_ORIGIN??env.EN66_LOCAL_ORIGIN??'';
 try{
  const app=new URL(origin);const database=new URL(url);
  if(app.origin!==origin||app.username||app.password)return null;
  if(env.EN66_DATABASE_PROVIDER==='supabase'||isSupabaseHost(database.hostname)){
   const target=supabaseTarget(env,'runtime');
   if(!target||app.protocol!=='https:'||['localhost','127.0.0.1','[::1]'].includes(app.hostname))return null;
   if(target.environment==='production')return {url:target.url,origin,mode:'production' as const,databaseTarget:target,noticeVersion:env.EN66_PRIVACY_NOTICE_VERSION!,noticeText:env.EN66_PRIVACY_NOTICE_TEXT!};
   return {url:target.url,origin,mode:'preview' as const,databaseTarget:target};
  }
  if(env.EN66_DATABASE_PROVIDER&&env.EN66_DATABASE_PROVIDER!=='postgresql')return null;
  const limit=database.searchParams.get('connection_limit');
  if(limit!==null&&(!/^\d+$/.test(limit)||Number(limit)<1||Number(limit)>16))return null;
  if(!limit)database.searchParams.set('connection_limit','4');
  if(!database.searchParams.has('pool_timeout'))database.searchParams.set('pool_timeout','10');
  const boundedUrl=database.toString();
  if(env.EN66_LOCAL_PERSISTENCE==='1'&&safeLocalDatabaseUrl(url)&&['http:','https:'].includes(app.protocol)&&['localhost','127.0.0.1'].includes(app.hostname))return {url:boundedUrl,origin,mode:'test' as const};
  const protectedDatabase=(['127.0.0.1','localhost'].includes(database.hostname)&&database.port==='55489')||(database.searchParams.get('sslmode')==='require'&&database.searchParams.get('sslaccept')==='strict');
  if(protectedDatabase&&env.EN66_ENVIRONMENT==='preview'&&env.EN66_SYNTHETIC_DATA_ONLY==='1'&&app.protocol==='https:'&&env.EN66_DATABASE_NAME?.startsWith('en66_preview_')&&database.pathname==='/'+env.EN66_DATABASE_NAME&&['postgres:','postgresql:'].includes(database.protocol))return {url:boundedUrl,origin,mode:'preview' as const};
  const noticeVersion=env.EN66_PRIVACY_NOTICE_VERSION??'',noticeText=env.EN66_PRIVACY_NOTICE_TEXT??'';
  if(env.EN66_ENVIRONMENT==='production'&&env.EN66_DATA_POLICY_VERSION==='m19.2'&&env.EN66_PRODUCTION_COLLECTION_APPROVED==='1'&&env.EN66_RETENTION_POLICY_APPROVED==='1'&&
   (env.EN66_PRIVACY_APPROVAL_REFERENCE?.trim().length??0)>=8&&/^[A-Za-z0-9._-]{8,80}$/.test(noticeVersion)&&noticeVersion!=='local-synthetic-v1'&&noticeText.trim().length>=80&&noticeText.length<=10000&&
   app.protocol==='https:'&&!['localhost','127.0.0.1','[::1]'].includes(app.hostname)&&['postgres:','postgresql:'].includes(database.protocol)&&
   env.EN66_DATABASE_NAME?.startsWith('en66_production_')&&database.pathname==='/'+env.EN66_DATABASE_NAME&&
   /^en66_app_[a-z0-9_]+$/.test(env.EN66_RUNTIME_DATABASE_USER??'')&&database.username===env.EN66_RUNTIME_DATABASE_USER&&database.password.length>0&&
   database.searchParams.get('sslmode')==='require'&&database.searchParams.get('sslaccept')==='strict')return {url:boundedUrl,origin,mode:'production' as const,noticeVersion,noticeText};
  return null;
 }catch{return null;}
}
