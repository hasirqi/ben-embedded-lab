;(()=>{
const saveFile=(name,blob)=>{
 const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
async function get(name){
 const res=await fetch(name,{cache:'no-store'})
 if(!res.ok)throw Error(name)
 return res.text()
}
window.portableMenu=()=>{
 const box=el('portable');if(!box)return
 const offline=!!window.offlineWeeks
 box.innerHTML='<div class="tags"><button id="publicCopy">'+tr(offline?'导出周志 JSON|週報 JSON|Export journal JSON':'下载整站离线包|サイトを保存|Download offline site')+'</button><a href="editor.html">'+tr('周志编辑器|週報エディター|Journal editor')+'</a><span role="status" id="copyStatus"></span></div>'
 el('publicCopy').onclick=async e=>{
 const button=e.target
 if(offline){saveFile('ai-weeks.json',new Blob([JSON.stringify(window.offlineWeeks,null,2)],{type:'application/json'}));return}
 const status=el('copyStatus');button.disabled=true;status.textContent=tr('打包中…|準備中…|Preparing…')
 try{
 // Fetch only the published resources, never the current DOM or local storage.
 const html=await get('index.html')
 const paths=[...html.matchAll(/(?:src|href)="([A-Za-z0-9.-]+\.(?:css|js)(?:\?v=[A-Za-z0-9._-]+)?)"/g)].map(m=>m[1])
 const files={'index.html':html}
 await Promise.all([...paths,'ai-weeks.json','editor.html','swe.html','bus-diagnostics.html','workbench.css','workbench.js','workbench-worker.js','workbench-core.js','v15-v14-core.js','V15-workbench-guide.md','START_LOCAL.cmd'].map(async name=>{files[name.split('?')[0]]=await get(name)}))
 const rows=JSON.parse(files['ai-weeks.json'])
 if(!Array.isArray(rows)||!rows.length||!files['panorama.js'])throw Error()
 const embedded=JSON.stringify(rows).replaceAll('<','\\u003c')
 files['index.html']=html.replace('<script src="panorama.js',()=>'<script>if(location.protocol==="file:")window.offlineWeeks='+embedded+'<'+ '/script><script src="panorama.js')
 files['START.txt']='解压后双击 index.html 离线浏览 V14；V15 工作台需要本地 HTTP 服务：Windows 双击 START_LOCAL.cmd，或在解压目录执行 python -m http.server 8765 --bind 127.0.0.1，打开 http://localhost:8765/bus-diagnostics.html。无需互联网。editor.html 可编辑公开周志。此包仅含公开资源，不含浏览器中的私人记录。\nExtract and open index.html for V14. V15 needs a local HTTP server: run START_LOCAL.cmd on Windows or python -m http.server 8765 --bind 127.0.0.1; open http://localhost:8765/bus-diagnostics.html. No Internet required. Use editor.html with ai-weeks.json to compose an update. Re-download after publishing.\n展開後 index.html で V14。V15 は START_LOCAL.cmd または python -m http.server 8765 --bind 127.0.0.1 を実行し http://localhost:8765/bus-diagnostics.html を開きます。公開データのみです。'
 saveFile('Ben-offline-'+new Date().toISOString().slice(0,10)+'.zip',new Blob([archive(files)],{type:'application/zip'}))
 status.textContent=tr('请解压并打开 index.html|展開して index.html を開いてください|Extract and open index.html')
 }catch{status.textContent=tr('未生成，请刷新后重试|再読み込みしてください|Refresh and retry')}finally{button.disabled=false}
 }
}
window.portableMenu()
})()
