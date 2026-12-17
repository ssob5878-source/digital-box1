async function run(route,client,zip,model,assert){
 const log=[];const get=path=>route({method:'GET',path});const call=(actor,action,payload={},extra={})=>route({method:'POST',path:'/lab/action',headers:{'x-lab-mode':'synthetic-only','x-lab-actor':actor,'content-type':'application/json'},body:JSON.stringify({action,payload}),...extra});
 const json=r=>JSON.parse(r.body);const test=(name,fn)=>{fn();log.push(name+' | PASS')};
 test('I01 actual landing links sample and isolated lab',()=>{let r=get('/');assert(r.status===200&&r.body.includes('href="/arabic-proofreading.html"')&&r.body.includes('href="/lab/"'))});
 test('I02 actual sample link resolves',()=>{let r=get('/arabic-proofreading.html');assert(r.status===200&&r.body.includes('href="/sample-assets/arabic-proofreading.zip"')&&r.body.includes('download='))});
 test('I03 actual sample ZIP served unchanged with attachment',()=>{let r=get('/sample-assets/arabic-proofreading.zip');assert(r.status===200&&r.body===zip&&r.headers['Content-Type']==='application/zip'&&r.headers['Content-Disposition'].includes('attachment'))});
 test('I04 local lab wiring and script',()=>{assert(get('/lab/').body.includes('src="/lab/client.js"')&&get('/lab/client.js').body===client)});
 test('I05 unapproved routes are blocked',()=>{assert(get('/previews/focus/sample.html').status===404&&get('/orders').status===404&&get('/payment').status===404)});
 test('I06 missing lab identity denied',()=>assert(call('clientA','submit',{}, {headers:{}}).status===403));
 test('I07 malformed JSON and wrong media type denied',()=>{assert(call('clientA','submit',{}, {body:'{'}).status===400&&call('clientA','submit',{}, {headers:{'x-lab-mode':'synthetic-only','x-lab-actor':'clientA','content-type':'text/plain'}}).status===415)});
 test('I08 body limit and unknown fields',()=>{assert(call('clientA','submit',{}, {body:'x'.repeat(2049)}).status===413&&call('clientA','submit',{service:'DB-SVC-002-A',fixture:'rtl-500',units:500,email:'synthetic'}).status===400)});
 test('I09 no payment or real order action through API',()=>{assert(call('clientA','payment').status===403&&call('clientA','openRealOrders').status===403&&call('clientA','upload').status===403&&json(call('clientA','capabilities')).real_payments===false)});
 for(const [service,fixture,units,filename] of [['DB-SVC-002-A','rtl-500',500,'arabic-demo.txt'],['DB-SVC-002-B','sheet-50',50,'spreadsheet-demo.csv']]){
  let id,token;
  test(service+' I10 API submit maps to correct model fixture',()=>{let r=call('clientA','submit',{service,fixture,units});assert(r.status===200&&json(r).status==='received');id=json(r).id;});
  test(service+' I11 API client isolation and early release denied',()=>{assert(call('clientB','status',{id}).status===404&&call('clientA','ticket',{id}).status===409&&call('clientA','approve',{id}).status===403)});
  test(service+' I12 API reviewer/worker workflow',()=>{assert(json(call('reviewer','approve',{id})).status==='approved'&&json(call('worker','complete',{id})).status==='ready'&&json(call('reviewer','release',{id})).status==='released')});
  test(service+' I13 API ticket scoped and not cached',()=>{let r=call('clientA','ticket',{id});assert(r.status===200&&r.headers['Cache-Control']==='no-store');token=json(r).token;assert(call('clientB','download',{token}).status===404)});
  test(service+' I14 actual fixture response bytes/filename and one-use',()=>{let r=call('clientA','download',{token});assert(r.status===200&&r.headers['X-Lab-Filename']===filename&&r.headers['Content-Disposition'].includes(filename)&&r.body===(service==='DB-SVC-002-A'?'نمـوذج تدريبي فقط':'id,units\nSYN-1,50\n')&&call('clientA','download',{token}).status===404)});
 }
 // Execute actual browser client script with a small DOM and Fetch test double.
 const elements={actor:{value:'clientA'},service:{value:'DB-SVC-002-A'},order:{value:''},ticket:{value:''},result:{textContent:''}};
 const callbacks={},downloads=[];const buttons=['submit','approve','complete','release','ticket','download','status'].map(a=>({dataset:{action:a},addEventListener:(e,fn)=>callbacks[a]=fn}));
 const document={getElementById:k=>elements[k],querySelectorAll:()=>buttons,createElement:()=>({click(){downloads.push({filename:this.download,href:this.href})}})};
 let blobBody;const URL={createObjectURL:b=>{blobBody=b;return 'blob:synthetic'},revokeObjectURL:()=>{}};
 const fetch=async(path,opt)=>{const r=route({path,method:opt.method,headers:Object.fromEntries(Object.entries(opt.headers).map(([k,v])=>[k.toLowerCase(),v])),body:opt.body});return {ok:r.status===200,json:async()=>json(r),blob:async()=>r.body,headers:{get:k=>r.headers[k]}}};
 new Function('document','fetch','URL',client)(document,fetch,URL);
 await callbacks.submit();assert(elements.order.value.startsWith('SYN-')&&elements.result.textContent.includes('received'));log.push('I15 actual client script submit and response rendering | PASS');
 elements.actor.value='reviewer';await callbacks.approve();elements.actor.value='worker';await callbacks.complete();elements.actor.value='reviewer';await callbacks.release();elements.actor.value='clientA';await callbacks.ticket();assert(elements.ticket.value.startsWith('local-synthetic-'));log.push('I16 actual client script role actions and ticket | PASS');
 elements.actor.value='clientB';await callbacks.download();assert(downloads.length===0&&elements.result.textContent.includes('not found'));elements.actor.value='clientA';await callbacks.download();assert(downloads.length===1&&downloads[0].filename==='arabic-demo.txt'&&blobBody==='نمـوذج تدريبي فقط');log.push('I17 actual client script denial and download callback | PASS');
 return log;
}
module.exports={run};