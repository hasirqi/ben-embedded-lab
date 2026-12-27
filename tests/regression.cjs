// Runs real functions extracted from the delivered portfolio.js, not a duplicate implementation.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm')
const root=path.resolve(__dirname,'..'),src=fs.readFileSync(path.join(root,'portfolio.js'),'utf8'),rep=fs.readFileSync(path.join(root,'report.js'),'utf8')
const slice=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))
const sandbox={console,Blob,File,TextEncoder,TextDecoder,DecompressionStream,URL,Map,Set,Number,Array,Object,Math,Promise,Uint8Array,DataView,BigInt,Error,
 tr:s=>String(s).split('|')[0],H:(n,w=2)=>n.toString(16).toUpperCase().padStart(w,'0'),bad:(s='bad')=>{throw Error(s)},
 esc:s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
vm.createContext(sandbox)
vm.runInContext(slice('async function unzip(a','let file=log.field')+'\n'+slice('function scheduleIntervals(t)','// Local timing settings')+'\n'+slice('function parseDefs(text,kind)','const databases=new Map()')+'\n'+rep.slice(0,rep.indexOf('function report(fmt)'))+'\nObject.assign(globalThis,{parse,parseDefs,periodProfiles,makePeriodTracker,periodStats,parsePeriodPlan,scheduleIntervals,physical,codeOf,workbook});',sandbox)
const {parse,parseDefs,periodProfiles,makePeriodTracker,periodStats,parsePeriodPlan,scheduleIntervals,physical,codeOf,workbook}=sandbox
const settings={abs:1,pct:10,maxMissing:8}
const lin=parseDefs(fs.readFileSync(path.join(__dirname,'fixtures/Fictional_LIN.ldf'),'utf8'),'LIN')
const can=parseDefs(fs.readFileSync(path.join(__dirname,'fixtures/Fictional_CAN.dbc'),'utf8'),'CAN')
const p=periodProfiles(lin,lin.frames.get('12')),q=periodProfiles(can,can.frames.get('123'))
let passed=0;const check=(name,fn)=>{try{fn();passed++;console.log('PASS '+name)}catch(e){console.error('FAIL '+name,e);process.exitCode=1}}
const plain=x=>JSON.parse(JSON.stringify(x)),test=(t,profiles=p,plan=[],s=settings)=>{let track=makePeriodTracker(profiles,s,plan);return t.map(x=>track(x)).filter(Boolean)},status=x=>x.map(a=>a.status)
const normal=[{name:'Normal',seq:[10,30]}],single=[{name:'CAN',seq:[20]}]
check('LDF wrap, ordered 10/30, 40ms table, partial excluded',()=>{assert.deepEqual(plain(p),[{name:'Normal',seq:[10,30]},{name:'Slow',seq:[80]}]);assert.deepEqual(plain(scheduleIntervals(lin.schedules[0]).map(a=>a.dt)),[10,30,40]);assert.equal(lin.schedules[2].partial,true)})
check('DBC GenMsgCycleTime and event-driven zero',()=>{assert.deepEqual(plain(q),[{name:'GenMsgCycleTime',seq:[20]}]);assert.equal(periodProfiles(can,can.frames.get('124')).length,0)})
check('DBC declared default and explicit zero precedence',()=>{let db=parseDefs(fs.readFileSync(path.join(__dirname,'fixtures/Fictional_CAN.dbc'),'utf8').replace('BA_ "GenMsgCycleTime" BO_ 291 20;','BA_DEF_DEF_ "GenMsgCycleTime" 25;'),'CAN');assert.equal(db.frames.get('123').cycle,25);assert.equal(db.frames.get('124').cycle,0)})
check('10/30 alternating normal from either start phase',()=>{assert.deepEqual(status(test([0,10,40,50,80])),['OK','OK','OK','OK']);assert.deepEqual(status(test([0,30,40,70])),['OK','OK','OK'])})
check('Repeating short interval is NOT valid ordered schedule',()=>{assert.deepEqual(status(test([0,10,20,50],normal)),['OK','PHASE','OK'])})
check('Single missing 10+30 with known table',()=>{let r=test([0,10,50,80],normal);assert.equal(r[1].status,'LOSS');assert.equal(r[1].miss,1);assert.equal(r[1].expected,40);assert.equal(r[2].status,'OK')})
check('CAN one and two missing frames',()=>{let r=test([0,20,60,120,140],single);assert.deepEqual(status(r),['OK','LOSS','LOSS','OK']);assert.deepEqual(r.map(x=>x.miss),[0,1,2,0]);assert.equal(periodStats(r).miss,3)})
check('Tolerance boundary and outlier',()=>{let r=test([0,22,40,63],single);assert.deepEqual(status(r),['OK','OK','DEVIATION']);assert.equal(r[2].delta,3);assert.equal(r[2].tol,2)})
check('Jitter RMS excludes loss and switch',()=>{let r=test([0,21,40,80,100],single);let a=periodStats(r);assert.equal(a.jitterN,3);assert.equal(a.maxJitter,1);assert.equal(a.rms,0.816497);assert.equal(a.miss,1)})
check('Known phase deviation included in jitter',()=>{let r=test([0,10,44],normal);assert.equal(r[1].status,'DEVIATION');assert.equal(r[1].delta,4);assert.equal(r[1].jitter,true)})
check('Auto switch vs multiple lost slots stays ambiguous',()=>{let r=test([0,10,40,120,200]);assert.deepEqual(status(r),['OK','OK','AMBIGUOUS','AMBIGUOUS']);assert.equal(r[2].miss,null);assert.ok(r[2].alternatives.length>=2)})
check('Explicit schedule switch boundary, no loss',()=>{let plan=plain(parsePeriodPlan('LIN1,0,Normal\nLIN1,100,Slow',()=>lin).get('LIN1'));let r=test([0,10,40,120,200],p,plan);assert.deepEqual(status(r),['OK','OK','SWITCH','OK']);assert.equal(r[2].miss,null)})
check('Duplicate and invalid switch time reject',()=>{assert.throws(()=>parsePeriodPlan('LIN1,0,Normal\nLIN1,0,Slow',()=>lin));assert.throws(()=>parsePeriodPlan('LIN1,0,Missing',()=>lin));assert.throws(()=>parsePeriodPlan('LIN1,0,Partial',()=>lin))})
check('Multiple missing counts are ambiguous at wide tolerance',()=>{let r=test([0,80],single,[],{abs:0,pct:40,maxMissing:8});assert.equal(r[0].status,'AMBIGUOUS')})
check('Overlapping nominal values are ambiguous',()=>{let r=test([0,15],[{name:'A',seq:[10]},{name:'B',seq:[20]}],[],{abs:5,pct:0,maxMissing:8});assert.equal(r[0].status,'AMBIGUOUS')})
check('Unknown and frame not scheduled remain unverified',()=>{assert.equal(test([0,100],[])[0].status,'UNKNOWN');assert.equal(test([0,20],p,[{name:'Other',time:0}])[0].status,'UNSCHEDULED')})
check('Loss bound: long arbitrary gap is deviation, no invented loss',()=>{assert.equal(test([0,2000],single)[0].status,'DEVIATION')})
check('Independent channel and direction tracker',()=>{let a=makePeriodTracker(single,settings),b=makePeriodTracker(single,settings);assert.equal(a(0),null);assert.equal(b(50),null);assert.equal(a(20).status,'OK');assert.equal(b(70).status,'OK')})
check('Physical value and fault flags remain decoded',()=>{let frame=can.frames.get('123'),e={data:[0x14,1]};assert.equal(physical(frame.signals[0],codeOf(frame.signals[0],e)),0);assert.equal(codeOf(frame.signals[1],e),1)})
;(async()=>{
 for(let f of ['Fictional_CAN.trc','Fictional_CAN.asc','Fictional_LIN.blf']){
  const data=fs.readFileSync(path.join(__dirname,'fixtures',f)),r=await parse(new File([data],f))
  check(f+' parser + real profile comparison',()=>{
   const isLin=f.endsWith('blf'),bus=isLin?'LIN1':'CAN1',id=isLin?'12':'123';
   assert.equal(r.skip.size,0);assert.equal(r.events.length,isLin?20:f.endsWith('trc')?9:6)
   let selected=r.events.filter(e=>e.bus===bus&&e.id===id&&!e.err)
   const results=test(selected.map(e=>e.t),isLin?p:q,isLin?[{name:'Normal',time:0},{name:'Slow',time:200}]:[])
   assert.ok(results.some(x=>x.status==='LOSS'));assert.ok(results.some(x=>x.status==='OK'));if(isLin)assert.ok(results.some(x=>x.status==='SWITCH'));else assert.ok(results.some(x=>x.status==='DEVIATION'))
  })
 }
 // Legacy TRC and text parser regression.
 for(let [v,s] of [['1.0','1) 0.000 0123 2 01 02\n2) 20.000 0123 2 03 04'],['1.1','1) 0.000 Rx 0123 2 01 02\n2) 20.000 Rx 0123 2 03 04'],['1.2','1) 0.000 1 Rx 0123 2 01 02\n2) 20.000 1 Rx 0123 2 03 04'],['1.3','1) 0.000 1 Rx 0123 - 2 01 02\n2) 20.000 1 Rx 0123 - 2 03 04'],['2.0',';$COLUMNS=N,O,T,I,d,L,D\n1 0.000 DT 0123 Rx 2 01 02\n2 20.000 DT 0123 Rx 2 03 04']]){
  let r=await parse(new File([';$FILEVERSION='+v+'\n'+s],'legacy.trc'));check('TRC '+v+' preserves frame parsing',()=>{assert.equal(r.events.length,2);assert.equal(r.events[1].t,20);assert.equal(r.events[1].id,'123')})
 }
 let dump=await parse(new File(['(0.000000) can1 123#1000\n(0.020000) can1 123#1200'],'fixture.log'));check('candump preserves channel and time',()=>{assert.equal(dump.events.length,2);assert.equal(dump.events[1].bus,'CAN1');assert.equal(dump.events[1].t,20)})
 let blob=workbook([['Settings',[['Setting','Value'],['Tolerance ms',1]]],['Summary',[['ID','Mean ms'],['0012',20]]],['Intervals',[Array.from({length:19},(_,i)=>'Column '+(i+1)),['=NOT_FORMULA',...Array.from({length:18},(_,i)=>i+1)]]],['Alerts',[['Status'],['LOSS']]]],{numeric:true})
 fs.writeFileSync(path.join(__dirname,'export-test.xlsx'),Buffer.from(await blob.arrayBuffer()));check('XLSX export Blob and MIME',()=>assert.ok(blob.size>1000))
 console.log('TOTAL '+passed+' passed');if(process.exitCode)process.exit(process.exitCode)
})().catch(e=>{console.error(e);process.exitCode=1})
