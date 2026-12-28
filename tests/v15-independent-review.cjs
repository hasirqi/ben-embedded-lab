// Independent reviewer: execute actual V15 core plus frozen V14 reference, never use developer fixtures.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const [repo,gold,oldGold]=process.argv.slice(2).map(x=>path.resolve(x))
const exp=JSON.parse(fs.readFileSync(path.join(gold,'expected.json'),'utf8'))
const V14=require(path.join(repo,'v15-v14-core.js'))
const src=fs.readFileSync(path.join(repo,'portfolio.js'),'utf8')
const cut=(a,b)=>{let i=src.indexOf(a),j=src.indexOf(b,i);assert(i>=0&&j>i);return src.slice(i,j)}
const sb={console,Blob,File,TextDecoder,TextEncoder,DecompressionStream,crypto:require('node:crypto').webcrypto,H:(n,w=2)=>n.toString(16).toUpperCase().padStart(w,'0'),bad:s=>{throw Error(s||'bad')}}
vm.createContext(sb)
vm.runInContext(cut('async function unzip(a','let file=log.field')+cut('function scheduleIntervals(t)','// Local timing settings')+cut('function parseDefs(text,kind)','const databases=new Map()')+';Object.assign(globalThis,{parse,parseDefs,physical,codeOf,captureEvidence})',sb)
const file=(n,dir=gold)=>new File([fs.readFileSync(path.join(dir,n))],n)
const plain=x=>JSON.parse(JSON.stringify(x,(k,v)=>v&&Object.prototype.toString.call(v)==='[object Map]'?[...v]:v))
let passed=0,failed=0
async function check(name,fn){try{await fn();console.log('PASS '+name);passed++}catch(e){console.error('FAIL '+name+'\n'+e.stack);failed++}}
const abs=(a,b,eps=.002)=>assert.ok(a!=null&&Math.abs(a-b)<eps,JSON.stringify({actual:a,expected:b}))
const nameOf=x=>(x.path||x.name||'').split(/[/\\]/).at(-1)
;(async()=>{
 await check('Generated worker parser parity with released V14 across independent CAN/LIN, ASC/TRC/BLF and source records',async()=>{
  let sets=[[gold,Object.keys(exp).filter(n=>Array.isArray(exp[n]))]]
  if(oldGold)sets.push([oldGold,fs.readdirSync(oldGold).filter(n=>/\.(?:asc|trc|blf)$/i.test(n))])
  let n=0
  for(let [dir,names] of sets)for(let f of names){
   let a,b,ea,eb;try{a=await sb.parse(file(f,dir))}catch(e){ea=String(e.message).split("|").at(-1)}try{b=await V14.parse(file(f,dir))}catch(e){eb=String(e.message).split("|").at(-1)}
   assert.equal(eb,ea,f+" rejected status");if(!ea)assert.deepEqual(plain(b),plain(a),f);n++
  }
  assert.ok(n>=3);console.log('  parser parity files:',n)
  for(let name of ['Reference.dbc','Alternate.dbc'])assert.deepEqual(plain(V14.parseDefs(fs.readFileSync(path.join(gold,name),'utf8'),'CAN')),plain(sb.parseDefs(fs.readFileSync(path.join(gold,name),'utf8'),'CAN')),name)
 })
 await check('Every independent raw frame and physical value matches python-can/cantools in V15 worker parser',async()=>{
  let db=V14.parseDefs(fs.readFileSync(path.join(gold,'Reference.dbc'),'utf8'),'CAN')
  for(let [name,rows] of Object.entries(exp)){if(!Array.isArray(rows))continue;const out=await V14.parse(file(name));assert.equal(out.events.length,rows.length);assert.equal(out.skip.size,0);assert.equal(out.sha256,exp.sha256[name])
   for(let [i,r] of rows.entries()){let e=out.events[i],tag=name+' '+i;abs(e.t,r.t);assert.equal(e.bus,r.bus,tag);assert.equal(e.id,r.id,tag);assert.equal(e.dir,r.dir,tag);assert.deepEqual(e.data,r.data,tag)
    if(r.decoded)for(let d of db.frames.get(e.id).signals)abs(V14.physical(d,V14.codeOf(d,e)),r.decoded[d.name],1e-9)
   }
  }
 })
 if(!fs.existsSync(path.join(repo,'workbench-core.js'))){console.log('V15 workbench core not ready; only parser acceptance ran');return}
 const W=require(path.join(repo,'workbench-core.js')),session=new W.Session()
 let catalog,ids={},dbs={},A,B,M,R
 const s=(captureId,bus='CAN1',id='322',dir='Rx',signal='Actual',segment=0)=>({captureId,bus,id,dir,signal,segment})
 const cfg=(captureId,bus,dbId,rulesName)=>({captureId,bindings:dbId?{[bus]:dbId}:{},confirmed:!!dbId,rulesText:rulesName?fs.readFileSync(path.join(gold,rulesName),'utf8'):'{"version":1,"rules":[]}',settings:{auto:true,abs:1,pct:10,plan:''}})
 await check('Catalog retains all distinct captures, alternative DBs, unreviewed rule candidates and unanalysed attachment',async()=>{
  catalog=await session.catalog([file('Fictional_MultiLog.zip'),file('Unsafe.zip')])
  assert.equal(catalog.captures.length,4);assert.equal(catalog.dbs.length,2);assert.equal(catalog.ruleFiles.length,2)
  assert.ok(catalog.warnings.some(x=>x.reason==='ZIP_UNSAFE_PATH'));assert.ok(!catalog.manifest.some(x=>x.path.includes('../')))
  assert.ok(catalog.manifest.some(x=>nameOf(x)==='Customer_description.md'&&x.status==='NOT_ANALYZED'))
  assert.ok(catalog.manifest.filter(x=>x.type==='RULE_JSON').every(x=>x.status==='CANDIDATE_NOT_APPLIED'))
  for(let x of catalog.captures)ids[nameOf(x)]=x.id;for(let x of catalog.dbs)dbs[nameOf(x)]=x.id
  A=ids['Reference_Run.asc'];B=ids['Incident_Run.asc'];M=ids['Missing_Run.asc'];R=ids['Reset_Run.asc']
  assert(A&&B&&M&&R&&dbs['Reference.dbc']&&dbs['Alternate.dbc'])
 })
 await check('Capture inspection matches independent observed counts and keeps channels, directions, STD/EXT separate',async()=>{
  for(let [captureId,n] of [[A,'Reference_Run.asc'],[B,'Incident_Run.asc']]){
   let result=await session.inspect(captureId);assert.equal(result.events,exp[n].length);assert.equal(result.sha256,exp.sha256[n]);assert.equal(result.sourceSha256,exp.sha256[n])
   let g=new Map();for(let e of exp[n]){let k=[e.bus,e.id,e.dir].join('/');g.set(k,(g.get(k)||0)+1)}
   assert.equal(result.groups.length,g.size);for(let e of result.groups)assert.equal(e.frames,g.get([e.bus,e.id,e.dir].join('/')),JSON.stringify(e))
   assert.ok(result.channels.some(x=>x.candidates.some(c=>c.sha256===exp.sha256['Reference.dbc']&&c.consistent>0)))
  }
 })
 await check('Unconfirmed project database cannot produce semantic findings; raw analysis allowed',async()=>{
  await assert.rejects(()=>session.analyze({...cfg(A,'CAN1',dbs['Reference.dbc']),confirmed:false}),/CONFIRMATION/)
  let r=await session.analyze(cfg(A,'CAN1',null));assert.equal(r.summary.events,15);assert.equal(r.summary.decodedSamples,0);assert.notEqual(r.summary.observation,'CHECKED_SCOPE_NO_CLUE');assert.equal(r.rules.length,0)
 })
 await check('Explicit per-capture DB/rule confirmation produces traceable fault state/range and transition clues',async()=>{
  let a=await session.analyze(cfg(A,'CAN1',dbs['Reference.dbc'],'Reference_Rules.json')),b=await session.analyze(cfg(B,'CAN2',dbs['Reference.dbc'],'Incident_Rules.json'))
  assert.equal(a.sha256,exp.sha256['Reference_Run.asc']);assert.equal(b.sha256,exp.sha256['Incident_Run.asc']);assert.equal(b.config.databases[0].sha256,exp.sha256['Reference.dbc'])
  assert.ok(a.rules.every(x=>x.violations===0),JSON.stringify(a.rules))
  assert.ok(b.rules.some(x=>x.id==='state-order'&&x.violations>0));assert.ok(b.rules.some(x=>x.id==='feedback-temp'&&x.violations>0))
  assert.ok(b.evidence.some(x=>x.kind==='clue'&&x.signal==='Temp'&&x.source.includes('Incident_Run.asc')&&x.record>0))
  assert.equal(b.summary.observation,'OBSERVED_CLUES');assert.ok(b.summary.limits.includes('OTHER_LOGS_NOT_CORRELATED'))
 })
 await check('Independent compare: only explicit CAN1/CAN2 322 Rx paired, B loses one observation; correct gaps/physical delta',async()=>{
  let c=await session.compare({a:s(A),b:s(B,'CAN2'),mode:'independent'});console.log('  A/B',c.a.metrics,c.b.metrics,c.delta,c.limits)
  assert.equal(c.a.metrics.observedFrames,6);assert.equal(c.b.metrics.observedFrames,5);assert.equal(c.delta.observedFrames,-1)
  abs(c.a.metrics.meanGapMs,20);abs(c.b.metrics.meanGapMs,25);abs(c.b.metrics.maxGapMs,40)
  assert.equal(c.a.signal.physicalMax,100);assert.equal(c.b.signal.physicalMax,0);assert.equal(c.delta.signal_physicalMax,-100);assert.equal(c.signalCompatible,true)
  assert.ok(c.limits.includes('INDEPENDENT_TIMEBASES'));assert.ok(c.a.evidence.every(x=>x.bus==='CAN1'&&x.dir==='Rx'));assert.ok(c.b.evidence.every(x=>x.bus==='CAN2'&&x.dir==='Rx'))
 })
 await check('Relative anchor comparison uses only declared independent windows, never aligns by itself',async()=>{
  let c=await session.compare({a:s(A),b:s(B,'CAN2'),mode:'relative',anchorA:0,anchorB:100,durationMs:100})
  assert.equal(c.a.scope.fromMs,0);assert.equal(c.a.scope.toMs,100);assert.equal(c.b.scope.fromMs,100);assert.equal(c.b.scope.toMs,200)
  assert.equal(c.a.metrics.observedFrames,5);assert.equal(c.b.metrics.observedFrames,4);assert.equal(c.delta.observedFrames,-1)
  assert.ok(c.limits.includes('USER_DECLARED_ANCHORS_NOT_CLOCK_SYNCHRONIZATION'))
  await assert.rejects(()=>session.compare({a:s(A),b:s(B,'CAN2'),mode:'relative',anchorA:0,anchorB:100,durationMs:-1}),/ANCHOR/)
  c=await session.compare({a:s(A),b:s(B,'CAN2'),mode:'relative',anchorA:0,anchorB:100,durationMs:1000});assert.ok(c.a.status==='PARTIAL'&&c.b.status==='PARTIAL');assert.equal(c.delta.observedFrames,null)
 })
 await check('Missing frame on one side stays unavailable; missing is not numerical zero or proof of loss',async()=>{
  await session.analyze(cfg(M,'CAN2',null))
  let c=await session.compare({a:s(A),b:s(M,'CAN2'),mode:'independent'});assert.equal(c.b.status,'UNAVAILABLE');assert.equal(c.b.metrics,null);assert.equal(c.delta.observedFrames,null);assert.equal(c.delta.signal_physicalMax,null)
 })
 await check('Different database revision with equal signal names cannot yield a physical delta',async()=>{
  await session.analyze(cfg(B,'CAN2',dbs['Alternate.dbc'],'Incident_Rules.json'))
  assert.equal(session.comparison,null)
  let c=await session.compare({a:s(A),b:s(B,'CAN2'),mode:'independent'})
  assert.equal(c.b.dbSha256,exp.sha256['Alternate.dbc']);assert.equal(c.signalCompatible,false);assert.equal(c.delta.signal_physicalMax,null);assert.ok(c.limits.includes('SIGNAL_SEMANTICS_OR_COVERAGE_UNVERIFIED'))
  await session.analyze(cfg(B,'CAN2',dbs['Reference.dbc'],'Incident_Rules.json'))
 })
 await check('Unequal windows keep side counts but exclude unqualified count differences',async()=>{
  let c=await session.compare({a:{...s(A),fromMs:0,toMs:100},b:{...s(B,'CAN2'),fromMs:100,toMs:180},mode:'independent'})
  assert.equal(c.a.metrics.observedFrames,5);assert.equal(c.b.metrics.observedFrames,3);assert.equal(c.delta.observedFrames,null);assert.ok(c.limits.includes('WINDOW_DURATIONS_DIFFER'))
 })
 await check('Timebase reset must require explicit segment and never compute cross-segment interval',async()=>{
  let r=await session.analyze(cfg(R,'CAN1',dbs['Reference.dbc']));assert.equal(r.summary.segments,2)
  const selected={...s(R),segment:undefined};await assert.rejects(()=>session.compare({a:selected,b:s(A),mode:'independent'}),/SEGMENT|SELECTION/)
  let c=await session.compare({a:s(R,'CAN1','322','Rx','Actual',1),b:s(A),mode:'independent'})
  assert.equal(c.a.metrics.observedFrames,2);assert.equal(c.a.metrics.validIntervals,1);abs(c.a.metrics.meanGapMs,20);assert.ok(c.a.evidence.every(x=>x.segment===1))
 })
 await check('Context source hashes and original payloads for both captures; reject wrong capture fingerprint',async()=>{
  let r=session.results.get(B),e=r.evidence.find(x=>x.kind==='clue'&&x.signal==='Temp')
  assert.ok(e)
  let c=await session.context({captureId:B,index:e.index,sha256:r.sha256,signal:'Temp'})
  let actual=exp['Incident_Run.asc'][e.index];assert.equal(c.selected.source.includes('Incident_Run.asc'),true);assert.equal(c.selected.payload,actual.data.map(v=>v.toString(16).toUpperCase().padStart(2,'0')).join(' '));abs(c.selected.t,actual.t)
  assert.ok(c.waveform.every(x=>x.index>=0))
  await assert.rejects(()=>session.context({captureId:B,index:e.index,sha256:exp.sha256['Reference_Run.asc']}),/STALE|HASH/)
 })
 await check('Scan all does not overwrite already explicitly confirmed engineering analysis or rule settings',async()=>{
  let prior=session.results.get(B);assert.equal(prior.config.confirmed,true);let scan=await session.scan()
  assert.ok(scan.completed.length>=0);let after=session.results.get(B);assert.equal(after.config.confirmed,true);assert.equal(after.config.rulesText,prior.config.rulesText);assert.equal(after.revision,prior.revision)
 })
 await check('Invalidated settings withdraw old result and comparison; export must not include stale evidence',async()=>{
  let c=await session.compare({a:s(A),b:s(B,'CAN2'),mode:'independent'});assert.equal(c.signalCompatible,true)
  session.invalidate(B);assert.equal(session.comparison,null);await assert.rejects(()=>session.compare({a:s(A),b:s(B,'CAN2'),mode:'independent'}),/CURRENT_ANALYSIS/)
  await session.analyze(cfg(B,'CAN2',dbs['Reference.dbc'],'Incident_Rules.json'))
  await session.compare({a:s(A),b:s(B,'CAN2'),mode:'relative',anchorA:0,anchorB:100,durationMs:100})
  let blob=await session.exportReport();assert.equal(blob.type,'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');fs.writeFileSync(path.join(gold,'independent-report.xlsx'),Buffer.from(await blob.arrayBuffer()))
 })
 await check('Channel cardinality limit is explicit; over-limit capture cannot produce an analysis or false normal',async()=>{
  let make=n=>new File(['base hex timestamps absolute\n'+Array.from({length:n},(_,i)=>`${(i*.02).toFixed(3)} ${i+1} 333 Rx d 1 01`).join('\n')],'many.asc')
  let allowed=new W.Session(),ca=await allowed.catalog([make(128)])
  let r=await allowed.inspect(ca.captures[0].id);assert.equal(r.channels.length,128)
  let denied=new W.Session(),cb=await denied.catalog([make(129)]),id=cb.captures[0].id
  await assert.rejects(()=>denied.inspect(id),/CHANNEL_COUNT_LIMIT/)
  let scan=await denied.scan();assert.equal(scan.failed[0].reason,'CHANNEL_COUNT_LIMIT');assert.equal(denied.results.size,0)
  assert.ok(scan.manifest.some(x=>x.status.includes('CHANNEL_COUNT_LIMIT')))
 })
 await check('Large ASC exact indexing; unsafe format/multiple trigger explicitly rejected',async()=>{
  let relative=await W.splitLargeASC(new File(['base hex timestamps relative\n0.02 1 333 Rx d 1 00\n'],'relative.asc')).then(()=>false,()=>true);assert(relative)
  await assert.rejects(()=>W.splitLargeASC(new File(['base hex timestamps absolute\nBegin Triggerblock\n0.000 1 333 Rx d 1 00\nEnd Triggerblock\nBegin Triggerblock\n0.001 1 333 Rx d 1 01\n'],'multi.asc')),/TRIGGER/)
  await assert.rejects(()=>W.splitLargeASC(new File(['base hex timestamps absolute\n0.0 1 333 Rx d 1 00\nbase hex timestamps relative\n0.01 1 333 Rx d 1 01\n'],'mixed.asc')),/HEADER|RELATIVE/)
  if(!exp.large)return
  const big=file('Large_Absolute.asc'),index=await W.splitLargeASC(big);assert.equal(index.sourceSha256,exp.sha256['Large_Absolute.asc']);assert.equal(index.lines,exp.large.lineCount);assert.ok(index.ranges.length>=2)
  let pos=0,line=1;for(let r of index.ranges){assert.equal(r.fromByte,pos);assert.equal(r.firstLine,line);assert.ok(r.toByte>r.fromByte&&r.lastLine>=r.firstLine);pos=r.toByte;line=r.lastLine+1}assert.equal(pos,exp.large.bytes);assert.equal(line,exp.large.lineCount+1)
 })
 if(exp.large)await check('Actual 70 MiB 320k-frame large ASC: complete partition counts, original byte/line provenance, fragment SHA, no cross-fragment verdict',async()=>{
  const bigSession=new W.Session(),f=file('Large_Absolute.asc'),c=await bigSession.catalog([f]);assert.ok(c.captures.length>=2);let count=0
  let buf=fs.openSync(path.join(gold,'Large_Absolute.asc'),'r')
  try{
   for(let entry of c.captures){
    let frag=entry.fragment;assert.ok(frag);assert.equal(frag.sourceSha256,exp.sha256['Large_Absolute.asc'])
    let r=await bigSession.analyze({captureId:entry.id,settings:{auto:false}})
    let expectedCount=frag.lastLine-frag.firstLine+1-(frag.firstLine===1?1:0);assert.equal(r.summary.events,expectedCount);count+=r.summary.events
    assert.ok(r.summary.limits.includes('INDEPENDENT_ASC_FRAGMENT'));assert.notEqual(r.summary.observation,'CHECKED_SCOPE_NO_CLUE')
    let h=require('node:crypto').createHash('sha256');if(frag.prefix)h.update('base hex timestamps absolute\n')
    let part=Buffer.alloc(1024*1024),pos=frag.fromByte;while(pos<frag.toByte){let n=fs.readSync(buf,part,0,Math.min(part.length,frag.toByte-pos),pos);assert.ok(n>0);h.update(part.subarray(0,n));pos+=n}
    assert.equal(r.sha256,h.digest('hex'))
    for(let [i,record] of [[0,Math.max(2,frag.firstLine)],[r.summary.events-1,frag.lastLine]]){
      let ctx=await bigSession.context({captureId:entry.id,index:i,sha256:r.sha256});assert.equal(ctx.selected.record,record);assert.equal(ctx.selected.source,'Large_Absolute.asc');abs(ctx.selected.t,(record-2)*20);assert.equal(ctx.selected.payload,((record-2)%256).toString(16).toUpperCase().padStart(2,'0'))
    }
   }
  }finally{fs.closeSync(buf)}
  assert.equal(count,exp.large.records)
  let rejected=await new W.Session().catalog([file('Large_Relative.asc')]);assert.equal(rejected.captures.length,0);assert.ok(rejected.warnings.length)
 })
 console.log('TOTAL '+passed+' passed, '+failed+' failed independent V15 groups');if(failed)process.exitCode=1
})().catch(e=>{console.error(e);process.exitCode=1})
