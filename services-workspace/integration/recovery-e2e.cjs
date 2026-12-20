'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto');
const {once}=require('node:events'),{DatabaseSync,backup}=require('node:sqlite'),{start}=require('./secure-server.cjs');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'dbx-recovery-')),source=path.join(dir,'source.sqlite'),copy=path.join(dir,'restored.sqlite');
const pw={},credentials={},servers=[];let base;
for(const a of ['clientA','clientB','reviewer','worker']){pw[a]=crypto.randomBytes(24).toString('hex');const salt=crypto.randomBytes(16).toString('hex');credentials[a]={salt,digest:crypto.scryptSync(pw[a],salt,64).toString('hex')};}
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
async function boot(dbPath,ttl=60000){const s=start({dbPath,credentials,ttl,log:()=>{}});servers.push(s);await once(s,'listening');base='http://127.0.0.1:'+s.address().port;return s;}
async function stop(s){if(s.listening){const done=once(s,'close');s.close();await done;}}
const post=(route,p,token)=>fetch(base+'/secure/'+route,{method:'POST',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{}),...(route==='action'&&p.action==='submit'?{'Idempotency-Key':crypto.randomUUID()}:{})},body:JSON.stringify(p)});
const action=(token,action,payload={})=>post('action',{action,payload},token);
async function login(actor){const r=await post('login',{actor,password:pw[actor]});assert.equal(r.status,200);return (await r.json()).token;}
async function ok(token,a,p,status){const r=await action(token,a,p);assert.equal(r.status,200);const j=await r.json();if(status)assert.equal(j.status,status);return j;}
(async()=>{try{
let s=await boot(source,800);let a=await login('clientA');assert.equal((await action(a,'capabilities')).status,200);await new Promise(r=>setTimeout(r,1000));assert.equal((await action(a,'capabilities')).status,401);await stop(s);console.log('R01 PASS real session expires while server stays up; 200 then 401');
s=await boot(source);a=await login('clientA');let b=await login('clientB'),r=await login('reviewer'),w=await login('worker');const {id}=await ok(a,'submit',{service:'DB-SVC-002-B',fixture:'sheet-50',units:50},'received');await ok(r,'approve',{id},'approved');await ok(w,'complete',{id},'ready');await ok(r,'release',{id},'released');const {token}=await ok(a,'ticket',{id});
const db=new DatabaseSync(source,{readOnly:true});await backup(db,copy);const original=db.prepare('SELECT body FROM state WHERE id=1').get().body;db.close();const restored=new DatabaseSync(copy,{readOnly:true});assert.equal(restored.prepare('PRAGMA integrity_check').get().integrity_check,'ok');assert.equal(restored.prepare('SELECT body FROM state WHERE id=1').get().body,original);restored.close();console.log('R02 PASS online SQLite backup and logical state match SHA256 '+digest(original));
await stop(s);fs.renameSync(source,source+'.offline');s=await boot(copy);assert.equal((await action(a,'status',{id})).status,401);a=await login('clientA');b=await login('clientB');await ok(a,'status',{id},'released');assert.equal((await action(b,'download',{token})).status,404);console.log('R03 PASS separate restored database opens without original; owner state retained');
const results=await Promise.all([action(a,'download',{token}),action(a,'download',{token})]);assert.deepEqual(results.map(x=>x.status).sort(),[200,404]);const good=results.find(x=>x.status===200);assert.equal(good.headers.get('x-lab-filename'),'spreadsheet-demo.csv');const data=await good.text();assert.equal(data,'id,units\nSYN-1,50\n');console.log('R04 PASS concurrent restored download one winner; CSV SHA256 '+digest(data));
await stop(s);const untouched=new DatabaseSync(source+'.offline',{readOnly:true});assert.equal(untouched.prepare('SELECT body FROM state WHERE id=1').get().body,original);untouched.close();s=await boot(copy);a=await login('clientA');assert.equal((await action(a,'download',{token})).status,404);console.log('R05 PASS consumed restored ticket survives restart; original backup source unchanged');
console.log('PASS 5 new groups; no previous suite invoked');
}finally{for(const s of servers)await stop(s);fs.rmSync(dir,{recursive:true,force:true});}})().catch(e=>{console.error(e);process.exitCode=1});
