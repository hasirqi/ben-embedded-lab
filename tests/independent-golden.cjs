const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=fs.readFileSync(path.join(__dirname,'../portfolio.js'),'utf8'),cut=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))
const sb={console,Blob,File,TextDecoder,TextEncoder,DecompressionStream,crypto:require('node:crypto').webcrypto,H:(n,w=2)=>n.toString(16).toUpperCase().padStart(w,'0'),bad:s=>{throw Error(s||'bad')}}
vm.createContext(sb)
vm.runInContext(cut('async function unzip(a','let file=log.field')+cut('function parseDefs(text,kind)','const databases=new Map()')+';Object.assign(globalThis,{parse,parseDefs,physical,codeOf})',sb)
const dir=process.argv[2],expected=JSON.parse(fs.readFileSync(path.join(dir,'expected.json'))),plain=x=>JSON.parse(JSON.stringify(x))
;(async()=>{
 let fail=0
 for(let [file,rows] of Object.entries(expected)){
 if(['dbc','ldf'].includes(file))continue
 try{
 const r=await sb.parse(new File([fs.readFileSync(path.join(dir,file))],file))
 console.log(file,'events',r.events.length,'skip',JSON.stringify([...r.skip]))
 assert.equal(r.events.length,rows.length)
 assert.equal(r.skip.size,0)
 for(let [i,a] of r.events.entries()){
 const e=rows[i],msg=file+' record '+i
 assert.ok(Math.abs(a.t-r.events[0].t-e.t)<0.002,msg+' time')
 assert.equal(a.type,e.type,msg+' type')
 if(e.id!==null)assert.equal(a.id,e.id,msg+' ID')
 if(e.dir!==null)assert.equal(a.dir,e.dir,msg+' direction')
 if(e.channel!==null)assert.equal(a.bus,(e.bus==='LIN'?'LIN'+e.channel:'CAN'+(file.endsWith('.trc')?e.channel:e.channel+1)),msg+' bus')
 if(e.data!==null)assert.deepEqual(Array.from(a.data),e.data,msg+' payload')
 if(e.bytes!==null)assert.equal(a.type==='RTR'?a.dlc:a.declaredBytes,e.bytes,msg+' byte count')
 assert.equal(a.quality,e.quality||'',msg+' quality')
 if(e.rawBody)assert.ok(a.raw.includes(e.rawBody),msg+' full raw object body');if(e.err)assert.equal(a.err,e.err,msg+' error type')
 }
 console.log('PASS '+file)
 }catch(e){fail++;console.error('FAIL',e.message)}
 }
 try{let d=sb.parseDefs(fs.readFileSync(path.join(__dirname,'fixtures/incident/Fictional_Incident.dbc'),'utf8'),'CAN')
 for(const e of expected.dbc){const f=d.frames.get(e.id.toString(16).toUpperCase());assert.equal(f.cycle,e.cycle);for(const r of e.rows)for(const s of f.signals)assert.equal(sb.physical(s,sb.codeOf(s,{data:r.data})),r.decoded[s.name])}
 console.log('PASS independent DBC cycle + physical values')
 }catch(e){fail++;console.error('FAIL DBC',e.message)}
 try{const d=sb.parseDefs(fs.readFileSync(path.join(dir,'independent.ldf'),'utf8'),'LIN');for(const s of expected.ldf){const a=d.schedules.find(x=>x.name===s.name);assert.ok(!a.partial);assert.deepEqual(plain(a.slots.map(x=>({name:x.name,delay:x.delay}))),s.slots)}console.log('PASS independent LDF schedule slots')}catch(e){fail++;console.error('FAIL LDF',e.message)}
 process.exitCode=fail?1:0
})().catch(e=>{console.error(e);process.exitCode=1})
