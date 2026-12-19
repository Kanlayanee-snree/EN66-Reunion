/** Isolated production demo launcher. It never forwards database credentials to Next. */
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import { resolve } from 'node:path';
import { readFile, writeFile } from 'node:fs/promises';

const env = { ...process.env };
for (const key of Object.keys(env)) {
  if (/^(DATABASE_URL|DIRECT_DATABASE_URL|EN66_|SUPABASE_|NEXT_PUBLIC_SUPABASE_)/.test(key)) delete env[key];
}
Object.assign(env, {
  EN66_DEMO_MODE: '1',
  NEXT_PUBLIC_EN66_DEMO_MODE: '1',
  EN66_ENABLE_QA: '0',
  EN66_BUILD_DIST_DIR: '.next-demo',
  DATABASE_URL: '',
  DIRECT_DATABASE_URL: '',
  NEXT_PUBLIC_SUPABASE_URL: '',
  NEXT_PUBLIC_SUPABASE_ANON_KEY: '',
});
const next = resolve('node_modules/next/dist/bin/next');
const ports = [3116,3117,3118,3119,3120];
function available(port) {
  return new Promise(ok => {
    const server = createServer();
    server.once('error', () => ok(false));
    server.listen(port, '127.0.0.1', () => server.close(() => ok(true)));
  });
}
let port = null;
for (const candidate of ports) if (await available(candidate)) { port = candidate; break; }
if (port === null) { console.error('No free EN66 demo port in 3116–3120.'); process.exit(1); }
function run(args) {
  return new Promise((ok,reject) => {
    const child = spawn(process.execPath, [next,...args], { env, stdio:'inherit' });
    child.once('error',reject);
    child.once('exit',(code,signal)=> code === 0 ? ok() : reject(new Error(`Next ${args[0]} exited ${signal ?? code}`)));
  });
}
console.log(`Building database-free EN66 demo for 127.0.0.1:${port}`);
const nextEnvPath = resolve('next-env.d.ts');
const existingNextEnv = await readFile(nextEnvPath);
try { await run(['build','--webpack']); }
finally {
  // Next rewrites its generated type reference for custom distDir builds.
  // Restore the exact pre-demo bytes, including any owner changes.
  const generated = await readFile(nextEnvPath);
  if (!generated.equals(existingNextEnv)) await writeFile(nextEnvPath,existingNextEnv);
}
if (!await available(port)) throw new Error(`Port ${port} became occupied during build; retry npm run demo`);
const server = spawn(process.execPath,[next,'start','--hostname','127.0.0.1','--port',String(port)],{env,stdio:'inherit'});
for (const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>server.kill(signal));
server.once('error',error=>{console.error(error.message);process.exitCode=1;});
server.once('exit',(code,signal)=>{process.exitCode=code ?? (signal ? 1 : 0);});
