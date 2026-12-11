const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'../..');
test('E2E screenshots go through the opt-in artifact helper',()=>{
 const files=fs.readdirSync(path.join(root,'tests/e2e')).filter(x=>x.endsWith('.spec.ts'));
 const violations=files.filter(file=>/\.screenshot\s*\(/.test(fs.readFileSync(path.join(root,'tests/e2e',file),'utf8')));
 assert.deepEqual(violations,[]);
});
test('Playwright keeps failed artifacts and isolates each run',()=>{
 const config=fs.readFileSync(path.join(root,'playwright.config.ts'),'utf8');
 assert.match(config,/randomUUID/);assert.match(config,/failures-only/);assert.match(config,/only-on-failure/);
});
