import {isSupabaseHost} from './database-target';
import { randomBytes, scrypt, timingSafeEqual, createHash } from 'node:crypto';
import type { PrismaClient } from '@prisma/client';
const derive=(password:string,salt:string)=>new Promise<Buffer>((resolve,reject)=>scrypt(password,salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024},(error,key)=>error?reject(error):resolve(key)));
export async function hashPassword(password:string) {
 if(password.length<16 || password.length>256)throw new Error('Invalid passphrase');
 const salt=randomBytes(24).toString('hex');return `scrypt-v1:${salt}:${(await derive(password,salt)).toString('hex')}`;
}
export async function verifyPassword(password:string,hash:string) {
 if(password.length>256)return false;
 const match=/^scrypt-v1:([a-f0-9]{48}):([a-f0-9]{128})$/.exec(hash);if(!match)return false;
 return timingSafeEqual(await derive(password,match[1]),Buffer.from(match[2],'hex'));
}
export type OrganizerPermission='analytics'|'participants'|'review'|'draw'|'export';
export function organizerCan(role:string,permission:OrganizerPermission) {
 if(permission==='participants')return false;
 return role==='admin' || (role==='analyst' && ['analytics','review','export'].includes(permission)) || (role==='draw_admin' && permission==='draw');
}
export function safeCsv(rows:readonly (readonly unknown[])[]) {
 return '\ufeff'+rows.map(row=>row.map(value=>{let text=String(value??'');if(/^\s*[=+@\-\t\r]/u.test(text))text="'"+text;return '"'+text.replaceAll('"','""')+'"';}).join(',')).join('\r\n');
}
export const credentialHash=(token:string)=>createHash('sha256').update(token).digest('hex');
/** Database atomic counter shared across server instances. Keys must not contain raw credentials or PII. */
export async function allowRequest(db:PrismaClient,key:string,maximum:number,windowMs=60000) {
 const now=new Date();const until=new Date(now.getTime()+windowMs);
 const rows=await db.$queryRaw<{count:number}[]>`INSERT INTO "RequestLimit" ("key","count","until") VALUES (${key},1,${until}) ON CONFLICT ("key") DO UPDATE SET "count"=CASE WHEN "RequestLimit"."until"<=${now} THEN 1 ELSE "RequestLimit"."count"+1 END,"until"=CASE WHEN "RequestLimit"."until"<=${now} THEN ${until} ELSE "RequestLimit"."until" END RETURNING "count"`;
 return rows[0].count<=maximum;
}
export async function resolveOrganizer(db:PrismaClient,token:string,permission:OrganizerPermission) {
 if(!/^[a-f0-9]{64}$/.test(token))return null;
 const session=await db.organizerSession.findUnique({where:{tokenHash:credentialHash(token)},include:{organizer:true}});
 if(!session || session.revokedAt || session.expiresAt<=new Date() || session.organizer.disabled || !organizerCan(session.organizer.role,permission))return null;
 return {id:session.organizer.id,role:session.organizer.role};
}

export function productionBootstrapAuthorized({url,confirmation,operator,approvalReference,explicitFlag}:{url:URL;confirmation?:string;operator?:string;approvalReference?:string;explicitFlag:boolean}){
 const name=url.pathname.slice(1);
 return !isSupabaseHost(url.hostname)&&explicitFlag&&/^en66_production_[a-z0-9_]+$/.test(name)&&confirmation===name&&
 /^en66_bootstrap_[a-z0-9_]+$/.test(url.username)&&url.username===operator&&url.password.length>0&&
 ['postgres:','postgresql:'].includes(url.protocol)&&url.searchParams.get('sslmode')==='require'&&url.searchParams.get('sslaccept')==='strict'&&(approvalReference?.trim().length??0)>=8;
}
