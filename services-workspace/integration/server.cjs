'use strict';
// NEVER deploy; loopback only. No database, production secrets, or payment client.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {createRouter}=require('./router.cjs');
const read=n=>fs.readFileSync(path.join(__dirname,n),'utf8');
const route=createRouter({model:require('./model.cjs'),landing:read('landing.html'),sample:read('sample.html'),zip:fs.readFileSync(path.join(__dirname,'sample.zip')),html:read('lab.html'),client:read('client.js')});
const server=http.createServer((req,res)=>{
 let parts=[],size=0,tooBig=false;
 req.on('data',b=>{size+=b.length;if(size>2048){tooBig=true;parts=[];}else if(!tooBig)parts.push(b);});
 req.on('end',()=>{if(tooBig){res.writeHead(413);return res.end('body limit');}
 if(req.headers.origin&&req.headers.origin!=='http://127.0.0.1:'+server.address().port){res.writeHead(403);return res.end('origin denied');}
 const r=route({method:req.method,path:req.url,headers:req.headers,body:Buffer.concat(parts).toString('utf8')});
 res.writeHead(r.status,r.headers);res.end(r.body);});
});
if(require.main===module)server.listen(8765,'127.0.0.1',()=>console.log('LOCAL FIXTURES ONLY http://127.0.0.1:8765'));
module.exports={server};