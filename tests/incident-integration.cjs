// Headless integration using a deliberately small DOM fake; NOT a browser rendering test.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path')
const src=fs.readFileSync(path.join(__dirname,'../portfolio.js'),'utf8'),report=fs.readFileSync(path.join(__dirname,'../report.js'),'utf8')
const cut=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))
class N {
 constructor(tag,text=''){this.tag=tag;this.textContent=String(text??'');this.children=[];this.style={};this.value='';this.dataset={};this.className='';this.clientWidth=800;this.isConnected=true;this.disabled=false;this.parent=null;this.classList={add:()=>{},toggle:()=>{}}}
 append(...ns){for(let n of ns){if(!(n instanceof N))n=new N('text',n);n.parent=this;this.children.push(n)}}
 replaceChildren(...ns){this.children=[];this.append(...ns)}
 after(...ns){if(this.parent){let p=this.parent,i=p.children.indexOf(this);for(let n of ns)n.parent=p;p.children.splice(i+1,0,...ns)}}
 before(...ns){if(this.parent){let p=this.parent,i=p.children.indexOf(this);for(let n of ns)n.parent=p;p.children.splice(i,0,...ns)}}
 insertBefore(n,ref){n.parent=this;this.children.splice(this.children.indexOf(ref),0,n)}
 setAttribute(k,v){this[k]=v}
 add(n){this.append(n);if(this.children.length===1)this.value=n.value}
 get rows(){return this.children}
 get cells(){return this.children}
 get selectedIndex(){return 0}
 getContext(){return new Proxy({}, {get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)})}
 getBoundingClientRect(){return {left:0}}
 querySelectorAll(sel){let found=[];for(let n of this.children){if(sel.startsWith('.')?n.className.split(' ').includes(sel.slice(1)):sel===n.tag)found.push(n);found.push(...n.querySelectorAll(sel))}return found}
 querySelector(s){return this.querySelectorAll(s)[0]??null}
 scrollIntoView(){this.scrolled=true}
 click(){this.onclick?.()}
 get innerText(){return [this.textContent,...this.children.map(n=>n.innerText)].join('\n')}
}
const E=(tag,t)=>new N(tag,t),froot=E('div'),out=E('div'),form=E('div');froot.append(form,out)
let fields=[]
const log={out,form,field:(s,v='',type)=>{let n=E('input');n.value=String(v);fields.push(n);form.append(n);return n},msg:(s)=>out.append(E('output',s)),table:(head,rows)=>{let t=E('table'),h=E('tr');h.append(...head.map(x=>E('th',x)));t.append(h);for(let row of rows.slice(0,150)){let n=E('tr');for(let x of row){let c=E('td');x instanceof N?c.append(x):c.textContent=String(x??'');n.append(c)}t.append(n)}out.append(t)},action:()=>{}}
const v=x=>{let n=E('input');n.value=String(x);return n}
let exported
let lang=2
let seq=0;log.run=fn=>async()=>{let n=++seq;out.replaceChildren();await fn(()=>n===seq)};let dbPanel=E('div');froot.append(dbPanel)
let sb={log,E,Node:N,Option:class extends N{constructor(t,v){super('option',t);this.value=String(v??t)}},ResizeObserver:class{observe(){}disconnect(){}},window:{devicePixelRatio:1,BenIncident:require('../incident.js')},Blob,File,DecompressionStream,crypto:require('node:crypto').webcrypto,TextEncoder,TextDecoder,Map,Set,Math,Number,Array,Object,BigInt,Uint8Array,Float64Array,DataView,
tr:s=>String(s).split('|')[lang]??s,bad:s=>{throw Error(s||'bad')},number:x=>Number(x.value),H:(n,w=2)=>n.toString(16).toUpperCase().padStart(w,'0'),hexdata:a=>Array.from(a,n=>n.toString(16).padStart(2,'0')).join(' '),
esc:s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),
URL:{createObjectURL:b=>{exported=b;return 'blob:fake'},revokeObjectURL(){}},setTimeout:()=>{},file:{files:[]},id:v(''),bus:v(''),mode:v(0),limit:v(15),page:v(1),databases:new Map(),raw:v(''),decode:()=>{},select:()=>{},c:{p:E('div')},ci:7,refresh:()=>{},dbPanel,trace:null}
vm.createContext(sb)
let code=report.slice(0,report.indexOf('function report(fmt)'))+'\nwindow.workbook=workbook;\n'+cut('async function unzip(a','let file=log.field')+cut('function scheduleIntervals(t)','function parseDefs(text,kind)')+cut('function parseDefs(text,kind)','const databases=new Map()')+cut('function matchDefs(items)','let trace=null')+cut('// Incident package workflow:','const demoWave=')+'\nObject.assign(globalThis,{parseDefs,present,periodOn,periodAbs,periodPct,periodPlan,mappingConfirmed,incidentInput,incidentOpen,incidentPick,incidentMap,incidentNote});'
vm.runInContext(code,sb)

