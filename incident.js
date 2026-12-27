// Local incident intake and triage. No network, persistence or executable archive content.
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.BenIncident=api})(typeof globalThis==='object'?globalThis:this,()=>{
'use strict'
const MiB=1024*1024,limits={archive:128*MiB,entry:64*MiB,db:8*MiB,rule:512*1024,total:192*MiB,count:256,ratio:250}
const fail=(c)=>{throw Error(c)},kind=n=>/\.ldf$/i.test(n)?'LIN':/\.dbc$/i.test(n)?'CAN':/\.(blf|asc|trc|log|txt)$/i.test(n)?'LOG':/\.json$/i.test(n)?'RULE_JSON':'OTHER'
const crcTable=Uint32Array.from({length:256},(_,v)=>{for(let j=0;j<8;j++)v=v&1?(v>>>1)^0xedb88320:v>>>1;return v>>>0})
const crc32=b=>{let c=0xffffffff;for(let v of b)c=crcTable[(c^v)&255]^(c>>>8);return (c^0xffffffff)>>>0}
function safeName(n){if(!n||n.length>512||/[\\:\x00-\x1f\x7f]/.test(n)||n.startsWith('/')||n.split('/').some((s,i,a)=>s==='..'||s==='.'||!s&&i<a.length-1))fail('ZIP_UNSAFE_PATH');return n}
async function inflate(blob,maximum){
 const reader=blob.stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),parts=[];let size=0
 try{while(true){let {done,value}=await reader.read();if(done)break;size+=value.length;if(size>maximum){await reader.cancel();fail('ZIP_OUTPUT_LIMIT')}parts.push(value)}}finally{reader.releaseLock()}
 return new Uint8Array(await new Blob(parts).arrayBuffer())
}
async function zipEntries(file,opt={}){
 const L={...limits,...opt};if(file.size>L.archive||file.size<22)fail('ZIP_SIZE')
 const bytes=new Uint8Array(await file.arrayBuffer()),v=new DataView(bytes.buffer),U16=p=>v.getUint16(p,true),U32=p=>v.getUint32(p,true)
 let end=-1;for(let p=bytes.length-22;p>=Math.max(0,bytes.length-65557);p--){if(U32(p)===0x06054b50&&p+22+U16(p+20)===bytes.length){end=p;break}}
 if(end<0)fail('ZIP_DIRECTORY_MISSING')
 const count=U16(end+10),dirSize=U32(end+12),dirStart=U32(end+16)
 if(U16(end+4)||U16(end+6)||U16(end+8)!==count||count===0xffff||dirSize===0xffffffff||dirStart===0xffffffff)fail('ZIP_MULTIDISK_OR_ZIP64')
 if(count>L.count||dirStart+dirSize!==end)fail('ZIP_DIRECTORY_LIMIT')
 let at=dirStart,total=0,seen=new Set(),entries=[],spans=[]
 for(let i=0;i<count;i++){
  if(at+46>end||U32(at)!==0x02014b50)fail('ZIP_DIRECTORY_INVALID')
  const flags=U16(at+8),method=U16(at+10),crc=U32(at+16),packed=U32(at+20),size=U32(at+24),nl=U16(at+28),xl=U16(at+30),cl=U16(at+32),disk=U16(at+34),attrs=U32(at+38),offset=U32(at+42)
  if(!nl||at+46+nl+xl+cl>end||disk||[packed,size,offset].includes(0xffffffff))fail('ZIP_DIRECTORY_INVALID')
  let nameBytes=bytes.subarray(at+46,at+46+nl),name
  // Only UTF-8/ASCII names; avoid silently misreading legacy encoded paths.
  if(!(flags&0x800)&&nameBytes.some(x=>x>127))fail('ZIP_FILENAME_ENCODING')
  try{name=safeName(new TextDecoder('utf-8',{fatal:true}).decode(nameBytes))}catch(e){fail(e.message==='ZIP_UNSAFE_PATH'?'ZIP_UNSAFE_PATH':'ZIP_FILENAME_ENCODING')}
  at+=46+nl+xl+cl
  let key=name.normalize('NFC').toLowerCase();if(seen.has(key))fail('ZIP_DUPLICATE_PATH');seen.add(key)
  if((attrs>>>16&0xf000)===0xa000||(attrs>>>16&0xf000)&&![0x4000,0x8000].includes(attrs>>>16&0xf000))fail('ZIP_SPECIAL_ENTRY')
  if(flags&~0x80e)fail('ZIP_ENCRYPTED_OR_UNSUPPORTED_FLAGS')
  if(![0,8].includes(method))fail('ZIP_COMPRESSION_UNSUPPORTED')
  if(size>L.entry||size>Math.max(1,packed)*L.ratio||(total+=size)>L.total)fail('ZIP_EXPANSION_LIMIT')
  if(method===0&&size!==packed)fail('ZIP_SIZE_MISMATCH')
  if(offset+30>dirStart||U32(offset)!==0x04034b50||U16(offset+6)!==flags||U16(offset+8)!==method)fail('ZIP_LOCAL_HEADER')
  let ln=U16(offset+26),lx=U16(offset+28),start=offset+30+ln+lx
  if(ln!==nl||start+packed>dirStart||nameBytes.some((x,j)=>bytes[offset+30+j]!==x))fail('ZIP_LOCAL_HEADER')
  if(!(flags&8)&&(U32(offset+14)!==crc||U32(offset+18)!==packed||U32(offset+22)!==size))fail('ZIP_LOCAL_HEADER')
  // Data descriptor layout is allowed; central/local validation & measured CRC remain mandatory.
  let bound=start+packed
  if(flags&8){let d=bound;if(d+4<=dirStart&&U32(d)===0x08074b50)d+=4;if(d+12>dirStart||U32(d)!==crc||U32(d+4)!==packed||U32(d+8)!==size)fail('ZIP_DESCRIPTOR');bound=d+12}
  spans.push([offset,bound])
  if(name.endsWith('/')){if(size)fail('ZIP_DIRECTORY_INVALID');continue}
  const type=kind(name),path=file.name+' / '+name
  entries.push({path,name,type,size,archive:file.name,async read(){
    if(type==='OTHER')fail('FILE_NOT_SUPPORTED')
    if((type==='CAN'||type==='LIN')&&size>L.db)fail('DB_SIZE_LIMIT')
    if(type==='RULE_JSON'&&size>L.rule)fail('RULE_FILE_LIMIT')
    let packedBytes=bytes.subarray(start,start+packed),data=method===0?packedBytes:await inflate(new Blob([packedBytes]),size)
    if(data.length!==size||crc32(data)!==crc)fail('ZIP_CRC_OR_SIZE')
    return new File([data],path)
  }})
 }
 if(at!==end)fail('ZIP_DIRECTORY_INVALID');spans.sort((a,b)=>a[0]-b[0])
 if(spans.some((s,i)=>i&&s[0]<spans[i-1][1]))fail('ZIP_OVERLAP')
 return entries
}
async function catalog(files){
 if(!files.length||files.length>limits.count)fail('PACKAGE_FILE_LIMIT')
 let entries=[],warnings=[],inputBytes=0
 for(let f of files){
  inputBytes+=f.size;if(inputBytes>limits.archive)fail('PACKAGE_INPUT_LIMIT')
  if(/\.zip$/i.test(f.name)){try{entries.push(...await zipEntries(f))}catch(e){warnings.push({path:f.name,reason:e.message})}}
  else{let path=f.webkitRelativePath||f.name,type=kind(path);entries.push({path,name:f.name,type,size:f.size,async read(){if(type==='OTHER')fail('FILE_NOT_SUPPORTED');if(f.size>(type==='LOG'?limits.entry:type==='RULE_JSON'?limits.rule:limits.db))fail('FILE_SIZE_LIMIT');return f}})}
  if(entries.length>limits.count)fail('PACKAGE_FILE_LIMIT')
 }
 if(entries.reduce((n,e)=>n+e.size,0)>limits.total)fail('PACKAGE_EXPANSION_LIMIT')
 let seen=new Set();for(let e of entries){if(seen.has(e.path))fail('PACKAGE_DUPLICATE_PATH');seen.add(e.path)}
 return {entries,warnings}
}
// Distinct observed ID coverage; not identity proof. No automatic binding.
function observedIds(events){
 const channels=new Map()
 for(let e of events)if(!e.err&&!e.quality&&!['RTR','REQUEST'].includes(e.type)){let ids=channels.get(e.bus)||new Map(),lengths=ids.get(e.id)||new Set();lengths.add(e.data.length);ids.set(e.id,lengths);channels.set(e.bus,ids)}
 return channels
}
function matchDatabase(events,channel,db){
 const ids=(Array.isArray(events)?observedIds(events):events).get(channel)||new Map()
 let matched=0,consistent=0,mismatch=0
 for(let [id,lens] of ids){let f=db.frames.get(id);if(f){matched++;if(lens.size===1&&lens.has(f.len))consistent++;else mismatch++}}
 return {ids:ids.size,matched,consistent,mismatch}
}
const ACTIVE=/^(?:fault|error|failure|malfunction|active fault|fault active|error active|故障|故障あり|異常|異常あり|错误|故障激活)$/i
const INACTIVE=/^(?:ok|normal|no fault|no error|inactive|fault inactive|error inactive|正常|故障なし|異常なし|无故障|无错误)$/i
function summarize({events,integrity,periodRows,dbFor,decode,skip,segments=1,auto=true,maxSignalChecks=2_000_000,maxDetail=5000}){
 let evidence=[],counts={},firstBySegment=new Map(),earliestByType=new Map(),missing=[...(integrity.inventory||[])],states=new Map(),quality=integrity.quality,signalChecks=0,signalsLimited=false,scanned=0,signalDefinitions=0,unmapped=new Set(),unmatched=new Set(),total=0
 const push=(type,e,i,detail,extra={})=>{counts[type]=(counts[type]||0)+1;total++;let x={type,index:i,segment:e.segment??0,t:e.t,bus:e.bus,id:e.id,record:e.record??'',source:e.source||'',position:e.position||'',payload:Array.from(e.data||[],v=>Number(v).toString(16).padStart(2,'0').toUpperCase()).join(' '),rawRecord:e.err?String(e.raw||'').slice(0,1024):'',detail,...extra}
 // First observed event per segment is in source record order. No cross-segment ordering.
 if(!firstBySegment.has(x.segment)||i<firstBySegment.get(x.segment).index)firstBySegment.set(x.segment,x)
 if(!earliestByType.has(type)||i<earliestByType.get(type).index)earliestByType.set(type,x)
 if(evidence.length<maxDetail)evidence.push(x)
 }
 const timing=new Map(periodRows.map(r=>[r.e,r]))
 for(let i=0;i<events.length;i++){
  const e=events[i],r=timing.get(e),q=quality.get(e)
  if(e.err)push('BUS_ERROR',e,i,e.err)
  if(q)push('DATA_QUALITY',e,i,q)
  if(r&&['LOSS','DEVIATION','PHASE','TIMEBASE'].includes(r.status))push('TIMING',e,i,r.status,{priorIndex:r.priorIndex??null,actual:r.actual,expected:r.expected,miss:r.miss,priorTime:r.prior?.t,relatedErrorIndex:r.relatedErrorIndex??null,relatedError:r.firstBusError?.err||'',nominal:dbFor(e.bus)?.kind==='CAN'?dbFor(e.bus)?.frames.get(e.id)?.cycle??null:null})
  if(r&&['AMBIGUOUS','UNVERIFIED','QUALITY','UNSCHEDULED','SWITCH?'].includes(r.status))push('UNCERTAIN',e,i,r.status)
  if(e.err||q||['RTR','REQUEST'].includes(e.type))continue
  let db=dbFor(e.bus);if(!db){unmapped.add(e.bus);continue}
  let frame=db.frames.get(e.id);if(!frame){unmatched.add(e.bus+' '+e.id);continue}
  if(frame.len!==e.data.length)continue
  if(!decode||signalsLimited)continue
  scanned++;if(frame.signals.length)signalDefinitions++
  for(let d of frame.signals){
   if(++signalChecks>maxSignalChecks){signalsLimited=true;break}
   let v=decode(d,e);if(!v||v.raw==null)continue
   let label=typeof v.label==='string'?v.label.trim():'',active=d.fault&&ACTIVE.test(label),inactive=d.fault&&INACTIVE.test(label)
   let k=[e.segment??0,e.bus,e.id,e.dir,d.name].join('\0'),prev=states.get(k)
   // Only explicit decoded state text is evidence (never raw nonzero or name alone).
   if(active&&prev?.active!==true)push('SIGNAL_FAULT_STATE',e,i,d.name+' = '+label,{signal:d.name,raw:String(v.raw),value:v.physical??null,baseline:prev?.inactive?'TRANSITION_FROM_INACTIVE':prev?'PREVIOUS_STATE_UNKNOWN':'FIRST_OBSERVED_ACTIVE'})
   let bounds=/^\s*(-?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)\s*\|\s*(-?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)\s*$/i.exec(d.bounds||'')
   let range=bounds&&Number(bounds[1])<Number(bounds[2])&&Number.isFinite(v.physical),outside=range&&(v.physical<Number(bounds[1])-1e-9||v.physical>Number(bounds[2])+1e-9)
   if(outside&&prev?.outside!==true)push('SIGNAL_RANGE',e,i,d.name+' = '+v.physical+' '+(d.unit||'')+' ['+bounds[1]+', '+bounds[2]+']',{signal:d.name,raw:String(v.raw),value:v.physical,baseline:prev?'STATE_CHANGE':'FIRST_OBSERVED'})
   states.set(k,{active,inactive,outside:!!outside})
  }
 }
 let unparsed=[...(skip||new Map()).values()].reduce((a,b)=>a+Number(b||0),0),limits=[]
 if(integrity.limited)limits.push('ANALYSIS_BUDGET');if(unparsed)limits.push('UNPARSED_RECORDS');if(quality.size)limits.push('INVALID_RECORDS');if(segments>1)limits.push('DISCONTINUOUS_TIMEBASE');if(unmapped.size)limits.push('UNBOUND_CHANNELS');if(unmatched.size)limits.push('UNDEFINED_IDS');if(!auto)limits.push('TIMING_DISABLED');if(signalsLimited)limits.push('SIGNAL_BUDGET');if(!events.length)limits.push('NO_EVENTS');if(!periodRows.some(r=>['OK','LOSS','DEVIATION'].includes(r.status)))limits.push('NO_QUALIFIED_INTERVALS');if(counts.UNCERTAIN)limits.push('TIMING_UNCERTAIN');if(!signalDefinitions)limits.push('NO_DECODED_SIGNALS')
 let hypotheses=[]
 // Order investigation by data provenance, direct observable events, then inferred symptoms.
 const add=(code,types,why)=>{let refs=types.map(t=>earliestByType.get(t)).filter(Boolean);hypotheses.push({code,why,refs})}
 if(limits.some(x=>['ANALYSIS_BUDGET','UNPARSED_RECORDS','INVALID_RECORDS','DISCONTINUOUS_TIMEBASE','UNBOUND_CHANNELS','UNDEFINED_IDS','NO_EVENTS'].includes(x)))add('VERIFY_INPUT',['DATA_QUALITY'],'REVIEW_CAPTURE_AND_DB')
 if(counts.BUS_ERROR)add('BUS_COMMUNICATION',['BUS_ERROR'],'CHECK_PHYSICAL_OR_CONTROLLER')
 if(counts.TIMING||missing.length)add('TIMING_OR_AVAILABILITY',['TIMING'],'CHECK_SCHEDULE_TASK_CAPTURE')
 if(counts.SIGNAL_FAULT_STATE||counts.SIGNAL_RANGE)add('ECU_OR_SIGNAL_STATE',['SIGNAL_FAULT_STATE','SIGNAL_RANGE'],'CHECK_ECU_AND_ENCODING')
 if(counts.UNCERTAIN)add('MODE_OR_AMBIGUITY',['UNCERTAIN'],'CHECK_MODE_AND_PHASE')
 if(!hypotheses.length)add('NO_CAUSE_IDENTIFIED',[],'CONFIRM_REPRODUCTION')
 let observation=counts.BUS_ERROR||counts.TIMING||counts.SIGNAL_FAULT_STATE||counts.SIGNAL_RANGE||missing.length?'OBSERVED_CLUES':limits.length?'INSUFFICIENT_EVIDENCE':'NO_CHECKED_ALERTS'
 return {observation,counts,evidence,first:[...firstBySegment.values()],missing,hypotheses,limits,unmapped:[...unmapped],unmatched:[...unmatched],unparsed,total,omitted:total-evidence.length,signalChecks,scanned,signalsLimited,events:events.length}
}
return {limits,kind,crc32,zipEntries,catalog,observedIds,matchDatabase,summarize}
})
