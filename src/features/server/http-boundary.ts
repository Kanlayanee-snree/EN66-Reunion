/** Same-origin JSON requests only; callers must separately enforce an approved configured origin. */
export function validateWriteRequest(request:Request, allowedOrigin?:string):boolean {
 const origin=request.headers.get("origin");
 let expected:string;
 try { expected=new URL(allowedOrigin ?? request.url).origin; } catch { return false; }
 const contentType=request.headers.get("content-type")?.split(";",1)[0].trim().toLowerCase();
 return origin===expected && contentType==="application/json" && request.headers.get("sec-fetch-site")!=="cross-site";
}
/** Development-only DB allowlist; never use a user-provided URL. */
export function safeLocalDatabaseUrl(value:string):boolean {
 try {const url=new URL(value);return ["postgres:","postgresql:"].includes(url.protocol) && url.hostname==="127.0.0.1" && url.port==="55489" && /^\/en66_(m162_test|m192_test|master_ops_m192[a-z0-9]*)$/.test(url.pathname);} catch{return false;}
}
