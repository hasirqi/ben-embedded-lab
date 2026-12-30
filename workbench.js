/* V15 independent workbench UI. All expensive I/O, parsing, comparison and
   Excel construction run in a dedicated local worker. No customer persistence. */
;(()=>{
'use strict'
const $=id=>document.getElementById(id),L={zh:0,ja:1,en:2}
const requestedLanguage=new URLSearchParams(location.search).get('lang')
let alertText='',lang=Object.hasOwn(L,requestedLanguage)?requestedLanguage:'zh',worker=null,ready=false,seq=0,active=null,cancelled=false,files=[],catalog=null,selected='',ctx=null
const inspections=new Map(),results=new Map(),drafts=new Map()
let compareState={a:{captureId:'',bus:'',id:'',dir:null,segment:null,signal:''},b:{captureId:'',bus:'',id:'',dir:null,segment:null,signal:''},mode:'independent',anchorA:'',anchorB:'',durationMs:''},comparison=null
const tr=s=>String(s).split('|')[L[lang]]??String(s).split('|').at(-1)
const E=(tag,text='',cls='')=>{let e=document.createElement(tag);if(text!==''&&text!=null)e.textContent=String(text);if(cls)e.className=cls;return e}
const button=(text,fn,cls='')=>{let e=E('button',tr(text),cls);e.type='button';e.onclick=fn;e.disabled=!!active||!ready;return e}
const fmt=x=>x==null?'—':typeof x==='number'?String(+x.toFixed(6)):String(x)
const empty=s=>E('p',tr(s),'muted')
const label=(s,node)=>{let e=E('label');e.append(E('span',tr(s)),node);node.setAttribute('aria-label',tr(s));return e}
const table=(headers,rows)=>{let wrap=E('div','','table-wrap'),t=E('table'),h=E('thead'),b=E('tbody'),r=E('tr');for(let x of headers)r.append(E('th',tr(x)));h.append(r);t.append(h,b);for(let row of rows){let y=E('tr');for(let x of row){let c=E('td');x instanceof Node?c.append(x):c.textContent=fmt(x);y.append(c)}b.append(y)}wrap.append(t);return wrap}
const select=(items,value,fn,aria='')=>{let q=E('select');for(let [v,t] of items){let o=E('option',t);o.value=v;q.append(o)}q.value=value??'';if(q.selectedIndex<0&&q.options.length)q.selectedIndex=0;q.disabled=!!active||!ready;if(aria)q.setAttribute('aria-label',tr(aria));q.onchange=()=>fn(q.value);return q}
const input=(value,fn,type='text')=>{let q=E('input');q.type=type;q.value=value??'';if(type==='number')q.step='any';q.disabled=!!active||!ready;q.oninput=()=>fn(q.value);return q}
const area=(value,fn,rows=3)=>{let q=E('textarea');q.value=value??'';q.rows=rows;q.disabled=!!active||!ready;q.oninput=()=>fn(q.value);return q}
const textStatus=(s)=>{$('status').textContent=s}
const msg=(s,extra='')=>textStatus(tr(s)+(extra?' · '+extra:''))
const statusText=x=>({OBSERVED_CLUES:'观察到线索（需复核）|所見あり（要確認）|Observed clues (verify)',INSUFFICIENT_EVIDENCE:'证据不足|根拠不足|Insufficient evidence',CHECKED_SCOPE_NO_CLUE:'已检查范围无线索（非正常判定）|照合範囲に所見なし（正常判定ではない）|No clue in checked scope (not pass)',CLUE:'规则线索|ルール所見|Rule clue',INCONCLUSIVE:'待确认|要確認|Inconclusive',CHECKED_NO_CLUE:'已检查范围无线索|照合範囲に所見なし|No clue in checked scope',NOT_EVALUATED:'未评价|未評価|Not evaluated',AVAILABLE:'可比较的观测|比較可能な観測|Observed scope available',PARTIAL:'部分/不确定|一部・不確定|Partial / uncertain',UNAVAILABLE:'未观测/不可比较|未観測・比較不可|Unobserved / unavailable'}[x]?tr(({OBSERVED_CLUES:'观察到线索（需复核）|所見あり（要確認）|Observed clues (verify)',INSUFFICIENT_EVIDENCE:'证据不足|根拠不足|Insufficient evidence',CHECKED_SCOPE_NO_CLUE:'已检查范围无线索（非正常判定）|照合範囲に所見なし（正常判定ではない）|No clue in checked scope (not pass)',CLUE:'规则线索|ルール所見|Rule clue',INCONCLUSIVE:'待确认|要確認|Inconclusive',CHECKED_NO_CLUE:'已检查范围无线索|照合範囲に所見なし|No clue in checked scope',NOT_EVALUATED:'未评价|未評価|Not evaluated',AVAILABLE:'可比较的观测|比較可能な観測|Observed scope available',PARTIAL:'部分/不确定|一部・不確定|Partial / uncertain',UNAVAILABLE:'未观测/不可比较|未観測・比較不可|Unobserved / unavailable'})[x]):x)
const nextLabels={
 VERIFY_INPUT:'首先确认采集完整性、过滤、时基及数据库版本。|まず取得完全性・フィルタ・時刻・DB版を確認。|Verify capture coverage, filters, timebase and DB revision first.',
 BUS_COMMUNICATION:'复核总线错误、供电、收发器与控制器活动；错误不等于硬件失效。|バスエラー・電源・トランシーバ・制御器を確認。HW故障確定ではない。|Review bus errors, power, transceiver and controller activity; errors do not prove hardware failure.',
 TIMING_OR_AVAILABILITY:'检查发送任务、LIN 调度、负载、休眠唤醒和采集遗漏。|送信処理・LINスケジュール・負荷・復帰・取得漏れを確認。|Check sender tasks, LIN scheduling, load, sleep/wake and capture loss.',
 ECU_OR_SIGNAL_STATE:'核对信号编码、标定、发送端状态及前后原始帧。|信号符号・換算・送信側状態・前後生フレームを確認。|Verify signal encoding, scaling, sender state and surrounding raw frames.',
 MODE_OR_AMBIGUITY:'先核对运行模式及实际调度，长周期或切换可能合法。|動作モードと実スケジュールを確認。長周期・切替は正規の場合あり。|Verify operating mode and actual schedule: long intervals or switches may be legal.',
 CONTROL_RULE:'核对项目控制条件及规则、指令和应答定义；模式、执行器、通信或采集遗漏均需复核。|制御条件・ルール・指令応答定義を確認。動作モード・アクチュエータ・通信・取得漏れを再確認。|Verify project control conditions, rules and command/response semantics; mode, actuator, communication and capture loss are alternatives.',
 NO_CAUSE_IDENTIFIED:'尚无足够根因证据，请用专业工具复核客户故障时刻。|根因根拠不足、専用ツールで発生時刻を再確認。|Insufficient evidence for root cause; verify the symptom time in the professional tool.'
}
const stages={CATALOG:'读取清单|一覧読込|Cataloguing',INDEX_ASC:'大 ASC 原始行索引|大ASC原行索引|Indexing large ASC source lines',HASH_ORIGINAL:'原始文件 SHA-256|原ファイル SHA-256|Hashing original source',PARSE_CAPTURE:'解析日志|ログ解析|Parsing capture',PARSE_DB:'读取数据库|DB読込|Reading database',ANALYZE_CAPTURE:'运行诊断|診断中|Running diagnostics',SCAN_CAPTURE:'逐日志扫描|ログ別スキャン|Scanning separate captures',BUILD_REPORT:'构建 Excel|Excel作成|Building Excel report'}
const defaultDraft=()=>({bindings:{},confirmed:false,rulesText:JSON.stringify({version:1,rules:[]},null,2),settings:{auto:true,abs:'1',pct:'10',plan:''}})
function getDraft(id){if(!drafts.has(id))drafts.set(id,defaultDraft());return drafts.get(id)}
function clearData(){catalog=null;selected='';ctx=null;inspections.clear();results.clear();drafts.clear();comparison=null;compareState={a:{captureId:'',bus:'',id:'',dir:null,segment:null,signal:''},b:{captureId:'',bus:'',id:'',dir:null,segment:null,signal:''},mode:'independent',anchorA:'',anchorB:'',durationMs:''}}
function boot(){
 if(location.protocol==='file:'){ $('offlineNotice').hidden=false;msg('请使用本地 HTTP 服务|ローカルHTTPサーバを使用|Use a local HTTP server');render();return}
 if(worker)worker.terminate();ready=false
 try{worker=new Worker('workbench-worker.js?v=15.0.0')}
 catch(e){msg('无法启动本地 Worker|Worker起動失敗|Unable to start local worker',e.message);render();return}
 let w=worker
 worker.onmessage=ev=>{
  if(worker!==w)return
  let m=ev.data
  if(m.id===0&&m.type==='result'){ready=true;if(cancelled){msg('任务已取消，旧结果已清除。可重新载入所选文件。|中止・旧結果消去。選択ファイルを再読込できます。|Task cancelled; earlier results cleared. Restart selected files if needed.');cancelled=false}else msg('已就绪 · 请选择本地文件|準備完了・ローカルファイルを選択|Ready · select local files');render();return}
  if(!active||m.id!==active.id)return
  if(m.type==='progress'){let p=m.data;msg(stages[p.stage]||p.stage,(p.name||p.captureId||'')+(p.total!=null?' · '+fmt(p.bytes??p.done??0)+' / '+fmt(p.total):''));return}
  if(m.type==='partial'){acceptResult(m.data,true);render();return}
  let job=active;active=null
  if(m.type==='error'){if(job.type==='analyze'){results.delete(job.payload.captureId);let row=catalog?.manifest.find(x=>x.id===job.payload.captureId);if(row)row.status='ANALYSIS_FAILED: '+m.data.message}if(job.type==='compare')comparison=null;msg('操作失败，结果未采用|処理失敗・結果未採用|Operation failed; result not accepted',m.data.message);render();return}
  try{alertText='';job.done?.(m.data);if(job.type!=='export')msg('操作完成|処理完了|Task completed',alertText)}catch(e){msg('结果处理失败|結果処理失敗|Result handling failed',e.message)}
  render()
 }
 worker.onerror=e=>{if(worker!==w)return;active=null;ready=false;clearData();msg('本地 Worker 失败，旧结果已清除|Worker失敗・旧結果消去|Local worker failed; earlier results cleared',e.message||'');render()}
 worker.postMessage({id:0,type:'ping'})
 render()
}
function send(type,payload={},done){if(!worker||!ready||active)return;active={id:++seq,type,payload,done};worker.postMessage({id:seq,type,payload});msg('本地任务进行中…|端末内処理中…|Local task in progress…');render()}
function fire(type,payload={}){if(worker&&ready)worker.postMessage({id:++seq,type,payload})}
function cancel(){cancelled=true;if(worker)worker.terminate();worker=null;active=null;clearData();ready=false;msg('任务已取消，旧结果已清除。可重新载入所选文件。|中止・旧結果消去。選択ファイルを再読込できます。|Task cancelled; earlier results cleared. Restart selected files if needed.');boot()}
function startCatalog(){if(!files.length||!ready)return;clearData();send('catalog',{files},r=>{catalog=r;selected=r.captures[0]?.id||''})}
function clear(){if(worker)worker.terminate();worker=null;active=null;ready=false;files=[];$('input').value='';clearData();boot()}
function selectCapture(id){if(active)return;selected=id;ctx=null;render()}
function clearCompare(){comparison=null;fire('clearComparison');$('compareResult').replaceChildren();updateButtons()}
function dirty(id){
 getDraft(id).changed=true
 if(results.has(id)){results.delete(id);fire('invalidate',{captureId:id});if(catalog){let m=catalog.manifest.find(x=>x.id===id);if(m)m.status='SETTINGS_CHANGED_REANALYZE'}ctx=null}
 comparison=null;fire('clearComparison');renderOverview();renderSelected();renderContext();renderCompare();updateButtons()
}
function acceptResult(r,fromScan=false){
 results.set(r.captureId,r)
 let d=getDraft(r.captureId);if(fromScan||!inspections.has(r.captureId)){d.bindings={...r.config.bindings};d.confirmed=r.config.confirmed;d.rulesText=r.config.rulesText;d.settings={...r.config.settings,abs:String(r.config.settings.abs),pct:String(r.config.settings.pct)}}
 d.changed=false
 if(catalog){let m=catalog.manifest.find(x=>x.id===r.captureId);if(m){m.status='ANALYZED';m.sha256=r.sha256;m.sourceSha256=r.sourceSha256}}
}
function inspect(){send('inspect',{captureId:selected},r=>{inspections.set(r.captureId,r);if(catalog&&r.manifest)catalog.manifest=r.manifest})}
function analyze(){
 let id=selected,d=getDraft(id),a=String(d.settings.abs).trim(),p=String(d.settings.pct).trim()
 if(!a||!p||!Number.isFinite(Number(a))||!Number.isFinite(Number(p))){msg('输入有效容差|有効な許容差を入力|Enter valid tolerances');return}
 if(Object.values(d.bindings).some(Boolean)&&!d.confirmed){msg('请先核对所选数据库版本|DB版の確認が必要|Confirm selected database revisions first');return}
 let payload={captureId:id,bindings:{...d.bindings},confirmed:!!d.confirmed,rulesText:d.rulesText,settings:{auto:!!d.settings.auto,abs:Number(a),pct:Number(p),plan:d.settings.plan}}
 results.delete(id);comparison=null;ctx=null;send('analyze',payload,r=>acceptResult(r))
}
function jump(captureId,x,prior=false){
 let r=results.get(captureId),index=prior?x.priorIndex:x.index
 if(!r||!Number.isInteger(index))return
 send('context',{captureId,index,sha256:r.sha256,signal:prior?(x.priorSignal||''):(x.signal||'')},data=>{ctx=data;setTimeout(()=>$('evidenceSection').scrollIntoView({block:'start',behavior:'smooth'}),0)})
}
function jumpBtn(captureId,x,prior=false){let i=prior?x.priorIndex:x.index;return Number.isInteger(i)?button((prior?'↳ ':'')+'#'+i+' · '+fmt(prior?x.priorTime:x.t)+' ms',()=>jump(captureId,x,prior)):E('span','—')}
function updateButtons(){
 const idle=ready&&!active
 $('input').disabled=!idle;$('restart').disabled=!idle||!files.length;$('scan').disabled=!idle||!catalog?.captures.length||catalog.captures.every(c=>results.has(c.id))
 $('cancel').disabled=!active;$('clear').disabled=!ready&&!active&&!files.length;$('export').disabled=!idle||!results.size
 $('capture').disabled=!idle||!catalog?.captures.length;$('inspect').disabled=!idle||!selected;$('analyze').disabled=!idle||!selected
}
function renderManifest(){
 let p=$('manifest');p.replaceChildren()
 if(!catalog){p.append(empty('尚未载入文件|未読込|No files loaded'));return}
 p.append(E('p',catalog.manifest.length+' '+tr('项文件/分片|件ファイル・分割片|entries/fragments')+' · '+catalog.captures.length+' '+tr('份独立日志|件独立ログ|independent captures')))
 let rows=catalog.manifest.map(x=>[x.id,x.path,x.type,Math.ceil(x.size/1024)+' KiB',x.status,x.fragment?tr('原行|原行|Source lines')+' '+x.fragment.firstLine+'–'+x.fragment.lastLine+' · '+tr('字节|バイト|bytes')+' '+x.fragment.fromByte+'–'+x.fragment.toByte+' · SHA-256 '+x.fragment.sourceSha256.slice(0,16):x.sourceSha256||x.sha256||'—'])
 p.append(table(['ID','文件路径|パス|Path','类型|種別|Type','大小|サイズ|Size','状态|状態|Status','来源范围/hash|原範囲/hash|Source range/hash'],rows))
 for(let w of catalog.warnings)p.append(E('p','⚠ '+w.path+' · '+w.reason,'clue'))
}
function renderOverview(){
 let p=$('overview');p.replaceChildren()
 if(!catalog?.captures.length){p.append(empty('没有可分析日志|解析対象ログなし|No available captures'));return}
 let rows=catalog.captures.map(c=>{
  let r=results.get(c.id),s=r?.summary,first=r?.evidence.find(x=>x.kind==='clue')||r?.evidence[0]
  let choose=button(c.path,()=>selectCapture(c.id));if(c.id===selected)choose.classList.add('primary')
  return [choose,r?statusText(s.observation):tr('未分析|未解析|Not analysed'),s?.events,s?.errors,s?.quality,s?.unparsed,s?.timing?.clues,s?.decodedSamples,r?s.totalEvidence-s.omittedEvidence:null,first?jumpBtn(c.id,first):'—']
 })
 p.append(table(['选择日志|ログ選択|Capture','初步定位|一次所見|Triage','记录|記録|Records','总线错误|バスエラー|Bus errors','无效|無効|Invalid','未解析|未解析|Unparsed','周期线索|周期所見|Timing clues','信号样本|信号サンプル|Signal samples','保留证据|保持根拠|Retained evidence','首个线索|最初の所見|First clue'],rows))
 p.append(E('small',tr('各日志独立。点击日志进入项目级分析；点击证据直接定位。未分析或规则未评价不等于正常。|ログは独立。選択して詳細解析、根拠を選択して位置確認。未評価は正常ではありません。|Each capture is independent. Select one for project-specific analysis or click an evidence reference. Unanalysed/unchecked is not normal.')))
}
function renderConfig(){
 let p=$('configure');p.replaceChildren();if(!selected){p.append(empty('请选择日志|ログを選択|Select a capture'));return}
 let d=getDraft(selected),i=inspections.get(selected),r=results.get(selected),head=E('div','','stack')
 if(i){
  head.append(E('small',i.format+' · '+i.events+' '+tr('记录|記録|records')+' · '+i.segments+' segments · SHA-256 '+i.sha256))
  if(i.fragment)head.append(E('p',tr('独立分片，原始行|独立分割片・原行|Independent fragment, source lines')+' '+i.fragment.firstLine+'–'+i.fragment.lastLine+' · SHA-256 '+i.sourceSha256,'mono'))
  for(let ch of i.channels){
   let opts=[['',tr('未绑定，仅原始日志|未割当・生ログのみ|Unbound (raw only)')],...ch.candidates.map(x=>[x.id,x.path+' · '+x.consistent+'/'+x.ids+' ID/DLC · '+x.mismatch+' mismatch · '+x.sha256.slice(0,10)])]
   let q=select(opts,d.bindings[ch.bus]||'',v=>{if(v&&r&&!r.config.settings.auto&&!r.config.databases.length)d.settings.auto=true;d.bindings[ch.bus]=v;d.confirmed=false;dirty(selected);renderConfig()},ch.bus+' database')
   head.append(label(ch.bus+' database',q))
  }
 }else head.append(empty('先检查日志可获取通道及数据库候选；无需数据库也可原始排查。|先にログ確認でCH・DB候補を取得。DBなしで生ログ解析可。|Inspect the capture first to see channels and DB candidates. Raw analysis is available without DB.'))
 let confirm=E('input');confirm.type='checkbox';confirm.checked=d.confirmed;confirm.disabled=!!active||!ready;confirm.onchange=()=>{d.confirmed=confirm.checked;dirty(selected)}
 let cf=label('已核对所选数据库版本|選択DB版を確認済|Confirm selected database revisions',confirm);cf.className='inline';head.append(cf)
 head.append(E('small',tr('候选 ID/DLC 匹配不证明项目版本；新配置必须重新分析。|候補ID/DLC一致は版の証明ではありません。変更後再解析。|Candidate ID/DLC fit is not proof of project revision. Reanalyse after changes.')))
 p.append(head);if(r&&!r.config.settings.auto&&!r.config.databases.length)p.append(E('small',tr('当前为原始扫描（周期关闭）；选择数据库时开启项目周期草稿并要求重新分析。|現在は生スキャン（周期OFF）。DB選択時に周期設定ON・再解析必要。|Current raw scan has cycle OFF; selecting a DB enables cycle-check draft and requires reanalysis.')))
 let settings=E('details');settings.open=true;settings.append(E('summary',tr('周期及调度|周期・スケジュール|Cycle and schedule settings')))
 let auto=E('input');auto.type='checkbox';auto.checked=d.settings.auto;auto.disabled=!!active||!ready;auto.onchange=()=>{d.settings.auto=auto.checked;dirty(selected)}
 let aLabel=label('自动周期检查|自動周期照合|Auto cycle check',auto);aLabel.className='inline';settings.append(aLabel)
 let row=E('div','','actions');row.append(label('绝对容差 ms|絶対許容差 ms|Absolute tolerance ms',input(d.settings.abs,v=>{d.settings.abs=v;dirty(selected)},'number')),label('相对容差 %|相対許容差 %|Relative tolerance %',input(d.settings.pct,v=>{d.settings.pct=v;dirty(selected)},'number')));settings.append(row,label('LIN 调度计划|LINスケジュール計画|LIN schedule plan',area(d.settings.plan,v=>{d.settings.plan=v;dirty(selected)},2)),E('small','LIN1,0,Normal · LIN1,200,Slow'));p.append(settings)
 let rules=E('details');rules.open=!!d.rulesText&&d.rulesText.includes('"id"');rules.append(E('summary',tr('项目规则 JSON（可选）|プロジェクトルールJSON（任意）|Project rules JSON (optional)')),E('p',tr('仅本次独立日志，必须核对工况后分析；包内规则不自动应用。|独立ログのみ。工況確認後解析。パック内ルール自動適用なし。|Only this independent capture; verify project mode before analysing. Package rules are not auto-applied.')))
 let editor=area(d.rulesText,v=>{d.rulesText=v;dirty(selected)},7);rules.append(label('项目规则 JSON|プロジェクトルール JSON|Project rules JSON',editor))
 if(catalog.ruleFiles.length){
  let pick=select(catalog.ruleFiles.map(x=>[x.id,x.path]),catalog.ruleFiles[0].id,()=>{},'包内规则候选|パックルール候補|Package rule candidate')
  rules.append(pick,button('读取包内规则供审核（未应用）|パックルール確認用読込（未適用）|Load package rules for review (not applied)',()=>{let id=selected;send('rule',{id:pick.value},r=>{getDraft(id).rulesText=r.text;dirty(id)})}))
 }
 let local=E('input');local.type='file';local.accept='.json,application/json';local.disabled=!!active||!ready;local.onchange=async()=>{let id=selected,f=local.files[0];if(!f)return;if(f.size>524288){msg('规则文件过大|ルールファイル上限超過|Rule file too large');return}let txt=await f.text();if(id!==selected||active)return;if(txt.length>131072){msg('规则文件过大|ルールファイル上限超過|Rule file too large');return}d.rulesText=txt;dirty(id);editor.value=txt};rules.append(label('导入本地规则|ローカルルール読込|Import local rules',local),E('small','range · allowedValues · transition · rate · stuck · counter · stale · response'));p.append(rules)
 if(!r)p.append(E('p',tr('尚无当前配置的有效分析结果。|現在設定の有効解析結果なし。|No current analysis for these settings.'),'unknown'))
}
function renderSelected(){
 let p=$('detail');p.replaceChildren();let r=results.get(selected)
 if(!r){p.append(empty('分析所选日志后显示结果。|選択ログの解析後に結果表示。|Analyze selected capture to view results.'));return}
 let s=r.summary;p.append(E('strong',statusText(s.observation),s.observation==='OBSERVED_CLUES'?'clue':'unknown'),E('p',r.source+' · SHA-256 '+r.sha256,'mono'))
 if(r.fragment)p.append(E('p',tr('独立分片，不跨片判定|独立分割片・片間判定なし|Independent fragment; no cross-fragment verdict')+' · '+r.fragment.firstLine+'–'+r.fragment.lastLine))
 let cards=E('div','','cards')
 for(let [name,v] of [['记录|記録|Records',s.events],['错误|エラー|Errors',s.errors],['无效|無効|Invalid',s.quality],['未解析|未解析|Unparsed',s.unparsed],['周期线索|周期所見|Timing clues',s.timing.clues],['信号采样|信号サンプル|Signal samples',s.decodedSamples],['编码未知|符号不明|Unknown encoding',s.unknownSamples],['证据总数|根拠総数|Evidence total',s.totalEvidence]]){let x=E('div','','card');x.append(E('strong',v),E('span',tr(name)));cards.append(x)}p.append(cards)
 p.append(E('p',tr('实际分析设置：周期|実解析設定：周期|Actual analysed settings: cycle')+' '+(r.config.settings.auto?'ON':'OFF')+' · '+r.config.settings.abs+' ms / '+r.config.settings.pct+'% · '+r.config.databases.length+' DB'));p.append(E('p',tr('限制：|制限：|Limits: ')+s.limits.join(' · '),'unknown'))
 if(r.nextChecks?.length){let d=E('details');d.open=true;d.append(E('summary',tr('优先复核方向（不等于根因）|優先確認方向（根因断定ではない）|Suggested verification (not root cause)')));for(let h of r.nextChecks){let row=E('div');row.append(E('p',tr(nextLabels[h.code]||h.message)));if(Number.isInteger(h.index))row.append(jumpBtn(selected,{index:h.index,t:h.t,signal:h.signal}));d.append(row)}p.append(d)}
 if(r.config.ruleErrors.length)p.append(E('p',tr('规则无效，未应用|ルール不正・未適用|Invalid rules; not applied')+' · '+JSON.stringify(r.config.ruleErrors),'clue'))
 if(r.config.databases.length)p.append(table(['通道|CH|Channel','DB','SHA-256'],r.config.databases.map(x=>[x.bus,x.path,x.sha256])))
 if(r.rules.length)p.append(E('h3',tr('规则覆盖|ルール範囲|Rule coverage')),table(['规则|ルール|Rule','状态|状態|Status','评价|評価|Evaluated','线索|所見|Clues','未知|不明|Unknown'],r.rules.map(x=>[x.id,statusText(x.status),x.evaluated,x.violations,x.unknown])))
 if(r.signals.length){let d=E('details');d.append(E('summary',tr('信号范围与变化|信号範囲と変化|Signal ranges and changes')+' · '+r.signals.length),table(['CH','ID','Dir','信号|信号|Signal','样本|サンプル|Samples','物理最小|物理最小|Physical min','物理最大|物理最大|Physical max','变化|変化|Changes'],r.signals.slice(0,80).map(x=>[x.bus,x.id,x.dir,x.signal,x.samples,x.min,x.max,x.changes])));p.append(d)}
 let ev=E('details');ev.open=true;ev.append(E('summary',tr('证据列表 · 点击定位|根拠一覧・位置確認|Evidence list · jump to source')+' · '+r.evidence.length+' / '+s.totalEvidence))
 for(let x of [...r.evidence.filter(x=>x.kind==='clue'),...r.evidence.filter(x=>x.kind!=='clue')].slice(0,60)){
  let row=E('div','','evidence-row');row.append(E('strong',(x.kind==='clue'?'⚠ ':'? ')+x.type+(x.ruleId?' · '+x.ruleId:''),x.kind==='clue'?'clue':'unknown'),E('p',(x.bus||'')+' '+(x.id||'')+' '+(x.dir||'')+' · '+(x.signal||'')+' · '+(x.detail||'')+' · '+(x.source||'')+' '+(x.position||'')+' '+fmt(x.record),'mono'),jumpBtn(selected,x));if(Number.isInteger(x.priorIndex)&&x.priorIndex!==x.index)row.append(jumpBtn(selected,x,true));ev.append(row)
 }
 if(s.omittedEvidence||r.evidence.length>60)ev.append(E('small',tr('界面最多60条；Excel保留明细，预算省略数|画面60件まで・Excel保存明細・上限省略数|UI up to 60; Excel retained details; budget omitted')+': '+s.omittedEvidence));p.append(ev)
 if(r.missing.length){let d=E('details');d.append(E('summary',tr('未观测报文/槽位（非丢帧确认）|未観測ID/スロット（欠落確定ではない）|Unobserved IDs/slots (not confirmed loss)')+' · '+s.totalMissing),table(['CH','ID','S','From ms','To ms','Status'],r.missing.slice(0,60).map(x=>[x.bus,x.id,x.segment,x.from,x.to,x.status])));p.append(d)}
}
function fixCompare(side){
 let s=compareState[side],r=results.get(s.captureId),gs=r?.groups||[]
 if(!r){s.bus='';s.id='';s.signal='';return}
 let buses=[...new Set(gs.map(g=>g.bus))];if(!buses.includes(s.bus))s.bus=buses[0]||''
 if(r.summary.segments===1)s.segment=0;else if(s.segment==null||s.segment>=r.summary.segments)s.segment=null
}
const key=g=>String(g.id).replace(/^0+(?=.)/,'').toUpperCase()+'\0'+String(g.dir||'').toUpperCase()
function renderCompare(){
 let p=$('compare');p.replaceChildren();let rr=[...results.values()]
 if(rr.length<2){p.append(empty('至少两份当前已分析日志。|現在解析済ログ2件以上が必要。|At least two current analysed captures required.'));renderCompareResult();return}
 if(!results.has(compareState.a.captureId))compareState.a.captureId=rr[0].captureId
 if(!results.has(compareState.b.captureId)||compareState.b.captureId===compareState.a.captureId)compareState.b.captureId=rr.find(r=>r.captureId!==compareState.a.captureId)?.captureId||''
 fixCompare('a');fixCompare('b')
 let cols=E('div','','cols')
 for(let side of ['a','b']){
  let s=compareState[side],r=results.get(s.captureId),box=E('div','','compare-side'),letter=side.toUpperCase()
  const change=(key,value,refresh=false)=>{s[key]=value;clearCompare();if(refresh)renderCompare()}
  box.append(E('strong',letter))
  box.append(label('日志 '+letter+'|ログ '+letter+'|Capture '+letter,select(rr.map(x=>[x.captureId,x.path]),s.captureId,v=>{s.captureId=v;s.bus='';s.id='';s.dir=null;s.signal='';s.segment=null;clearCompare();renderCompare()})))
  const buses=[...new Set((r?.groups||[]).map(g=>g.bus))]
  box.append(label('通道 '+letter+'|CH '+letter+'|Channel '+letter,select(buses.map(x=>[x,x]),s.bus,v=>{s.bus=v;s.id='';s.dir=null;s.signal='';clearCompare();renderCompare()})))
  box.append(label('时间段 '+letter+'|区間 '+letter+'|Segment '+letter,select([...(r?.summary.segments>1?[['',tr('明确选择时间段|区間を明示選択|Choose segment explicitly')]]:[]),...Array.from({length:r?.summary.segments||1},(_,i)=>[String(i),'S'+i])],s.segment==null?'':String(s.segment),v=>{s.segment=v===''?null:Number(v);s.id='';s.dir=null;clearCompare();renderCompare()})))
  box.append(E('small',r?.sha256||''))
  let db=r?.config.databases.find(x=>x.bus===s.bus);box.append(E('small',db?'DB SHA-256 '+db.sha256:tr('未绑定数据库 · 原始比较|DB未割当・生比較|Unbound DB · raw comparison')))
  box.append(label('报文 ID '+letter+'|ID '+letter+'|Message ID '+letter,input(s.id,v=>change('id',v))),label('方向 '+letter+'|方向 '+letter+'|Direction '+letter,select([['?',tr('明确选择方向|方向を明示選択|Choose direction explicitly')],['',tr('无方向信息|方向情報なし|Empty direction')],['Rx','Rx'],['Tx','Tx']],s.dir==null?'?':s.dir,v=>change('dir',v==='?'?null:v))),label('信号 '+letter+'（可选）|信号 '+letter+'（任意）|Signal '+letter,input(s.signal,v=>change('signal',v))))
  if(compareState.mode==='independent'){let row=E('div','','actions');row.append(label('起点 '+letter+' ms（可选）|開始 '+letter+' ms（任意）|From '+letter+' ms (optional)',input(s.fromMs??'',v=>change('fromMs',v),'number')),label('终点 '+letter+' ms（可选）|終了 '+letter+' ms（任意）|To '+letter+' ms (optional)',input(s.toMs??'',v=>change('toMs',v),'number')));box.append(row)}
  else box.append(label('锚点 '+letter+' ms|アンカー '+letter+' ms|Anchor '+letter+' ms',input(compareState['anchor'+letter],v=>{compareState['anchor'+letter]=v;clearCompare()},'number')))
  cols.append(box)
 }
 p.append(cols)
 let cand=E('details');cand.open=true;cand.append(E('summary',tr('A/B 通道候选 ID/方向（点击配对）|A/B CH候補ID・方向（選択して対応）|A/B channel ID/direction candidates (select pair)')))
 let a=compareState.a,b=compareState.b,A=results.get(a.captureId),B=results.get(b.captureId),map=new Map()
 for(let [side,r,s] of [['a',A,a],['b',B,b]])for(let g of r?.groups||[]){if(s.segment==null||g.bus!==s.bus||!g.segmentCounts?.[s.segment]||g.id==='-')continue;let k=key(g),x=map.get(k)||{};x[side]=g;map.set(k,x)}
 let candidates=[...map.values()].sort((x,y)=>Number(!!y.a&&!!y.b)-Number(!!x.a&&!!x.b)||((y.a?.frames||0)+(y.b?.frames||0))-((x.a?.frames||0)+(x.b?.frames||0)))
 let rows=candidates.slice(0,150).map(x=>{let g=x.a||x.b,paired=x.a&&x.b,apply=button(paired?(tr('配对|対応|Pair')+' '+g.id+' '+g.dir):(tr('仅观测|片側観測|One side')+' '+g.id+' '+g.dir),()=>{a.id=x.a?.id||g.id;b.id=x.b?.id||g.id;a.dir=x.a?.dir??g.dir;b.dir=x.b?.dir??g.dir;clearCompare();renderCompare()});return [apply,x.a?.segmentCounts[a.segment]??null,x.b?.segmentCounts[b.segment]??null,x.a?(x.a.segmentTimingClues[a.segment]||0):null,x.b?(x.b.segmentTimingClues[b.segment]||0):null,paired?tr('双方观测|両側観測|Both observed'):tr('一侧未观测（非丢帧）|片側未観測（欠落確定ではない）|One side unobserved (not loss)')]})
 cand.append(table(['ID / Dir','A '+tr('记录|記録|records'),'B '+tr('记录|記録|records'),'A '+tr('周期线索|周期所見|timing clues'),'B '+tr('周期线索|周期所見|timing clues'),'状态|状態|Scope'],rows));if(map.size>150)cand.append(E('small','150 / '+map.size));p.append(cand)
 let actions=E('div','','actions'),mode=select([['independent',tr('独立窗口|独立窓|Independent windows')],['relative',tr('显式相对锚点|明示相対アンカー|Relative anchors')]],compareState.mode,v=>{compareState.mode=v;clearCompare();renderCompare()})
 actions.append(label('比较模式|比較モード|Comparison mode',mode))
 if(compareState.mode==='relative')actions.append(label('窗口时长 ms|窓期間 ms|Window duration ms',input(compareState.durationMs,v=>{compareState.durationMs=v;clearCompare()},'number')))
 actions.append(button('比较日志|ログ比較|Compare captures',()=>{
  let a={...compareState.a},b={...compareState.b};if(a.segment==null||b.segment==null||a.dir==null||b.dir==null){msg('必须明确选择两侧时间段及方向|両側の区間・方向を明示選択|Explicitly choose each segment and direction');return}let payload={a,b,mode:compareState.mode}
  if(payload.mode==='relative'){if([compareState.anchorA,compareState.anchorB,compareState.durationMs].some(v=>String(v).trim()==='')){msg('明确输入两个锚点及窗口时长|両アンカーと窓期間の入力が必要|Enter both explicit anchors and window duration');return}payload.anchorA=Number(compareState.anchorA);payload.anchorB=Number(compareState.anchorB);payload.durationMs=Number(compareState.durationMs)}
  else for(let x of [a,b])for(let k of ['fromMs','toMs']){if(String(x[k]??'').trim()==='')delete x[k];else x[k]=Number(x[k])}
  comparison=null;send('compare',payload,x=>comparison=x)
 },'primary'));p.append(actions);renderCompareResult()
}
function renderCompareResult(){
 let p=$('compareResult');p.replaceChildren();if(!comparison)return
 let c=comparison,A=c.a,B=c.b;p.append(E('h3',tr('独立观测差异 B − A|独立観測差 B − A|Independent observed differences B − A')),E('p',c.limits.join(' · '),'unknown'))
 p.append(table(['项目|項目|Field','A','B','B − A'],[['状态|状態|Status',statusText(A.status),statusText(B.status),'—'],['窗口 ms|窓 ms|Window ms',fmt(A.scope.fromMs)+' … '+fmt(A.scope.toMs),fmt(B.scope.fromMs)+' … '+fmt(B.scope.toMs),'—'],['时间段|区間|Segment',A.scope.segment,B.scope.segment,'—'],['来源 SHA-256|原 SHA-256|Source SHA-256',A.sourceSha256,B.sourceSha256,'—'],['DB SHA-256',A.dbSha256,B.dbSha256,'—'],...Object.entries(c.delta).map(([k,v])=>{let sig=k.startsWith('signal_'),f=sig?k.slice(7):k;return [k,sig?A.signal?.[f]:A.metrics?.[f],sig?B.signal?.[f]:B.metrics?.[f],v]})]))
 for(let [side,x] of [['A',A],['B',B]]){p.append(E('p',side+' · '+x.limits.join(' · '),'unknown'));let row=E('div','','row');for(let e of x.evidence)row.append(jumpBtn(x.selection.captureId,e));p.append(row)}
}
function renderContext(){
 let p=$('context');p.replaceChildren();if(!ctx){p.append(empty('点击证据引用定位原始记录和局部波形。|根拠を選択して原記録・局所波形を表示。|Click evidence references for source records and a local waveform.'));return}
 let x=ctx.selected;p.append(E('strong','#'+x.index+' · S'+x.segment+' · '+x.t+' ms · '+x.bus+' '+x.id+' '+x.dir),E('p',x.source+' · '+x.position+' '+x.record+' · SHA-256 '+ctx.sha256,'mono'))
 p.append(table(['索引|索引|Index','S','ms','CH','ID','Dir','原始位置|原位置|Source position','负载|データ|Payload','原记录|原記録|Raw record'],ctx.rows.map(y=>[y.index===x.index?'▶ '+y.index:y.index,y.segment,y.t,y.bus,y.id,y.dir,y.position+' '+y.record,y.payload,y.rawRecord])))
 if(!ctx.waveform.length){p.append(empty('无可用同段波形|同一区間波形なし|No qualified waveform in this segment'));return}
 let options=ctx.signal?[['physical',ctx.signal.name+' physical ['+ctx.signal.unit+']'],['raw',ctx.signal.name+' raw']]:[]
 let max=Math.max(...ctx.waveform.map(y=>y.bytes.length));for(let i=0;i<max;i++)options.push(['b'+i,'B'+i])
 let canvas=E('canvas');canvas.width=980;canvas.height=200;let pick=select(options,options[0]?.[0],()=>draw(), '波形数据|波形データ|Waveform data')
 p.append(E('small',tr('同一时间段内 ±1000 记录附近的有效观测点；不插值、不跨段。|同一区間±1000記録付近の観測点。補間・区間接続なし。|Qualified observed points within ±1000 source events in the same segment; no interpolation or segment joining.')),pick,canvas)
 function draw(){
  let g=canvas.getContext('2d'),W=canvas.width,H=canvas.height;g.clearRect(0,0,W,H);g.fillStyle='#a3b8c5';g.font='12px monospace';let pts=ctx.waveform.map(y=>[y.t,pick.value==='physical'?y.physical:pick.value==='raw'?y.raw:y.bytes[Number(pick.value.slice(1))]]).filter(y=>Number.isFinite(y[1]))
  if(!pts.length){g.fillText(tr('无有效值|有効値なし|No qualified values'),20,25);return}
  let min=Math.min(...pts.map(y=>y[1])),max=Math.max(...pts.map(y=>y[1])),lo=Math.min(...pts.map(y=>y[0]),x.t),hi=Math.max(...pts.map(y=>y[0]),x.t),xx=t=>65+(t-lo)/Math.max(1e-9,hi-lo)*(W-90),yy=v=>H-35-(v-min)/Math.max(1e-9,max-min)*(H-55)
  g.strokeStyle='#2b4757';g.beginPath();g.moveTo(62,10);g.lineTo(62,H-24);g.lineTo(W-20,H-24);g.stroke();g.fillText(fmt(max),5,20);g.fillText(fmt(min),5,H-34);g.fillText(fmt(lo)+' ms',65,H-8);g.fillText(fmt(hi)+' ms',W-110,H-8)
  g.fillStyle='#55ded1';for(let [t,v] of pts)g.fillRect(xx(t)-2,yy(v)-2,4,4)
  g.strokeStyle='#f3bc70';g.beginPath();g.moveTo(xx(x.t),8);g.lineTo(xx(x.t),H-25);g.stroke()
 }draw()
}
function render(){
 document.querySelector('.back').href='index.html?tool=canoe&lang='+lang+'#bench'
 document.documentElement.lang=lang==='zh'?'zh-CN':lang
 document.querySelectorAll('[data-text]').forEach(e=>e.textContent=tr(e.dataset.text));document.querySelectorAll('[data-lang]').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.lang===lang)))
 let q=$('capture');q.replaceChildren();for(let c of catalog?.captures||[]){let o=E('option',c.path);o.value=c.id;q.append(o)}q.value=selected
 $('input').setAttribute('aria-label',tr('故障包或多个文件|故障パックまたは複数ファイル|Incident files or ZIP archives'));q.setAttribute('aria-label',tr('日志|ログ|Capture'))
 renderManifest();renderOverview();renderConfig();renderSelected();renderCompare();renderContext();updateButtons()
}
$('input').onchange=()=>{files=Array.from($('input').files);startCatalog()}
$('restart').onclick=startCatalog;$('capture').onchange=()=>selectCapture($('capture').value);$('inspect').onclick=inspect;$('analyze').onclick=analyze
$('scan').onclick=()=>send('scan',{exclude:[...drafts].filter(([id,d])=>d.changed&&!results.has(id)).map(([id])=>id)},r=>{if(catalog)catalog.manifest=r.manifest;if(r.skippedDrafts.length){for(let id of r.skippedDrafts){let x=catalog.manifest.find(m=>m.id===id);if(x)x.status='PROJECT_DRAFT_NOT_APPLIED'}alertText=tr('已保留未应用的项目草稿，未自动扫描：|未適用プロジェクト下書きを保持・自動スキャンなし：|Unapplied project drafts preserved and not auto-scanned: ')+r.skippedDrafts.length}if(r.failed.length)alertText=(alertText?alertText+' · ':'')+tr('部分日志拒绝，详见清单|一部ログ拒否、一覧参照|Some captures rejected; see manifest')})
$('cancel').onclick=cancel;$('clear').onclick=clear;$('export').onclick=()=>send('export',{},blob=>{let a=E('a');a.href=URL.createObjectURL(blob);a.download='Ben-V15-workbench.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);msg('Excel 已生成|Excel作成完了|Excel report created')})
document.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{lang=b.dataset.lang
 const dest=new URL(location.href)
 dest.searchParams.set('lang',lang)
 try{history.replaceState(null,'',dest.href)}catch{} // file previews may block query changes
 render()})
boot()
})()
