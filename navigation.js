// Shared destinations for the header, compact index and mobile directory.
// Build after the original three-language text walker has run.
;(()=>{
 const header=document.querySelector('header'), nav=header.querySelector('nav')
 const groups=[
  [['journey','关于 Ben|Ben について|About Ben'],['journey','职业旅程|歩み|Journey'],['results','项目与作品|実績と作品|Selected work'],['expertise','技术版图|技術分野|Skills'],['about','个人简介|プロフィール|Profile']],
  [['notes','工程手记|技術ノート|Engineering notes'],['work','工程案例|事例|Cases'],['notes','精选手记|ピックアップ|Selected notes'],['note0','关断电流|オフ時の電流|Off-state current'],['note1','LIN 异常帧|LIN 異常フレーム|LIN frames'],['note2','代码覆盖率|コード網羅率|Code coverage']],
  [['toolbox','工程实验室|実験室|Lab'],['toolbox','工具箱|道具箱|Toolbox'],['busV14','Bus Diagnostics V14'],['busV15','Bus Diagnostics V15'],['lab','PWM 实验室|PWM 実験室|PWM lab'],['coverage','覆盖率实验|網羅率実験|Coverage lab'],['resources','外部资源|外部ツール|External tools']],
  [['map','ASPICE'],['map','V 模型|V モデル|V-model'],['SWE.1','需求分析|要求分析|Requirements'],['SWE.2','架构设计|アーキテクチャ|Architecture'],['SWE.3','详细设计|詳細設計|Detailed design'],['SWE.4','单元验证|単体検証|Unit verification'],['SWE.5','集成验证|統合検証|Integration'],['SWE.6','软件验证|ソフトウェア検証|Software verification']],
  [['growth','成长与生活|学びと生活|Growth & life'],['growth','我在坚持的事|続けていること|Ongoing goals'],['ai','我与 AI|AI と私|AI journal'],['panorama','AI 全景|AI 活用の全体像|AI panorama'],['weekly','证据周志|週の記録|Weekly notes'],['archive','数字的我|自分の記録|Digital self']]
 ]
 const shortcut=['journey','work','results','expertise','toolbox','ai','weekly','finder']
 const names=new Map(groups.flatMap(group=>group.slice(1)))
 names.set('finder','全站搜索|サイト内検索|Search')
 const label=s=>s.includes('|')?tr(s):s
 function link([id,s]){
   const a=document.createElement('a')
   a.textContent=label(s)
   a.href=id==='busV14'||id==='busV15'?el(id).getAttribute('href'):'#'+id
   if(id==='busV14')a.dataset.openLog='true'
   return a
 }
 const toggle=document.createElement('button'),directory=document.createElement('div')
 directory.id='directory'
 toggle.id='directoryToggle'
 toggle.type='button'
 toggle.setAttribute('aria-controls',directory.id)
 toggle.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 5h20M2 12h20M2 19h20"/></svg>'
 function display(open){
   toggle.setAttribute('aria-expanded',String(open))
   directory.hidden=!open
 }
 function build(){
   const title=tr('全站目录|サイトメニュー|Site menu')
   toggle.title=title
   toggle.setAttribute('aria-label',title)
   const top=groups.map(g=>link(g[0]))
   nav.replaceChildren(...top,el('lang'),toggle,directory)
   nav.setAttribute('aria-label',tr('主导航|メインナビゲーション|Main navigation'))
   directory.replaceChildren(...groups.map(([heading,...items])=>{
     const group=document.createElement('div'),h=document.createElement('strong')
     h.textContent=label(heading[1])
     group.append(h,...items.map(link))
     return group
   }),link(['finder',names.get('finder')]))
   const jump=document.querySelector('#portfolio .jump')
   jump.replaceChildren(...shortcut.map(id=>link([id,names.get(id)])))
   jump.setAttribute('role','navigation')
   jump.setAttribute('aria-label',tr('快捷入口|ショートカット|Shortcuts'))
   display(false)
 }
 toggle.onclick=()=>display(directory.hidden)
 document.addEventListener('click',e=>{
   if(!toggle.contains(e.target))display(false)
   const a=e.target.closest('a')
   if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return
   if(a.dataset.openLog){
     e.preventDefault()
     el('busV14').click()
     el('bench').scrollIntoView()
   }else if(a.hash===location.hash&&a.getAttribute('href')?.startsWith('#'))reveal()
 })
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&!directory.hidden){display(false);toggle.focus()}
 })
 nav.addEventListener('focusout',e=>{if(e.relatedTarget&&!nav.contains(e.relatedTarget))display(false)})
 function reveal(){
   const id=location.hash.slice(1)
   if(/^note[0-2]$/.test(id)){
     el(id).open=true
     el(id).scrollIntoView()
   }else if(id==='finder'){
     el('finder').focus({preventScroll:true})
     el('finder').scrollIntoView({block:'center'})
   }else if(id==='coverage'||/^SWE\.[1-6]$/.test(id)){
     const x=id==='coverage'?el('panel').querySelector('[data-act="pat0"]')?.closest('.box'):el('panel')
     x?.scrollIntoView()
   }
 }
 window.addEventListener('hashchange',reveal)
 el('lang').addEventListener('click',build)
 build()
 reveal()
})()
