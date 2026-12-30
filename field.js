'use strict'
const el=id=>document.getElementById(id),tr=s=>s.split('|')[jp]??s,esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
for(const [group,eng] of [[data,enData],[audit,enBP]])group.forEach((a,i)=>a.forEach((r,k)=>r.push(eng[i].split('\n')[k])))
const guide=`把系统责任转成可验证的软件承诺|システム責務を検証可能な要求にする|Bound the software obligation
定义需求、分类定优先级、核实可行性、评估环境影响、对齐系统要求、对齐系统架构、形成共识并传达|要求定義、優先付け、実現性、環境影響、システム要求との整合、システム構造との整合、合意と共有|Specify requirements,Prioritize,Check feasibility,Analyze environment,Align system requirements,Align system architecture,Agree and communicate
请打开最近一次阈值变更。谁定义“达到”？谁承担传感器延迟？|直近の閾値変更を開いてください。等号とセンサー遅延の責任分担は誰が決めましたか。|Show the last threshold change. Who owns equality and sensor delay?
系统分配表 → R-01 修订记录 → ST-01。把 80 改成 81，现场反查哪些设计和用例需要重审。|システム割当表 → R-01 改訂 → ST-01。80 を 81 に変更した場合の再審査範囲を逆引きする。|Follow allocation to R-01 revision and ST-01. Ask what changes if 80 becomes 81.
从物理过温到断电的系统时限，能否直接用软件输出清零代替？|物理的な過熱から遮断までの期限を要求値ゼロだけで検証できるか。|Can a software zero alone prove physical shutdown timing?
不能。传感、调度、驱动和功率器件都有延迟。先分配预算，再定义软件测点。|不可。検出、スケジューリング、駆動、素子の遅延を配分して測定点を決める。|No. Allocate sensing, scheduling, drive and switching latency before choosing software probes.
#
证明组件划分和调度可满足约束|構成と実行順の妥当性を示す|Justify responsibilities and scheduling
静态与动态结构、按准则分析、与需求双向一致、合意及沟通|静的・動的構造、基準に沿う分析、要求との相互整合、合意と伝達|Structure and behavior,Analysis against criteria,Requirements consistency,Agreement and communication
请在任务表标出最坏相位，哪个中断会抢占保护任务？|最悪位相と保護タスクをプリエンプトする割込みを示してください。|Show the worst phase and interrupt preemption in the task schedule.
核对 A-01 的 8 + 7 ms 与任务实测。另抽一个高负载场景，比较 CPU 峰值、栈水位和预算版本。|A-01 の 8 + 7 ms と実測を照合。高負荷時の CPU ピークとスタック最大使用量を予算版と比較する。|Compare A-01’s 8 + 7 ms to measurements. Sample CPU and stack peaks under load against budget revisions.
平均 CPU 占用 35%，是否足以证明 20 ms 时限？|平均 CPU 35% なら 20 ms 以内を保証できるか。|Does 35% mean CPU utilization prove a 20 ms deadline?
不能。查峰值窗口、阻塞和最坏响应，确认测量包含等待时间。|不可。ピーク区間、ブロッキング、待ちを含む最悪応答を調べる。|No. Examine bursts, blocking and worst response including wait time.
#
从设计重建运行单元|設計から実装を再現する|Reconstruct each implemented unit
静态和动态详细设计、实现单元、核对三组追踪关系、传达设计及代码|静的・動的詳細設計、実装、三つの追跡関係、設計と実装の共有|Detailed structure and behavior,Construct units,Reconcile three trace pairs,Share design and code
请用发布构建的宏展开结果说明无效温度进入哪个分支。|出荷構成のマクロ展開後、無効温度の分岐を示してください。|Show the invalid-temperature branch after preprocessing the release configuration.
对照需求 ↔ 详设、架构 ↔ 详设、详设 ↔ 源码。核对 0.1 °C 缩放、类型提升、无效码及重新有效后的状态。|要求 ↔ 詳細設計、構造 ↔ 詳細設計、詳細設計 ↔ コード。換算、型昇格、無効値、復帰を照合。|Reconcile requirements and architecture with detailed design, then design with code. Inspect scaling, promotion, invalid codes and recovery.
无效码 65535 大于 800，可直接当过温处理吗？|無効値 65535 は 800 より大きいので過熱扱いでよいか。|Can 65535 be treated as overheating just because it exceeds 800?
须查无效输入策略。即使输出同为零，诊断原因和恢复条件仍可能不同。|無効入力方針を確認する。出力が同じでも診断要因と復帰条件は異なり得る。|Check the invalid-input policy. Equal outputs may hide different diagnostics and recovery.
#
证明单元符合详细设计|ユニットと詳細設計の適合を示す|Check units against detailed design
定义措施、按发布选测、执行并记录、双向追踪和一致性、汇总与沟通|手段定義、リリース別選定、実施記録、追跡と整合、総括と共有|Define measures,Select by release,Execute and record,Trace and reconcile,Summarize and share
请从覆盖报告跳到未覆盖分支，展示输入、桩返回、执行路径及排除批准。|網羅報告から未実行分岐に移り、入力、スタブ、経路、除外承認を示してください。|From the coverage report show an uncovered path, inputs, stubs and exclusion approval.
抽取 UT-01 重新跑 799、800、801。静态告警按规则集与偏差单核对，动态覆盖另查分母和不可达理由。|UT-01 を 799、800、801 で再実施。静的警告の逸脱と動的網羅の分母・到達不能根拠を分けて調べる。|Replay UT-01 at 799, 800 and 801. Separate static rule deviations from dynamic coverage exclusions.
只跑 799 和 801 达到 C1 100%，能证明边界正确吗？|799 と 801 で C1 100% なら境界は正しいか。|Do 799 and 801 with full branch coverage prove equality?
不能。补测 800，错误的 > 与正确的 ≥ 才会产生不同结果。|不可。800 で初めて > と ≥ の違いが現れる。|No. At 800 the two comparisons diverge.
#
分别证明组件行为和真实交互|部品動作と実連携を個別に示す|Separate component behavior from integration
集成措施、组件措施、逐步集成、按范围选测、组件实测、集成实测、追踪和一致性、总结与共享|統合手段、部品手段、段階統合、範囲別選定、部品実測、統合実測、追跡と整合、総括と共有|Integration measures,Component measures,Integrated build,Selection,Component results,Integration results,Consistency and traceability,Share conclusions
请指出本次集成最后替换的桩。如何证明接收方读到新值而非上周期旧值？|最後に置換したスタブは何ですか。受信側が前周期値でなく更新値を読んだ証拠は何ですか。|Which stub was replaced last? Prove the receiver consumed fresh data.
分两路取证。组件独立输入 800 检查标志。集成后从非零请求开始，核对发送、接收、仲裁三点时间戳与构建清单。|単体の部品に 800 を入力しフラグを確認。統合時は非ゼロ要求から送信、受信、調停時刻と構成を照合。|Check the component flag at 800. Then start nonzero and correlate send, receive and arbitration against the build manifest.
接收端仍为桩，组件测试已通过，真实链路能签收吗？|受信側がスタブのままでも実連携を承認できるか。|Does a stubbed receiver prove actual integration?
不能据此签收真实链路。保留组件结论，记录剩余风险，接入真实接收方后复测。|実連携は未確認。部品結果を残し、残留リスクを記録して実受信側で再試験する。|No. Retain component results, record the gap and retest the real receiver.
#
以软件需求判定集成版本|要求に対して統合版を判定する|Judge the integrated release against requirements
定义措施、按发布选测、验证集成软件、需求追踪及一致性、结论沟通|手段定義、リリース別選定、統合版の検証、要求追跡と整合、結果共有|Define measures,Select by release,Verify integrated build,Trace to requirements,Report results
请从发布结论随机打开一条 HIL 结果，用原始通道复算时延并说明误差。|出荷判定から HIL 結果を一件選び、生データで遅延を再計算し誤差を説明してください。|Pick a HIL result from the release summary. Recalculate delay and explain uncertainty.
核对 ST-01 软件、标定、台架、触发、采样率与时钟。由失败记录反查问题单、修复提交、同条件复测及回归范围。|ST-01 の版、適合値、ベンチ、トリガ、周期、時計を照合。不合格から問題票、修正、同条件再試験、回帰範囲を追う。|Verify build, calibration, rig, trigger, rate and clocks. Follow a failure to a fix, equivalent retest and regression scope.
实测 20 ms，误差 ±1 ms，按上限判定能通过吗？|実測 20 ms、誤差 ±1 ms。上限評価で合格か。|Can 20 ±1 ms pass an upper-bound rule?
上界为 21 ms，现有证据不足以确认通过。提高分辨率或按约定规则重新测量。|上限 21 ms で合格根拠が不足。分解能を上げるか合意した方法で再測定する。|The upper bound is 21 ms. Improve resolution or repeat under an agreed rule.`.split('\n#\n').map(x=>x.split('\n'))
const terms=`BP|基本实践：观察过程如何实施，不能用打勾数直接评级。|基本プラクティス。実施状況を確認し、件数で評定しない。|Base practice. Counted ticks do not determine a rating.
Outcome|过程结果：过程要达成的可观察状态。|プロセス成果。達成すべき観測可能な状態。|Observable result the process is intended to achieve.
17-00|需求：核对触发、约束和可观察输出。|要求。起動条件、制約、出力を照合。|Requirement with trigger, constraints and observable output.
17-54|需求属性：标识、优先级、状态和适用版本。|要求属性。識別子、優先度、状態、対象版。|Requirement attributes such as priority, state and release.
15-51|分析结果：依据、假设、计算与结论。|分析結果。根拠、仮定、計算と結論。|Analysis including assumptions, calculation and conclusion.
13-51|一致性证据：抽查两端内容、单位、版本与语义。|整合性の証拠。両端の内容、単位、版、意味を照合。|Consistency evidence across semantics, units and revisions.
13-52|沟通证据：对象、版次、日期及决定。|伝達の証拠。宛先、版、日付と判断。|Communication evidence with audience, version and decision.
04-04|软件架构：组件、接口、运行时协作。|ソフト構造。部品、接続、実行時連携。|Architecture showing components, contracts and behavior.
04-05|详细设计：函数行为、数据和异常路径。|詳細設計。関数動作、データ、例外経路。|Detailed design including data and exceptional paths.
11-05|软件单元：可定位的实现及构建选项。|ユニット。実装とビルド条件。|Implemented unit with build options.
08-60|验证措施：对象、方法、环境、预期和判据。|検証手段。対象、方法、環境、期待値、判定。|Verification measure with method, setup and verdict rule.
03-50|验证数据：刺激、桩值和原始观测。|検証データ。刺激、スタブ値、観測値。|Verification data including stimuli and observations.
08-58|选测集：发布范围、回归及排除依据。|選定集合。範囲、回帰、除外根拠。|Selection set with regression and exclusions.
15-52|验证结果：实际值、判定和问题引用。|検証結果。実測、判定、問題票。|Verification results and defect references.
06-50|集成顺序：依赖、步骤和构建组合。|統合順序。依存、手順、構成。|Integration sequence with dependencies and builds.
01-03|软件组件：明确接口和职责的架构元素。|ソフト部品。接続と責務を持つ構造要素。|Software component with interfaces and responsibilities.
01-50|集成软件：确认版本组合与构建标识。|統合ソフト。版の組合せとビルド ID。|Integrated software identified by build and versions.
C0 / C1|语句与分支覆盖。核对工具口径，目标按项目约定。|命令・分岐網羅。ツール定義と目標を照合。|Statement and branch coverage. Check tool definitions and project goals.
HIL|硬件在环：真实控制器与模拟环境闭环。|実コントローラと模擬環境の閉ループ。|Hardware in the loop with a real controller and simulated environment.
Traceability|双向追踪：从来源到结果，也从结果反查来源。|双方向追跡。根拠から結果、結果から根拠へ。|Navigate from source to result and back.
PWM / ADC|脉宽调制与模数转换。区分采样和转换完成时刻。|パルス幅変調と A/D 変換。取得と変換完了を区別。|Pulse width modulation and analog-to-digital conversion.
LIN|局部互联网络。无响应测试需确认刺激和观察窗口。|車載ネットワーク。無応答試験で刺激と観測窓を確認。|Local Interconnect Network. Check stimulus and response window.`.split('\n').map(x=>x.split('|'))
const info=['2 3 4','7 4','8 9','10 11 12 13','10 14 11 12 13 15 16','10 11 12 13'].map(s=>(s+' 5 6').split(' '))
const txt=(s,i)=>s.split('|')[i],D=i=>data[i].map(r=>r[jp]),G=i=>guide[i].map(tr),term=k=>'<b>'+terms[k][0]+'</b> · '+terms[k][jp+1],stages=[0,1,2,3,4,5],short=['需求分析|要求分析|Requirements','架构设计|構造設計|Architecture','详细设计与构建|詳細設計・構築|Design & code','单元验证|単体検証|Unit verification','组件与集成验证|部品・統合検証|Integration','软件验证|ソフト検証|Software verification'],buttons=['现场验收|現地受入|Review','交互图解|図解|Diagrams','术语词典|用語集|Glossary','模拟评估|模擬評価|Practice','文章与更新|記事と更新|Journal','待跟进|要確認|Actions'],statusList=['待核对|未確認|Pending','符合|適合|Met','缺证|証拠不足|Missing evidence','不符合|不適合|Gap','不适用|対象外|N/A'],fields=['证据编号与版次|証拠 ID・版|Evidence & version','实测、缺口或排除理由|実測・指摘・除外根拠|Finding or rationale','责任人|担当|Owner','期限|期限|Due','复验日期、证据与结论|再確認日・証拠・判定|Retest date, evidence & verdict'],meta=['验收批次|受入単位|Review ID','基线 / Build|基準版 / Build|Baseline / build','日期|日付|Date','评审人|評価者|Reviewer']
let stage=-1,view=0,filter=0,question=0
function read(k,f){try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}}
const db=read('benReview2',{learn:read('sweChecks',{}),runs:[{}],run:0,answers:{}})
const run=()=>db.runs[db.run],save=()=>{try{localStorage.setItem('benReview2',JSON.stringify(db))}catch{el('storage').textContent=tr('无法保存，请导出|保存不可。出力してください|Storage unavailable. Export now.')}},rows=i=>[...audit[i].slice(0,-1).map((x,k)=>['b'+k,'BP'+(k+1),x[jp]]),...[6,7].map(k=>[k,'AC'+(k-5),data[i][k][jp]])].map(([k,id,v])=>({key:i+'-'+k,id:'SWE.'+(i+1)+' '+id,v,i})),all=()=>stages.flatMap(rows),record=r=>run()[r.key]||{},valid=r=>{let x=record(r);return x.s==1?!!x[0]?.trim():x.s==4?!!x[1]?.trim():false}
const B=(s,cmd,on=false)=>'<button data-act="'+cmd+'" aria-pressed="'+on+'">'+tr(s)+'</button>',box=(h,x,c='')=>'<div class="box '+c+'"><h3>'+tr(h)+'</h3>'+x+'</div>',grid=(...x)=>'<div class="grid2">'+x.join('')+'</div>',bar=x=>'<div class="pbar">'+x+'</div>',flow=x=>'<div class="flow">'+x.map(v=>'<span>'+v+'</span>').join('→')+'</div>'
function count(){
const a=all(),num=a.filter(r=>db.learn[r.key]).length
el('total').textContent=tr('学习进度 |学習進捗 |Learning ')+num+'/45 · '+tr('练习正确 |正解 |Correct ')+stages.filter(i=>db.answers[i]===correct[i]).length+'/6'
if(el('counts'))el('counts').textContent=tr('本批次待跟进 |今回の要確認 |Needs follow-up ')+(45-a.filter(valid).length)+'/45 · '+statusList.map((x,k)=>tr(x)+' '+a.filter(r=>+(record(r).s||0)===k).length).join(' · ')
}
function nav(){
el('vm').innerHTML='<svg viewBox="0 0 600 366" preserveAspectRatio="none" aria-hidden="true"><path d="M108 61L156 183L195 305L300 362L405 305L444 183L492 61" fill="none" stroke="#50dcca" stroke-width="3"/><path d="M108 61H492M156 183H444M195 305H405" stroke="#74b7d2" stroke-width="2" stroke-dasharray="5 5"/></svg>'+[0,1,2].map(i=>'<div class="level">'+[i,5-i].map(k=>'<button data-act="s'+k+'" aria-expanded="'+(stage===k)+'"><b>SWE.'+(k+1)+'</b>'+tr(short[k])+'</button>').join('')+'</div>').join('')
el('desk').innerHTML='<input type="search" id="finder" aria-label="Search" placeholder="'+tr('全站搜索 · 例如 追踪、BP3、HIL、PWM|サイト内検索 · 追跡、BP3、HIL、PWM|Search · traceability, BP3, HIL, PWM')+'"><div id="hits"></div>'+bar(buttons.map((s,k)=>B(s,'v'+k,stage>=0&&view===k)).join(''))+'<div id="storage" role="status"></div>'
el('finder').oninput=search
}
function search(){
let q=el('finder').value.trim().toLowerCase(),a=[]
const add=(v,label,cmd)=>{if(q&&v.toLowerCase().includes(q))a.push(B(esc(label).replaceAll('|',' '),cmd))}
for(let i of stages){let name='SWE.'+(i+1)+' '+D(i)[0];add(name+JSON.stringify([data[i],guide[i],info[i].map(k=>terms[k])]),name,'s'+i);for(let r of rows(i))add(r.id+' '+r.v,r.id+' · '+r.v.slice(0,68),'r'+r.key);add(guide[i].join(' '),G(i)[4],'q'+i)}
terms.forEach((x,i)=>add(x.join(' '),x[0]+' · '+x[jp+1],'t'+i))
document.querySelectorAll('#notes details,#lab,#about,.hero').forEach((x,i)=>add(x.textContent,x.querySelector('summary,h2,h1').textContent,'a'+i))
document.querySelectorAll('#bench .miniNav button').forEach(b=>add(b.textContent,b.textContent,'tool:'+b.dataset.tool))
add('Bus Diagnostics V14 V14.0 CANoe','Bus Diagnostics V14','tool:canoe')
add('Bus Diagnostics V15 V15.0','Bus Diagnostics V15','tool:workbench')
add(journal(),'Ben · '+tr(buttons[4]),'v4')
add(levels()+' CL1 CL2 CL3','CL1–3 · PA','s0')
add(diagram()+coverage()+' UT-01 ST-01','UT-01 / ST-01 · '+tr(buttons[1]),'v1')
add(buttons.join(' ')+' Excel PDF xlsx','Excel / PDF · '+tr(buttons[5]),'v5')
document.querySelectorAll('#portfolio [data-index],#panorama [data-index]').forEach(x=>add(x.textContent,x.dataset.index,'p:'+x.id))
el('hits').innerHTML=a.join('')||(q?tr('无结果|一致なし|No results'):'')
}
function input(label,k,v='',type='text'){return '<label>'+tr(label)+'<input autocomplete="off" type="'+type+'" data-field="'+k+'" value="'+esc(v)+'"></label>'}
function item(r){
let x=record(r)
return '<div class="rowcheck" id="r'+r.key+'"><label><input type="checkbox" data-learn="'+r.key+'" '+(db.learn[r.key]?'checked':'')+'><span><strong>'+r.id+'</strong> · '+tr('已学习|学習済み|Studied')+'<br>'+esc(r.v)+'</span></label><details '+(x.s?'open':'')+'><summary>'+tr('核查记录|確認記録|Evidence log')+' · <b>'+tr(statusList[x.s||0])+'</b></summary><select aria-label="'+r.id+'" data-field="'+r.key+':s">'+statusList.map((s,i)=>'<option value="'+i+'" '+(+x.s===i?'selected':'')+'>'+tr(s)+'</option>').join('')+'</select><div class="inputs">'+fields.map((s,i)=>input(s,r.key+':'+i,x[i],i===3?'date':'text')).join('')+'</div></details></div>'
}
function review(){
let i=stage,s=D(i),g=G(i),a=rows(i).filter(r=>!filter||!valid(r))
return box('现场抽样|現場サンプリング|Sampling','<b>'+g[0]+'</b><p>'+g[2]+'</p>'+g[3]+flow(s.slice(8,11))+B('对照 |対照 |Compare '+'','pair').replace('</button>','SWE.'+(6-i)+'</button>'))+
grid(box('输入|入力|Inputs',s[1]),box('输出|出力|Outputs',s[2]),box('成果物示例|成果物例|Work products',s[3]),box('评审重点|レビュー観点|Review focus',s[4]+'<br>'+s[5]))+
'<details class="box"><summary>'+tr('过程结果与信息项|成果・情報項目|Outcomes & information items')+'</summary><ol>'+g[1].split(/[、,]/).map(x=>'<li>'+x+'</li>').join('')+'</ol>'+info[i].map(k=>term(k)).join('<br>')+'</details>'+
grid(box('加热保护示例|加熱保護例|Illustrative case',s[11]),box('退回补件示例|差戻し例|Request more evidence',audit[i].at(-1)[jp],'warn'))+
box('验收工作台|受入記録|Review log',bar('<select aria-label="Review" id="batch">'+db.runs.map((x,i)=>'<option value="'+i+'" '+(i===db.run?'selected':'')+'>#'+(i+1)+' '+esc(x.m0)+'</option>').join('')+'</select>'+B('新建批次|新規|New review','new')+B('Excel (.xlsx)','excel')+B('PDF / Print','pdf'))+'<div class="inputs">'+meta.map((s,k)=>input(s,'m'+k,run()['m'+k],k===2?'date':'text')).join('')+'</div><p>'+tr('仅在本机浏览器保存。请用脱敏编号，在共享电脑上避免填入敏感信息。导出包含当前批次全部六阶段。|このブラウザー内に保存。匿名 ID を使い共用端末では機密情報を入力しないでください。全工程を出力します。|Local browser only. Use sanitized IDs. Avoid sensitive data on shared devices. Exports include all stages in this review.')+'</p><b id="counts"></b><p>'+tr('符合须填证据，不适用须填理由，否则列入待跟进。BP 是实践抽查，AC 是建议验收条件。学习勾选不参与判定。|適合には証拠、対象外には理由が必要です。未記入は要確認。BP は実践の抽出確認、AC は受入例。学習とは別です。|Met needs evidence and N/A needs a rationale. Otherwise follow up. BP checks sample practices. AC are suggested acceptance criteria. Study ticks are independent.')+'</p>'+B('仅待跟进|要確認のみ|Follow-up only','filter',!!filter)+(a.map(item).join('')||'<p>✓</p>'))+
levels()+'<p><a class="ref" href="https://vda-qmc.de/wp-content/uploads/2023/12/Automotive-SPICE-PAM-v40.pdf#page='+[45,47,49,51,53,56][i]+'">VDA QMC · PAM 4.0 · SWE.'+(i+1)+'</a></p>'
}
function levels(){return '<details class="box"><summary>'+tr('能力等级访谈 · CL1–3|能力水準の質問 · CL1–3|Capability probes · CL1–3')+'</summary>'+tr('CL1 · PA 1.1：请现场重现一个过程结果，并提供工作产品和访谈佐证。<br>CL2 · PA 2.1 / 2.2：谁计划、监控与纠偏？展示职责、里程碑、版本控制及评审闭环。<br>CL3 · PA 3.1 / 3.2：组织标准怎样裁剪并部署？核对裁剪决定、培训、资源和执行数据。<br>达到某级通常要求该级属性 L 或 F、以下各级属性 F。正式评估须综合证据，不能以清单比例代替。|CL1 · PA 1.1：成果を再現し、作業成果物と面談で裏づける。<br>CL2 · PA 2.1 / 2.2：計画、監視、是正、責任、版管理とレビュー完了を確認。<br>CL3 · PA 3.1 / 3.2：組織標準のテーラリング、教育、資源、適用実績を照合。<br>当該水準は L または F、下位は F。チェック率だけで評定しない。|CL1 · PA 1.1: Reproduce an outcome through artifacts and interviews.<br>CL2 · PA 2.1 / 2.2: Show planning, monitoring, corrective actions, ownership, revision control and reviews.<br>CL3 · PA 3.1 / 3.2: Show organizational tailoring, training, resources and deployment evidence.<br>Target attributes need L or F and lower attributes F. Check counts cannot establish a formal rating.')+'</details>'}
let delay=18,unc=1,raw=800,bug=false
function diagram(){
let high=bug?raw>800:raw>=800
return box('双向追踪 · 选择节点|双方向追跡・節点を選択|Traceability · pick a node',[[0,5],[1,4],[2,3]].map(([i,k])=>'<div class="trace">'+[i,k].map(v=>B('SWE.'+(v+1)+' · '+['R-01','A-01','U-01','UT-01','IT-01','ST-01'][v],'s'+v,stage===v)).join(' ↔ ')+'</div>').join('<center>↕</center>')+tr('横向核对验证依据，纵向沿左列检查设计分解，右列比较验证层次。SWE.5 也需要详细设计。|横は検証根拠、左列は設計分解、右列は検証レベルの比較。SWE.5 は詳細設計も参照。|Across: verification basis. Left: design decomposition. Right: verification levels. SWE.5 also uses detailed design.'))+
grid(box('逻辑实验 · UT-01|論理実験 · UT-01|Logic · UT-01',bar([799,800,801].map(x=>B(String(x),'raw'+x,x===raw)).join(''))+B('≥ 800','ge',!bug)+B('&gt; 800','gt',bug)+flow([raw,high?'TRUE':'FALSE',high?'1':'0'])+'<b>'+(high===(raw>=800)?'PASS':'FAIL')+'</b> · '+D(3)[11]),
box('时序实验 · ST-01|時系列 · ST-01|Timing · ST-01','<label>'+tr('响应时间|応答時間|Delay')+' <input type="range" min="8" max="26" value="'+delay+'" id="delay"></label><label>± ms <input type="range" min="0" max="3" value="'+unc+'" id="unc"></label><div id="waveform">'+timing()+'</div>'+tr('示例规则：上界 ≤ 20 ms 符合，下界 > 20 ms 超时，其余待确认。|例：上限 ≤ 20 ms は適合、下限 > 20 ms は超過、他は要確認。|Example rule: upper bound ≤20 ms passes, lower bound >20 ms fails, otherwise investigate.')))+coverage()}
function timing(){let x=78+delay*10;return '<svg viewBox="0 0 390 162" width="100%" fill="#bfe3ff" font-size="14"><path d="M78 20V140M278 20V140" stroke="#ffc879" stroke-dasharray="4"/><rect x="'+(x-unc*10)+'" width="'+(unc*20)+'" y="83" height="49" fill="#ffc87944"/><path stroke="#51e6df" fill="none" stroke-width="2" d="M64 56H78V33H375M64 96H'+x+'V119H375"/><text x="4" y="46">80 °C</text><text x="4" y="110">Req</text><text x="70" y="155">0</text><text x="255" y="155">20 ms</text><text x="92" y="78">'+delay+' ± '+unc+' ms</text></svg><b>'+(delay+unc<=20?'PASS':delay-unc>20?'FAIL':tr('待确认|要確認|Uncertain'))+' · '+(delay-unc)+'–'+(delay+unc)+' ms</b><br>'}
const correct=[1,0,1,0,0,1],choices=['可用请求归零证明断电|要求ゼロで遮断を証明|Use request only','查最坏任务相位|最悪位相を調べる|Inspect worst phase','按数值直接比较|そのまま比較|Compare directly','补测 800|800 を追加|Add 800','保留缺口并实测|未確認として実測|Retest real receiver','按均值通过|平均値で合格|Accept the mean'],others=['分配各段延迟|区間ごとに配分|Allocate latency','只看平均负载|平均負荷のみ|Use mean load','核实无效值策略|無効値方針を確認|Check invalid handling','覆盖率足够|網羅率で十分|Coverage suffices','直接签收|承認する|Accept integration','上界超限，补证|上限超過で追加確認|Request better evidence']
function quiz(){let i=question,g=G(i),v=db.answers[i];return box('模拟访谈 · 不作正式评级|模擬面談・正式評定外|Practice only',bar(stages.map(k=>B('SWE.'+(k+1),'q'+k,k===i)).join(''))+'<h3>'+g[4]+'</h3>'+bar([choices,others].map((x,k)=>B(x[i],'ans'+k,k===v)).join(''))+(v==null?'':'<p>'+(v===correct[i]?'✓ ':'✗ ')+g[5]+'</p>')+bar(B('查依据|根拠|Evidence','s'+i)+B('下一题|次へ|Next','q'+((i+1)%6))))}
function journal(){return box('Ben · '+tr('从一张截图追到可复现的证据|画面から再現可能な証拠へ|From screenshot to reproducible evidence'),tr('看到 HIL 曲线，我会先遮住 PASS 字样，试着独立重算。哪条线是有效采样？哪条线是软件请求？若拿到的只有继电器反馈，测到的其实是另一段延时。|HIL 波形の PASS を隠して再計算します。有効サンプルとソフト要求はどの信号か。リレーの応答しかなければ、測った区間が違います。|I hide the PASS label and recompute from the HIL trace. Which signal marks a valid sample? Which is the software request? Relay feedback alone measures a different interval.')+'<p>'+tr('再让另一位工程师根据记录重跑。若他还需要询问标定版本或触发条件，就把这些信息补到记录里。|別の担当者に再実施を依頼し、適合版やトリガを聞き直した箇所を記録に戻します。|Have a colleague replay it. If they must ask which calibration or trigger was used, add that information to the record.')+'</p>'+B('ST-01','v1'))+bar(B('工程手记|記事一覧|More notes','a0'))+box('2026-12-24 · '+tr('更新历史|更新履歴|Change log'),tr('v4 · AI 使用全景与证据周志|v4 · AI 活用記録と週報|v4 · AI panorama and weekly notes')+'<br>'+tr('v3 · 职业旅程、工程案例、作品与 AI 成长记录|v3 · 経歴、実践事例、制作物と AI の記録|v3 · Career, case studies, work and AI journal')+'<br>'+tr('v2 · 三语、现场记录、时序实验与导出<br>v1 · GitHub Pages、汽车首页、V 模型和 PWM|v2 · 3言語、現場記録、時系列実験と出力<br>v1 · GitHub Pages、車両トップ、V モデル、PWM|v2 · Three languages, review records, timing and export<br>v1 · GitHub Pages, wireframe car, V-model and PWM'))}
function render(scroll=false){
nav();let p=el('panel');p.hidden=stage<0
p.innerHTML=stage<0?'':bar('<h2>'+(view?tr(buttons[view]):'SWE.'+(stage+1)+' · '+D(stage)[0])+'</h2>'+B('收起|閉じる|Close','close'))+(view?'':bar(stages.map(k=>B('SWE.'+(k+1),'s'+k,k===stage)).join('')+B('图解|図解|Diagrams','v1')))+[review,diagram,()=>box('ASPICE · '+tr(buttons[2]),terms.map((x,i)=>'<p id="t'+i+'">'+term(i)+'</p>').join('')),quiz,journal,issues][view]()+bar(B('返回 V 模型|V モデルに戻る|Back to map','close'))
count();if(scroll)(stage<0?el('map'):p).scrollIntoView()
}
function updateLocation(hash){
 const dest=new URL(location.href)
 dest.searchParams.set('lang',document.documentElement.lang)
 dest.hash=hash
 try{history.replaceState(null,'',dest.href)}catch{history.replaceState(null,'',hash||'#')}
}
function url(){
 updateLocation(stage<0?'#map':view===1&&location.hash==='#coverage'?'#coverage':'#SWE.'+(stage+1))
}
function action(e){
let c=e.target.closest('[data-act]')?.dataset.act;if(!c)return
let k=+c.slice(1),target='',scroll=true
if(c.startsWith('tool:')){
 const key=c.slice(5)
 if(key==='workbench'){el('busV15').scrollIntoView({block:'center'});el('busV15').focus();return}
 el('bench').querySelector('[data-tool="'+key+'"]').click()
 el('bench').scrollIntoView()
 return
}
if(c.startsWith('p:')){let x=el(c.slice(2));if(x.tagName==='DETAILS')x.open=true;x.scrollIntoView();return}
if(c==='excel'||c==='pdf')return report(c)
if(c==='close'){stage=-1;view=0}
else if(c==='new'){db.runs.push({});db.run=db.runs.length-1;filter=0;save()}
else if(c==='filter'){filter=1-filter;target='counts'}
else if(c==='pair'){stage=5-stage}
else if(c.startsWith('ans')){db.answers[question]=+c.slice(3);save();scroll=false}
else if(c.startsWith('pat')){pattern=+c.slice(3);samples=new Set(pattern===5?['01','11']:[799,801]);scroll=false}
else if(c.startsWith('test')){let v=(pattern===5?['00','01','10','11']:[799,800,801])[+c.slice(4)];if(samples.has(v))samples.delete(v);else samples.add(v);scroll=false}
else if(c.startsWith('raw')){raw=+c.slice(3);scroll=false}
else if(c==='gt'||c==='ge'){bug=c==='gt';scroll=false}
else if(c[0]==='a'){let x=document.querySelectorAll('#notes details,#lab,#about,.hero')[k];if(x.tagName==='DETAILS')x.open=true
 if(x.id)updateLocation('#'+x.id)
 x.scrollIntoView();return}
else if(c[0]==='v'){view=k;filter=0;stage=Math.max(0,stage);if(k===3)question=stage}
else if(c[0]==='s'){stage=k;view=0;filter=0}
else if(c[0]==='q'){question=stage=k;view=3}
else if(c[0]==='r'){stage=+c[1];view=0;target=c;filter=0}
else if(c[0]==='t'){view=2;stage=Math.max(stage,0);target=c}
url();render(scroll);if(target){if(target.startsWith('r'))el(target).querySelector('details').open=true;el(target)?.scrollIntoView()}
}
for(let id of ['desk','panel','vm'])el(id).onclick=action
el('panel').oninput=e=>{
let x=e.target,f=x.dataset.field
if(x.id==='delay'||x.id==='unc'){delay=+el('delay').value;unc=+el('unc').value;el('waveform').innerHTML=timing();return}
if(x.id==='batch'){db.run=+x.value;save();render();return}
if(x.dataset.learn)db.learn[x.dataset.learn]=x.checked
else if(f){let [r,k]=f.split(':');if(k){(run()[r]??={})[k]=x.value;if(k==='s')x.closest('details').querySelector('b').textContent=tr(statusList[x.value])}else {run()[r]=x.value;if(r==='m0')el('batch').selectedOptions[0].textContent='#'+(db.run+1)+' '+x.value}}
else return
save();count()
}
document.addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){e.preventDefault();if(document.body.classList.contains('reading'))el('focusAI').click();el('finder').focus()}})
el('lang').addEventListener('click',()=>{updateLocation(location.hash);render()})
function route(){let m=location.hash.match(/^#SWE\.([1-6])$/);if(m){stage=+m[1]-1;view=0;filter=0}
 else if(location.hash==='#coverage'){stage=3;view=1}
 render(!!m)}
window.addEventListener('hashchange',route)
function issues(){
const a=all().filter(r=>!valid(r)),groups=[a.filter(r=>+record(r).s>0),a.filter(r=>!+record(r).s)]
return box('现场收口|終了時の確認|Close-out',tr('抽样建议：先锁定发布基线，抽一条有变更的需求、一条异常路径和一次失败复测。请受访者现场打开原件。存在矛盾时扩大抽样，按项目约定决定是否放行。|リリース版を固定し、変更要求、異常経路、不合格の再試験を各一件抽出。原本を開き、矛盾があれば範囲を広げ、合意基準で判断します。|Freeze the release. Sample a change, an exception path and a failed test with a rerun. Ask for originals. Expand sampling on contradictions. Apply agreed release criteria.')+bar(B('Excel (.xlsx)','excel')+B('PDF / Print','pdf')))+groups.map((g,i)=>'<details class="box" '+(!i?'open':'')+'><summary>'+tr(i?'待核对|未確認|Pending':'需补证或整改|補足・是正|Evidence gaps & actions')+' · '+g.length+'</summary>'+g.map(r=>{let x=record(r);return '<div class="rowcheck">'+B(r.id+' · '+statusList[x.s||0].split('|')[jp],'r'+r.key)+'<p>'+esc(r.v)+'</p>'+[1,2,3,4].map(k=>esc(tr(fields[k]))+' · '+esc(x[k]||'—')).join('<br>')+'</div>'}).join('')+'</details>').join('')
}
let pattern=0,samples=new Set([799,801])
const patterns=['if','if / else','if / else if','if / else if / else','switch','MC/DC']
function coverage(){
 let multi=pattern>=2&&pattern<=3,sw=pattern===4,mc=pattern===5,vs=mc?['00','01','10','11']:[799,800,801]
 let stmts=mc?['stop()']:sw?['low()','equal()','high()']:multi?['high()','equal()',...(pattern===3?['low()']:[])]:['high()',...(pattern===1?['other()']:[])]
 let paths=mc?['T','F']:sw?['799','800','default']:multi?['D1:T','D1:F','D2:T','D2:F']:['D1:T','D1:F']
 let covered=new Set(),hit=new Set()
 for(let x of samples){
 if(mc){covered.add(x==='11'?0:1);if(x==='11')hit.add(0)}
 else if(sw){covered.add(x-799);hit.add(x-799)}
 else if(x>800){covered.add(0);hit.add(0)}
 else{covered.add(1);if(pattern===1)hit.add(1);if(multi){covered.add(x===800?2:3);if(x===800)hit.add(1);else if(pattern===3)hit.add(2)}}
 }
 let code=mc?'if (A && B) stop();':sw?'switch (x) {\n case 799: low(); break;\n case 800: equal(); break;\n default: high();\n}':'if (x > 800) high();'+['','\nelse other();','\nelse if (x == 800) equal();','\nelse if (x == 800) equal();\nelse low();'][pattern]
 let show=(name,list,set)=>'<p><strong>'+name+' · '+set.size+'/'+list.length+' · '+Math.round(1000*set.size/list.length)/10+'%</strong><br>'+list.map((x,i)=>'<span style="color:'+(set.has(i)?'#51e6df':'#ffc879')+'">'+(set.has(i)?'✓ ':'× ')+x+'</span>').join('　')+'</p>'
 return box('SWE.4 · 覆盖率实验室|SWE.4 · 網羅率実験室|SWE.4 · Coverage lab',bar(patterns.map((v,i)=>B(v,'pat'+i,pattern===i)).join(''))+'<pre style="white-space:pre-wrap">'+esc(code)+'</pre>'+tr('选择一组测试输入|テスト入力を選択|Toggle test inputs')+bar(vs.map((x,i)=>B((mc?'AB = ':'x = ')+x,'test'+i,samples.has(x))).join(''))+show('C0',stmts,hit)+show('C1',paths,covered)+(mc?show('MC/DC',['A: 01 ↔ 11','B: 10 ↔ 11'],new Set([0,1].filter(i=>samples.has('11')&&samples.has(i?'10':'01')))):'')+tr('教学口径：C0 只数动作调用，C1 按判定真/假或 switch 出口计，未写 else 仍有假路径。MC/DC 用输入对展示独立影响。实际验收核对插桩工具对短路、break 和隐含分支的计数规则。|例示用。C0 は動作呼出し、C1 は判定の真偽または switch 出口を数える。else がなくても偽経路はある。MC/DC は入力対で独立影響を示す。実際は短絡、break、暗黙経路のツール定義を確認する。|Illustration: C0 counts action calls only. C1 counts decision outcomes or switch exits. An omitted else still has a false path. MC/DC uses input pairs to show independent effects. Verify tool rules for short-circuiting, break and implicit branches.'))
}

route()
