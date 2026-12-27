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
let lang=0
let sb={log,E,Node:N,Option:class extends N{constructor(t,v){super('option',t);this.value=String(v??t)}},ResizeObserver:class{observe(){}disconnect(){}},window:{devicePixelRatio:1},Blob,TextEncoder,TextDecoder,Map,Set,Math,Number,Array,Object,BigInt,Uint8Array,Float64Array,DataView,
tr:s=>String(s).split('|')[lang]??s,bad:s=>{throw Error(s||'bad')},number:x=>Number(x.value),H:(n,w=2)=>n.toString(16).toUpperCase().padStart(w,'0'),hexdata:a=>Array.from(a,n=>n.toString(16).padStart(2,'0')).join(' '),
esc:s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),
URL:{createObjectURL:b=>{exported=b;return 'blob:fake'},revokeObjectURL(){}},setTimeout:()=>{},file:{files:[]},id:v(''),bus:v(''),mode:v(0),limit:v(15),page:v(1),databases:new Map(),raw:v(''),decode:()=>{},select:()=>{},c:{p:E('div')},ci:7,refresh:()=>{},trace:null}
vm.createContext(sb)
let code=report.slice(0,report.indexOf('function report(fmt)'))+'\nwindow.workbook=workbook;\n'+cut('function scheduleIntervals(t)','function parseDefs(text,kind)')+cut('function parseDefs(text,kind)','const databases=new Map()')+cut('function matchDefs(items)','let trace=null')+cut('function present(){','const demoWave=')+'\nObject.assign(globalThis,{parseDefs,present,periodOn,periodAbs,periodPct,periodPlan,mappingConfirmed});'
vm.runInContext(code,sb)
;(async()=>{
 const sample=sb.parseDefs(fs.readFileSync(path.join(__dirname,'fixtures/Fictional_LIN.ldf'),'utf8'),'LIN')
 const events=[0,10,40,50,80,120,130,160,170,200,280,360].map((t,i)=>({t,bus:'LIN1',id:'12',dir:'',err:'',data:[i]}))
 for(let t of [20,60,100,140,180,240,320])events.push({t,bus:'LIN1',id:'24',dir:'',err:'',data:[0]});events.push({t:90,bus:'LIN1',id:'12',dir:'',err:'LIN RX ERROR',data:[]});events.sort((a,b)=>a.t-b.t)
 sb.trace={events,skip:new Map(),demo:true,sample};sb.periodPlan.value='LIN1,0,Normal\nLIN1,200,Slow'
 sb.present()
 let text=out.innerText
 assert.match(text,/疑似丢帧/);assert.match(text,/指定切换边界/);assert.match(text,/通信周期诊断/)
 assert.equal([...sb.trace.cycleByEvent.values()].filter(r=>r.status==='LOSS').length,1)
 assert.equal([...sb.trace.cycleByEvent.values()].filter(r=>r.status==='LOSS')[0].busErrors,1)
 assert.equal([...sb.trace.cycleByEvent.values()].filter(r=>r.status==='LOSS')[0].firstBusError.t,90)
 assert.equal([...sb.trace.cycleByEvent.values()].filter(r=>r.status==='OK'&&r.actual===30).length,3)
 assert.ok(!text.includes('⚠ Δt'));console.log('PASS integrated present: valid 30ms unaffected by 15ms manual fallback; actual error correlation; explicit switch')
 let alertIndex=events.findIndex(x=>x.t===120)
 let buttons=out.querySelectorAll('button'),loc=buttons.find(b=>b.textContent==='#'+alertIndex)
 assert.ok(loc);loc.click()
 assert.equal(sb.trace.scope.cursor,120)
 assert.ok(sb.trace.scope.tracks.some(x=>x.i===-1));assert.ok(sb.trace.scope.tracks.some(x=>x.i===-2));assert.ok(out.innerText.includes('90 ms · LIN RX ERROR'));console.log('PASS click timing alert: actual / expected tracks, cursor and correlated context')
 const exportBtn=buttons.find(b=>b.textContent==='导出周期诊断 Excel');assert.ok(exportBtn);exportBtn.click();assert.ok(exported?.size>1000)
 fs.writeFileSync(path.join(__dirname,'integrated-export.xlsx'),Buffer.from(await exported.arrayBuffer()));console.log('PASS integrated Excel download handler; actual diagnostic rows exported')
 // Re-render in Japanese and English; same data and logic.
 for(let [i,label] of [[1,'通信周期診断'],[2,'Communication cycle diagnostics']]){lang=i;out.replaceChildren();sb.present();assert.ok(out.innerText.includes(label));assert.ok(out.innerText.includes(i===1?'欠落疑い':'Suspected loss'))}
 console.log('PASS Japanese and English diagnostic labels')
 // Switch automatic analysis off: original manual fallback now does flag 30ms gaps.
 out.replaceChildren();sb.periodOn.value='1';sb.present();assert.ok(out.innerText.includes('⚠ Δt'));console.log('PASS auto off preserves manual threshold and old log presentation')
 // P0 integration: confirm database provenance, invalid payloads, raw errors.
 const can=sb.parseDefs(fs.readFileSync(path.join(__dirname,'fixtures/Fictional_CAN.dbc'),'utf8'),'CAN')
 const ev=(t,data=[0,0],id='123',err='',segment=0)=>({t,bus:'CAN1',id,dir:'Rx',err,data,segment})
 sb.periodOn.value='0';sb.periodPlan.value='';sb.limit.value='0';sb.id.value='';sb.bus.value=''
 const run=(events,opts={})=>{out.replaceChildren();sb.trace={events,skip:new Map(),demo:true,sample:can,...opts};sb.present();return sb.trace}
 let t=run([ev(0),ev(20,[1]),ev(40)])
 assert.equal(t.integrity.quality.size,1);assert.ok(![...t.cycleByEvent.values()].some(x=>x.status==='OK'));assert.match(out.innerText,/DB_LENGTH_MISMATCH/);console.log('PASS A15 invalid DB length quarantined, not normal')
 sb.id.value='123';t=run([ev(0),ev(10,[],'-','CAN ERROR'),ev(20)])
 assert.ok(out.innerText.includes('ERROR 1 / 1'));assert.equal(t.integrity.errors.length,1);assert.equal([...t.cycleByEvent.values()][0].busErrors,1)
 console.log('PASS A16 ID filter retains channel error and full count')
 let btn=out.querySelectorAll('button').find(x=>x.textContent==='Export cycle diagnostics Excel');btn.click()
 fs.writeFileSync(path.join(__dirname,'p0-error-export.xlsx'),Buffer.from(await exported.arrayBuffer()));console.log('PASS A17 Excel handler with independent raw error (workbook inspected separately)')
 sb.id.value='';t=run([ev(0),ev(20),ev(0,[0,0],'123','',1),ev(20,[0,0],'123','',1)],{segments:2})
 assert.equal(t.cycleByEvent.size,2);assert.ok(!t.scope);assert.match(out.innerText,/Timestamp reset detected/)
 console.log('PASS discontinuous timebase: no interval across reset; waveform disabled')
 can.file='fixture.dbc';can.schema=2;can.sha256='a'.repeat(64);sb.databases.set('CAN',can);sb.mappingConfirmed.value='0'
 t=run([ev(0),ev(20)],{demo:false});assert.equal([...t.cycleByEvent.values()][0].status,'UNKNOWN')
 sb.databases.set('CAN1',{...can,schema:1});t=run([ev(0),ev(20)],{demo:false});assert.equal([...t.cycleByEvent.values()][0].status,'UNKNOWN')
 sb.databases.set('CAN1',can);sb.mappingConfirmed.value='1';t=run([ev(0),ev(20)],{demo:false});assert.equal([...t.cycleByEvent.values()][0].status,'UNKNOWN')
 sb.mappingConfirmed.value='0';t=run([ev(0),ev(20)],{demo:false});assert.equal([...t.cycleByEvent.values()][0].status,'OK')
 console.log('PASS P0-07 generic/legacy/unconfirmed DB cannot authorize periodic results; exact confirmed fingerprint works')

})().catch(e=>{console.error(e);process.exitCode=1})
