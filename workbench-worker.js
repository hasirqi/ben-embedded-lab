// Worker processes only user-selected local File objects. No upload, fetch,
// persistence or remote API. importScripts loads static same-origin code.
'use strict'
importScripts('v15-v14-core.js?v=15.0.0','incident.js?v=14.0.0','signal-diagnostics.js?v=14.0.0','workbench-core.js?v=15.0.0')
let session=new BenWorkbenchCore.Session(),chain=Promise.resolve()
self.onmessage=({data:m})=>{
 chain=chain.then(async()=>{
  const {id,type,payload={}}=m,send=(type,data)=>self.postMessage({id,type,data}),progress=p=>send('progress',p)
  try{
   let result
   if(type==='catalog'){session=new BenWorkbenchCore.Session();result=await session.catalog(payload.files,progress)}
   else if(type==='inspect')result=await session.inspect(payload.captureId,progress)
   else if(type==='analyze')result=await session.analyze(payload,progress)
   else if(type==='scan')result=await session.scan(progress,r=>send('partial',r),payload.exclude||[])
   else if(type==='compare')result=await session.compare(payload,progress)
   else if(type==='context')result=await session.context(payload,progress)
   else if(type==='rule')result=await session.loadRule(payload.id)
   else if(type==='invalidate')result=session.invalidate(payload.captureId)
   else if(type==='clearComparison'){session.comparison=null;result={}}
   else if(type==='export'){progress({stage:'BUILD_REPORT'});result=session.exportReport()}
   else if(type==='ping')result={ready:true}
   else throw Error('UNKNOWN_WORKER_COMMAND')
   send('result',result)
  }catch(e){send('error',{message:String(e?.message||e)})}
 })
}
