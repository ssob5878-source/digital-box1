'use strict';
// Local-only request router. The original order model is intentionally unchanged.
function createRouter({model,landing,sample,zip,html,client,allowRecovery=false}){
 const {handle}=model.lab();
 const reply=(status,body,type='application/json; charset=utf-8',extra={})=>({status,headers:{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...extra},body:type.startsWith('application/json')?JSON.stringify(body):body});
 const fail=(status,error)=>reply(status,{error});
 return ({method,path,headers={},body=''})=>{
  if(method==='GET'){
   if(path==='/')return reply(200,landing.replace('</body>','<aside><a href="/lab/">مختبر طلبات وهمية محلي فقط</a></aside></body>'),'text/html; charset=utf-8');
   if(path==='/arabic-proofreading.html')return reply(200,sample,'text/html; charset=utf-8');
   if(path==='/sample-assets/arabic-proofreading.zip')return reply(200,zip,'application/zip',{'Content-Disposition':'attachment; filename="arabic-proofreading.zip"'});
   if(path==='/lab/')return reply(200,html,'text/html; charset=utf-8');
   if(path==='/lab/client.js')return reply(200,client,'text/javascript; charset=utf-8');
   return fail(404,'not found');
  }
  if(path!=='/lab/action')return fail(404,'not found');
  if(method!=='POST')return fail(405,'method not allowed');
  if(headers['x-lab-mode']!=='synthetic-only'||!['clientA','clientB','reviewer','worker'].includes(headers['x-lab-actor']))return fail(403,'lab actor/mode required');
  if(headers['content-type']!=='application/json')return fail(415,'json required');
  if(typeof body!=='string'||body.length>2048)return fail(413,'body limit');
  let p;try{p=JSON.parse(body)}catch{return fail(400,'invalid json')}
  if(!p||typeof p!=='object'||Object.keys(p).sort().join()!=='action,payload'||typeof p.action!=='string'||!p.payload||typeof p.payload!=='object'||Array.isArray(p.payload))return fail(400,'invalid envelope');
  const fields={capabilities:'',submit:'fixture,service,units',status:'id',approve:'id',complete:'id',release:'id',ticket:'id',download:'token'};
  if(allowRecovery)fields.recoverTicket='id';
  if(!Object.hasOwn(fields,p.action))return fail(403,'action disabled');
  if(Object.keys(p.payload).sort().join()!==fields[p.action])return fail(400,'invalid fields');
  try{
   const result=handle(headers['x-lab-actor'],p.action,p.payload);
   if(p.action==='download')return reply(200,result.content,result.filename.endsWith('.csv')?'text/csv; charset=utf-8':'text/plain; charset=utf-8',{'Content-Disposition':'attachment; filename="'+result.filename+'"','X-Lab-Filename':result.filename});
   return reply(200,result);
  }catch(e){return fail(e.message==='not found'?404:e.message==='forbidden'?403:409,e.message)}
 };
}
module.exports={createRouter};