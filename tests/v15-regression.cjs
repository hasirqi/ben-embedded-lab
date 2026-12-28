// Developer-owned synthetic workbench regression. No customer data/network.
const assert=require('node:assert/strict'),crypto=require('node:crypto')
const {Session,splitLargeASC,limits}=require('../workbench-core.js')
const file=(text,name)=>new File([text],name)
const asc=(base,channel,rows)=>'base hex timestamps absolute\n'+rows.map(([dt,id,v])=>((base+dt)/1000).toFixed(6)+' '+channel+' '+id+' Rx d 1 '+v.toString(16).padStart(2,'0')).join('\n')+'\n'
const dbc='BO_ 291 Measurement: 1 ECU\n SG_ Level : 0|8@1+ (0.5,0) [0|100] "V" ECU\n'
const fixture=()=>{
 let a=file(asc(0,1,[[0,'123',10],[20,'123',20],[40,'123',30]]),'A.asc')
 let b=file(asc(100,2,[[0,'123',20],[20,'123',25],[40,'123',40]]),'B.asc')
 let m=file(asc(0,1,[[0,'124',1],[20,'124',1]]),'Missing.asc')
 let db=file(dbc,'Fictional.dbc')
 let rule=file(JSON.stringify({version:1,rules:[{id:'b-range',type:'range',signal:{bus:'CAN2',id:'123',dir:'Rx',name:'Level'},domain:'physical',unit:'V',min:0,max:15}]}),'Rules.json')
 return {a,b,m,db,rule}
}
const hash=async f=>crypto.createHash('sha256').update(new Uint8Array(await f.arrayBuffer())).digest('hex')
const pair=(captureId,bus,id='123',extra={})=>({captureId,bus,id,dir:'Rx',segment:0,signal:'Level',...extra})
let passed=0
async function test(name,fn){await fn();console.log('PASS '+name);passed++}
;(async()=>{
 const f=fixture(),s=new Session();let cat,A,B,M,D,R,rA,rB
 await test('Independent catalog, hash, channel and DB candidates; arbitrary attachment not analysed',async()=>{
  cat=await s.catalog([f.a,f.b,f.m,f.db,f.rule,file('Fictional customer description','notes.md')])
  assert.equal(cat.captures.length,3);assert.equal(cat.dbs.length,1);assert.equal(cat.ruleFiles.length,1)
  assert.equal(cat.manifest.find(x=>x.path==='Rules.json').status,'CANDIDATE_NOT_APPLIED')
  assert.equal(cat.manifest.find(x=>x.path==='notes.md').status,'NOT_ANALYZED')
  A=cat.captures[0].id;B=cat.captures[1].id;M=cat.captures[2].id;D=cat.dbs[0].id;R=cat.ruleFiles[0].id
  let i=await s.inspect(A);assert.equal(i.sha256,await hash(f.a));assert.equal(i.events,3);assert.equal(i.channels[0].candidates[0].sha256,await hash(f.db))
  let loaded=await s.loadRule(R);assert.equal(loaded.sha256,await hash(f.rule))
 })
 await test('Database confirmation required and raw result cannot imply normal',async()=>{
  await assert.rejects(()=>s.analyze({captureId:A,bindings:{CAN1:D},confirmed:false}),/DB_CONFIRMATION_REQUIRED/)
  let r=await s.analyze({captureId:A,settings:{auto:false}});assert.equal(r.summary.decodedSamples,0);assert.notEqual(r.summary.observation,'CHECKED_SCOPE_NO_CLUE')
 })
 await test('Per-capture semantic analysis and signal evidence provenance',async()=>{
  rA=await s.analyze({captureId:A,bindings:{CAN1:D},confirmed:true})
  rB=await s.analyze({captureId:B,bindings:{CAN2:D},confirmed:true,rulesText:await f.rule.text()})
  assert.equal(rA.summary.decodedSamples,3);assert.equal(rB.rules[0].violations,1)
  let ev=rB.evidence.find(x=>x.ruleId==='b-range'&&x.kind==='clue');assert.equal(ev.signal,'Level');assert.equal(ev.value,20);assert.equal(ev.source,'B.asc');assert.ok(ev.record>0)
  let c=await s.context({captureId:B,index:ev.index,sha256:rB.sha256,signal:'Level'})
  assert.equal(c.selected.record,ev.record);assert.equal(c.signal.name,'Level');assert.ok(c.waveform.some(x=>x.physical===20))
 })
 await test('Raw scan preserves confirmed analyses and pending project draft manifest',async()=>{
  let q=await s.scan(undefined,undefined,[M]);assert.deepEqual(q.skipped,[A,B]);assert.deepEqual(q.skippedDrafts,[M]);assert.equal(q.manifest.find(x=>x.id===M).status,'PROJECT_DRAFT_NOT_APPLIED')
  assert.equal(s.results.get(B).config.databases[0].sha256,await hash(f.db));assert.equal(s.results.get(B).rules[0].violations,1)
  let out=s.exportReport();assert.ok(out instanceof Blob);assert.ok((new TextDecoder().decode(await out.arrayBuffer())).includes('PROJECT_DRAFT_NOT_APPLIED'))
 })
 await test('Explicit cross-channel A/B pair uses independent anchors, identical DB semantics and observed differences',async()=>{
  let c=await s.compare({a:pair(A,'CAN1'),b:pair(B,'CAN2'),mode:'relative',anchorA:0,anchorB:100,durationMs:40})
  assert.equal(c.a.scope.fromMs,0);assert.equal(c.b.scope.fromMs,100);assert.equal(c.a.metrics.observedFrames,3);assert.equal(c.b.metrics.observedFrames,3)
  assert.equal(c.delta.meanGapMs,0);assert.equal(c.delta.signal_physicalMax,5);assert.ok(c.signalCompatible);assert.ok(c.limits.includes('USER_DECLARED_ANCHORS_NOT_CLOCK_SYNCHRONIZATION'))
  assert.ok(c.a.evidence.some(x=>x.record>0))
 })
 await test('Unequal independent windows suppress count delta; missing side remains unavailable, not zero',async()=>{
  let c=await s.compare({a:pair(A,'CAN1','123',{fromMs:0,toMs:40}),b:pair(B,'CAN2','123',{fromMs:100,toMs:120})})
  assert.equal(c.a.metrics.observedFrames,3);assert.equal(c.b.metrics.observedFrames,2);assert.equal(c.delta.observedFrames,null)
  await s.analyze({captureId:M})
  c=await s.compare({a:pair(A,'CAN1'),b:pair(M,'CAN1')});assert.equal(c.b.status,'UNAVAILABLE');assert.equal(c.b.metrics,null);assert.equal(c.delta.observedFrames,null)
 })
 await test('A/B analysis revision invalidation prevents stale report and context',async()=>{
  await s.compare({a:pair(A,'CAN1'),b:pair(B,'CAN2')});s.invalidate(B);assert.equal(s.comparison,null)
  await assert.rejects(()=>s.compare({a:pair(A,'CAN1'),b:pair(B,'CAN2')}),/COMPARE_REQUIRES_CURRENT_ANALYSIS/)
  await assert.rejects(()=>s.context({captureId:B,index:0,sha256:rB.sha256}),/STALE_OR_UNANALYZED_CAPTURE/)
 })
 await test('Multiple clock-reset segments require an explicit segment, direction field cannot be omitted',async()=>{
  const x=new Session(),a=file(asc(0,1,[[0,'123',1],[20,'123',2],[0,'123',3],[20,'123',4]]),'Reset.asc'),b=file(asc(0,1,[[0,'123',1],[20,'123',2]]),'Ref.asc'),c=await x.catalog([a,b]);let [i,j]=c.captures.map(q=>q.id)
  await x.analyze({captureId:i});await x.analyze({captureId:j})
  await assert.rejects(()=>x.compare({a:{captureId:i,bus:'CAN1',id:'123',dir:'Rx'},b:pair(j,'CAN1')}),/EXPLICIT_SEGMENT_REQUIRED/)
  await assert.rejects(()=>x.compare({a:{captureId:i,bus:'CAN1',id:'123',segment:0},b:pair(j,'CAN1')}),/INVALID_COMPARISON_SELECTION/)
 })
 await test('Strict large-ASC eligibility rejects relative/decimal/mixed/bare-CR/NUL and duplicate headers',async()=>{
  for(let text of ['base hex timestamps relative\n0.000 1 123 Rx d 1 01','base dec timestamps absolute\n0.000 1 123 Rx d 1 01','base hex timestamps absolute\nbase hex timestamps absolute\n0.000 1 123 Rx d 1 01','base hex timestamps absolute\n(1.0) can0 123#01','base hex timestamps absolute\r0.000 1 123 Rx d 1 01','base hex timestamps absolute\n\0','base hex timestamps absolute\n;$FILEVERSION=2.1\n0.000 1 123 Rx d 1 01'])await assert.rejects(()=>splitLargeASC(file(text,'invalid.asc')))
 })
 await test('Actual >64 MiB CRLF ASC fragment indexing preserves original bytes, SHA and final unterminated source line',async()=>{
  const repeated='//'+('x'.repeat(8190))+'\r\n',n=8300
  let large=new File(['base hex timestamps absolute\r\n','0.000000 1 123 Rx d 1 01\r\n',repeated.repeat(n),'1.000000 1 123 Rx d 1 02'],'LargeSynthetic.asc')
  assert.ok(large.size>64*1024*1024);assert.ok(large.size<=limits.largeASC)
  let z=new Session(),c=await z.catalog([large]),fr=c.captures.map(q=>q.fragment)
  assert.ok(fr.length>=2);assert.equal(fr[0].fromByte,0);assert.equal(fr.at(-1).toByte,large.size);assert.equal(fr.at(-1).lastLine,n+3)
  for(let i=1;i<fr.length;i++){assert.equal(fr[i].fromByte,fr[i-1].toByte);assert.equal(fr[i].firstLine,fr[i-1].lastLine+1)}
  let last=c.captures.at(-1),r=await z.analyze({captureId:last.id});assert.equal(r.sourceSha256,await hash(large));assert.ok(r.summary.limits.includes('INDEPENDENT_ASC_FRAGMENT'))
  let ref=await z.context({captureId:last.id,index:0,sha256:r.sha256});assert.equal(ref.selected.record,n+3);assert.equal(ref.selected.source,large.name)
 })
 await test('128-channel resource cap fails explicitly rather than producing candidate explosion',async()=>{
  const rows=Array.from({length:129},(_,i)=>(i/1000).toFixed(6)+' '+(i+1)+' 123 Rx d 1 01')
  let x=new Session(),c=await x.catalog([file('base hex timestamps absolute\n'+rows.join('\n'),'TooManyChannels.asc')])
  await assert.rejects(()=>x.inspect(c.captures[0].id),/CHANNEL_COUNT_LIMIT/)
 })
 console.log('TOTAL '+passed+' V15 developer validation groups')
})().catch(e=>{console.error(e);process.exitCode=1})
