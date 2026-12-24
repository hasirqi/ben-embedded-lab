;(()=>{
const root=el('panorama'),T=tr
const split=s=>s.split('\n').map(r=>r.split('~'))
const ledger=split(`实现了|形にした|Made~让想法有一个可以修改的版本。|考えを修正できる形に。|Give an idea a first draft.~从一张汽车线框图出发，我把散落在聊天里的学习问题做成了这个网站。|車の図から始めて、対話に散らばる疑問をこのサイトにまとめました。|Starting with the wireframe car, I turned scattered questions into this site.
成功了|確かめた|Verified~缩短提出问题和看到结果之间的距离。|問いから結果までを短く。|Shorten the feedback loop.~把比较符切换成 >，再输入 800，亲眼看见一个边界错误。|比較を > に変え 800 を入れると境界の誤りが見えます。|Switch the comparison to > and test 800 to see a boundary defect.
浪费了|やり直した|Reworked~漂亮的周报也可能没有回答问题。|整った週報でも問いが残る。|A tidy report can miss the point.~第一版只列了每周做过的事。我仍看不清半年后能独立做什么，于是把周志与长期账户分开。|最初は作業の羅列でした。成長を追うため週報と長期記録を分けました。|A list of tasks did not tell me what I could do independently. I separated weekly evidence from long-term records.
获得了|身に付けた|Learned~多一个能质疑结论的视角。|結論を疑うもう一つの視点。|A second perspective.~我会先写下判据，再让另一个角色独立复核，最后回到原始证据。|先に基準を決め、別の役割で独立確認し、一次資料に戻ります。|Set criteria first, ask for an independent check, then return to the primary evidence.`)
const worlds=split(`创造者|作り手|Creator~把控制逻辑变成能动手试的网页。|制御ロジックを試せるページにする。|Build a page where people can try control logic.
跨界者|分野を越える|Explorer~从嵌入式 C 跨到网页开发，先试一条完整的小路径。|組込み C からウェブへ、小さな流れを通してみる。|Cross from embedded C into web development with one small end-to-end experiment.
放大者|広げる人|Multiplier~一次评审问题可以变成文章、实验和多语言教材。|一つの疑問を記事、実験、多言語教材にする。|One review question can become an article, a lab and multilingual teaching material.`)
const accounts=split(`我的数字画像|私の輪郭|Personal profile~工程师、协调者、学习者和创作者。|技術者、調整役、学習者、作り手。|Engineer, coordinator, learner and maker.~把技能和可以亲手操作的作品放在一起。|スキルに触れる作品を添える。|Pair skills with things people can try.~哪种角色最值得我投入下一年？|来年はどの役割に力を注ぐか。|Which role deserves more time next year?
能力成长地图|成長マップ|Skills~从配置迁移分析到单元验证、Linux 与 CAN 练习。|構成移行の検討から単体検証、Linux と CAN の練習へ。|From migration analysis to unit verification, Linux and CAN practice.~我开始要求自己能解释每一步的依据。|手順ごとの根拠を説明するようになりました。|I started explaining the reason behind each step.~能否换一台机器从零复现？|別の環境で再現できるか。|Can I reproduce it on another machine?
项目与作品档案|作品の記録|Projects~英语学习卡、测试练习、多角色协作原型和工程网站。|英語カード、検証演習、協働の試作と技術サイト。|Language cards, test exercises, agent prototypes and the portfolio.~把想法推进到读者可直接操作的实验。|読者が操作できる実験へ。|Ideas became working demonstrations.~哪些作品有人再次使用？|繰り返し使われた作品は何か。|Which projects get used twice?
数字资产库|デジタル資産|Reusable assets~复核模板、学习卡、通信演示、环境迁移排查步骤。|点検表、学習カード、通信デモ、環境移行の調査手順。|Review templates, cards, bus demos and portability checklists.~开始用版本记录保存作品。|版を付けて保存するようになりました。|I now keep versioned work.~离开原工具后还能打开吗？|元のツールなしで開けるか。|Can I open it outside the original tool?
判断与方法论|判断の原則|Judgment~原始证据优先。估算要写条件，独立复核要锁定版本。|一次資料を優先し、見積りの条件と確認対象の版を固定。|Prefer primary evidence. State assumptions and pin versions.~让 AI 主动找反例。|AI に反例を探してもらう。|Ask AI for counterexamples.~哪项假设一变就必须重算？|どの仮定が変わると再計算か。|What change forces a recalculation?
成功与浪费账本|成功と手戻り|Wins and waste~独立复核找出遗漏，重复编排也会消耗时间。|独立確認で漏れが見つかる一方、調整にも時間がかかります。|Review caught omissions, but coordination has a cost.~把返工原因和成果一起记录。|成果と手戻りの原因を一緒に記録。|Record rework alongside results.~能否少一次交接？|引継ぎを一回減らせるか。|Can I remove one handoff?
财富与机会变化|価値と機会|Value and opportunity~时间、能力、可复用作品和选择。|時間、能力、再利用できる作品、選択肢。|Time, skills, reusable work and options.~可复用的模板让我有第二种起点。|テンプレートが別の出発点になりました。|A template gives me another starting point.~哪些节省能实际测量？|何を実測できるか。|Which savings can I measure?
AI 与我的关系|AI との関係|My relationship with AI~问答案、做成果、建系统、记录自己。|質問、制作、仕組み、自己記録。|Answers, deliverables, systems and reflection.~我更常追问“怎么验证”。|検証方法を問う機会が増えました。|I ask how to verify more often.~哪些判断一定要自己做？|どの判断を自分で行うか。|Which judgments stay with me?
人生时间线|歩み|Timeline~2026 年 10 月启动成长档案，尝试周报与多角色协作。|2026 年 10 月に記録を始め、週報と協働を試行。|In October 2026 I started the archive and tested weekly reviews and agent roles.~12 月将技术作品和个人记录整合。|12 月に作品と記録を統合。|In December I brought my work and journal together.~哪件事改变了我做事的顺序？|何が作業順を変えたか。|What changed how I work?
未完成的问题|残る問い|Open questions~怎样导入历史而不制造另一堆信息？|履歴を増やすだけにしない方法は？|How do I avoid creating another pile of information?~只公开可以说明变化的记录。|変化が分かる内容だけを公開。|Publish entries that show change.~哪些经验能成为一门课或一个小产品？|どの経験を教材や製品にできるか。|Which lessons could become a course or a small product?`)
const roles=split(`空白页终结器|初稿づくり|First draft~网站原型、分析初稿、学习卡。先有可修改的东西。|サイト試作、分析案、学習カード。まず修正可能に。|A site prototype, analysis draft or flashcard gives me something to edit.
对话式陪练|対話の相手|Practice partner~在模拟访谈里反复追问依据。|模擬面談で根拠を繰り返し問う。|Practice an interview and ask for evidence.
认知脚手架|思考の足場|Thinking aid~把迁移问题拆成环境、配置与行为。|移行を環境、設定、動作に分ける。|Separate environment, configuration and behavior.
表达变速箱|表現の切替|Translation desk~用中日英三种语言解释同一个实验。|同じ実験を三言語で説明する。|Explain the same experiment in three languages.
低成本试错场|小さな実験|Prototype bench~用周报初稿发现真正想追踪的变化。|週報の試作から追いたい変化を知る。|A trial weekly report revealed what I wanted to track.
个人能力 API|手順の再利用|Reusable routines~把一次有效的检查写成下一次可用的模板。|役立った確認を次回のひな形にする。|Turn one useful check into a reusable template.`)
const labels=['总览|概要|Overview','价值账本|価値の記録|Ledger','新世界|新しい世界|New worlds','四种财富|四つの価値|Value','证据周志|週の記録|Weekly notes','数字的我|自分の記録|Digital self','AI 的角色|AI の役割|AI roles','下一步|次の一歩|Next']
const ids=['overview','ledger','worlds','wealth','weekly','archive','roles','next']
const topics=['家庭、生活与健康|家庭・暮らし・健康|Daily life and health','汽车电子与工程|車載電子・工学|Automotive engineering','AI、Agent 与自动化|AI・エージェント・自動化|AI and automation','学习、语言与表达|学習・言語・表現|Learning and language','职业、组织与管理|仕事・組織・管理|Career and management','编程、网站与数字产品|開発・ウェブ・製品|Software and web','财务、投资与机会|資産・投資・機会|Finance and opportunities','创作、设计与媒体|創作・デザイン・メディア|Creative work','其他与待分类|その他・未分類|Other and unclassified']
const metrics=['对话复盘|対話|Chats reviewed','智能体项目|エージェント案件|Agent projects','成长主题|テーマ|Themes','可复用资产|再利用資産|Assets']
const W=['聊了什么|問い|Question','做了什么|実践|Work','留下的证据|根拠|Evidence','反思|振り返り|Reflection','下一步|次の一歩|Next']
let weeks=[],failed=false
const lang=()=>['zh','ja','en'][jp],line=(h,p)=>'<div><b>'+T(h)+'</b><p>'+esc(T(p))+'</p></div>',cards=(a)=>'<div class="pcards">'+a.map(([h,p])=>line(h,p)).join('')+'</div>'
function part(k,body){return '<section id="'+ids[k]+'" data-index="'+T(labels[k])+'"><h3>'+T(labels[k])+'</h3>'+body+'</section>'}
const bars=(v,n)=>v.map((x,i)=>'<div class="measure"><span>'+T(String(n[i]))+'</span><i style="width:'+100*x/Math.max(...v)+'%"></i><b>'+x+'</b></div>').join('')
const weekLink=w=>'<a href="#week-'+w.date+'">'+w.date+' · '+esc(w[lang()][0])+'</a>'
function draw(){
const opened=[...root.querySelectorAll('details[open]')].map(x=>x.id),draft=root.querySelector('textarea')?.value
root.innerHTML='<div class="pnav">'+ids.map((id,i)=>'<a href="#'+id+'">'+T(labels[i])+'</a>').join('')+'<button id="focusAI" aria-pressed="'+document.body.classList.contains('reading')+'">'+T('专注模式|集中表示|Focus')+'</button></div>'+
part(0,'<small>BEN / PERSONAL AI FIELD NOTES</small><h2>'+T('我与 AI 之间，究竟发生了什么？|AI と私の間で、何が変わったのか。|What changed between AI and me?')+'</h2><p>'+T('从第一次把想法写出来，到反过来检查 AI 的判断，我想知道自己在哪一步开始能独立完成更多事情。|初稿を作るところから AI の判断を点検するところまで、自分でできることがいつ増えたのかをたどります。|From making a first draft to checking an AI suggestion, I want to see when I learned to do more on my own.')+'</p>'+(weeks.length?'<div class="latest">'+T('最新记录|最新の記録|Latest')+' · '+weekLink(weeks[0])+'</div>':''))+
part(1,'<div class="pbooks">'+ledger.map(([h,p,q],i)=>'<details id="book'+i+'"><summary>'+T(h)+'</summary><b>'+T(p)+'</b><p>'+T(q)+'</p></details>').join('')+'</div>')+
part(2,cards(worlds))+
part(3,'<div class="values">'+['时间 · 更短的路径|時間・短い道筋|Time · shorter paths','能力 · 更宽的边界|能力・広がる範囲|Skills · broader range','资产 · 能重用的作品|資産・使える作品|Assets · reusable work','选择 · 多一次尝试|選択・次の試行|Options · another try'].map(x=>'<b>'+T(x)+'</b>').join('')+'</div><p>'+T('这是我观察价值的四个角度，没有折算成收入或节省工时。|価値を見る四つの視点で、収入や削減時間には換算していません。|These are lenses for reflection. I have not measured income or hours saved.')+'</p>')+
part(4,'<p>'+T('精选公开记录，日期表示实际覆盖区间。未记录的周留空，十月数字沿用原档案的复盘口径。|公開用の抜粋。日付は対象期間です。空白週の補完はせず、10 月は当時の集計を使います。|Selected public entries show the periods covered. Gaps are left open. October counts use the original review method.')+'</p>'+(failed?'<button id="retryAI">'+T('重新加载周志|再読込|Retry loading notes')+'</button>':weeks.map((w,i)=>'<details id="week-'+w.date+'" '+(!i?'open':'')+'><summary><time>'+w.start+' – '+w.date+'</time>'+esc(w[lang()][0])+'</summary>'+(w.counts?'<div class="stats">'+metrics.map((m,k)=>'<span>'+T(m)+' '+w.counts[k]+'</span>').join('')+'</div>':'')+W.map((h,k)=>'<p><b>'+T(h)+'</b>　'+esc(w[lang()][k+1])+'</p>').join('')+'<div class="tags">'+w.accounts.map(k=>'<a href="#acct'+k+'">'+T(accounts[k-1][0])+'</a>').join('')+'</div></details>').join('')))+
part(5,'<small>2022.12 — 2026.10</small><h4>'+T('历史导入快照|履歴の集計時点|Archive snapshot')+'</h4><div class="pcards">'+[['1,952','唯一对话|会話|Unique conversations'],['27,712','有效消息|有効メッセージ|Messages'],['20','数据分片|分割ファイル|Data files']].map(([x,y])=>'<div><strong>'+x+'</strong>'+T(y)+'</div>').join('')+'</div><p>'+T('原站首次导入时的汇总，包含 540 个待人工复核的对话。分类由规则初筛，新增周志不计入历史总量。|初回集計で 540 件は要確認。分類は機械的な候補です。新しい週報は含みません。|The initial import flagged 540 conversations for review. Topic labels are provisional. Later notes do not increase these counts.')+'</p><div class="chartpair"><div>'+bars([76,965,598,85,228],[2022,2023,2024,2025,2026])+'</div><div>'+bars([481,222,205,167,161,142,73,47,454],topics)+'</div></div><h4>'+T('十个长期账户|十の長期記録|Ten long-term records')+'</h4>'+accounts.map(([h,p,q,r],i)=>'<details id="acct'+(i+1)+'"><summary>'+T(h)+'</summary>'+line('基线|出発点|Baseline',p)+line('变化|変化|Change',q)+line('待探索|未解決|Open question',r)+(weeks.find(w=>w.accounts.includes(i+1))?'<p><b>'+T('最近证据|直近の根拠|Latest evidence')+'</b>　'+esc(weeks.find(w=>w.accounts.includes(i+1))[lang()][3])+'</p>':'')+'<div class="tags">'+weeks.filter(w=>w.accounts.includes(i+1)).map(weekLink).join('')+'</div></details>').join(''))+
part(6,cards(roles))+
part(7,'<label for="wish">'+T('如果尝试的成本更低，我会认真对待哪个愿望？|挑戦の負担が減ったら、どんな願いに向き合うか。|If trying cost less, which wish would I take seriously?')+'</label><textarea maxlength="1000" id="wish" rows="3"></textarea><button id="saveWish">'+T('保存想法|保存|Save idea')+'</button> <span role="status" id="wishState">'+T('仅保存在当前浏览器，不会发布。|このブラウザー内のみ。非公開。|Only in this browser. Never published.')+'</span>')
const keeper=document.createElement('div');keeper.id='portable';el('weekly').append(keeper);window.portableMenu?.()
const wish=el('wish');wish.value=draft??read('benIdea','')
el('saveWish').onclick=()=>{try{localStorage.setItem('benIdea',JSON.stringify(wish.value));el('wishState').textContent=T('已保存在本机|保存済み|Saved locally')}catch{el('wishState').textContent=T('浏览器未允许保存|保存不可|Storage unavailable')}}
el('focusAI').onclick=()=>{const on=document.body.classList.toggle('reading');el('focusAI').setAttribute('aria-pressed',on);root.scrollIntoView()}
if(failed)el('retryAI').onclick=loadWeeks
opened.forEach(k=>el(k)?.setAttribute('open',''))
}
function jump(){let x=el(location.hash.slice(1));if(!x||!root.contains(x)){document.body.classList.remove('reading');return;}if(x.tagName==='DETAILS')x.open=true;x.scrollIntoView()}
root.onclick=e=>{const a=e.target.closest('a');if(a?.hash&&a.hash===location.hash)jump()}
window.addEventListener('hashchange',jump)
async function loadWeeks(){
try{
 const r=window.offlineWeeks?{ok:true,json:()=>window.offlineWeeks}:await fetch('./ai-weeks.json',{cache:'no-cache'});if(!r.ok)throw Error()
 const rows=await r.json(),date=x=>/^\d{4}-\d\d-\d\d$/.test(x)
 if(!Array.isArray(rows))throw Error()
 weeks=rows.filter(w=>date(w?.date)&&date(w.start)&&Array.isArray(w.accounts)&&w.accounts.every(i=>Number.isInteger(i)&&i>0&&i<11)&&['zh','ja','en'].every(k=>Array.isArray(w[k])&&w[k].length===6&&w[k].every(x=>typeof x==='string'))&&(!w.counts||Array.isArray(w.counts)&&w.counts.length===4&&w.counts.every(Number.isInteger))).sort((a,b)=>b.date.localeCompare(a.date))
 if(!weeks.length)throw Error();failed=false
}catch{failed=true}
draw();jump()
}
el('lang').addEventListener('click',draw);draw();loadWeeks()
})()
