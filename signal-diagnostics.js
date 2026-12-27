// V14.0 local-only diagnostic engine. Rules describe engineering expectations,
// never inferred OEM semantics or a vehicle pass/root-cause verdict.
;(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.BenSignalDiagnostics=factory()})(typeof globalThis==='object'?globalThis:this,function(){
'use strict'
const LIMITS=Object.freeze({rules:64,jsonChars:131072,checks:2200000,details:2500,signals:4000,ruleWork:12000000})
const temporal=new Set(['transition','rate','stuck','counter','stale','response'])
const types=new Set(['range','allowedValues',...temporal])
const finite=Number.isFinite, safe=Number.isSafeInteger
const rawLabel=/^(?:fault|error|failure|malfunction|active fault|fault active|error active|故障|故障あり|異常|異常あり|错误|故障激活)$/i
function idOf(s){
 if(typeof s!=='string'||!/^(?:0x)?[0-9a-f]{1,8}x?$/i.test(s))return null
 let ext=/x$/i.test(s),n=parseInt(s.replace(/^0x/i,'').replace(/x$/i,''),16)
 return n<0||n>(ext?0x1fffffff:0x7ff)?null:n.toString(16).toUpperCase()+(ext?'x':'')
}
function signalOf(s){
 if(!s||typeof s!=='object'||Array.isArray(s)||typeof s.bus!=='string'||!/^[A-Z][A-Z0-9_.-]{0,31}$/i.test(s.bus)||!idOf(s.id)||typeof s.dir!=='string'||!['','RX','TX'].includes(s.dir.toUpperCase())||typeof s.name!=='string'||!/^\w{1,128}$/.test(s.name))throw Error('SIGNAL_BINDING')
 return {bus:s.bus.toUpperCase(),id:idOf(s.id),dir:s.dir.toUpperCase(),name:s.name}
}
function keyOf(s){return [s.bus,s.id,s.dir,s.name].join('\0')}
function frameKey(s){return [s.bus,s.id,s.dir].join('\0')}
function domainOf(o){
 if(!['raw','physical'].includes(o.domain)||o.domain==='physical'&&(typeof o.unit!=='string'||o.unit.length>64)||o.domain==='raw'&&o.unit!=null)throw Error('DOMAIN_OR_UNIT')
 return {domain:o.domain,...(o.domain==='physical'?{unit:o.unit}:{})}
}
const number=(x,d)=>d==='raw'?safe(x):finite(x)
// Tolerate only machine arithmetic roundoff, not project threshold error.
const same=(x,y,d)=>x===y||d==='physical'&&finite(x)&&finite(y)&&Math.abs(x-y)<=16*Number.EPSILON*Math.max(1,Math.abs(x),Math.abs(y))
const greater=(x,y,d)=>x>y&&!same(x,y,d)
const positive=x=>finite(x)&&x>0&&x<=86400000
function parseRules(input){
 let config
 try{
  if(typeof input==='string'){if(input.length>LIMITS.jsonChars)throw Error('RULE_FILE_LIMIT');config=JSON.parse(input)}
  else config=input??{version:1,rules:[]}
 }catch(e){return {rules:[],errors:[{id:'',code:e.message==='RULE_FILE_LIMIT'?'RULE_FILE_LIMIT':'INVALID_JSON'}]}}
 if(!config||config.version!==1||!Array.isArray(config.rules)||config.rules.length>LIMITS.rules)return {rules:[],errors:[{id:'',code:'SCHEMA_VERSION_OR_LIMIT'}]}
 let rules=[],errors=[],ids=new Set()
 for(const [i,r] of config.rules.entries())try{
  if(!r||typeof r.id!=='string'||!/^[\w.-]{1,64}$/.test(r.id)||ids.has(r.id))throw Error('INVALID_OR_DUPLICATE_ID')
  ids.add(r.id)
  if(!types.has(r.type))throw Error('RULE_TYPE')
  let n={id:r.id,type:r.type,signal:signalOf(r.signal)}
  if(r.type!=='stale')Object.assign(n,domainOf(r))
  const v=x=>number(x,n.domain), list=(a,max=256)=>Array.isArray(a)&&a.length>0&&a.length<=max
  if(temporal.has(r.type)){if(!positive(r.maxGapMs))throw Error('MAX_GAP_REQUIRED');n.maxGapMs=r.maxGapMs}
  if(r.type==='range'){if(!v(r.min)||!v(r.max)||r.max<r.min)throw Error('RANGE');n.min=r.min;n.max=r.max}
  if(r.type==='allowedValues'){if(!list(r.values)||!r.values.every(v))throw Error('ALLOWED_VALUES');n.values=[...new Set(r.values)]}
  if(r.type==='transition'){if(!list(r.allowed)||!r.allowed.every(a=>Array.isArray(a)&&a.length===2&&a.every(v)))throw Error('TRANSITIONS');n.allowed=r.allowed.map(a=>a.slice())}
  if(r.type==='rate'){if(!finite(r.maxPerSecond)||r.maxPerSecond<0)throw Error('RATE');n.maxPerSecond=r.maxPerSecond}
  if(r.type==='stuck'){if(!positive(r.windowMs)||!finite(r.epsilon)||r.epsilon<0||!safe(r.minSamples)||r.minSamples<2||r.minSamples>100000)throw Error('STUCK');Object.assign(n,{windowMs:r.windowMs,epsilon:r.epsilon,minSamples:r.minSamples})}
  if(r.type==='counter'){if(r.domain!=='raw'||!safe(r.modulus)||r.modulus<2||!safe(r.step)||r.step<1||r.step>=r.modulus)throw Error('COUNTER');Object.assign(n,{modulus:r.modulus,step:r.step})}
  if(r.type==='response'){
   let o=r.response;if(!o||!v(r.equals)||!positive(r.deadlineMs))throw Error('RESPONSE')
   let s=signalOf(o.signal),d=domainOf(o)
   if(!number(o.equals,d.domain)||s.bus!==n.signal.bus||keyOf(s)===keyOf(n.signal))throw Error('RESPONSE_BINDING')
   n.equals=r.equals;n.response={signal:s,...d,equals:o.equals};n.deadlineMs=r.deadlineMs
  }
  rules.push(n)
 }catch(e){errors.push({id:typeof r?.id==='string'?r.id.slice(0,64):'#'+(i+1),code:e.message})}
 // All-or-nothing: partial rule sets are liable to produce false assurance.
 return {rules:errors.length?[]:rules,errors}
}
const example={version:1,rules:[
 {id:'demo-range',type:'range',signal:{bus:'CAN1',id:'123',dir:'Rx',name:'ExampleValue'},domain:'physical',unit:'',min:0,max:100},
 {id:'demo-command',type:'response',signal:{bus:'CAN1',id:'123',dir:'Rx',name:'ExampleCommand'},domain:'raw',equals:1,response:{signal:{bus:'CAN1',id:'124',dir:'Rx',name:'ExampleAck'},domain:'raw',equals:1},deadlineMs:50,maxGapMs:20}
]}
function evaluate({events=[],dbFor=()=>null,decode,integrity={},skip=new Map(),rules=[],periodRows=[],limits:bounds={}}={}){
 // Revalidate even API callers. Never trust an imported or mutable rule object.
 const parsed=parseRules({version:1,rules}),configErrors=parsed.errors,config=parsed.rules
 const caps={...LIMITS};for(let k of ['checks','details','signals','ruleWork'])if(safe(bounds[k])&&bounds[k]>0)caps[k]=Math.min(caps[k],bounds[k])
 let checks=0,ruleWork=0,autoLimited=false,ruleLimited=false,total=0,unknownTotal=0,observationTotal=0
 const clues=[],other=[],limits=new Set(),autoStats=new Map(),counts=Object.create(null),rulesByBus=new Map(),ruleRows=[],auto={counts,signals:[],timing:{clues:0,uncertain:0,unobserved:integrity.inventory?.length||0}}
 const quality=integrity.quality||new Map(),align=integrity.alignment||new Map(),timing=new Map(periodRows.map(r=>[r.e,r]))
 const unparsed=[...skip.values()].some(n=>n>0)||integrity.unparsed
 if(unparsed)limits.add('UNPARSED_RECORDS')
 if(integrity.limited)limits.add('CAPTURE_BUDGET')
 if(quality.size)limits.add('INVALID_RECORDS')
 if(configErrors.length)limits.add('INVALID_RULES')
 if(!config.length)limits.add('NO_RULES')
 const unknownClock=unparsed||integrity.limited
 function eventRef(sample){
  if(!sample)return {}
  const {e,i,d,v}=sample
  return {index:i,segment:e.segment??0,t:e.t,bus:e.bus,id:e.id,dir:e.dir??'',signal:d?.name??'',record:e.record??null,source:e.source||'',position:e.position||'',payload:Array.from(e.data||[],x=>x.toString(16).padStart(2,'0')).join(' '),raw:v?.raw??null,value:finite(v?.physical)?v.physical:null,label:typeof v?.label==='string'?v.label:'',rawRecord:(e.raw||'').slice(0,256)}
 }
 function push(ruleId,code,kind,sample,prior,extra={}){
  total++;if(kind==='uncertain')unknownTotal++;if(kind==='context')observationTotal++
  const list=kind==='clue'?clues:other
  if(list.length>=caps.details)return
  list.push({ruleId,code,kind,...eventRef(sample),priorIndex:prior?.i??null,priorTime:prior?.e?.t??null,priorSignal:prior?.d?.name??'',priorRaw:prior?.v?.raw??null,priorValue:finite(prior?.v?.physical)?prior.v.physical:null,priorBus:prior?.e.bus??'',priorId:prior?.e.id??'',priorDir:prior?.e.dir??'',priorSource:prior?.e.source??'',priorPosition:prior?.e.position??'',priorRecord:prior?.e.record??null,priorPayload:prior?Array.from(prior.e.data||[],x=>x.toString(16).padStart(2,'0')).join(' '):'',...extra})
 }
 function autoFinding(code,kind,sample,prior,extra={}){
  counts[code]=(counts[code]||0)+1
  push('',code,kind,sample,prior,extra)
 }
 const framesByDb=new WeakMap(),namesByFrame=new WeakMap()
 function frameDefs(db){
  let cache=framesByDb.get(db);if(cache)return cache
  cache=new Map();for(let f of db.frames.values()){let k=idOf(f.id),a=cache.get(k)||[];a.push(f);cache.set(k,a)}framesByDb.set(db,cache);return cache
 }
 function signalDefs(frame){
  let cache=namesByFrame.get(frame);if(cache)return cache
  cache=new Map();for(let d of frame.signals){let a=cache.get(d.name)||[];a.push(d);cache.set(d.name,a)}namesByFrame.set(frame,cache);return cache
 }
 const gapProfiles=new WeakMap()
 function expectedGap(bind,window){
  if(!bind?.db||!bind.frame)return null
  if(bind.db.kind==='CAN')return bind.frame.sendType==='cyclic'&&bind.frame.cycle>0?bind.frame.cycle:null
  if(bind.db.kind!=='LIN'||!window||window.status!=='ALIGNED')return null
  let byTable=gapProfiles.get(bind.db);if(!byTable){byTable=new Map();gapProfiles.set(bind.db,byTable)}
  let gaps=byTable.get(window.table)
  if(!gaps){
   let table=bind.db.schedules?.find(t=>t.name===window.table&&!t.partial&&t.time>0);gaps=new Map()
   if(table){
    let slots=new Map()
    for(let slot of table.slots){if(slot.type!=='unconditional')continue;let id=idOf(slot.id||[...bind.db.frames.values()].find(f=>f.name===slot.name)?.id);if(id){let a=slots.get(id)||[];a.push(slot.at);slots.set(id,a)}}
    for(let [id,a] of slots){a.sort((x,y)=>x-y);let maximum=a[0]+table.time-a.at(-1);for(let i=1;i<a.length;i++)maximum=Math.max(maximum,a[i]-a[i-1]);gaps.set(id,maximum)}
   }
   byTable.set(window.table,gaps)
  }
  return gaps.get(bind.s.id)??Infinity
 }
 function configurationConflict(a,b,max,w){
  let gap=Math.max(expectedGap(a,w)??0,expectedGap(b,w)??0)
  return gap>max+1e-8?gap:null
 }
 function binding(s,domain,unit){
  let db=dbFor(s.bus);if(!db)return {error:'UNBOUND_DB'}
  let fs=frameDefs(db).get(s.id)||[];if(fs.length!==1)return {error:fs.length?'AMBIGUOUS_ID':'UNDEFINED_ID'}
  let ds=signalDefs(fs[0]).get(s.name)||[]
  if(ds.length!==1)return {error:ds.length?'AMBIGUOUS_SIGNAL':'UNDEFINED_SIGNAL'}
  let d=ds[0]
  if(domain==='physical'&&String(d.unit||'')!==unit)return {error:'UNIT_MISMATCH'}
  if(domain==='physical'&&db.kind==='LIN'&&!d.ranges?.length)return {error:'LDF_PHYSICAL_UNDEFINED'}
  return {s,d,frame:fs[0],key:frameKey(s),domain,db}
 }
 for(let r of config){
  let a=binding(r.signal,r.domain,r.unit),b=r.response?binding(r.response.signal,r.response.domain,r.response.unit):null
  let error=a.error||b?.error||(r.type==='stale'&&a.d?.mux!=null?'MUX_STALE_UNSUPPORTED':null)||(r.type==='counter'&&a.d?.signed?'SIGNED_COUNTER_UNSUPPORTED':null)||(r.type==='counter'&&a.d?.bits?.length&&r.modulus>2**a.d.bits.length?'COUNTER_MODULUS_WIDTH':null)||(temporal.has(r.type)&&!a.error&&!b?.error&&a.db.kind==='CAN'&&configurationConflict(a,b,r.maxGapMs,null)?'RULE_SCHEDULE_CONFLICT':null)
  let row={id:r.id,type:r.type,status:'NOT_EVALUATED',evaluated:0,violations:0,unknown:0,reasons:Object.create(null),coverage:{matched:0,decoded:0,responseMatched:0,responseDecoded:0,muxInactive:0,invalid:0,triggers:0,completed:0,qualifiedWindows:0,unmonitoredTail:0},config:r}
  const p={r,row,a,b,error,last:null,lastResponse:null,pending:null,stable:null,staleReported:false,segment:null,window:null}
  ruleRows.push(p)
  if(error){row.unknown++;row.reasons[error]=1;if(error==='RULE_SCHEDULE_CONFLICT')row.designGapMs=configurationConflict(a,b,r.maxGapMs,null);continue}
  if(!rulesByBus.has(r.signal.bus))rulesByBus.set(r.signal.bus,[])
  rulesByBus.get(r.signal.bus).push(p)
 }
 function unknown(p,code,sample,prior,extra){
  p.row.unknown++;let o=p.row.reasons;o[code]=(o[code]||0)+1
  // Avoid flooding detail with coverage-only outcomes; counts remain exact.
  if(sample&&o[code]<=3)push(p.r.id,code,'uncertain',sample,prior,extra)
 }
 function verdict(p,code,sample,prior,extra){
  p.row.evaluated++
  if(code){p.row.violations++;push(p.r.id,code,'clue',sample,prior,extra)}
 }
 function boundary(p,code,sample,emit=true){
  if(p.pending){unknown(p,code,sample||p.pending.trigger,p.pending.trigger);p.pending=null}
  else if(emit&&(p.last||p.lastResponse))unknown(p,code,sample,p.last||p.lastResponse)
  p.last=null;p.lastResponse=null;p.stable=null;p.activityWindow=null;p.staleReported=false
 }
 function dt(a,b){return b.e.t-a.e.t}
 function res(a,b){return Math.max(a?.e.resolution||0,b?.e.resolution||0)}
 function gap(a,b,max){let t=dt(a,b);return t<=res(a,b)||t>max+1e-8}
 function value(sample,domain){return domain==='raw'?sample.v.raw:sample.v.physical}
 function sampleOf(bind,e,i){
  if(!Array.isArray(e.data)&&!ArrayBuffer.isView(e.data)||e.data.length!==bind.frame.len)return null
  let v=decode(bind.d,e)
  let ambiguous=bind.db.kind==='LIN'&&v&&(bind.d.states.has(v.raw)||bind.d.ranges?.filter(r=>r.a<=v.raw&&v.raw<=r.b).length!==1)
  return v&&safe(v.raw)&& (bind.domain!=='physical'||finite(v.physical)&&!ambiguous)?{e,i,d:bind.d,v}:null
 }
 function handleSingle(p,s){
  let r=p.r,x=value(s,r.domain),last=p.last,d=last?dt(last,s):null,old=last?value(last,r.domain):null
  if(r.type==='range')verdict(p,greater(r.min,x,r.domain)||greater(x,r.max,r.domain)?'RULE_RANGE':null,s,null,{expected:r.min+' … '+r.max})
  if(r.type==='allowedValues')verdict(p,r.values.some(v=>same(v,x,r.domain))?null:'RULE_VALUE',s,null,{expected:r.values.join(', ')})
  if(r.type==='stale'){p.last=s;p.staleReported=false;return}
  if(!temporal.has(r.type))return
  if(!last){p.last=s;if(r.type==='stuck'){p.stable={start:s,min:x,max:x,n:1,reported:false};p.activityWindow={start:s,min:x,max:x,n:1}}return}
  if(gap(last,s,r.maxGapMs)){unknown(p,d<=res(last,s)?'TIME_ORDER_UNCERTAIN':'SAMPLE_GAP',s,last,{actual:d,expected:r.maxGapMs});p.stable=null;p.activityWindow=null;p.last=null;handleSingle(p,s);return}
  if(r.type==='transition'&&!same(x,old,r.domain))verdict(p,r.allowed.some(a=>same(a[0],old,r.domain)&&same(a[1],x,r.domain))?null:'RULE_TRANSITION',s,last,{expected:r.allowed.map(a=>a.join('→')).join(', ')})
  if(r.type==='rate'){
   // Resolution can make a boundary result ambiguous; do not round into a violation.
   const delta=Math.abs(x-old),q=res(last,s),minRate=delta*1000/(d+q),maxRate=delta*1000/(d-q)
   if(greater(minRate,r.maxPerSecond,'physical'))verdict(p,'RULE_RATE',s,last,{actual:minRate,expected:r.maxPerSecond})
   else if(!greater(maxRate,r.maxPerSecond,'physical'))verdict(p,null,s,last)
   else unknown(p,'RATE_TIME_RESOLUTION',s,last,{actual:delta*1000/d,expected:r.maxPerSecond})
  }
  if(r.type==='counter'){
   const t=timing.get(s.e)
   if(x<0||x>=r.modulus||old<0||old>=r.modulus)unknown(p,'COUNTER_OUTSIDE_MODULUS',s,last)
   else if((p.a.db.kind==='LIN'||p.a.frame.sendType==='cyclic'&&p.a.frame.cycle>0)&&t?.status!=='OK'||t&&!['OK','UNKNOWN'].includes(t.status))unknown(p,'COUNTER_TIMING_UNVERIFIED',s,last,{actual:d,expected:r.maxGapMs})
   else{
    let expected=old>=r.modulus-r.step?old-(r.modulus-r.step):old+r.step
    verdict(p,x===expected?null:'RULE_COUNTER',s,last,{expected,actual:x})
   }
  }
  if(r.type==='stuck'){
   let b=p.stable||{start:last,min:old,max:old,n:1,reported:false}
   if(greater(Math.max(b.max,x)-Math.min(b.min,x),r.epsilon,r.domain)){b={start:s,min:x,max:x,n:1,reported:false}}
   else{b.min=Math.min(b.min,x);b.max=Math.max(b.max,x);b.n++
    if(!b.reported&&b.n>=r.minSamples&&dt(b.start,s)-res(b.start,s)>=r.windowMs){verdict(p,'RULE_STUCK',s,b.start,{actual:dt(b.start,s),expected:r.windowMs});p.row.coverage.qualifiedWindows++;b.reported=true}}
   p.stable=b
   // Independently evaluate bounded observation windows with real movement.
   // Stable runs keep their own continuity so resetting this window cannot hide a stuck clue.
   let w=p.activityWindow||{start:last,min:old,max:old,n:1}
   w.min=Math.min(w.min,x);w.max=Math.max(w.max,x);w.n++
   if(w.n>=r.minSamples&&dt(w.start,s)-res(w.start,s)>=r.windowMs){
    if(greater(w.max-w.min,r.epsilon,r.domain)){verdict(p,null,s,w.start);p.row.coverage.qualifiedWindows++}
    w={start:s,min:x,max:x,n:1}
   }
   p.activityWindow=w
  }
  p.last=s
 }
 function response(p,s,isResponse){
  let r=p.r,pending=p.pending
  if(isResponse){
   let prior=p.lastResponse,x=value(s,r.response.domain);p.lastResponse=s
   if(!pending)return
   if(!p.last||dt(p.last,s)+res(p.last,s)>r.maxGapMs+1e-8){unknown(p,'COMMAND_SAMPLE_GAP',s,pending.trigger);p.pending=null;return}
   let elapsed=dt(pending.trigger,s),resolution=res(pending.trigger,s)
   if(elapsed<=resolution){unknown(p,'RESPONSE_TIME_ORDER',s,pending.trigger);p.pending=null;return}
   if(!prior||gap(prior,s,r.maxGapMs)){unknown(p,'RESPONSE_SAMPLE_GAP',s,pending.trigger);p.pending=null;return}
   if(elapsed+resolution<=r.deadlineMs&&same(x,r.response.equals,r.response.domain)){verdict(p,null,s,pending.trigger);p.row.coverage.completed++;p.pending=null;return}
   if(elapsed-resolution>r.deadlineMs){
    verdict(p,'RULE_RESPONSE_DEADLINE',s,pending.trigger,{actual:elapsed,expected:r.deadlineMs,detail:same(x,r.response.equals,r.response.domain)?'LATE_OBSERVED_RESPONSE':'EXPECTED_VALUE_NOT_OBSERVED_BY_DEADLINE'})
    p.row.coverage.completed++;p.pending=null
   }else if(same(x,r.response.equals,r.response.domain)){unknown(p,'RESPONSE_DEADLINE_RESOLUTION',s,pending.trigger,{actual:elapsed,expected:r.deadlineMs});p.pending=null}
   return
  }
  let previous=p.last,x=value(s,r.domain);p.last=s
  if(pending&&(!same(x,r.equals,r.domain)||previous&&gap(previous,s,r.maxGapMs))){unknown(p,!same(x,r.equals,r.domain)?'COMMAND_SUPERSEDED':'COMMAND_SAMPLE_GAP',s,pending.trigger);p.pending=null}
  if(!same(x,r.equals,r.domain))return
  if(!previous){unknown(p,'COMMAND_INITIAL_ACTIVE',s);return}
  if(same(value(previous,r.domain),r.equals,r.domain))return // repeated command never restarts timer
  if(gap(previous,s,r.maxGapMs)){unknown(p,'COMMAND_EDGE_UNVERIFIED',s,previous);return}
  p.row.coverage.triggers++
  let baseline=p.lastResponse
  if(!baseline||dt(baseline,s)<=res(baseline,s)||dt(baseline,s)>r.maxGapMs||same(value(baseline,r.response.domain),r.response.equals,r.response.domain)){unknown(p,'RESPONSE_BASELINE_UNVERIFIED',s,baseline);return}
  p.pending={trigger:s}
 }
 let segment=null,lastTime=null,channelSegment=new Map()
 for(let i=0;i<events.length;i++){
  const e=events[i],seg=e.segment??0,bus=String(e.bus).toUpperCase(),id=idOf(e.id),dir=String(e.dir??'').toUpperCase(),sample={e,i}
  if(segment!==null&&(seg!==segment||finite(e.t)&&finite(lastTime)&&e.t<lastTime-1e-8)){
   limits.add('TIMEBASE_BOUNDARY');for(let p of ruleRows)if(temporal.has(p.r.type))boundary(p,'SEGMENT_BOUNDARY',null)
   channelSegment.clear()
  }
  segment=seg;lastTime=e.t
  let db=dbFor(bus),frame=db?.frames.get(e.id),q=quality.get(e)||e.quality||(!finite(e.t)||e.t<0?'INVALID_TIME':'')||(frame&&frame.len!==e.data?.length&&!['RTR','REQUEST'].includes(e.type)?'DB_LENGTH_MISMATCH':'')
  let usable=!q&&!e.err&&!['RTR','REQUEST'].includes(e.type)
  let fk=frameKey({bus,id,dir}),tr=timing.get(e)
  if(tr&&['LOSS','DEVIATION','PHASE','TIMEBASE'].includes(tr.status))auto.timing.clues++
  if(tr&&['AMBIGUOUS','UNVERIFIED','QUALITY','UNSCHEDULED','SWITCH?','SWITCH'].includes(tr.status))auto.timing.uncertain++
  if(q||e.err)channelSegment.delete(bus)
  if(!db)limits.add('UNBOUND_CHANNEL');else if(db.skips>0)limits.add('DB_DEFINITIONS_SKIPPED')
  if(usable&&!frame&&db)limits.add('UNDEFINED_FRAME')
  // Automatic statistics are based solely on decoded DB values; no name-based
  // timeout, counter, control or rate expectations are synthesized.
  if(usable&&frame&&!autoLimited){
   if(frame.signals.length){auto.decodedFrames=(auto.decodedFrames||0)+1}
   for(let d of frame.signals){
    if(++checks>caps.checks){autoLimited=true;limits.add('AUTO_BUDGET');break}
    let k=keyOf({bus,id,dir,name:d.name}),stat=autoStats.get(k)
    if(!stat){if(autoStats.size>=caps.signals){limits.add('SIGNAL_DETAIL_CAP');continue}
     stat={bus,id:e.id,dir:e.dir??'',signal:d.name,unit:d.unit||'',samples:0,muxInactive:0,invalid:0,semanticUnknown:0,changes:0,stateChanges:0,min:null,max:null,rawMin:null,rawMax:null,firstIndex:null,lastIndex:null,firstChange:null,prior:null};autoStats.set(k,stat)}
    // Duplicate names must not mingle separate definitions.
    if(signalDefs(frame).get(d.name).length!==1){stat.invalid++;limits.add('AMBIGUOUS_DEFINITION');continue}
    let v=decode(d,e),s={e,i,d,v}
    if(!v||!safe(v.raw)){if(d.mux!=null)stat.muxInactive++;else stat.invalid++;stat.prior=null;continue}
    stat.samples++;stat.firstIndex??=i;stat.lastIndex=i
    let ldfRangeCount=db.kind==='LIN'?(d.ranges||[]).filter(r=>r.a<=v.raw&&v.raw<=r.b).length:0,ambiguous=ldfRangeCount>1&&!d.states.has(v.raw)
    if(finite(v.physical)&&!ambiguous&&(db.kind!=='LIN'||ldfRangeCount===1&&!d.states.has(v.raw))){stat.min=Math.min(stat.min??v.physical,v.physical);stat.max=Math.max(stat.max??v.physical,v.physical)}
    stat.rawMin=Math.min(stat.rawMin??v.raw,v.raw);stat.rawMax=Math.max(stat.rawMax??v.raw,v.raw)
    let prev=stat.prior,continuous=prev&&(prev.e.segment??0)===seg&&channelSegment.get(bus)===prev.epoch&&e.t>prev.e.t
    let label=typeof v.label==='string'?v.label.trim():'',unmapped=db.kind!=='LIN'&&d.states?.size>0&&!d.states.has(v.raw),unencoded=db.kind==='LIN'&&!!(d.ranges?.length||d.states?.size)&&!d.states.has(v.raw)&&!ldfRangeCount
    if(unmapped||unencoded||ambiguous){stat.semanticUnknown++;if(!continuous||!prev.unknown)autoFinding(ambiguous?'LDF_ENCODING_AMBIGUOUS':unencoded?'LDF_ENCODING_UNMAPPED':'ENUM_UNMAPPED','uncertain',s,continuous?prev:null)}
    if(continuous&&prev.v.raw!==v.raw){stat.changes++;stat.firstChange??=i;if(label&&prev.label&&label!==prev.label){stat.stateChanges++;if(stat.stateChanges===1)autoFinding('STATE_CHANGE','context',s,prev)}}
    let fault=d.fault&&rawLabel.test(label)
    if(fault&&(!continuous||!prev.fault))autoFinding('EXPLICIT_FAULT_STATE','clue',s,continuous?prev:null,{detail:label,expected:'DB enum label · '+(db.file||'confirmed database')})
    let m=/^\s*(-?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)\s*\|\s*(-?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)\s*$/i.exec(d.bounds||''),outside=m&&Number(m[1])<Number(m[2])&&finite(v.physical)&&(v.physical<Number(m[1])-1e-9||v.physical>Number(m[2])+1e-9)
    if(outside&&(!continuous||!prev.outside))autoFinding('DEFINED_PHYSICAL_RANGE','clue',s,continuous?prev:null,{expected:m[1]+' … '+m[2],detail:'DB bounds · '+(db.file||'confirmed database')})
    if(!channelSegment.has(bus))channelSegment.set(bus,i)
    stat.prior={...s,epoch:channelSegment.get(bus),label,unknown:unmapped||unencoded||ambiguous,fault,outside:!!outside}
   }
  }
  if(!usable&&(q||e.err))auto.invalidRecords=(auto.invalidRecords||0)+1
  if(!usable||!db||!frame){if(!db)auto.unboundRecords=(auto.unboundRecords||0)+1;else if(usable&&!frame)auto.undefinedRecords=(auto.undefinedRecords||0)+1}
  for(let p of rulesByBus.get(bus)||[]){
   if(ruleLimited)break
   if(++ruleWork>caps.ruleWork){ruleLimited=true;limits.add('RULE_BUDGET');break}
   let r=p.r,tm=temporal.has(r.type),isCommand=p.a.key===fk,isResponse=p.b?.key===fk,target=isCommand||isResponse
   if(target){let c=p.row.coverage;if(isCommand)c.matched++;if(isResponse)c.responseMatched++}
   if(tm&&unknownClock){if(target)unknown(p,'CAPTURE_INCOMPLETE',sample);continue}
   if(q||e.err){if(target){p.row.coverage.invalid++;unknown(p,'INVALID_SAMPLE',sample)}if(tm)boundary(p,'DATA_BARRIER',sample);continue}
   if(!usable)continue
   if(tm&&db?.kind==='LIN'){
    let w=align.get(e)
    if(!w||w.status!=='ALIGNED'){boundary(p,'SCHEDULE_UNVERIFIED',sample);if(target)unknown(p,'SCHEDULE_UNVERIFIED',sample);continue}
    if(p.window!==w){
     if(p.window)boundary(p,'SCHEDULE_BOUNDARY',sample)
     p.window=w;p.scheduleConflict=configurationConflict(p.a,p.b,r.maxGapMs,w)
     if(p.scheduleConflict){let unavailable=!finite(p.scheduleConflict);unknown(p,unavailable?'RULE_TARGET_NOT_SCHEDULED':'RULE_SCHEDULE_CONFLICT',sample,null,{actual:r.maxGapMs,expected:unavailable?'NOT_SCHEDULED':p.scheduleConflict,detail:w.table})}
    }
    if(p.scheduleConflict)continue
   }
   if(r.type==='response'&&p.pending){
    if(!isCommand&&p.last&&dt(p.last,sample)+res(p.last,sample)>r.maxGapMs+1e-8){unknown(p,'COMMAND_SAMPLE_GAP',sample,p.pending.trigger);p.pending=null}
    else if(p.pending)p.pending.lastChannel=sample
   }
   if(r.type==='stale'&&p.last&&!p.staleReported&&e.t-p.last.e.t-res(p.last,sample)>r.maxGapMs){
    verdict(p,'RULE_STALE',sample,p.last,{actual:e.t-p.last.e.t,expected:r.maxGapMs,detail:'SIGNAL_NOT_OBSERVED_WITH_CHANNEL_ACTIVITY'});p.staleReported=true
   }
   if(!target)continue
   // A response may have both signals in one frame. Process response first so
   // a same-frame baseline/response cannot imply chronological causality.
   for(let [bind,side] of [[p.b,isResponse],[p.a,isCommand]]){
    if(!bind||!side)continue
    let s=sampleOf(bind,e,i)
    if(!s){if(bind.d.mux!=null)p.row.coverage.muxInactive++;else p.row.coverage.invalid++
     unknown(p,bind.d.mux!=null?'MUX_NOT_OBSERVED':'VALUE_UNAVAILABLE',sample);if(tm)boundary(p,'VALUE_BARRIER',sample,false);continue}
    if(bind===p.a)p.row.coverage.decoded++;else p.row.coverage.responseDecoded++
    if(r.type==='stale'){
     if(p.last&&!gap(p.last,s,r.maxGapMs))verdict(p,null,s,p.last)
     else if(p.last&&!p.staleReported)unknown(p,'STALE_TIME_UNCERTAIN',s,p.last)
     p.last=s;p.staleReported=false
    }else if(r.type==='response')response(p,s,bind===p.b);else handleSingle(p,s)
   }
  }
 }
 for(let p of ruleRows){
  if(p.pending){let edge=p.pending.trigger,last=p.pending.lastChannel
   if(last&&dt(edge,last)-res(edge,last)>p.r.deadlineMs)unknown(p,'RESPONSE_UNOBSERVED',last,edge,{actual:dt(edge,last),expected:p.r.deadlineMs})
   else unknown(p,'RESPONSE_CAPTURE_END',last||edge,edge)
   p.row.coverage.unmonitoredTail++
  }
  if(p.r.type==='stale'&&p.last&&!p.staleReported){unknown(p,'STALE_CAPTURE_END',p.last);p.row.coverage.unmonitoredTail++}
  if(ruleLimited&&!p.error)unknown(p,'RULE_BUDGET')
  if(!p.error&&!p.row.coverage.matched)unknown(p,'SIGNAL_NOT_OBSERVED')
  if(!p.error&&p.b&&!p.row.coverage.responseMatched)unknown(p,'RESPONSE_NOT_OBSERVED')
  if(!p.error&&!p.row.evaluated&&!p.row.unknown)unknown(p,p.r.type==='response'?'NO_COMMAND_EDGE':'INSUFFICIENT_SAMPLES')
  p.row.status=p.row.violations?'CLUE':p.error?'NOT_EVALUATED':p.row.unknown?'INCONCLUSIVE':p.row.evaluated?'CHECKED_NO_CLUE':'NOT_EVALUATED'
 }
 auto.signals=[...autoStats.values()].map(({prior,...s})=>s)
 auto.decodedSamples=auto.signals.reduce((n,s)=>n+s.samples,0);auto.muxInactive=auto.signals.reduce((n,s)=>n+s.muxInactive,0);auto.invalidSamples=auto.signals.reduce((n,s)=>n+s.invalid,0);auto.semanticUnknown=auto.signals.reduce((n,s)=>n+s.semanticUnknown,0)
 if(!auto.decodedSamples)limits.add('NO_DECODED_SIGNALS')
 if(!events.length)limits.add('NO_EVENTS')
 const evidence=clues.concat(other.slice(0,Math.max(0,caps.details-clues.length))).sort((a,b)=>(a.index??-1)-(b.index??-1))
 if(total>evidence.length)limits.add('EVIDENCE_DETAIL_CAP')
 const outcomes=ruleRows.map(p=>p.row)
 return {rules:outcomes,configErrors,evidence,automatic:auto,limits:[...limits],total,omitted:total-evidence.length,unknownTotal,observationTotal,checks,ruleWork,
  outcome:clues.length?'CLUE':limits.size||outcomes.some(r=>r.unknown)||unknownTotal?'INCONCLUSIVE':'CHECKED_NO_CLUE'}
}
return {limits:LIMITS,parseRules,evaluate,example}
})
