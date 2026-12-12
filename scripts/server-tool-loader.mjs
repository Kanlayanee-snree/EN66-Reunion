// Node22's strip-types does not resolve the source tree's extensionless TS imports.
// Limit this fallback to local server tools/features; never downloads modules.
const roots=[new URL('../src/',import.meta.url).href,new URL('./',import.meta.url).href];
export async function resolve(specifier,context,nextResolve){
 try{return await nextResolve(specifier,context);}catch(error){
  if(error.code!=='ERR_MODULE_NOT_FOUND'||!specifier.startsWith('.')||!roots.some(root=>context.parentURL?.startsWith(root)))throw error;
  for(const extension of ['.ts','.tsx']){
   try{return await nextResolve(specifier+extension,context);}catch(next){if(next.code!=='ERR_MODULE_NOT_FOUND')throw next;}
  }
  throw error;
 }
}
