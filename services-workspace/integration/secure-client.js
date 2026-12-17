'use strict';
let session='',busy=false;
const $=id=>document.getElementById(id);
const buttons=[$('login'),$('logout'),...document.querySelectorAll('[data-action]')];
async function call(path,body){
 if(busy)return;busy=true;for(const b of buttons)b.disabled=true;
 try{
  const previous=session;
  if(path==='login'){session='';$('password').value='';}
  const submission=path==='action'&&body.action==='submit';
  if(submission&&!$('requestKey').value)$('requestKey').value=crypto.randomUUID();
  const r=await fetch('/secure/'+path,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+previous,...(submission?{'Idempotency-Key':$('requestKey').value}:{})},body:JSON.stringify(body)});
  if(r.ok&&path==='action'&&body.action==='download'){
   const url=URL.createObjectURL(await r.blob()),a=document.createElement('a');a.href=url;a.download=r.headers.get('X-Lab-Filename');a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('ticket').value='';$('result').textContent='Downloaded';return;
  }
  const data=await r.json();
  if(path==='login'){session=r.ok?data.token:'';$('result').textContent=r.ok?'Signed in':'Denied';return;}
  if(path==='logout'||r.status===401)session='';
  if(r.ok&&data.id)$('order').value=data.id;
  if(r.ok&&submission)$('requestKey').value='';
  if(r.ok&&data.token){$('ticket').value=data.token;$('result').textContent='Ticket issued';return;}
  $('result').textContent=JSON.stringify(data);
 }catch{$('result').textContent='Request failed';}finally{busy=false;for(const b of buttons)b.disabled=false;}
}
$('login').onclick=()=>call('login',{actor:$('actor').value,password:$('password').value});
$('logout').onclick=()=>call('logout',{});
for(const b of document.querySelectorAll('[data-action]'))b.onclick=()=>{
 const action=b.dataset.action,service=$('service').value;
 return call('action',{action,payload:action==='submit'?{service,fixture:service==='DB-SVC-002-A'?'rtl-500':'sheet-50',units:service==='DB-SVC-002-A'?500:50}:action==='download'?{token:$('ticket').value}:{id:$('order').value}});
};
