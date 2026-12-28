// Generate pure V15 worker parser from unchanged V14 implementation.
// CI --check catches drift. Never hand-edit generated parser.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const root=path.resolve(__dirname,'..'),src=fs.readFileSync(path.join(root,'portfolio.js'),'utf8')
const cut=(a,b)=>{let i=src.indexOf(a),j=src.indexOf(b,i);if(i<0||j<i)throw Error('V14 source marker missing: '+a);return src.slice(i,j)}
const blocks=[cut('async function unzip(a','let file=log.field'),cut('function scheduleIntervals(t)','// Local timing settings'),cut('function cycleGroup(g,settings)','function renderPeriods(groups'),cut('function parseDefs(text,kind)','const databases=new Map()')]
const report=fs.readFileSync(path.join(root,'report.js'),'utf8');blocks.push(report.slice(0,report.indexOf('function report(fmt)')))
const hash=crypto.createHash('sha256').update(blocks.join('\n')).digest('hex')
const head=`// GENERATED from portfolio.js by scripts/generate-v15-core.cjs; source blocks SHA-256 ${hash}
// V14 algorithms are byte-for-byte unchanged.
;(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.BenV14Core=factory()})(typeof globalThis==='object'?globalThis:this,()=>{
'use strict'
const tr=s=>String(s).split('|').at(-1)
const bad=(s='Invalid format or limit exceeded')=>{throw Error(tr(s))}
const H=(n,w=2)=>n.toString(16).toUpperCase().padStart(w,'0'),hexdata=a=>Array.from(a,n=>H(n)).join(' ')
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('\"','&quot;')
let trace=null,lookupDB=()=>undefined
`
const tail=`
function analyzeTiming(t,dbFor,options){
 const settings=options.auto?{abs:options.abs,pct:options.pct,maxMissing:8,plan:parsePeriodPlan(options.plan||'',dbFor)}:null
 const integrity=captureEvidence(t.events,dbFor,settings,t.skip),rows=[]
 if(settings){
  trace={integrity};lookupDB=dbFor
  try{
   let groups=new Map(),indices=new Map(t.events.map((e,i)=>[e,i])),errors=new Map()
   for(let [i,e] of t.events.entries()){
    if(e.err){let k=e.bus+'\\0'+(e.segment??0);if(!errors.has(k))errors.set(k,[]);errors.get(k).push(i)}
    if(e.err||integrity.quality.has(e)||['RTR','REQUEST'].includes(e.type))continue
    let k=e.bus+' '+e.id+' '+e.dir;if(!groups.has(k))groups.set(k,{k,points:[]});groups.get(k).points.push(e)
   }
   function upper(a,n){let l=0,h=a.length;while(l<h){let m=(l+h)>>1;if(a[m]<=n)l=m+1;else h=m}return l}
   for(let g of groups.values())for(let r of cycleGroup(g,settings).rows){
    r.index=indices.get(r.e);r.priorIndex=indices.get(r.prior)
    let err=errors.get(r.e.bus+'\\0'+(r.e.segment??0))||[],j=upper(err,r.priorIndex??-1),x=err[j]
    if(x!=null&&x<=r.index){r.relatedErrorIndex=x;r.firstBusError=t.events[x]}rows.push(r)
   }
  }finally{trace=null;lookupDB=()=>undefined}
 }
 return {integrity,rows}
}
return {parse,parseDefs,codeOf,physical,qualityOf,captureEvidence,parsePeriodPlan,analyzeTiming,periodStats,workbook}
})
`
const out=head+blocks.join('\n')+tail,target=path.join(root,'v15-v14-core.js')
if(process.argv.includes('--check')){if(fs.readFileSync(target,'utf8')!==out)throw Error('Generated core differs from V14 source');console.log('PASS V14 parser/DB/timing source parity '+hash)}else fs.writeFileSync(target,out)
