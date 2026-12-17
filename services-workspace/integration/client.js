async function perform(action){
 const actor=document.getElementById('actor').value, service=document.getElementById('service').value;
 const id=document.getElementById('order').value, token=document.getElementById('ticket').value;
 const payload=action==='submit'?{service,fixture:service==='DB-SVC-002-A'?'rtl-500':'sheet-50',units:service==='DB-SVC-002-A'?500:50}:action==='download'?{token}:action==='capabilities'?{}:{id};
 const res=await fetch('/lab/action',{method:'POST',headers:{'Content-Type':'application/json','X-Lab-Actor':actor,'X-Lab-Mode':'synthetic-only'},body:JSON.stringify({action,payload})});
 const out=document.getElementById('result');
 if(action==='download'&&res.ok){const a=document.createElement('a');a.href=URL.createObjectURL(await res.blob());a.download=res.headers.get('X-Lab-Filename');a.click();URL.revokeObjectURL(a.href);out.textContent='Downloaded synthetic fixture';return;}
 const data=await res.json();out.textContent=JSON.stringify(data);
 if(res.ok&&data.id)document.getElementById('order').value=data.id;
 if(res.ok&&data.token)document.getElementById('ticket').value=data.token;
}
for(const button of document.querySelectorAll('[data-action]'))button.addEventListener('click',()=>perform(button.dataset.action).catch(()=>{document.getElementById('result').textContent='Request failed';}));