'use strict';
// Private USB test only. Never deploy or use personal credentials.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),crypto=require('node:crypto');
const {start}=require('./secure-server.cjs');
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'dbx-phone-')),credentials={},passwords={};
for(const actor of ['clientA','clientB','reviewer','worker']){const password=crypto.randomBytes(12).toString('hex'),salt=crypto.randomBytes(16).toString('hex');passwords[actor]=password;credentials[actor]={salt,digest:crypto.scryptSync(password,salt,64).toString('hex')};}
const s=start({dbPath:path.join(dir,'phone.sqlite'),credentials,port:8765,ttl:1800000,log:()=>{}});
function cleanup(){fs.rmSync(dir,{recursive:true,force:true});}
s.once('error',()=>{console.error('Cannot start private loopback lab');cleanup();process.exitCode=1;});
s.once('listening',()=>{console.log('PRIVATE USB LAB ONLY: http://127.0.0.1:8765/secure/');console.log('Synthetic credentials for this terminal session only; do not share:');for(const [actor,password] of Object.entries(passwords))console.log(actor+' : '+password);console.log('Stop with Ctrl+C; temporary test data will be removed.');});
for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>{if(s.listening)s.close();});
s.once('close',cleanup);
