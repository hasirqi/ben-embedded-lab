// GENERATED from portfolio.js by scripts/generate-v15-core.cjs; source blocks SHA-256 c9d716410b3ad34ba68b43407dbcf520ea0d0a725d5e64ddb000f5cd2f765585
// V14 algorithms are byte-for-byte unchanged.
;(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.BenV14Core=factory()})(typeof globalThis==='object'?globalThis:this,()=>{
'use strict'
const tr=s=>String(s).split('|').at(-1)
const bad=(s='Invalid format or limit exceeded')=>{throw Error(tr(s))}
const H=(n,w=2)=>n.toString(16).toUpperCase().padStart(w,'0'),hexdata=a=>Array.from(a,n=>H(n)).join(' ')
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let trace=null,lookupDB=()=>undefined
async function unzip(a,mode,max){
let rd=new Blob([a]).stream().pipeThrough(new DecompressionStream(mode)).getReader(),parts=[],size=0
while(true){let {done,value}=await rd.read();if(done)break
if((size+=value.length)>max){await rd.cancel();bad()}parts.push(value)}
return new Uint8Array(await new Blob(parts).arrayBuffer())}
const view=a=>new DataView(a.buffer,a.byteOffset,a.length)
// PEAK TRC offsets are already in milliseconds. L = DLC, l = byte count.
// Reference: PEAK CAN TRC File Format, v1.0–2.1 (peak-system.com).
function parseTRC(text,put,ignore,record=()=>{}){
const versions=['1.0','1.1','1.2','1.3','2.0','2.1']
const versionHeader=text.match(/^\s*;\s*\$FILEVERSION\s*=\s*([^\s;]+)/im)
const colHeader=text.match(/^\s*;\s*\$COLUMNS\s*=\s*([^\r\n;]+)/im)
let version=versionHeader?.[1]||(colHeader?'2.x':'1.0')
if(version!=='2.x'&&!versions.includes(version))
bad('不支持的 TRC 版本|未対応の TRC バージョン|Unsupported TRC version')
let modern=version==='2.x'||version.startsWith('2.'),columns
if(modern){
let tokens=(colHeader?.[1]||'').split(',').map(x=>x.trim())
columns=tokens.join('')
// Required order, with only the documented optional columns. Keep case!
if(tokens.some(x=>x.length!==1)||!/^N?OTB?IdR?[lL]D$/.test(columns))
bad('TRC 2.x 缺少或不支持 $COLUMNS|TRC 2.x の $COLUMNS が未対応または欠落|Missing or unsupported TRC 2.x $COLUMNS')
if(version==='2.0'&&/[BR]/.test(columns))
bad('TRC 2.0 列与版本不符|TRC 2.0 列の不一致|TRC 2.0 columns do not match version')
}else if(colHeader)bad('TRC 版本与列不符|TRC バージョンと列の不一致|TRC version/columns mismatch')
const fdBytes=[0,1,2,3,4,5,6,7,8,12,16,20,24,32,48,64]
const integer=s=>/^\d+$/.test(s||'')&&Number.isSafeInteger(+s)
const direction=s=>/^rx$/i.test(s||'')?'Rx':/^tx$/i.test(s||'')?'Tx':''
const bytes=a=>a.every(x=>/^[\da-f]{2}$/i.test(x))?a.map(x=>parseInt(x,16)):null
function address(s){
if(!/^[\da-f]{1,8}x?$/i.test(s||''))return null
let n=parseInt(s,16),ext=/x$/i.test(s)||s.length>4
if(n>(ext?0x1fffffff:0x7ff))return null
return H(n,3)+(ext?'x':'')
}
for(let [lineIndex,line] of text.split(/\r\n|\n|\r/).entries()){
record(lineIndex+1,line,'line');line=line.trim();if(!line||line.startsWith(';'))continue
let a=line.split(/\s+/),i=0,t,ch='1',type,addr,dir='',res='-',length,data
const malformed=()=>ignore('TRC format')
if(!modern||columns.startsWith('N')){
if(!/^\d+\)?$/.test(a[i++]||'')){malformed();continue}}
let ts=a[i++];t=Number(ts)
if(!/^\d+(?:\.\d+)?$/.test(ts||'')||!Number.isFinite(t)){malformed();continue}
if(modern){
type=(a[i++]||'').toUpperCase()
if(columns.includes('B'))ch=a[i++]
}else{
if(version==='1.2'||version==='1.3')ch=a[i++]
if(version!=='1.0'){
let v=a[i++];dir=direction(v);type=dir?'DT':/^error$/i.test(v||'')?'ER':/^warng$/i.test(v||'')?'ST':''}
else type='DT'
}
if(type==='EV'){ignore('TRC event');continue}
if(!integer(ch)||+ch<1||+ch>16){malformed();continue}
let bus='CAN'+Number(ch)
if(modern&&['ST','ER','EC'].includes(type)){
// 2.0 leaves I and length blank; 2.1 uses "-" and a length.
if(a[i]==='-')i++
dir=direction(a[i++])
if(columns.includes('R')&&a[i++]!=='-'){malformed();continue}
let n=type==='ST'?4:type==='ER'?5:2
if(version==='2.1'||a.length-i===n+1){
length=a[i++]
if(!integer(length)||+length!==n){malformed();continue}}
data=bytes(a.slice(i))
if(!dir||!data||data.length!==n){malformed();continue}
if(type==='EC'||type==='ST'&&data.every(x=>x===0)){ignore('TRC '+type+' info');continue}
put(t,bus,'-',data,type==='ER'?'CAN ERROR':'CAN STATUS ERROR',dir);continue
}
if(!['DT','FD','FB','FE','BI','RR','ST','ER'].includes(type)){
ignore('TRC unsupported type');continue
}
addr=a[i++]
if(modern)dir=direction(a[i++])
if((modern&&columns.includes('R'))||version==='1.3')res=a[i++]
if(res!=='-'){ignore('TRC J1939/Reserved');continue}
length=a[i++]
if(!integer(length)||modern&&!dir){malformed();continue}
let raw=a.slice(i),n=+length
if(!modern&&(type==='ST'||/^f{8}$/i.test(addr))){
let status=bytes(raw.slice(0,4))
if(version==='1.0'&&!status&&raw[2]==='--'&&raw[3]==='--')status=bytes(raw.slice(0,2))
if(n!==4||!status||(status.length!==4&&!(version==='1.0'&&status.length===2))){malformed();continue}
if(status.every(x=>x===0)){ignore('TRC ST info');continue}
put(t,bus,'-',status,'CAN STATUS ERROR',dir);continue
}
if(!modern&&(type==='ER'||version==='1.0'&&/^error$/i.test(raw[0]||''))){
if(version==='1.0')raw=raw.slice(1)
data=bytes(raw)
if(n!==4||!data||data.length!==4){malformed();continue}
put(t,bus,'-',data,'CAN ERROR',dir);continue
}
let id=address(addr)
if(!id){malformed();continue}
if(type==='RR'||!modern&&raw.length===1&&/^RTR$/i.test(raw[0])){
if(n>8||modern&&raw.length){malformed();continue}
put(t,bus,id,[],'',dir,{type:'RTR',dlc:n,rawTime:ts,unit:'ms'});continue
}
let fd=['FD','FB','FE','BI'].includes(type)
if(fd&&modern&&columns.includes('L'))n=fdBytes[n]
if(!Number.isInteger(n)||n>(fd?64:8)){
ignore(!fd&&version==='1.3'?'TRC J1939/length':'TRC format');continue
}
data=bytes(raw)
if(!data){malformed();continue}
put(t,bus,id,data,'',dir,{type:fd?'FD':'DATA',dlc:+length,declaredBytes:n,rawTime:ts,unit:'ms',quality:data.length!==n?'DLC_MISMATCH':''})
}
return 'TRC '+version
}
async function parse(file){
let events=[],skip=new Map(),evidence=[],current=null,segment=0,lastTime=null,keys=new Set()
function record(index,raw,position='line'){if(evidence.length>=600000)bad('记录数超出候选版限制|レコード数の上限超過|Record evidence limit exceeded');current={source:file.name||'',position,index,raw:raw.length>8192?raw.slice(0,8192)+' … [source record truncated; original retained in input]':raw,disposition:'metadata'};evidence.push(current)}
function ignore(k){skip.set(k,(skip.get(k)||0)+1);if(current){current.disposition='unparsed';current.reason=k}}
function put(t,bus,id,data,err='',dir='',meta={}){
if(events.length>=300000)bad('超过 30 万帧，请拆分日志|30万フレーム超過。ログを分割してください|More than 300,000 events; split the capture')
if(lastTime!==null&&t<lastTime-1e-8){segment++;if(segment>=128)bad('时基分段超过128，请按测量分割|時刻区間が128を超過。測定別に分割|Over 128 timebase segments; split by measurement')}
lastTime=t
let type=meta.type|| (err?'ERROR':'DATA'),quality=meta.quality||'',resolution=meta.resolution??(current?.timeUnit==='10us'?0.01:current?.timeUnit==='ns'?0.000001:null)??(typeof meta.rawTime==='string'&&['ms','s'].includes(meta.unit)?10**(-(meta.rawTime.split('.')[1]?.length||0))*(meta.unit==='s'?1000:1):null)
if(!Number.isFinite(t)||t<0)quality='INVALID_TIME'
let e={t,bus,id,data,err,dir,type,dlc:meta.dlc??data.length,declaredBytes:meta.declaredBytes??data.length,quality,resolution,
 source:file.name||'',record:current?.index??null,position:current?.position||'',rawTime:meta.rawTime??current?.rawTime??t,timeUnit:meta.unit||current?.timeUnit||'ms',segment,ide:bus.startsWith('CAN')&&id!=='-'?(/x$/i.test(id)?'EXT':'STD'):'',raw:current?.raw??''}
if(current){current.disposition=err?'error':quality?'invalid':type==='RTR'?'remote':type==='REQUEST'?'request':'parsed';current.event=events.length}
keys.add(bus+' '+id+' '+dir);if(keys.size>8192)bad('超过8192个通道/ID/方向组合，请拆分|CH/ID/方向の組合せが8192超過。分割してください|More than 8192 channel/ID/direction groups; split the capture');events.push(e)}
function finish(format){return {events,skip,format,evidence,segments:segment+1,source:file.name||'',sourceSize:file.size,sha256:sourceHash}}

if(file.size>64*1024*1024)bad('日志超过64 MiB，请拆分|64 MiB超過。ログを分割|Log exceeds 64 MiB; split the capture')
let sourceHash=globalThis.crypto?.subtle?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join(''):null
let magic=new Uint8Array(await file.slice(0,4).arrayBuffer())
if(magic.join(',')!=='76,79,71,71'){
let text=await file.text()
if(/\.trc$/i.test(file.name||'')||/^\s*;\s*\$(?:FILEVERSION|COLUMNS)\s*=/im.test(text)||/^\s*\d+\)\s+\d+(?:\.\d+)?\s+[\da-f]{4,8}\s+\d+\b/im.test(text)){
let format=parseTRC(text,put,ignore,record)
return finish(format)
}
let relative=false,t=0,dumpStart=null
for(let [lineIndex,line] of text.split(/\r\n|\n|\r/).entries()){
record(lineIndex+1,line,'line');if(/^\s*base\s+dec/i.test(line))bad('请导出 HEX|HEX で出力|Export base hex')
if(/timestamps\s+relative/i.test(line))relative=true
if(/Begin Triggerblock/i.test(line)&&events.length)bad('请按触发块拆分|トリガー別に分割|Split by trigger block')
// Known ASC measurement marker is metadata; do not treat it as a lost log record.
if(/^\s*\d+(?:\.\d+)?\s+Start of measurement\s*$/i.test(line))continue
let remote=line.trim().match(/^\(([0-9]+(?:\.[0-9]+)?)\)\s+([\w.-]+)\s+([\da-f]{3,8})#R([0-8])?$/i)
if(remote){let [,ts,channel,addr,dlc]=remote,n=parseInt(addr,16),ext=addr.length>3
 if(n>(ext?0x1fffffff:0x7ff)){ignore('candump RTR identifier');continue}
 if(dumpStart===null)dumpStart=+ts;put((+ts-dumpStart)*1000,channel.toUpperCase(),H(n,3)+(ext?'x':''),[],'','',{type:'RTR',dlc:dlc==null?null:+dlc,rawTime:ts,unit:'s'});continue}
let dump=line.trim().match(/^\(([0-9]+(?:\.[0-9]+)?)\)\s+([\w.-]+)\s+([\da-f]{3,8})#(?:#[\da-f])?([\da-f]*)$/i)
if(dump){
let [,ts,channel,addr,data]=dump
if(data.length%2||data.length>128){ignore('candump format');continue}
let n=parseInt(addr,16),err=n&0x20000000,fd=line.includes('##'),ext=addr.length>3
if(!err&&(n>(ext?0x1fffffff:0x7ff)||!fd&&data.length>16)){ignore('candump ID/length');continue}
if(dumpStart===null)dumpStart=+ts;put((+ts-dumpStart)*1000,channel.toUpperCase(),err?'-':H(n&0x1fffffff,3)+(ext?'x':''),(data.match(/../g)||[]).map(x=>parseInt(x,16)),err?'CAN ERROR':'','',{type:err?'ERROR':fd?'FD':'DATA',rawTime:ts,unit:'s'})
continue}
if(/^\s*\(/.test(line)){ignore('text');continue}
let v=line.trim().split(/\s+/);if(!/^\d+(\.\d+)?$/.test(v[0])){if(line.trim()&&!/^\s*(?:date\b|base\b|internal events\b|no internal events\b|Begin Triggerblock\b|End TriggerBlock\b|\/\/|;)/i.test(line))ignore('ASC unrecognized record');continue}
t=(relative?t:0)+Number(v[0])*1000
let fd=v[1]==='CANFD',ch=v[fd?2:1],id=v[fd?4:2],dir=v[3]
if(!/^\d+$/.test(ch)){ignore('ASC other');continue}
if(v.slice(2,6).some(x=>/^ErrorFrame$/i.test(x))){put(t,'CAN'+ch,'-',[],'CAN ERROR','',{rawTime:v[0],unit:'s'});continue}
if(!/^[\da-f]{1,8}x?$/i.test(id)||!/^(Rx|Tx)$/i.test(dir)){ignore('ASC other');continue}
let ext=/x$/i.test(id),addr=parseInt(id,16),canonical=H(addr,3)+(ext?'x':'')
if(addr>(ext?0x1fffffff:0x7ff)){ignore('ASC invalid identifier');continue}
if(!fd&&/^r$/i.test(v[4])){let dlc=+v[5];if(!Number.isInteger(dlc)||dlc<0||dlc>8){ignore('ASC RTR format');continue}put(t,'CAN'+ch,canonical,[],'',dir,{type:'RTR',dlc,rawTime:v[0],unit:'s'});continue}
let j=fd?(/^[01]$/.test(v[5])?8:9):5,n=+v[j],a=v.slice(j+1,j+1+n),dlc=fd?parseInt(v[j-1],16):n
if(!fd&&v[4]!=='d'||!Number.isInteger(n)||n<0||n>(fd?64:8)||a.some(x=>!/^[-\da-f]{1,2}$/i.test(x)||x.includes('-'))){ignore('ASC format');continue}
let expected=fd?[0,1,2,3,4,5,6,7,8,12,16,20,24,32,48,64][dlc]:n
put(t,'CAN'+ch,canonical,a.map(x=>parseInt(x,16)),'',dir,{type:fd?'FD':'DATA',dlc,declaredBytes:n,quality:a.length!==n||expected!==n?'DLC_MISMATCH':'',rawTime:v[0],unit:'s'})}
}else{
let src=new Uint8Array(await file.arrayBuffer()),dv=view(src),parts=[],size=0
if(src.length<16||dv.getUint32(0,true)!==0x47474f4c||dv.getUint32(4,true)<16||dv.getUint32(4,true)>src.length)bad('BLF 文件头无效|BLF ヘッダー不正|Invalid BLF file header')
function obj(v,i){
while(i<v.byteLength&&v.getUint8(i)===0)i++
if(i===v.byteLength)return null
if(i+16>v.byteLength||v.getUint32(i,true)!==0x4a424f4c)bad('BLF 对象边界无效或文件截断|BLF オブジェクト境界不正または切断|Invalid BLF object boundary or truncated file')
let h=v.getUint16(i+4,true),end=i+v.getUint32(i+8,true)
if(h<16||end>v.byteLength||end<i+h)bad()
return [i,h,end,v.getUint32(i+12,true)]}
for(let p=dv.getUint32(4,true);p<src.length;){
let o=obj(dv,p);if(!o)break
let [i,h,end,type]=o;p=end;record(i,'BLF outer object '+type,'file-byte')
if(type!==10){ignore('BLF '+type);continue}
if(h!==16||end<i+h+16)bad('不支持的 BLF 容器结构|対応外BLFコンテナ構造|Unsupported BLF container framing')
let mode=dv.getUint16(i+h,true),a=src.subarray(i+h+16,end)
if(mode===2)a=await unzip(a,'deflate',134217728-size);else if(mode!==0)bad()
if((size+=a.length)>134217728||a.length!==dv.getUint32(i+h+8,true))bad()
parts.push(a)}
let data=new Uint8Array(await new Blob(parts).arrayBuffer()),v=view(data)
for(let p=0;p<data.length;){
let o=obj(v,p);if(!o)break
let [i,h,end,z]=o;p=end;record(i,'BLF object '+z,'decompressed-byte')
if(h<32||![1,2].includes(v.getUint16(i+6,true))){ignore('Header');continue}
let timeFlags=v.getUint32(i+16,true)&3;if(![1,2].includes(timeFlags)){ignore('BLF unsupported timestamp unit');continue}
let q=i+h,t=Number(v.getBigUint64(i+24,true))*(v.getUint32(i+16,true)&1?0.01:0.000001),d=view(data.subarray(q,end)),u=j=>d.getUint8(j),w=j=>d.getUint16(j,true),l=j=>d.getUint32(j,true)
current.rawTime=String(v.getBigUint64(i+24,true));current.timeUnit=v.getUint32(i+16,true)&1?'10us':'ns'
function payload(j,n,max){if(n>max||j+n>d.byteLength)bad();return data.subarray(q+j,q+j+n)}
// Raw error / unknown object preview: bounded, with original object offset and input hash.
function rawBody(){let bytes=data.subarray(q,Math.min(end,q+256));current.raw='BLF object '+z+' · '+d.byteLength+' bytes · '+Array.from(bytes,x=>H(x)).join(' ')+(d.byteLength>256?' … [preview; original at offset]':'')}
let minimum={1:8,86:8,100:20,101:40,2:8,73:32,104:44,11:24,12:24,14:16,15:8,16:8,18:16,57:132,60:128,58:56,59:40,61:128}[z]
if(minimum!=null&&d.byteLength<minimum){rawBody();ignore('BLF short object '+z);continue}
if([1,86,100,101].includes(z)){
let f=z===101,fd=z===100?!!(u(13)&1):f?!!(l(12)&0x1000):false,n=f?u(2):z===100?u(14):u(3),id=l(4)
let channel='CAN'+(f?u(0):w(0)),addr=id&0x1fffffff,ext=!!(id>>>31),key=H(addr,3)+(ext?'x':''),direction=(f?u(34):u(2)&1)?'Tx':'Rx',meta={rawTime:String(v.getBigUint64(i+24,true)),unit:v.getUint32(i+16,true)&1?'10us':'ns'}
if(addr>(ext?0x1fffffff:0x7ff)){ignore('BLF invalid identifier');continue}
let dlc=f?u(1):u(3),expected=fd?[0,1,2,3,4,5,6,7,8,12,16,20,24,32,48,64][dlc]:dlc
if(f?!!(l(12)&0x10):!!(u(2)&128)){put(t,channel,key,[],'',direction,{...meta,type:'RTR',dlc,quality:fd||dlc>8?'DLC_MISMATCH':''});continue}
let offset=f?40:z===100?20:8,available=f?Math.min(d.byteLength,(u(35)||end-i)-h)-offset:d.byteLength-offset
// A truncated FD body or inconsistent DLC is evidence, never a valid frame.
if(available<0||n>(fd?64:8)||!Number.isFinite(expected)||expected>(fd?64:8)){ignore('BLF invalid DLC/length');continue}
let bytes=payload(offset,Math.min(n,available),fd?64:8)
put(t,channel,key,bytes,'',direction,{...meta,type:fd?'FD':'DATA',declaredBytes:expected,dlc,quality:bytes.length!==expected||n!==expected?'DLC_MISMATCH':''})
}else if([2,73,104].includes(z)){
rawBody();let bytes=[],dlc=0
if(z===73){dlc=u(10);bytes=payload(24,Math.min(dlc,8),8)}
if(z===104){dlc=u(1);let available=Math.max(0,Math.min(d.byteLength,(u(10)||end-i)-h)-44);bytes=payload(44,Math.min(u(2),64,available),64)}
put(t,'CAN'+(z===104?u(0):w(0)),'-',bytes,'CAN ERROR '+z,'',{dlc,declaredBytes:bytes.length})
}else if([11,57,12,60].includes(z)){
let f=z>=57,err=[12,60].includes(z),id=u(f?37:2),n=u(f?38:3),channel=w(f?12:0),dirCode=u(f?122:18),dir=['Rx','Tx','TxRequest'][dirCode]
if(err)rawBody()
if(!channel||id>63||n>8||!dir){rawBody();ignore('BLF invalid LIN fields '+z);continue}
// TxRequest is not an observed response. Keep it visible, but never decode or time it.
put(t,'LIN'+channel,H(id),payload(f?112:4,n,8),err?'LIN CRC ERROR':'',dir,{type:!err&&dirCode===2?'REQUEST':err?'ERROR':'DATA'})
}else if([14,15,16,18,58,59,61].includes(z)){
rawBody()
let reason=({14:'RX',15:'TX',16:'TIMEOUT',18:'SYNC',58:'TX',59:'SYNC',61:'RX'})[z],addr=([14,15].includes(z)?u(2):[58,61].includes(z)?u(37):null)
put(t,'LIN'+w(z>=58?12:0),addr!=null&&addr<=63?H(addr):'-',[],'LIN '+reason+' ERROR')
}
else{rawBody();ignore('BLF '+z)}}
}
return finish(magic.join(',')==='76,79,71,71'?'BLF':'ASC / candump')}



function scheduleIntervals(t){
 const at=new Map(),next=new Map()
 for(let i=0;i<t.slots.length;i++){let s=t.slots[i],a=at.get(s.name)||[];a.push(i);at.set(s.name,a)}
 for(let a of at.values())for(let j=0;j<a.length;j++){
  let i=a[j],n=a[j+1],dt=n==null?t.time+t.slots[a[0]].at-t.slots[i].at:t.slots[n].at-t.slots[i].at
  next.set(i,t.partial?null:dt)
 }
 return t.slots.map((s,i)=>({...s,i,dt:next.get(i)}))
}
function periodProfiles(db,frame){
 if(!db||!frame)return []
 if(db.kind==='CAN')return frame.sendType==='cyclic'&&Number.isFinite(frame.cycle)&&frame.cycle>0?[{name:'GenMsgCycleTime',seq:[frame.cycle]}]:[]
 return (db.schedules||[]).flatMap(t=>{
  if(t.partial||!(t.time>0))return []
  let seq=scheduleIntervals(t).filter(s=>s.name===frame.name).map(s=>s.dt)
  return seq.length&&seq.every(n=>Number.isFinite(n)&&n>0)?[{name:t.name,seq}]:[]
 })
}
const periodRound=n=>n==null?null:+n.toFixed(6)
const periodAlert=s=>['DEVIATION','LOSS','SWITCH?','SWITCH','PHASE','AMBIGUOUS','UNSCHEDULED','TIMEBASE','QUALITY','UNVERIFIED'].includes(s)
function parsePeriodPlan(text,lookup){
 const plan=new Map()
 let lines=text.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);if(lines.length>128)throw Error('Over 128 schedule switches; split the capture')
 for(let line of lines){
  let a=line.split(',').map(s=>s.trim()),ch=a[0]?.toUpperCase(),time=Number(a[1]),name=a[2]
  if(a.length!==3||!/^LIN\d+$/.test(ch)||!a[1]||!Number.isFinite(time)||time<0||!name||!(lookup(ch)?.schedules||[]).some(t=>t.name===name&&!t.partial&&t.time>0))
   throw Error('LIN channel, ms, Schedule Table: '+line)
  let list=plan.get(ch)||[];list.push({time,name});plan.set(ch,list)
 }
 for(let list of plan.values()){list.sort((a,b)=>a.time-b.time);if(list.some((x,i)=>i&&x.time===list[i-1].time))throw Error('Duplicate schedule switch timestamp')}
 return plan
}
function periodSegment(plan,time){
 let l=0,h=plan.length
 while(l<h){let m=(l+h)>>1;if(plan[m].time<=time)l=m+1;else h=m}
 return l-1
}
// The finite phase set follows ordered gaps. Never use a simple unordered set
// of allowed values: 10,30,10,30 is not the same as arbitrary 10/30.
function makePeriodTracker(profiles,settings,plan=[]){
 const cache=new Map(),statesFor=name=>{if(!cache.has(name))cache.set(name,profiles.filter(p=>!name||p.name===name).flatMap(p=>p.seq.map((_,i)=>({p,i})))) ;return cache.get(name)}
 let previous=null,segment=-2,states=[]
 const {abs,pct,maxMissing}=settings
 const tolerance=n=>Math.max(abs,n*pct/100)
 const close=(actual,expected)=>Math.abs(actual-expected)<=tolerance(expected)+1e-8
 const names=a=>[...new Set(a.map(x=>x.p.name))].join(' / ')
 const advance=paths=>{
  let unique=new Map()
  for(let x of paths)unique.set(x.s.p.name+'\0'+x.next,{p:x.s.p,i:x.next})
  states=[...unique.values()]
 }
 function paths(pool,actual,missing=false){
  let out=[]
  for(let s of pool){
   let sum=0
   for(let k=0;k<=(missing?maxMissing:0);k++){
    sum+=s.p.seq[(s.i+k)%s.p.seq.length]
    if((missing?k>0:true)&&close(actual,sum))out.push({s,expected:sum,next:(s.i+k+1)%s.p.seq.length,miss:k})
    // All later sums grow. With pct<100, once above the band no later sum fits.
    if(sum-tolerance(sum)>actual+1e-8)break
   }
  }return out
 }
 function nominal(pool,actual){
  let unique=[...new Set(pool.map(s=>periodRound(s.p.seq[s.i])))]
  return unique.sort((a,b)=>Math.abs(a-actual)-Math.abs(b-actual)||a-b)[0]??null
 }
 function result(status,actual,expected=null,miss=null,source='',note='',jitter=false){
  return {status,actual:periodRound(actual),expected:periodRound(expected),tol:expected==null?null:periodRound(tolerance(expected)),delta:expected==null?null:periodRound(actual-expected),miss,source,note,jitter}
 }
 return function(t){
  let seg=periodSegment(plan,t),name=plan[seg]?.name||'',all=statesFor(name)
  let actual=previous==null?null:t-previous
  previous=t
  if(segment===-2){segment=seg;states=all;return null}
  if(seg!==segment){segment=seg;states=all;return result('SWITCH',actual,null,null,name,'BOUNDARY')}
  if(!(actual>0)){states=all;return result('TIMEBASE',actual,null,null,name,'NONPOSITIVE')}
  if(!all.length)return result(name?'UNSCHEDULED':'UNKNOWN',actual,null,null,name,name?'NOT_IN_TABLE':'NO_PROFILE')
  if(!states.length)states=all
  let direct=paths(states,actual),alternativeLoss=paths(all,actual,true)
  if(direct.length&&alternativeLoss.length){
   advance([...direct,...alternativeLoss]);let alternatives=[...new Set([...direct,...alternativeLoss].map(x=>x.s.p.name+': '+periodRound(x.expected)+' ms / '+x.miss+' missing'))]
   let r=result('AMBIGUOUS',actual,null,null,names(states),'LOSS_OR_MATCH');r.alternatives=alternatives;return r
  }
  if(direct.length){
   let candidates=[...direct,...paths(all.filter(x=>!states.some(y=>y.p.name===x.p.name)),actual)];let values=[...new Set(candidates.map(x=>periodRound(x.expected)))];advance(candidates)
   return result(values.length===1?'OK':'AMBIGUOUS',actual,values.length===1?values[0]:null,0,names(states),values.length===1?'MATCH':'OVERLAP',values.length===1)
  }
  // Other table fits directly: report a possible switch, not a missing frame.
  let currentNames=new Set(states.map(s=>s.p.name)),other=paths(all.filter(s=>!currentNames.has(s.p.name)),actual)
  if(other.length){if(alternativeLoss.length){advance([...other,...alternativeLoss]);let r=result('AMBIGUOUS',actual,null,null,names(states),'LOSS_OR_MATCH');r.alternatives=[...new Set([...other,...alternativeLoss].map(x=>x.s.p.name+': '+periodRound(x.expected)+' ms / '+x.miss+' missing'))];return r}advance(other);return result('SWITCH?',actual,null,null,names(states),'OTHER_TABLE')}
  let lost=paths(states,actual,true),resync=paths(all,actual)
  if(lost.length&&resync.length){
   advance([...lost,...resync]);return result('AMBIGUOUS',actual,null,null,names(states),'LOSS_OR_PHASE')
  }
  if(lost.length){
   let counts=[...new Set(lost.map(x=>x.miss))],values=[...new Set(lost.map(x=>periodRound(x.expected)))]
   advance(lost)
   if(counts.length===1&&values.length===1)return result('LOSS',actual,values[0],counts[0],names(states),'MULTI_SLOT')
   return result('AMBIGUOUS',actual,null,null,names(states),'MULTIPLE_LOSS')
  }
  if(resync.length){advance(resync);return result('PHASE',actual,null,null,names(states),'SEQUENCE')}
  let expected=nominal(states,actual),source=names(states),uniqueNominal=new Set(states.map(s=>periodRound(s.p.seq[s.i]))).size===1
  // Reacquire phase after a deviation; don't cascade a single anomaly.
  states=all
  return result('DEVIATION',actual,uniqueNominal?expected:null,null,source,uniqueNominal?'OUTSIDE':'OUTSIDE_AMBIG',uniqueNominal)
 }
}
function periodStats(rows){
 let measured=0,sum=0,min=null,max=null,jitterN=0,jitterSS=0,maxJitter=null,miss=0,alerts=0,known=0,ok=0,counts={}
 for(let r of rows){
  counts[r.status]=(counts[r.status]||0)+1
  if(r.actual!=null){measured++;sum+=r.actual;min=Math.min(min??r.actual,r.actual);max=Math.max(max??r.actual,r.actual)}
  if(['OK','LOSS','DEVIATION'].includes(r.status)&&r.expected!=null)known++
  if(r.status==='OK')ok++
  if(periodAlert(r.status))alerts++
  if(r.status==='LOSS')miss+=r.miss
  if(r.jitter&&r.delta!=null){jitterN++;jitterSS+=r.delta*r.delta;maxJitter=Math.max(maxJitter??0,Math.abs(r.delta))}
 }
 return {measured,known,ok,alerts,miss,min,max,mean:measured?periodRound(sum/measured):null,jitterN,maxJitter:periodRound(maxJitter),rms:jitterN?periodRound(Math.sqrt(jitterSS/jitterN)):null,counts}
}

// Channel-wide schedule verification. Never infer a switch from one ID.
// Each surviving candidate preserves one table, one anchor and ordered slots.
function verifyLINChannel(events,db,settings,plan=[]){
 const result={windows:[],inventory:[],byEvent:new Map()};let work=0
 if(!db)return result
 const groups=new Map()
 for(let e of events){if(e.err||e.quality||['RTR','REQUEST'].includes(e.type))continue
   let seg=e.segment??0,i=periodSegment(plan,e.t),k=seg+':'+i
   if(!groups.has(k))groups.set(k,{seg,i,events:[]});groups.get(k).events.push(e)}
 for(let w of groups.values()){
  let a=w.events,first=a[0],last=a.at(-1),declared=plan[w.i]?.name,choices=(db.schedules||[]).filter(t=>!t.partial&&t.time>0&&(!declared||t.name===declared)),candidates=[]
  let cap=256,overflow=false
  for(let table of choices)for(let [i,slot] of table.slots.entries()){
   let id=slot.id??[...db.frames.values()].find(f=>f.name===slot.name)?.id
   if(id!==first.id)continue
   if(candidates.length>=cap){overflow=true;break}
   candidates.push({table,origin:first.t-slot.at,first:i,last:i})
  }
  // Test against a common time origin, not independently per ID. Keep
  // all feasible ordered slot paths; cap ambiguity rather than guess.
  for(let j=1;j<a.length&&candidates.length&&!overflow;j++){
   let e=a[j],next=new Map()
   if(e.t<=a[j-1].t){candidates=[];break}
   for(let c of candidates){
    let table=c.table,N=table.slots.length
    for(let [i,slot] of table.slots.entries()){
     if(++work>2000000){overflow=true;break}
     let id=slot.id??[...db.frames.values()].find(f=>f.name===slot.name)?.id
     if(id!==e.id)continue
     let priorDelay=table.slots[(i+N-1)%N].delay,tol=2*Math.max(settings.abs,settings.pct*priorDelay/100),center=(e.t-c.origin-slot.at)/table.time
     let lo=Math.ceil(center-tol/table.time-1e-8),hi=Math.floor(center+tol/table.time+1e-8)
     if(hi-lo>cap){overflow=true;break}
     for(let cycle=lo;cycle<=hi;cycle++){
      let k=cycle*N+i;if(k<=c.last)continue
      let v={...c,last:k},key=table.name+'|'+c.origin+'|'+c.first+'|'+k
      if(next.has(key))v.historyAmbiguous=true;next.set(key,v)
      if(next.size>cap){overflow=true;break}
     }
     if(overflow)break
    }
    if(overflow)break
   }
   candidates=[...next.values()]
  }
  let verified=a.length>=2&&!overflow&&candidates.length===1&&!candidates[0].historyAmbiguous, c=verified?candidates[0]:null
  let status=verified?'ALIGNED':overflow?'AMBIGUOUS_BUDGET':a.length<2?'INSUFFICIENT':candidates.length?'AMBIGUOUS':'NO_ALIGNMENT'
  let win={segment:w.seg,from:first.t,to:last.t,status,table:c?.table.name||declared||'',candidateCount:overflow?null:candidates.length}
  result.windows.push(win)
  for(let e of a)result.byEvent.set(e,win)
  // Interior complete schedule slots only. This is observation evidence,
  // not a claim that the sender failed or that the logger was complete.
  if(c){
   let table=c.table,N=table.slots.length,seen=new Map()
   for(let e of a)seen.set(e.id,(seen.get(e.id)||0)+1)
   let nominal=new Map()
   for(let [i,slot] of table.slots.entries()){
    let n=Math.floor((c.last-i)/N)-Math.ceil((c.first-i)/N)+1
    if(n<=0)continue
    let id=slot.id??[...db.frames.values()].find(f=>f.name===slot.name)?.id
    nominal.set(id,(nominal.get(id)||0)+n)
   }
   for(let [id,expected] of nominal){let observed=seen.get(id)||0
    if(expected>observed)result.inventory.push({id,segment:w.seg,from:first.t,to:last.t,table:table.name,expected,observed,status:observed?'SLOT_NOT_OBSERVED':'ID_NOT_OBSERVED'})}
  }
 }
 return result
}
function qualityOf(e,frame){
 if(e.quality)return e.quality
 if(e.err||['RTR','REQUEST'].includes(e.type))return ''
 if(!Number.isFinite(e.t)||e.t<0)return 'INVALID_TIME'
 if(e.declaredBytes!=null&&e.declaredBytes!==e.data.length)return 'DLC_MISMATCH'
 if(frame&&frame.len!==e.data.length)return 'DB_LENGTH_MISMATCH'
 return ''
}
function captureEvidence(events,dbFor,settings,skip){
 let channels=new Map(),quality=new Map(),inventory=[],windows=[],alignment=new Map(),errors=[],limited=false,inventoryWork=0
 for(let [i,e] of events.entries()){
  let db=dbFor(e.bus),q=qualityOf(e,db?.frames.get(e.id))
  if(q)quality.set(e,q)
  if(e.err)errors.push({e,i})
  if(!channels.has(e.bus))channels.set(e.bus,[])
  if(!e.err&&!q&&!['RTR','REQUEST'].includes(e.type))channels.get(e.bus).push(e)
 }
 if(settings)for(let [bus,es] of channels){
  let db=dbFor(bus)
  if(!db||!es.length)continue
  if(db.kind==='LIN'){
   let r=verifyLINChannel(es,db,settings,settings.plan.get(bus)||[])
   for(let x of r.windows){windows.push({...x,bus});if(x.status==='AMBIGUOUS_BUDGET')limited=true}for(let x of r.inventory){if(inventory.length>=20000){limited=true;break}inventory.push({...x,bus})}
   for(let [e,w] of r.byEvent)alignment.set(e,w)
  }else{
   let segments=new Map()
   for(let e of es){let seg=e.segment??0;if(!segments.has(seg))segments.set(seg,[]);segments.get(seg).push(e)}
   for(let [segment,a] of segments){let from=a[0].t,to=a.at(-1).t,seen=new Map()
    for(let e of a){let k=seen.get(e.id);seen.set(e.id,{first:k?.first??e.t,last:e.t,count:(k?.count||0)+1})}
    for(let f of db.frames.values()){
     if(++inventoryWork>250000||inventory.length>=20000){limited=true;break}
     if(f.sendType!=='cyclic'||!(f.cycle>0))continue
     let observed=seen.get(f.id),t= Math.max(settings.abs,f.cycle*settings.pct/100)
     if(!observed&&to-from>f.cycle+t)inventory.push({bus,id:f.id,segment,from,to,expected:null,observed:0,status:'ID_NOT_OBSERVED'})
     else if(observed&&to-observed.last>f.cycle+t)inventory.push({bus,id:f.id,segment,from:observed.last,to,expected:null,observed:observed.count,status:'TAIL_NOT_OBSERVED'})
    }
   }
  }
 }
 return {quality,inventory,windows,alignment,errors,limited,unparsed:skip?.size>0}
}


function cycleGroup(g,settings){
 let [channel,id]=g.k.split(' '),database=lookupDB(channel),frame=database?.frames.get(id)
 let profiles=periodProfiles(database,frame),plan=settings.plan.get(channel)||[],alignedTables=new Set(g.points.map(e=>trace.integrity?.alignment.get(e)).filter(w=>w?.status==='ALIGNED').map(w=>w.table)),mixedTypes=new Set(g.points.map(e=>e.type||'DATA')).size>1
 if(channel.startsWith('LIN')&&!plan.length&&alignedTables.size===1)profiles=profiles.filter(p=>alignedTables.has(p.name))
 let phaseCost=g.points.length*profiles.reduce((n,p)=>n+p.seq.length,0),overBudget=phaseCost>2000000;let tracker=makePeriodTracker(overBudget?[]:profiles,settings,plan),rows=[],prior=null
 for(let e of g.points){
  if(prior&&(prior.segment??0)!==(e.segment??0)){tracker=makePeriodTracker(profiles,settings,plan);prior=null}
  let r=tracker(e.t);if(r&&overBudget){r={...r,status:'UNVERIFIED',miss:null,jitter:false,note:'CHANNEL_UNVERIFIED'};trace.integrity.limited=true}
  if(r&&r.status==='OK'&&r.expected!=null&&Math.max(e.resolution||0,prior?.resolution||0)>=r.expected){r={...r,status:'TIMEBASE',miss:null,jitter:false,note:'NONPOSITIVE'}}
  if(r&&channel.startsWith('LIN')&&r.status!=='SWITCH'&&trace.integrity?.alignment.get(e)?.status!=='ALIGNED'){
   r={...r,status:'UNVERIFIED',miss:null,jitter:false,note:'CHANNEL_UNVERIFIED'}
  }
  if(r&&['OK','LOSS','DEVIATION'].includes(r.status)&&(mixedTypes||trace.integrity?.unparsed||trace.integrity?.limited||trace.integrity?.quality.size)){
   r={...r,status:'QUALITY',miss:null,jitter:false,note:'CAPTURE_QUALITY'}
  }
  if(r){Object.assign(r,{e,prior,group:g.k,frame:frame?.name||'',db:database?.file||(trace.demo?'Demo':'')})
   rows.push(r)}
  prior=e
 }
 return {rows,profiles,frame,db:database,stats:periodStats(rows)}
}

function parseDefs(text,kind){
let frames=new Map(),skips=0,total=0,schedules=[]
function field(name,start,n,intel=true,signed=false,f=1,o=0,unit=''){
if(!Number.isInteger(n)||n<1||n>53||!Number.isInteger(start)||![f,o].every(Number.isFinite))return null
let bits=[]
for(let i=0,k=start;i<n;i++){bits.push(k);k=intel?k+1:k%8?k-1:k+15}
return {name,start,intel,bits:intel?bits.reverse():bits,signed,f,o,unit,states:new Map(),ranges:[],fault:/error|fault|fail|fehler|malfunc|warn|(?:^|_)err|dtc|defect|故障|異常/i.test(name)}}
function frame(id,name,len){
if(frames.size>=4096||len<0||len>(kind==='LIN'?8:64))bad('数据库帧数量/长度超限|DBフレーム数/長さ上限超過|Database frame count/length outside supported limits')
if(frames.has(id))bad('同一 ID 对应多个帧，请核对数据库|ID 重複を確認|Duplicate frame ID')
let g={id,name,len,signals:[]};frames.set(id,g);return g}
function valid(g,d){return d&&d.bits.every(k=>k>=0&&k<g.len*8)}
if(kind==='LIN'){
text=text.replace(/"(?:\\.|[^"\\])*"|\/\/[^\n]*|\/\*[\s\S]*?\*\//g,s=>s[0]==='"'?s:' ')
function block(word){
let m=new RegExp('\\b'+word+'\\s*\\{').exec(text);if(!m)return ''
let i=m.index+m[0].length,l=1,q=false
for(let j=i;j<text.length;j++){let b=text[j];if(b==='"'&&text[j-1]!=='\\')q=!q
if(!q&&b==='{')l++;if(!q&&b==='}'&&!--l)return text.slice(i,j)}bad()}
let widths=new Map(),types=new Map(),links=new Map()
for(let [,name,w] of block('Signals').matchAll(/(\w+)\s*:\s*(0x[\da-f]+|\d+)\s*,/gi))widths.set(name,+w)
for(let [,name,body] of block('Signal_encoding_types').matchAll(/(\w+)\s*\{([^{}]*)\}/g)){
let states=new Map(),ranges=[],unsupported=false
for(let line of body.split(';')){
let [type,a,b,f,o,u]=line.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(x=>x.trim().replace(/^"|"$/g,''))
if(type==='logical_value'&&isFinite(+a))states.set(+a,b||String(a))
else if(type==='physical_value'&&[a,b,f,o].every(x=>isFinite(+x)))ranges.push({a:+a,b:+b,f:+f,o:+o,u:u||''})
else if(type)unsupported=true}
types.set(name,{states,ranges,unsupported})}
for(let [,type,names] of block('Signal_representation').matchAll(/(\w+)\s*:\s*([^;]+);/g))
for(let n of names.split(','))links.set(n.trim(),type)
for(let [,name,id,len,body] of block('Frames').matchAll(/(\w+)\s*:\s*(0x[\da-f]+|\d+)\s*,\s*\w+\s*,\s*(\d+)\s*\{([^{}]*)\}/gi)){
let g=frame(H(+id),name,+len)
for(let [,n,k] of body.matchAll(/(\w+)\s*,\s*(0x[\da-f]+|\d+)\s*;/gi)){
let d=field(n,+k,widths.get(n)),enc=types.get(links.get(n))
if(!valid(g,d)||enc?.unsupported||links.has(n)&&!enc){skips++;continue}
if(enc){Object.assign(d,enc);let units=new Set(enc.ranges.map(x=>x.u));if(units.size>1){skips++;continue}d.unit=enc.ranges[0]?.u||''}
g.signals.push(d)}}

const master=block('Nodes').match(/\bMaster\s*:\s*(\w+)/)?.[1]
let receivers=new Map()
for(let [,n,w,rx] of block('Signals').matchAll(/(\w+)\s*:\s*(\w+)\s*,\s*(?:\{[^}]*\}|[^,;]+)\s*,\s*\w+\s*,\s*([^;]+)/g))receivers.set(n,rx.trim())
for(let [,n,id,tx] of block('Frames').matchAll(/(\w+)\s*:\s*(0x[\da-f]+|\d+)\s*,\s*(\w+)/gi)){
let g=frames.get(H(+id));if(g){g.tx=tx;for(let d of g.signals)d.rx=receivers.get(d.name)}}
for(let [,n,id,body] of block('Diagnostic_frames').matchAll(/(\w+)\s*:\s*(0x[\da-f]+|\d+)\s*\{([^{}]*)\}/gi)){
let g=frame(H(+id),n,8);g.conditional=true;g.tx=+id===60?master:'—'
for(let [,name,bit] of body.matchAll(/(\w+)\s*,\s*(0x[\da-f]+|\d+)\s*;/gi)){
let d=field(name,+bit,8);if(valid(g,d))g.signals.push(d)}}
for(let [,name,body] of block('Schedule_tables').matchAll(/(\w+)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g)){
let slots=[],time=0,partial=false
for(let item of body.split(';').map(s=>s.trim()).filter(Boolean)){
let m=item.match(/^([\s\S]+?)\s+delay\s+(\d*\.?\d+)\s*ms$/i)
if(!m||!(+m[2]>0)){partial=true;break}
let slotName=m[1].trim(),definition=[...frames.values()].find(g=>g.name===slotName)
let conditional=!!definition?.conditional||['Sporadic_frames','Event_triggered_frames'].some(b=>new RegExp('\\b'+slotName.replace(/[^\w]/g,'')+'\\s*:').test(block(b)))||/\{|MasterReq|SlaveResp|Assign|FreeFormat|NodeSetting|SaveConfiguration/i.test(slotName)
let slotType=definition&&!conditional?'unconditional':conditional?'conditional':'unknown'
if(slotType!=='unconditional')partial=true
slots.push({name:slotName,at:time,delay:+m[2],type:slotType,id:definition?.id});time=+(time+Number(m[2])).toFixed(8)}
schedules.push({name,slots,time,partial})}


}else{
let idOf=n=>H(n&0x1fffffff,3)+(n>2047?'x':'')
let g,exclude=new Set()
for(let line of text.split(/\r?\n/)){
let m=line.match(/^\s*BO_\s+(\d+)\s+(\w+)\s*:\s*(\d+)/)
if(m){g=m[2]==='VECTOR__INDEPENDENT_SIG_MSG'?null:frame(idOf(+m[1]),m[2],+m[3]);if(g)g.tx=line.slice(m[0].length).trim();continue}
if(g&&/^\s*SG_\s/.test(line)){
let r=line.match(/^\s*SG_\s+(\w+)\s*(M|m\d+)?\s*:\s*(\d+)\|(\d+)@([01])([+-])\s*\(\s*([^,]+),\s*([^)]+)\)\s*\[[^\]]*\]\s*"([^"]*)"/)
if(!r){skips++;continue}
let d=field(r[1],+r[3],+r[4],r[5]==='1',r[6]==='-',+r[7],+r[8],r[9])
if(!valid(g,d)){skips++;continue}
d.rx=line.slice(r[0].length).trim();d.bounds=r[0].match(/\[([^\]]*)\]/)?.[1]
if(r[2]==='M')g.selector=d;else if(r[2])d.mux=+r[2].slice(1)
g.signals.push(d)}
let a=line.match(/^\s*(SIG_VALTYPE_|SG_MUL_VAL_)\s+(\d+)\s+(\w+)\s*:?\s*(.*)/)
if(a&&(a[1]==='SG_MUL_VAL_'||!/^\s*0\s*;/.test(a[4])))exclude.add(idOf(+a[2])+'/'+a[3])
let v=line.match(/^\s*VAL_\s+(\d+)\s+(\w+)\s+(.*)/)
if(v){let d=frames.get(idOf(+v[1]))?.signals.find(x=>x.name===v[2])
if(d)for(let [,n,t] of v[3].matchAll(/(-?\d+)\s+"([^"]*)"/g))d.states.set(+n,t)}}
// A message-scoped DBC default is applicable only when the attribute is declared.
let defaultCycle=/^\s*BA_DEF_\s+BO_\s+"GenMsgCycleTime"\s+/m.test(text)?Number(text.match(/^\s*BA_DEF_DEF_\s+"GenMsgCycleTime"\s+([\d.]+)\s*;/m)?.[1]):NaN
if(Number.isFinite(defaultCycle)&&defaultCycle>0)for(let g of frames.values())g.cycle=defaultCycle
for(let [,id,cycle] of text.matchAll(/^\s*BA_\s+"GenMsgCycleTime"\s+BO_\s+(\d+)\s+([\d.]+)\s*;/gm)){
let g=frames.get(idOf(+id));if(g)g.cycle=+cycle}
let sendEnum=text.match(/^\s*BA_DEF_\s+BO_\s+"GenMsgSendType"\s+ENUM\s+([^;]+);/m)
let sendNames=sendEnum?[...sendEnum[1].matchAll(/"([^"]*)"/g)].map(m=>m[1]):[]
let sendDefault=text.match(/^\s*BA_DEF_DEF_\s+"GenMsgSendType"\s+("[^"]*"|\d+)\s*;/m)?.[1]
const classifySend=x=>{let label=x?.startsWith('"')?x.slice(1,-1):sendNames[Number(x)];return !sendEnum||!sendNames.includes(label)?'unknown':/^(cyclic|periodic|cycle)$/i.test(label)?'cyclic':/^(event|onchange|onwrite|triggered)$/i.test(label)?'event':/cyclic|periodic|cycle/i.test(label)?'mixed':'unknown'}
for(let g of frames.values())g.sendType=classifySend(sendDefault)
for(let [,rawId,value] of text.matchAll(/^\s*BA_\s+"GenMsgSendType"\s+BO_\s+(\d+)\s+("[^"]*"|\d+)\s*;/gm)){let g=frames.get(idOf(+rawId));if(g)g.sendType=classifySend(value)}
for(let g of frames.values()){
g.signals=g.signals.filter(d=>{if(exclude.has(g.id+'/'+d.name)||d.mux!=null&&(!g.selector||exclude.has(g.id+'/'+g.selector.name))){skips++;return false}
if(d.mux!=null)d.selector=g.selector;return true})}}
for(let g of frames.values())total+=g.signals.length
if(total>65536||schedules.length>32||schedules.reduce((n,t)=>n+t.slots.length,0)>1024)bad('数据库信号或调度槽位超限|DB信号/スロット上限超過|Database signal or schedule budget exceeded')
if(!frames.size)bad('没有可解析的报文|フレームなし|No supported frames')
return {frames,skips,total,kind,schedules}}
function bitsOf(d,e){
let x=0
for(let k of d.bits){if(k>=e.data.length*8)return null;x=x*2+((e.data[k>>3]>>(k%8))&1)}
return d.signed&&x>=2**(d.bits.length-1)?x-2**d.bits.length:x}
function codeOf(d,e){
if(!e||d.selector&&bitsOf(d.selector,e)!==d.mux)return null
return bitsOf(d,e)}
function physical(d,x){
if(x==null)return null
if(d.ranges.length){let r=d.ranges.find(r=>r.a<=x&&x<=r.b)
return r&&!d.states.has(x)?x*r.f+r.o:null}
return x*d.f+d.o}

// OOXML inline strings keep evidence IDs and formula-like text literal.
function archive(files){
 const enc=new TextEncoder(),data=[],dir=[]
 let offset=0,size=0
 function pack(...args){return new Uint8Array(args.flatMap(([x,n])=>Array.from({length:n},(_,i)=>x>>>(8*i)&255)))}
 const H=x=>[x,2],I=x=>[x,4]
 for(const [path,text] of Object.entries(files)){
 let name=enc.encode(path),b=enc.encode(text),crc=-1
 for(let v of b){crc^=v;for(let i=0;i<8;i++)crc=crc&1?(crc>>>1)^0xedb88320:crc>>>1}
 let common=[H(20),H(0),H(0),H(0),H(33),I(~crc),I(b.length),I(b.length),H(name.length),H(0)]
 let h=pack(I(0x04034b50),...common),c=pack(I(0x02014b50),H(20),...common,H(0),H(0),H(0),I(0),I(offset))
 data.push(h,name,b);dir.push(c,name);size+=c.length+name.length;offset+=h.length+name.length+b.length
 }
 return new Blob([...data,...dir,pack(I(0x06054b50),H(0),H(0),H(dir.length/2),H(dir.length/2),I(size),I(offset),H(0))],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
}
function workbook(tabs,options={}){
let ns='http://schemas.openxmlformats.org/',rel=ns+'officeDocument/2006/relationships',sheet=ns+'spreadsheetml/2006/main',type='application/vnd.openxmlformats-officedocument.spreadsheetml.',files={}
let relationships=a=>'<Relationships xmlns="'+ns+'package/2006/relationships">'+a.map(([t,p],i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+rel+'/'+t+'" Target="'+p+'"/>').join('')+'</Relationships>'
files['_rels/.rels']=relationships([['officeDocument','xl/workbook.xml']])
files['[Content_Types].xml']='<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+[['workbook','sheet.main'],['styles','styles'],...tabs.map((_,i)=>['worksheets/sheet'+(i+1),'worksheet'])].map(([p,t])=>'<Override PartName="/xl/'+p+'.xml" ContentType="'+type+t+'+xml"/>').join('')+'</Types>'
files['xl/workbook.xml']='<workbook xmlns="'+sheet+'" xmlns:r="'+rel+'"><sheets>'+tabs.map(([name],i)=>'<sheet name="'+name+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>'
files['xl/_rels/workbook.xml.rels']=relationships([...tabs.map((_,i)=>['worksheet','worksheets/sheet'+(i+1)+'.xml']),['styles','styles.xml']])
files['xl/styles.xml']='<styleSheet xmlns="'+sheet+'"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF12465A"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2">'+[0,1].map(i=>'<xf fontId="'+i+'" fillId="'+2*i+'" borderId="0" numFmtId="0" xfId="0" applyAlignment="1" applyFill="1" applyFont="1"><alignment vertical="center" wrapText="1"/></xf>').join('')+'</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'
tabs.forEach(([name,rows],i)=>{
 let widths=options.numeric?rows[0].map((_,j)=>j===0?14:Math.min(35,Math.max(14,String(rows[0][j]).length+3))):i?[18,64,22,32,42,20,18,38,19]:[28,60,24,24]
 const cell=j=>{let name='';for(j++;j;j=Math.floor((j-1)/26))name=String.fromCharCode(65+(j-1)%26)+name;return name}
 files['xl/worksheets/sheet'+(i+1)+'.xml']='<worksheet xmlns="'+sheet+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols>'+widths.map((w,j)=>'<col min="'+(j+1)+'" max="'+(j+1)+'" width="'+w+'" customWidth="1"/>').join('')+'</cols><sheetData>'+rows.map((row,k)=>'<row r="'+(k+1)+'" ht="'+(options.numeric?(k?32:44):(k?76:40))+'" customHeight="1">'+row.map((x,j)=>options.numeric&&typeof x==='number'&&Number.isFinite(x)?'<c r="'+cell(j)+(k+1)+'" s="0"><v>'+x+'</v></c>':'<c r="'+cell(j)+(k+1)+'" t="inlineStr" s="'+(k?0:1)+'"><is><t xml:space="preserve">'+esc(x).replace(/[\x00-\x08\x0b-\x1f]/g,'')+'</t></is></c>').join('')+'</row>').join('')+'</sheetData>'+(options.numeric?'<autoFilter ref="A1:'+cell(widths.length-1)+rows.length+'"/>':i?'<autoFilter ref="A1:I'+rows.length+'"/>':'')+'<pageSetup orientation="landscape" fitToWidth="1"/></worksheet>'
})
return archive(files)
}

function analyzeTiming(t,dbFor,options){
 const settings=options.auto?{abs:options.abs,pct:options.pct,maxMissing:8,plan:parsePeriodPlan(options.plan||'',dbFor)}:null
 const integrity=captureEvidence(t.events,dbFor,settings,t.skip),rows=[]
 if(settings){
  trace={integrity};lookupDB=dbFor
  try{
   let groups=new Map(),indices=new Map(t.events.map((e,i)=>[e,i])),errors=new Map()
   for(let [i,e] of t.events.entries()){
    if(e.err){let k=e.bus+'\0'+(e.segment??0);if(!errors.has(k))errors.set(k,[]);errors.get(k).push(i)}
    if(e.err||integrity.quality.has(e)||['RTR','REQUEST'].includes(e.type))continue
    let k=e.bus+' '+e.id+' '+e.dir;if(!groups.has(k))groups.set(k,{k,points:[]});groups.get(k).points.push(e)
   }
   function upper(a,n){let l=0,h=a.length;while(l<h){let m=(l+h)>>1;if(a[m]<=n)l=m+1;else h=m}return l}
   for(let g of groups.values())for(let r of cycleGroup(g,settings).rows){
    r.index=indices.get(r.e);r.priorIndex=indices.get(r.prior)
    let err=errors.get(r.e.bus+'\0'+(r.e.segment??0))||[],j=upper(err,r.priorIndex??-1),x=err[j]
    if(x!=null&&x<=r.index){r.relatedErrorIndex=x;r.firstBusError=t.events[x]}rows.push(r)
   }
  }finally{trace=null;lookupDB=()=>undefined}
 }
 return {integrity,rows}
}
return {parse,parseDefs,codeOf,physical,qualityOf,captureEvidence,parsePeriodPlan,analyzeTiming,periodStats,workbook}
})
