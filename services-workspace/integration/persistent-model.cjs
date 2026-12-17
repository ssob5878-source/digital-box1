// DB-SVC-003: standalone Node fixture, not a server. No I/O, no auth integration.
// Actor names and deterministic tokens are ONLY test doubles, never production credentials.
// Reproduce: node services-workspace/evidence/db-svc-003-isolated-order.cjs
// The filenames and delivery bytes are stand-ins; not the released sample files.
// No private data, uploads, storage, network, real orders, or payment.
function lab(snapshot={}, randomToken, hashToken) {
 const orders=new Map(snapshot.orders||[]), caps=new Map(snapshot.caps||[]), fixtures={"DB-SVC-002-A":{"rtl-500":{units:500,artifact:"arabic-demo.txt",body:"نمـوذج تدريبي فقط"}},"DB-SVC-002-B":{"sheet-50":{units:50,artifact:"spreadsheet-demo.csv",body:"id,units\nSYN-1,50\n"}}};
 const permit=(ok,msg)=>{if(!ok)throw Error(msg)};
 const actors={clientA:"client",clientB:"client",reviewer:"reviewer",worker:"worker"};
 function handle(actor,action,p={}){
   if(action==="capabilities")return {mode:"isolated-fixtures",real_orders:false,real_payments:false};
   permit(!["payment","openRealOrders","upload"].includes(action),"disabled");
   permit(Object.hasOwn(actors,actor),"unknown actor");
   const role=actors[actor], lookup=(id)=>{let o=orders.get(id);permit(o&&(role!=="client"||o.owner===actor),"not found");return o};
   if(action==="submit"){
     permit(role==="client","forbidden");
     permit(Object.keys(p).sort().join()==="fixture,service,units","fixture fields only");
     let f=Object.hasOwn(fixtures,p.service)&&Object.hasOwn(fixtures[p.service],p.fixture)&&fixtures[p.service][p.fixture];
     permit(f&&f.units===p.units,"unsupported fixture");
     let id="SYN-"+(orders.size+1);
     orders.set(id,{id,owner:actor,f,status:"received"});return {id,status:"received"};
   }
   if(action==="download"){
     let c=caps.get(hashToken(p.token));permit(c&&c.owner===actor,"not found");
     let o=lookup(c.id);permit(o.status==="released","not found");
     caps.delete(hashToken(p.token));return {filename:o.f.artifact,content:o.f.body};
   }
   let o=lookup(p.id);
   if(action==="status")return {id:o.id,status:o.status};
   if(action==="approve"){permit(role==="reviewer","forbidden");permit(o.status==="received","bad state");o.status="approved";}
   else if(action==="complete"){permit(role==="worker","forbidden");permit(o.status==="approved","bad state");o.status="ready";}
   else if(action==="release"){permit(role==="reviewer","forbidden");permit(o.status==="ready","bad state");o.status="released";}
   else if(action==="ticket"){
     permit(role==="client","forbidden");permit(o.status==="released","bad state");
     permit(!o.ticketIssued,"already issued");
     o.ticketIssued=true;let token=randomToken();caps.set(hashToken(token),{id:o.id,owner:actor});return {token};
   } else if(action==="recoverTicket"){
     permit(role==="client","forbidden");permit(o.status==="released","bad state");
     const pending=[...caps].filter(([,c])=>c.id===o.id&&c.owner===actor);
     permit(o.ticketIssued&&pending.length===1,"no pending ticket");
     const token=randomToken();const key=hashToken(token);permit(!caps.has(key),"token collision");
     caps.delete(pending[0][0]);caps.set(key,{id:o.id,owner:actor});return {token};
   } else throw Error("unknown action");
   return {id:o.id,status:o.status};
 }
 return {handle,snapshot:()=>({orders:[...orders],caps:[...caps]})};
}
module.exports={lab};