sb.reset=()=>{sb.id.value=sb.bus.value='';sb.mode.value='0';sb.limit.value='0';sb.periodPlan.value='';sb.mappingConfirmed.value='1';sb.page.value='1'}
sb.refresh=()=>{out.replaceChildren();sb.present()}
;(async()=>{
 sb.incidentNote.value='Fictional intermittent response'
 sb.incidentInput.files=[new File([fs.readFileSync(path.join(__dirname,'fixtures/Fictional_Incident.zip'))],'Fictional_Incident.zip')]
 await sb.incidentInput.onchange()
 assert.equal(sb.incidentPick.children.length,2);assert.ok(!sb.incidentOpen.disabled);assert.equal(sb.trace,null)
 await sb.incidentOpen.onclick()
 assert.equal(sb.trace.events.length,6);assert.equal(sb.trace.caseResult.counts.BUS_ERROR,1);assert.equal(sb.trace.caseResult.counts.SIGNAL_FAULT_STATE,undefined)
 assert.ok(sb.trace.caseResult.limits.includes('UNBOUND_CHANNELS'));assert.match(out.innerText,/Initial triage/)
 console.log('PASS package intake -> inventory -> select fault log -> raw errors without unverified DB')
 const apply=sb.incidentMap.querySelectorAll('button').find(x=>x.textContent.includes('Verified project revision'))
 assert.ok(apply);apply.click()
 let r=sb.trace.caseResult
 assert.equal(r.counts.BUS_ERROR,1);assert.equal(r.counts.TIMING,1);assert.equal(r.counts.SIGNAL_FAULT_STATE,1);assert.equal(r.counts.SIGNAL_RANGE,1)
 assert.equal(r.first[0].t,35);assert.equal(r.first[0].type,'BUS_ERROR');assert.ok(r.evidence.find(x=>x.type==='TIMING').relatedErrorIndex===2)
 assert.ok(r.evidence.find(x=>x.type==='SIGNAL_FAULT_STATE').baseline==='TRANSITION_FROM_INACTIVE')
 console.log('PASS confirmed candidate DB -> error 35ms -> timing/fault/range 60ms; no causal assertion')
 let evidence=r.evidence.find(x=>x.type==='SIGNAL_FAULT_STATE'),btn=out.querySelectorAll('button').find(x=>x.textContent.startsWith('#'+evidence.index+' · S0 · 60 ms'))
 assert.ok(btn);btn.click();assert.equal(sb.trace.scope.cursor,60)
 // Locate the actual fault definition even if another evidence type shares that record.
 const rows=out.querySelectorAll('div').filter(x=>x.innerText.includes('Explicit fault state'));let specific=rows.flatMap(x=>x.children.filter(n=>n.tag==='button')).find(n=>n.textContent.startsWith('#'+evidence.index+' ·'))
 if(specific)specific.click()
 assert.ok(sb.trace.scope.tracks.some(x=>x.def?.name==='Fault'))
 console.log('PASS evidence click -> waveform cursor and fault signal track')
 sb.id.value='999';sb.refresh();assert.equal(sb.trace.caseResult.counts.BUS_ERROR,1);assert.equal(sb.trace.caseResult.counts.SIGNAL_FAULT_STATE,1)
 assert.match(out.innerText,/Traceable abnormal clues/)
 console.log('PASS full incident triage independent of frame filter')
 for(let [i,label] of [[0,'初步定位 · 先看这里'],[1,'一次切り分け・最初に確認']]){lang=i;sb.refresh();assert.ok(out.innerText.includes(label));assert.equal(sb.trace.caseResult.counts.BUS_ERROR,1)}
 lang=2;sb.refresh();console.log('PASS Chinese, Japanese and English triage rendering')

 let exp=out.querySelectorAll('button').find(x=>x.textContent==='Export initial triage Excel');assert.ok(exp);exp.click();assert.ok(exported?.size>1000);fs.writeFileSync(path.join(__dirname,'incident-export.xlsx'),Buffer.from(await exported.arrayBuffer()))
 console.log('PASS initial triage report export')
 sb.incidentPick.value='1';await sb.incidentOpen.onclick();assert.equal(sb.trace.events.length,3);assert.equal(sb.trace.caseResult.counts.BUS_ERROR,undefined);assert.equal(sb.trace.caseDB.size,0);assert.equal(sb.trace.caseConfirmed,false)
 console.log('PASS second log isolated; no stale evidence or reused confirmation')
})().catch(e=>{console.error(e);process.exitCode=1})
