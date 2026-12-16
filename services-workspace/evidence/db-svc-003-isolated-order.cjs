// DB-SVC-003: standalone Node fixture, not a server. No I/O, no auth integration.
// Actor names and deterministic tokens are ONLY test doubles, never production credentials.
// Reproduce: node services-workspace/evidence/db-svc-003-isolated-order.cjs
// The filenames and delivery bytes are stand-ins; not the released sample files.
// No private data, uploads, storage, network, real orders, or payment.
function lab() {
 const orders=new Map(), caps=new Map(), fixtures={"DB-SVC-002-A":{"rtl-500":{units:500,artifact:"arabic-demo.txt",body:"نمـوذج تدريبي فقط"}},"DB-SVC-002-B":{"sheet-50":{units:50,artifact:"spreadsheet-demo.csv",body:"id,units\nSYN-1,50\n"}}};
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
     let c=caps.get(p.token);permit(c&&c.owner===actor,"not found");
     let o=lookup(c.id);permit(o.status==="released","not found");
     caps.delete(p.token);return {filename:o.f.artifact,content:o.f.body};
   }
   let o=lookup(p.id);
   if(action==="status")return {id:o.id,status:o.status};
   if(action==="approve"){permit(role==="reviewer","forbidden");permit(o.status==="received","bad state");o.status="approved";}
   else if(action==="complete"){permit(role==="worker","forbidden");permit(o.status==="approved","bad state");o.status="ready";}
   else if(action==="release"){permit(role==="reviewer","forbidden");permit(o.status==="ready","bad state");o.status="released";}
   else if(action==="ticket"){
     permit(role==="client","forbidden");permit(o.status==="released","bad state");
     permit(!o.ticketIssued,"already issued");
     o.ticketIssued=true;let token="local-synthetic-"+o.id;caps.set(token,{id:o.id,owner:actor});return {token};
   } else throw Error("unknown action");
   return {id:o.id,status:o.status};
 }
 return {handle};
}
function selftest(){
 const {handle:h}=lab();let n=0;
 function ok(x,y){if(JSON.stringify(x)!==JSON.stringify(y))throw Error("unexpected result "+JSON.stringify(x));n++;}
 function err(fn,msg){try{fn()}catch(e){if(e.message===msg){n++;return}throw e}throw Error("missing "+msg);}
 ok(h("clientA","capabilities").real_orders,false);ok(h("clientA","capabilities").real_payments,false);
 for(let a of ["payment","openRealOrders","upload"])err(()=>h("clientA",a),"disabled");
 err(()=>h("clientA","submit",{service:"unapproved",fixture:"rtl-500",units:500}),"unsupported fixture");
 err(()=>h("clientA","submit",{service:"DB-SVC-002-A",fixture:"rtl-500",units:501}),"unsupported fixture");
 err(()=>h("clientA","submit",{service:"DB-SVC-002-A",fixture:"rtl-500",units:500,extra:"synthetic extra"}),"fixture fields only");
 err(()=>h("noUser","status",{id:"none"}),"unknown actor");
 for(let [service,fixture,units,name] of [["DB-SVC-002-A","rtl-500",500,"arabic-demo.txt"],["DB-SVC-002-B","sheet-50",50,"spreadsheet-demo.csv"]]){
   let {id,status}=h("clientA","submit",{service,fixture,units});ok(status,"received");
   err(()=>h("clientB","status",{id}),"not found");err(()=>h("clientA","approve",{id}),"forbidden");
   err(()=>h("worker","complete",{id}),"bad state");err(()=>h("clientA","ticket",{id}),"bad state");
   ok(h("reviewer","approve",{id}).status,"approved");err(()=>h("reviewer","approve",{id}),"bad state");
   err(()=>h("reviewer","release",{id}),"bad state");ok(h("worker","complete",{id}).status,"ready");
   err(()=>h("worker","release",{id}),"forbidden");ok(h("reviewer","release",{id}).status,"released");
   let {token}=h("clientA","ticket",{id});err(()=>h("clientA","ticket",{id}),"already issued");
   err(()=>h("clientB","download",{token}),"not found");ok(h("clientA","download",{token}).filename,name);
   err(()=>h("clientA","download",{token}),"not found");ok(h("clientA","status",{id}).status,"released");
 }
 return n;
}
if(typeof module!=="undefined"){module.exports={lab,selftest};if(require.main===module)console.log("PASS",selftest(),"assertions (isolated fixtures only)");}
