const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=fs.readFileSync(path.join(__dirname,'../portfolio.js'),'utf8'),cut=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))
const sb={console,Blob,File,TextDecoder,TextEncoder,DecompressionStream,crypto:require('node:crypto').webcrypto,H:(n,w=2)=>n.toString(16).toUpperCase().padStart(w,'0'),bad:s=>{throw Error(s||'bad')}}
vm.createContext(sb)
vm.runInContext(cut('async function unzip(a','let file=log.field')+cut('function scheduleIntervals(t)','// Local timing settings')+cut('function parseDefs(text,kind)','const databases=new Map()')+';Object.assign(globalThis,{parse,parseDefs,verifyLINChannel,captureEvidence,parsePeriodPlan})',sb)
const {parse,parseDefs,captureEvidence,parsePeriodPlan}=sb
const f=(s,n='a.asc')=>new File([s],n),settings={abs:1,pct:10,maxMissing:8,plan:new Map()}
let count=0
async function check(n,fn){await fn();count++;console.log('PASS '+n)}
;(async()=>{
 await check('8192 unique channel-ID-direction groups remain supported',async()=>{let s='base hex timestamps absolute\n'+Array.from({length:8192},(_,i)=>`${i/1000} 1 ${i.toString(16)}x Rx d 1 01`).join('\n');assert.equal((await parse(f(s))).events.length,8192)})
 await check('8193 groups rejected explicitly',async()=>{let s='base hex timestamps absolute\n'+Array.from({length:8193},(_,i)=>`${i/1000} 1 ${i.toString(16)}x Rx d 1 01`).join('\n');await assert.rejects(parse(f(s)),/8192/)})
 await check('129 timebase segments rejected explicitly',async()=>{let s=Array.from({length:129},()=>['0.010 1 123 Rx d 1 01','0.000 1 123 Rx d 1 01']).flat().join('\n');await assert.rejects(parse(f(s)),/128/)})
 await check('event cap rejects 300001',async()=>{let s=Array.from({length:300001},(_,i)=>`${(i/1000).toFixed(3)} 1 123 Rx d 1 01`).join('\n');await assert.rejects(parse(f(s)),/300,000/)})
 await check('BLF invalid header bounds rejected',async()=>{let b=Buffer.alloc(16);b.write('LOGG');b.writeUInt32LE(0xffffffff,4);await assert.rejects(parse(f(b,'a.blf')),/Invalid BLF file header/)})
 await check('BLF truncated object retained as error/rejection, never normal',async()=>{let b=fs.readFileSync(path.join(__dirname,'fixtures/Fictional_LIN.blf'));await assert.rejects(parse(f(b.subarray(0,b.length-1),'a.blf')))})
 await check('LIN Tx request excluded from slots and matching',async()=>{let e={t:0,bus:'LIN1',id:'12',type:'REQUEST',data:[0],err:'',quality:''};let d=parseDefs('Signals { X:8,0,A,B; } Frames { R:0x12,A,1 {X,0;} } Schedule_tables { Normal { R delay 10 ms; } }','LIN');let r=captureEvidence([e],()=>d,settings,new Map());assert.equal(r.windows.length,0);assert.equal(r.inventory.length,0);assert.equal(require('../incident.js').observedIds([e]).size,0)})
 await check('DBC frame count above 4096 rejected',async()=>{let s=Array.from({length:4097},(_,i)=>`BO_ ${0x80000000+i} M${i}: 1 A`).join('\n');assert.throws(()=>parseDefs(s,'CAN'),/4096|frame count/)})
 await check('129 declared schedule switches rejected',async()=>{let s=Array.from({length:129},(_,i)=>`LIN1,${i},Normal`).join('\n');assert.throws(()=>parsePeriodPlan(s,()=>({schedules:[{name:'Normal',time:1}]})),/128/)})
 await check('raw record preview bounded and clearly labeled',async()=>{let r=await parse(f('//'+('x'.repeat(9000))+'\n0.000 1 123 Rx d 1 01'));assert.ok(r.evidence[0].raw.includes('truncated'));assert.equal(r.events.length,1)})
 console.log('TOTAL '+count+' release safety checks')
})().catch(e=>{console.error(e);process.exitCode=1})
