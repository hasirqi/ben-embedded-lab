// Developer-authored synthetic tests: no customer data, no network.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const S=require('../signal-diagnostics.js'),I=require('../incident.js')
const src=fs.readFileSync(path.join(__dirname,'../portfolio.js'),'utf8'),cut=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))
const sb={Blob,File,TextDecoder,TextEncoder,DecompressionStream,crypto:require('node:crypto').webcrypto,H:(n,w=2)=>n.toString(16).toUpperCase().padStart(w,'0'),bad:s=>{throw Error(s||'bad')}}
vm.createContext(sb);vm.runInContext(cut('async function unzip(a','let file=log.field')+cut('function scheduleIntervals(t)','// Local timing settings')+cut('function parseDefs(text,kind)','const databases=new Map()')+';Object.assign(globalThis,{parse,parseDefs,codeOf,physical,captureEvidence})',sb)
const dbc=`BO_ 291 Cmd: 2 DEV
 SG_ Command : 0|8@1+ (1,0) [0|1] "" DEV
 SG_ Actual : 8|8@1+ (1,0) [0|100] "V" DEV
BO_ 292 Rsp: 2 DEV
 SG_ Ack : 0|8@1+ (1,0) [0|1] "" DEV
 SG_ Fault : 8|8@1+ (1,0) [0|3] "" DEV
BO_ 293 StateCounter: 2 DEV
 SG_ State : 0|8@1+ (1,0) [0|7] "" DEV
 SG_ Count : 8|4@1+ (1,0) [0|15] "" DEV
BO_ 294 Mux: 2 DEV
 SG_ Mode M : 0|8@1+ (1,0) [0|1] "" DEV
 SG_ Branch m1 : 8|8@1+ (1,0) [0|10] "" DEV
VAL_ 292 Fault 0 "Normal" 1 "Error";
VAL_ 293 State 0 "Idle" 1 "On" 2 "Run";
`
const db=sb.parseDefs(dbc,'CAN');db.file='fictional.dbc'
const decode=(d,e)=>{let raw=sb.codeOf(d,e);return {raw,label:d.states.get(raw),physical:sb.physical(d,raw)}}
const sig=(id,name,dir='Rx',bus='CAN1')=>({bus,id,dir,name})
const def=(id,type,signal,other)=>({id,type,signal,...other})
const raw=(id,type,signal,other)=>def(id,type,signal,{domain:'raw',...other})
const cmd=raw('follow','response',sig('123','Command'),{equals:1,response:{signal:sig('124','Ack'),domain:'raw',equals:1},deadlineMs:30,maxGapMs:20})
const stale=def('stale','stale',sig('124','Ack'),{maxGapMs:20})
const count=raw('cnt','counter',sig('125','Count'),{modulus:16,step:1,maxGapMs:30})
function line(t,id,data,dir='Rx',bus=1){return (t/1000).toFixed(6)+' '+bus+' '+id+' '+dir+' d '+data.length+' '+data.map(x=>x.toString(16).padStart(2,'0')).join(' ')}
async function capture(rows){return sb.parse(new File(['base hex timestamps absolute\n'+rows.join('\n')+'\n'],'fictional.asc'))}
const events=(rows)=>capture(rows)
function run(t,rules=[],extra={}){
 let dbFor=extra.dbFor||((bus)=>bus==='CAN1'?db:undefined),skip=extra.skip||t.skip,integrity=extra.integrity||sb.captureEvidence(t.events,dbFor,{abs:1,pct:10,maxMissing:8,plan:new Map()},skip)
 return S.evaluate({events:t.events,dbFor,decode,integrity,skip,rules,...extra})
}
const rule=(r,id)=>r.rules.find(x=>x.id===id)
let n=0
async function test(name,fn){await fn();console.log('PASS '+name);n++}
;(async()=>{
 let normal=await events([line(0,'123',[0,10]),line(1,'124',[0,0]),line(10,'123',[1,20]),line(11,'124',[0,0]),line(20,'123',[1,30]),line(21,'124',[1,0])])
 let late=await events([line(0,'123',[0,10]),line(1,'124',[0,0]),line(10,'123',[1,120]),line(11,'124',[0,1]),line(20,'123',[1,120]),line(21,'124',[0,1]),line(30,'123',[1,120]),line(31,'124',[0,1]),line(40,'123',[1,120]),line(41,'124',[0,1]),line(50,'123',[1,120]),line(51,'124',[1,0])])
 await test('Parsed ASC + DBC normal and late command: exact observed trigger, repeated command no restart, source positions',()=>{
  let a=run(normal,[cmd]),b=run(late,[cmd]),q=rule(b,'follow')
  assert.equal(rule(a,'follow').status,'CHECKED_NO_CLUE');assert.equal(q.status,'CLUE');assert.equal(q.coverage.triggers,1);assert.equal(q.violations,1)
  let e=b.evidence.find(x=>x.code==='RULE_RESPONSE_DEADLINE');assert.equal(e.t,41);assert.equal(e.priorTime,10);assert.equal(e.priorSignal,'Command');assert.equal(e.signal,'Ack');assert.equal(e.source,'fictional.asc');assert.equal(e.priorSource,e.source);assert.ok(e.priorRecord<e.record)
 })
 await test('Automatic explicit fault label, valid physical limits, state transition context, no fabricated diagnosis',async()=>{
  let t=await events([...late.events.map(e=>line(e.t,e.id,e.data)),line(60,'125',[0,15]),line(70,'125',[1,0]),line(80,'125',[7,1])]),r=run(t)
  assert.ok(r.automatic.counts.EXPLICIT_FAULT_STATE>0);assert.ok(r.automatic.counts.DEFINED_PHYSICAL_RANGE>0);assert.ok(r.automatic.counts.ENUM_UNMAPPED>0);assert.ok(r.automatic.counts.STATE_CHANGE>0)
  assert.ok(r.evidence.filter(e=>e.code==='ENUM_UNMAPPED').every(e=>e.kind==='uncertain'));assert.ok(r.limits.includes('NO_RULES'))
 })
 await test('Missing command samples, supersession, preexisting response, capture tail, same-time order all inconclusive',async()=>{
  for(let rows of [
   [line(0,'123',[0,0]),line(1,'124',[0,0]),line(10,'123',[1,0]),line(11,'124',[0,0]),line(21,'124',[0,0]),line(31,'124',[0,0]),line(41,'124',[0,0])],
   [line(0,'123',[0,0]),line(1,'124',[0,0]),line(10,'123',[1,0]),line(11,'124',[0,0]),line(20,'123',[0,0]),line(21,'124',[0,0]),line(41,'124',[0,0])],
   [line(0,'123',[0,0]),line(1,'124',[1,0]),line(10,'123',[1,0]),line(11,'124',[1,0])],
   [line(0,'123',[0,0]),line(1,'124',[0,0]),line(10,'123',[1,0]),line(11,'124',[0,0])],
   [line(0,'123',[0,0]),line(1,'124',[0,0]),line(10,'123',[1,0]),line(10,'124',[1,0])],
   [line(0,'123',[0,0]),line(1,'124',[0,0]),line(10,'124',[1,0]),line(10,'123',[1,0])],
   [line(0,'123',[1,0]),line(1,'124',[0,0]),line(10,'123',[1,0]),line(11,'124',[1,0])]
  ]){let q=rule(run(await events(rows),[cmd]),'follow');assert.equal(q.violations,0);assert.equal(q.status,'INCONCLUSIVE')}
 })
 await test('Direction/channel isolation and unconfirmed DB',async()=>{
  let t=await events([line(0,'123',[0,0]),line(1,'124',[0,0]),line(10,'123',[1,0]),line(11,'124',[1,0],'Tx'),line(12,'124',[1,0],'Rx',2),line(20,'123',[1,0]),line(21,'124',[0,0])])
  let r=run(t,[cmd]);assert.equal(rule(r,'follow').coverage.responseDecoded,2);assert.equal(rule(r,'follow').violations,0)
  r=run(t,[cmd],{dbFor:()=>undefined});assert.equal(rule(r,'follow').status,'NOT_EVALUATED');assert.equal(r.automatic.decodedSamples,0)
 })
 await test('Configured range, allowed values, transitions and units independently evaluated',async()=>{
  let t=await events([line(0,'125',[0,0]),line(10,'125',[1,1]),line(20,'125',[3,2]),line(30,'123',[0,100])])
  let r=run(t,[raw('val','allowedValues',sig('125','State'),{values:[0,1,2]}),raw('trans','transition',sig('125','State'),{allowed:[[0,1],[1,2]],maxGapMs:30}),def('range','range',sig('123','Actual'),{domain:'physical',unit:'V',min:0,max:99}),def('unit','range',sig('123','Actual'),{domain:'physical',unit:'A',min:0,max:99})])
  assert.equal(rule(r,'val').violations,1);assert.equal(rule(r,'trans').violations,1);assert.equal(rule(r,'range').violations,1);assert.equal(rule(r,'unit').status,'NOT_EVALUATED')
 })
 await test('Rate, moving versus stable qualified windows, capture gaps',async()=>{
  const rr=raw('rate','rate',sig('123','Actual'),{maxPerSecond:100,maxGapMs:30}),sr=raw('stuck','stuck',sig('123','Actual'),{windowMs:35,epsilon:1,minSamples:4,maxGapMs:30})
  let t=await events(Array.from({length:7},(_,i)=>line(i*10,'123',[0,i*5]))),r=run(t,[rr,sr])
  assert.ok(rule(r,'rate').violations);assert.equal(rule(r,'stuck').status,'CHECKED_NO_CLUE');assert.ok(rule(r,'stuck').coverage.qualifiedWindows)
  t=await events(Array.from({length:7},(_,i)=>line(i*10,'123',[0,42])));r=run(t,[sr]);assert.equal(rule(r,'stuck').violations,1)
  t=await events([line(0,'123',[0,42]),line(10,'123',[0,42]),line(80,'123',[0,42]),line(90,'123',[0,42])]);r=run(t,[sr]);assert.equal(rule(r,'stuck').violations,0);assert.ok(rule(r,'stuck').unknown)
 })
 await test('Counter wrap, width, cycle evidence availability and loss barriers',async()=>{
  let t=await events([line(0,'125',[0,15]),line(10,'125',[0,0]),line(20,'125',[0,0])]),r=run(t,[count])
  assert.equal(rule(r,'cnt').violations,1)
  r=run(t,[{...count,modulus:32}]);assert.equal(rule(r,'cnt').status,'NOT_EVALUATED');assert.ok(rule(r,'cnt').reasons.COUNTER_MODULUS_WIDTH)
  let cycleDb=sb.parseDefs(dbc+'\nBA_DEF_ BO_ "GenMsgCycleTime" INT 0 1000;\nBA_DEF_ BO_ "GenMsgSendType" ENUM "cyclic","event";\nBA_ "GenMsgCycleTime" BO_ 293 10;\nBA_ "GenMsgSendType" BO_ 293 0;','CAN'),dbFor=()=>cycleDb
  r=run(t,[count],{dbFor});assert.equal(rule(r,'cnt').violations,0);assert.ok(rule(r,'cnt').reasons.COUNTER_TIMING_UNVERIFIED)
  r=run(t,[count],{dbFor,periodRows:[{e:t.events[1],status:'OK'},{e:t.events[2],status:'LOSS'}]});assert.equal(rule(r,'cnt').evaluated,1);assert.equal(rule(r,'cnt').violations,0);assert.ok(rule(r,'cnt').unknown)
  r=run(t,[count],{dbFor,periodRows:[{e:t.events[1],status:'OK'},{e:t.events[2],status:'OK'}]});assert.equal(rule(r,'cnt').violations,1)
 })
 await test('Stale: live channel activity beyond bound, current and prior source references, tail unknown',async()=>{
  let t=await events([line(0,'124',[0,0]),line(10,'123',[0,0]),line(30,'123',[0,0])]),r=run(t,[stale]),q=rule(r,'stale')
  assert.equal(q.violations,1);let e=r.evidence.find(x=>x.code==='RULE_STALE');assert.equal(e.id,'123');assert.equal(e.priorId,'124');assert.equal(e.priorSignal,'Ack')
  t=await events([line(0,'124',[0,0]),line(10,'123',[0,0])]);q=rule(run(t,[stale]),'stale');assert.equal(q.violations,0);assert.equal(q.coverage.unmonitoredTail,1);assert.equal(q.status,'INCONCLUSIVE')
 })
 await test('CAN error barrier, global skipped input, timestamp reset and inactive mux never bridge',async()=>{
  let t=await events([line(0,'123',[0,0]),line(1,'124',[0,0]),line(10,'123',[1,0]),'0.012000 1 ErrorFrame',line(20,'123',[1,0]),line(21,'124',[1,0])]);assert.equal(rule(run(t,[cmd]),'follow').violations,0)
  let r=run(late,[cmd],{skip:new Map([['unparsed',1]])});assert.equal(rule(r,'follow').violations,0);assert.ok(rule(r,'follow').reasons.CAPTURE_INCOMPLETE)
  t=await events([line(0,'125',[0,8]),line(10,'125',[0,9]),line(0,'125',[0,2]),line(10,'125',[0,3])]);r=run(t,[count]);assert.equal(rule(r,'cnt').violations,0);assert.ok(r.limits.includes('TIMEBASE_BOUNDARY'))
  t=await events([line(0,'126',[0,255]),line(10,'126',[1,5])]);r=run(t,[raw('mux','range',sig('126','Branch'),{min:0,max:10})]);assert.equal(rule(r,'mux').violations,0);assert.equal(rule(r,'mux').coverage.muxInactive,1);assert.equal(rule(r,'mux').coverage.decoded,1)
 })
 await test('LDF logical and physical encodings distinguished; temporal checks withheld without aligned schedule',async()=>{
  let ldf=sb.parseDefs('Signals { S:8,0,A,B; } Frames { F:0x12,A,1 {S,0;} } Signal_encoding_types { E {logical_value,0,"Off";physical_value,1,100,1,0,"V";} } Signal_representation {E:S;}','LIN')
  let event=x=>({t:x,bus:'LIN1',id:'12',dir:'',data:[x],err:'',type:'DATA',record:x,source:'fictional.blf'})
  let t={events:[event(0),event(10),event(200)],skip:new Map()},r=run(t,[raw('lin','transition',sig('12','S','','LIN1'),{allowed:[[0,10]],maxGapMs:500})],{dbFor:()=>ldf})
  assert.equal(r.automatic.counts.ENUM_UNMAPPED,undefined);assert.equal(r.automatic.counts.LDF_ENCODING_UNMAPPED,1);assert.equal(rule(r,'lin').violations,0);assert.ok(rule(r,'lin').reasons.SCHEDULE_UNVERIFIED)
 })
 await test('LIN 10/30 to 80 ms schedule switch: tighter rule cannot misclassify legal slow schedule',()=>{
  let d=sb.parseDefs('Signals { Level:8,0,A,B; Ack:8,0,B,A; } Frames { Cmd:0x12,A,1 {Level,0;} Status:0x24,B,1 {Ack,0;} } Schedule_tables { Normal {Cmd delay 10 ms; Cmd delay 10 ms; Status delay 20 ms;} Slow {Cmd delay 40 ms; Status delay 40 ms;} }','LIN')
  let rows=[[0,'12'],[10,'12'],[20,'24'],[40,'12'],[50,'12'],[60,'24'],[80,'12'],[120,'24'],[160,'12'],[200,'24']]
  let es=rows.map(([t,id],i)=>({t,bus:'LIN1',id,dir:'',data:[0],err:'',type:'DATA',record:i,source:'fictional.blf'}))
  let normal={table:'Normal',status:'ALIGNED'},slow={table:'Slow',status:'ALIGNED'}
  let integrity={quality:new Map(),alignment:new Map(es.map(e=>[e,e.t<80?normal:slow])),inventory:[]}
  let t={events:es,skip:new Map()},r=run(t,[def('lin-stale','stale',sig('12','Level','','LIN1'),{maxGapMs:35})],{dbFor:()=>d,integrity})
  let q=rule(r,'lin-stale');assert.equal(q.violations,0);assert.ok(q.evaluated>0);assert.ok(q.reasons.RULE_SCHEDULE_CONFLICT)
  assert.ok(r.evidence.find(x=>x.code==='RULE_SCHEDULE_CONFLICT').expected===80)
 })
 await test('Physical rounding boundary and LDF logical-only values cannot create a false threshold/response clue',async()=>{
  let d=sb.parseDefs(dbc.replace('SG_ Command : 0|8@1+ (1,0)','SG_ Command : 0|8@1+ (0.1,0)').replace('SG_ Ack : 0|8@1+ (1,0)','SG_ Ack : 0|8@1+ (0.1,0)'), 'CAN')
  let t=await events([line(0,'123',[0,0]),line(1,'124',[0,0]),line(10,'123',[3,0]),line(11,'124',[3,0])])
  let r=run(t,[def('round-range','range',sig('123','Command'),{domain:'physical',unit:'',min:0,max:0.3}),def('round-enum','allowedValues',sig('123','Command'),{domain:'physical',unit:'',values:[0,0.3]}),def('round-trans','transition',sig('123','Command'),{domain:'physical',unit:'',allowed:[[0,0.3]],maxGapMs:20}),{...cmd,domain:'physical',unit:'',equals:0.3,response:{...cmd.response,domain:'physical',unit:'',equals:0.3}}],{dbFor:()=>d})
  assert.ok(r.rules.every(q=>q.status==='CHECKED_NO_CLUE'),JSON.stringify(r.rules))
  let ldf=sb.parseDefs('Signals { S:8,0,A,B; } Frames { F:0x12,A,1 {S,0;} } Signal_encoding_types { E {logical_value,0,"Off";logical_value,1,"On";} } Signal_representation {E:S;}','LIN')
  t={events:[{t:0,bus:'LIN1',id:'12',dir:'',data:[1],err:'',type:'DATA'}],skip:new Map()}
  r=run(t,[def('logical-physical','range',sig('12','S','','LIN1'),{domain:'physical',unit:'',min:0,max:1})],{dbFor:()=>ldf})
  assert.equal(rule(r,'logical-physical').status,'NOT_EVALUATED');assert.ok(rule(r,'logical-physical').reasons.LDF_PHYSICAL_UNDEFINED);assert.equal(r.automatic.signals[0].min,null)
 })
 await test('Bad rule set rejected atomically and package JSON loaded only on explicit read, size checked',async()=>{
  assert.equal(S.parseRules({version:1,rules:[cmd,cmd]}).rules.length,0)
  assert.equal(S.parseRules({version:1,rules:[cmd,{...count,modulus:0}]}).errors.length,1)
  let a=await I.catalog([new File([JSON.stringify({version:1,rules:[cmd]})],'review.json')]);assert.equal(a.entries[0].type,'RULE_JSON');assert.equal(S.parseRules(await (await a.entries[0].read()).text()).rules.length,1)
  let b=await I.catalog([new File(['x'.repeat(I.limits.rule+1)],'huge.json')]);await assert.rejects(()=>b.entries[0].read(),/FILE_SIZE_LIMIT/)
 })
 await test('Budgets remain explicit, observation counts preserved after detail cap',()=>{
  let r=run(late,[cmd],{limits:{checks:1,details:1,ruleWork:1000}});assert.ok(r.limits.includes('AUTO_BUDGET'));assert.ok(r.omitted>0||r.evidence.length<=1)
  r=run(late,[cmd],{limits:{ruleWork:1}});assert.ok(r.limits.includes('RULE_BUDGET'));assert.notEqual(rule(r,'follow').status,'CHECKED_NO_CLUE')
 })
 await test('Large single-frame duplicate definitions do not trigger quadratic scan; caps explicit',()=>{
  const defs=Array.from({length:20000},(_,i)=>({name:'D'+i,bits:[0],states:new Map(),ranges:[],f:1,o:0,unit:''}))
  let d={kind:'CAN',frames:new Map([['123',{id:'123',len:2,signals:defs}]])};let r=run(normal,[],{dbFor:()=>d,limits:{signals:100,checks:10000}})
  assert.equal(r.automatic.signals.length,100);assert.ok(r.limits.includes('SIGNAL_DETAIL_CAP'));assert.ok(r.limits.includes('AUTO_BUDGET'))
 })
 console.log('TOTAL '+n+' V14 developer validation groups')
})().catch(e=>{console.error(e);process.exitCode=1})
