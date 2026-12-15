const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync(process.argv[2] || path.join(__dirname,'preview.html'),'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert.equal(scripts.length,1);
const source=scripts[0][1];
function mount(storage, fail=false){
  const classes=new Set(); const attrs=new Map(); const btn={textContent:'',setAttribute:(k,v)=>attrs.set(k,v)};
  const document={getElementById:id=>{assert.equal(id,'theme');return btn},body:{classList:{toggle:(k,on)=>on?classes.add(k):classes.delete(k),contains:k=>classes.has(k)}}};
  const localStorage={getItem:k=>{assert.equal(k,'dbx-services-theme');if(fail)throw Error('storage unavailable');return storage.get(k)??null},setItem:(k,v)=>{assert.equal(k,'dbx-services-theme');if(fail)throw Error('storage unavailable');storage.set(k,v)}};
  vm.runInNewContext(source,{document,localStorage},{timeout:1000});
  return {btn,classes,attrs};
}
const storage=new Map();let x=mount(storage);assert.equal(x.classes.has('dark'),false);assert.equal(x.attrs.get('aria-pressed'),'false');x.btn.onclick();assert.equal(x.classes.has('dark'),true);assert.equal(x.attrs.get('aria-pressed'),'true');assert.equal(storage.get('dbx-services-theme'),'dark');x=mount(storage);assert.equal(x.classes.has('dark'),true);x.btn.onclick();assert.equal(x.classes.has('dark'),false);assert.equal(storage.get('dbx-services-theme'),'light');x=mount(storage,true);x.btn.onclick();assert.equal(x.classes.has('dark'),true);assert.equal(x.attrs.get('aria-pressed'),'true');
assert.match(html,/<strong id="serviceCount">0 خدمات متاحة<\/strong>/);assert.doesNotMatch(html,/<(?:form|iframe|input)\b/i);
console.log('PASS: actual inline script; theme toggle, stored preference reload, storage failure, ARIA state, zero services, no data form. DOM simulation, NOT browser/visual audit.');
