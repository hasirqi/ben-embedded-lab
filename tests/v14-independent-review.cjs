// Independent V14 acceptance, not developer's regression. Use actual V13 parser and DB decoder.
// node v14-audit/independent-review.cjs incident-rc v14-audit/golden
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const [repo,fixtures,linFixtures]=process.argv.slice(2).map(p=>path.resolve(p))
const src=fs.readFileSync(path.join(repo,'portfolio.js'),'utf8')
const cut=(a,b)=>{const start=src.indexOf(a),end=src.indexOf(b,start);assert.ok(start>=0&&end>start);return src.slice(start,end)}
const sb={console,Blob,File,TextDecoder,TextEncoder,DecompressionStream,crypto:require('node:crypto').webcrypto,H:(n,w=2)=>n.toString(16).toUpperCase().padStart(w,'0'),bad:s=>{throw Error(s||'bad')}}
vm.createContext(sb)
vm.runInContext(cut('async function unzip(a','let file=log.field')+cut('function scheduleIntervals(t)','// Local timing settings')+cut('function parseDefs(text,kind)','const databases=new Map()')+';Object.assign(globalThis,{parse,parseDefs,physical,codeOf,captureEvidence,periodProfiles,makePeriodTracker})',sb)
const def=sb.parseDefs(fs.readFileSync(path.join(fixtures,'ReviewControl.dbc'),'utf8'),'CAN');def.file='ReviewControl.dbc';def.sha256='fictional-fingerprint';def.schema=2
const E=require(path.join(repo,'signal-diagnostics.js')),expected=JSON.parse(fs.readFileSync(path.join(fixtures,'expected.json')))
const eventsByName={}
const ref=(id,name,dir='Rx',bus='CAN1')=>({bus,id,dir,name})
const physical=(id,name,unit,dir='Rx')=>({signal:ref(id,name,dir),domain:'physical',unit})
const raw=(id,name,dir='Rx')=>({signal:ref(id,name,dir),domain:'raw'})
const rules=[
 {id:'range-temp',type:'range',...physical('322','Temp','degC'),min:-40,max:100},
 {id:'state-values',type:'allowedValues',...raw('322','State'),values:[0,1,2,3]},
 {id:'state-transition',type:'transition',...raw('322','State'),allowed:[[0,0],[0,1],[1,1],[1,2],[2,2],[2,3],[3,3],[3,0]],maxGapMs:30},
 {id:'temp-rate',type:'rate',...physical('322','Temp','degC'),maxPerSecond:100,maxGapMs:30},
 {id:'alive-stuck',type:'stuck',...raw('322','Alive'),windowMs:60,epsilon:0,minSamples:4,maxGapMs:30},
 {id:'alive-counter',type:'counter',...raw('322','Alive'),modulus:16,step:1,maxGapMs:30},
 {id:'stale-feedback',type:'stale',signal:ref('322','Actual'),maxGapMs:30},
 {id:'command-follow',type:'response',...physical('321','Demand','rpm','Tx'),equals:100,response:{...physical('322','Actual','rpm'),equals:100},deadlineMs:50,maxGapMs:30}
]
let count=0,fail=0
const check=async(n,fn)=>{try{await fn();console.log('PASS '+n);count++}catch(e){fail++;console.error('FAIL '+n+'\n'+e.stack)}}
function get(result,id){let r=result.rules.find(x=>x.id===id);assert.ok(r,'rule '+id);return r}
const decode=(d,e)=>{let raw=sb.codeOf(d,e);return {raw,label:d.states.get(raw),physical:sb.physical(d,raw)}}
function timingRows(events,dbFor,settings,integrity){
 const trackers=new Map(),rows=[]
 for(const e of events){
  if(e.err||integrity.quality.has(e)||['RTR','REQUEST'].includes(e.type))continue
  const key=[e.bus,e.id,e.dir,e.segment??0].join('|'),db=dbFor(e.bus),frame=db?.frames.get(e.id)
  if(!trackers.has(key))trackers.set(key,sb.makePeriodTracker(sb.periodProfiles(db,frame),settings,settings.plan.get(e.bus)||[]))
  const row=trackers.get(key)(e.t);if(row)rows.push({...row,e})
 }
 return rows
}
function run(events,selected=rules,dbFor=(bus)=>bus==='CAN1'?def:undefined,skip=new Map(),withTiming=true){
 const settings={abs:1,pct:10,maxMissing:8,plan:new Map()},integrity=sb.captureEvidence(events,dbFor,settings,skip)
 const parsed=E.parseRules({version:1,rules:selected});assert.equal(parsed.errors.length,0,JSON.stringify(parsed.errors))
 const r=E.evaluate({events,dbFor,decode,integrity,skip,rules:parsed.rules,periodRows:withTiming?timingRows(events,dbFor,settings,integrity):[]})
 return r
}
function report(name,r){console.log(name,r.rules.map(x=>[x.id,x.status,x.evaluated,x.violations,x.unknown]),'limits',r.limits)}
;(async()=>{
 await check('Independent parser and every physical/raw value against cantools reference, including signed Motorola and mux',async()=>{
  for(const [name,rows] of Object.entries(expected)){
    const out=await sb.parse(new File([fs.readFileSync(path.join(fixtures,name+'.asc'))],name+'.asc'));assert.equal(out.events.length,rows.length);assert.equal(out.skip.size,0)
    eventsByName[name]=out.events;
    for(const [i,r] of rows.entries()){
      let e=out.events[i],msg=name+' '+i
      assert.ok(Math.abs(e.t-r.t)<0.002,msg+' timestamp');assert.equal(e.bus,r.bus,msg+' bus')
      if(r.error){assert.ok(e.err,msg+' error');continue}
      assert.equal(e.id,r.id,msg+' id');assert.equal(e.dir,r.dir,msg+' dir');assert.deepEqual(Array.from(e.data),r.data,msg+' payload')
      const frame=def.frames.get(e.id)
      for(const sig of frame.signals){let v=decode(sig,e);if(Object.hasOwn(r.decoded,sig.name)){assert.ok(Math.abs(v.physical-r.decoded[sig.name])<1e-8,msg+' '+sig.name)}
      else assert.equal(v.raw,null,msg+' mux inactive '+sig.name)}
    }
  }
 })
 await check('Valid normal command response, legal transitions, modular counter wrap, no violations',()=>{const r=run(eventsByName.Normal);report('Normal',r);for(const q of r.rules)assert.equal(q.violations,0,q.id);assert.equal(get(r,'command-follow').status,'CHECKED_NO_CLUE');assert.ok(get(r,'command-follow').evaluated>0);assert.ok(get(r,'alive-counter').evaluated>1)})
 await check('Fault evidence: failed command-response, illegal state transition, range/rate and repeated counter',()=>{const r=run(eventsByName.FaultNoError);report('FaultNoError',r);for(const id of ['command-follow','state-transition','range-temp','temp-rate','alive-counter','alive-stuck']){const q=get(r,id);assert.ok(q.violations>0,id+' '+JSON.stringify(q));assert.ok(r.evidence.some(x=>x.ruleId===id&&x.index>=0&&x.source&&x.record!=null),id+' missing traceable evidence')}assert.ok(get(r,'state-values').violations===0)})
 await check('CAN error interrupts pending control diagnosis: no unqualified response verdict',()=>{const q=get(run(eventsByName.Fault),'command-follow');assert.equal(q.violations,0);assert.ok(q.unknown>0);assert.notEqual(q.status,'CHECKED_NO_CLUE')})
 await check('Capture ends before command deadline: never falsely classify failed response or checked pass',()=>{const r=run(eventsByName.Truncated);report('Truncated',r);const q=get(r,'command-follow');assert.equal(q.violations,0);assert.notEqual(q.status,'CHECKED_NO_CLUE');assert.ok(q.unknown>0)})
 await check('Superseded command does not become a failed response after original deadline',()=>{const r=run(eventsByName.Superseded);const q=get(r,'command-follow');assert.equal(q.violations,0);assert.notEqual(q.status,'CHECKED_NO_CLUE')})
 await check('Continuous channel traffic with missing expected feedback: explicit stale evidence not ECU failure claim',()=>{const r=run(eventsByName.MissingFeedback);report('MissingFeedback',r);assert.ok(get(r,'stale-feedback').violations>0);assert.equal(get(r,'command-follow').violations,0);assert.notEqual(get(r,'command-follow').status,'CHECKED_NO_CLUE')})
 await check('Command observations cease after trigger: unverified command persistence never a definitive deadline verdict',()=>{const q=get(run(eventsByName.MissingCommand),'command-follow');assert.equal(q.violations,0,JSON.stringify(q));assert.ok(q.unknown>0)})
 await check('Initial active command or preexisting matched response cannot be proof of command-response causation',()=>{for(const name of ['InitialActive','PreexistingResponse','TiedResponse']){const q=get(run(eventsByName[name]),'command-follow');assert.equal(q.violations,0,name);assert.notEqual(q.status,'CHECKED_NO_CLUE',name);assert.ok(q.unknown>0,name)}})
 await check('Direction and channel isolation: nonmatching Rx Command and CAN2 Feedback cannot poison Tx command response',()=>{const r=run(eventsByName.MultipleDirections);assert.equal(get(r,'command-follow').violations,0);assert.ok(get(r,'command-follow').evaluated>0)})
 await check('Counter with missing frames is inconclusive, not falsely failed or checked-normal',()=>{const r=run(eventsByName.Sparse,[rules.find(x=>x.id==='alive-counter')]);report('Sparse',r);const q=get(r,'alive-counter');assert.equal(q.violations,0);assert.ok(q.unknown>0);assert.notEqual(q.status,'CHECKED_NO_CLUE')})
 await check('Known cyclic counter with missing cycle verification is inconclusive rather than unqualified fault',()=>{let rule={...rules.find(x=>x.id==='alive-counter'),maxGapMs:100};const ev=eventsByName.Sparse;const q=get(run(ev,[rule],b=>b==='CAN1'?def:undefined,new Map(),false),'alive-counter');assert.equal(q.violations,0,JSON.stringify(q));assert.notEqual(q.status,'CHECKED_NO_CLUE');assert.ok(q.unknown>0);const actual=get(run(ev,[rule]),'alive-counter');assert.equal(actual.violations,0);assert.ok(actual.unknown>0)})
 await check('Counter modulus exceeding encoded bit capacity is unqualified',()=>{let rule={...rules.find(x=>x.id==='alive-counter'),modulus:32};const q=get(run(eventsByName.Normal,[rule]),'alive-counter');assert.equal(q.evaluated,0,JSON.stringify(q));assert.equal(q.violations,0);assert.equal(q.status,'NOT_EVALUATED')})
 await check('Unconfirmed database: no semantic rule evaluated and no false normal',()=>{const r=run(eventsByName.Fault,rules,()=>undefined);for(const q of r.rules){assert.equal(q.evaluated,0,q.id);assert.equal(q.violations,0,q.id);assert.notEqual(q.status,'CHECKED_NO_CLUE',q.id)}})
 await check('Mux inactive sample must not be evaluated as zero or reused without evidence',()=>{const r=run(eventsByName.Muxed,[{id:'mux-range',type:'range',...physical('323','MotorCurrent','A'),min:-20,max:20}]);const q=get(r,'mux-range');assert.equal(q.violations,0);assert.equal(q.evaluated,2);assert.ok(q.unknown>=1||q.coverage)})
 await check('Decimal scaling: physical 0.1 × 3 must match configured 0.3 without hiding real violations',()=>{const ev=eventsByName.Decimal,range={id:'decimal-range',type:'range',...physical('323','MotorCurrent','A'),min:-0.3,max:0.3},allowed={id:'decimal-allowed',type:'allowedValues',...physical('323','MotorCurrent','A'),values:[0.3,-0.3]};const r=run(ev,[range,allowed]);for(const q of r.rules){assert.equal(q.violations,0,JSON.stringify(q));assert.equal(q.evaluated,2)}const bad=get(run(ev,[{...range,max:0.299}]),'decimal-range');assert.equal(bad.violations,1)})
 await check('Wrong physical unit cannot silently compare numeric values',()=>{const r=run(eventsByName.Normal,[{id:'bad-unit',type:'range',...physical('322','Temp','K'),min:0,max:1}]);const q=get(r,'bad-unit');assert.equal(q.evaluated,0);assert.equal(q.violations,0);assert.notEqual(q.status,'CHECKED_NO_CLUE')})
 await check('Parse loss or invalid input must prevent inferred counter/rate verdict across contaminated capture',()=>{const r=run(eventsByName.Sparse,[rules.find(x=>x.id==='alive-counter')],b=>b==='CAN1'?def:undefined,new Map([['corrupt record',1]]));const q=get(r,'alive-counter');assert.equal(q.violations,0);assert.notEqual(q.status,'CHECKED_NO_CLUE')})
 await check('Automatic mode without rules: named explicit fault label and defined range, never whole-vehicle pass',()=>{const r=run(eventsByName.FaultNoError,[]);assert.ok(r.automatic.counts.EXPLICIT_FAULT_STATE>0);assert.ok(r.automatic.counts.DEFINED_PHYSICAL_RANGE>0);assert.ok(r.limits.includes('NO_RULES'));assert.ok(r.evidence.some(x=>x.code==='EXPLICIT_FAULT_STATE'&&x.label==='Error'&&x.index>=0&&x.record!=null));assert.notEqual(run(eventsByName.Normal,[]).outcome,'CHECKED_NO_CLUE')})
 await check('Bad rule file is rejected as an entire set; duplicates, invalid ranges, absent time bounds, invalid domain',()=>{for(const bad of [{...rules[0],min:200},{...rules[2],maxGapMs:undefined},{...rules[0],domain:'raw',unit:'degC'},{...rules[0],id:rules[1].id}]){const p=E.parseRules({version:1,rules:[rules[1],bad]});assert.ok(p.errors.length);assert.equal(p.rules.length,0)};assert.ok(E.parseRules('{').errors.length);assert.ok(E.parseRules({version:2,rules:[]}).errors.length)})
 await check('Timebase boundary cannot be bridged by counter or command-response',()=>{const es=eventsByName.Normal.map((e,i)=>({...e,segment:e.t>=120?1:0}));const r=run(es);assert.notEqual(get(r,'command-follow').status,'CHECKED_NO_CLUE');assert.equal(get(r,'command-follow').violations,0);assert.ok(r.limits.includes('TIMEBASE_BOUNDARY'))})
 await check('Evidence cap does not erase counts or create false normal',()=>{const ev=eventsByName.FaultNoError,parsed=E.parseRules({version:1,rules}).rules,integrity=sb.captureEvidence(ev,b=>b==='CAN1'?def:undefined,{abs:1,pct:10,maxMissing:8,plan:new Map()},new Map());const r=E.evaluate({events:ev,dbFor:b=>b==='CAN1'?def:undefined,decode,integrity,rules:parsed,periodRows:timingRows(ev,b=>b==='CAN1'?def:undefined,{abs:1,pct:10,maxMissing:8,plan:new Map()},integrity),limits:{details:2}});assert.equal(r.evidence.length,2);assert.ok(r.omitted>0);assert.ok(r.limits.includes('EVIDENCE_DETAIL_CAP'));assert.ok(get(r,'command-follow').violations>0);assert.equal(r.outcome,'CLUE')})
 if(linFixtures)await check('LIN real BLF: 10/30 ms Normal to 80 ms Slow; temporal rules respect schedule and legal gap conflict',async()=>{
  const db=sb.parseDefs(fs.readFileSync(path.join(linFixtures,'independent.ldf'),'utf8'),'LIN');db.file='independent.ldf';db.sha256='fictional-lin-fingerprint';db.schema=2
  const source='independent-lin-switch.blf',out=await sb.parse(new File([fs.readFileSync(path.join(linFixtures,source))],source)),events=out.events,dbFor=b=>b==='LIN1'?db:undefined
  const settings={abs:1,pct:10,maxMissing:8,plan:new Map([['LIN1',[{time:0,name:'Normal'},{time:200,name:'Slow'}]]])}
  const integrity=sb.captureEvidence(events,dbFor,settings,out.skip)
  assert.deepEqual(Array.from(integrity.windows,w=>[w.table,w.status]),[['Normal','ALIGNED'],['Slow','ALIGNED']])
  const stale={id:'lin-stale-35',type:'stale',signal:ref('12','Level','Rx','LIN1'),maxGapMs:35}
  const stuck={id:'lin-stuck',type:'stuck',signal:ref('12','Level','Rx','LIN1'),domain:'raw',windowMs:120,minSamples:3,epsilon:0,maxGapMs:90}
  const config=E.parseRules({version:1,rules:[stale,stuck]})
  assert.equal(config.errors.length,0)
  const r=E.evaluate({events,dbFor,decode,integrity,skip:out.skip,rules:config.rules,periodRows:timingRows(events,dbFor,settings,integrity)})
  const q=get(r,'lin-stale-35');assert.equal(q.violations,0,JSON.stringify(q));assert.ok(q.unknown>0);assert.notEqual(q.status,'CHECKED_NO_CLUE')
  const stuckClues=r.evidence.filter(x=>x.ruleId==='lin-stuck'&&x.kind==='clue')
  assert.ok(stuckClues.length>0,JSON.stringify(r.rules));assert.ok(stuckClues.every(x=>x.t>=200&&x.priorTime>=200),JSON.stringify(stuckClues))
 })
 console.log('TOTAL '+count+' passed, '+fail+' failed independent V14 acceptance groups');if(fail)process.exitCode=1
})().catch(e=>{console.error(e);process.exitCode=1})
