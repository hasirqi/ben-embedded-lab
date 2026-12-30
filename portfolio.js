// Public, generalized accounts only. The linked journal retains its own access controls.
;(()=>{
const historyRows=[
['2005','来到日本|来日|Moving to Japan','从内蒙古来到日本，先学日语，后来读完专门学校和研究生阶段的课程。|内モンゴルから来日。日本語学校、専門学校を経て、大学院で学びました。|I came to Japan from Inner Mongolia. Language school came first, followed by technical studies and graduate school.'],
['2015','打印设备|プリンター開発|Printing equipment','从打印设备的嵌入式开发起步。读代码时，我开始习惯把每一步处理和机器实际做出的动作对应起来。|プリンターの組込み開発から出発しました。コードを読むとき、処理の一つひとつを機械の動きと結び付けるようになりました。|I started in embedded development for printing equipment. I learned to read a routine alongside the physical movement it was meant to produce.'],
['2020','汽车仪表|車載メーター|Automotive instruments','转入汽车仪表软件开发。工作对象变成了车上的信号，以及这些信号最终如何呈现在驾驶员面前。|車載メーターのソフトウェア開発へ。車両から届く信号と、ドライバーが目にする表示を扱うようになりました。|I moved into automotive instrument software, working with vehicle signals and the information a driver sees.'],
['2022.07','车载热管理|車両熱マネジメント|Vehicle thermal control','开始开发车载水加热器软件。从客户需求梳理到详细设计，我也参与部分代码实现、测试评审和中日团队的流程支持。|車載温水ヒーターの開発を開始。顧客要求の整理から詳細設計、一部の実装、テストレビュー、日中チームのプロセス支援に携わっています。|I began working on vehicle coolant heater software. My work covers requirements and detailed design, selected implementation tasks, test reviews and process support across teams in Japan and China.']]
const cases=[
['LIN · CANoe','协议版本变了，怎样证明节点仍按预期响应？|LIN の版が変わっても、期待した応答をどう確かめるか|What still works after a LIN version change?',
'我参与过 LIN 协议版本适配和一致性测试，逐项比对既有配置、接口要求和生成代码。|LIN のバージョン対応と適合性試験に携わり、既存設定、インターフェース要求、生成コードを照合しました。|I worked on LIN version adaptation and conformance testing, comparing the existing configuration with interface requirements and generated code.',
'遇到“无响应”，我会先找一帧已知能正常响应的报文。只改变一个字段，再恢复原帧。把三段总线记录排在一起，才看得出节点忽略了异常输入，还是试验环境本身没在工作。|無応答を調べるときは、応答する既知のフレームから始め、一項目だけ変えて元に戻します。三つのログを並べ、異常入力を無視したのか、試験環境に問題があるのかを切り分けます。|I start with a frame known to work, change a single field, then restore the original. Comparing all three traces helps separate rejection of a malformed input from a problem with the setup.',
'正常帧 / 异常帧 / 恢复|正常 / 異常 / 復帰|Control / Fault / Restore','LIN 手记|LIN ノート|LIN notes','note1'],
['PWM · ADC','关断之后，为什么还要看电流？|オフ後の電流をなぜ見るのか|Why read current after switch-off?',
'我研究过加热器电流监测、低温补偿和 PWM 与 ADC 的采样关系。|ヒーター電流監視、低温補正、PWM と ADC のサンプリングの関係を調べました。|I investigated heater current monitoring, low-temperature compensation and the relationship between PWM and ADC sampling.',
'一次偏高的读数让我先问三个时间点：开关何时切换、ADC 何时采样、软件何时读到结果。拿转换完成时刻当采样时刻，会把一个正常的读数放错位置。|高い値を見たら、切替時刻、ADC の取得時刻、ソフトが結果を読む時刻を分けます。変換完了を取得時刻と見なすと、正常な値でも波形上の位置がずれます。|I separate the switching edge, the ADC acquisition instant and the time software reads the result. Substituting conversion completion for acquisition can put a valid reading on the wrong side of an edge.',
'开关 / 采样 / 读取|切替 / 取得 / 読出し|Switch / Sample / Read','试调采样点|取得点を動かす|Move the sample','lab'],
['Embedded C · SWE.4','分支全覆盖，还会漏掉什么？|分岐を網羅しても何を見落とすか|What can full branch coverage miss?',
'在单元测试评审中，我关心覆盖报告能否解释每条路径，也会回到需求核对边界。|単体テストのレビューでは、網羅報告から各経路を説明できるかを確認し、要求に戻って境界を照合します。|In unit test reviews I check which paths a report accounts for, then return to the requirement to verify its boundary.',
'假设阈值是 800。用 799 和 801 测试，> 与 ≥ 都能覆盖真假两个结果。加入 800，才能发现等号写错了。这个例子也成为了网站上的一个小实验。|閾値が 800 なら、799 と 801 で > と ≥ のどちらも真偽を通ります。800 を加えると等号の誤りが見えます。この例をサイトの実験にしました。|With a threshold of 800, both comparisons cover true and false at 799 and 801. Adding 800 exposes the difference between > and ≥. I turned this example into a small experiment here.',
'边界下 / 等于 / 边界上|未満 / 一致 / 超過|Below / Equal / Above','试验边界条件|境界を試す|Test the boundary','coverage']]
const ai=[
['读懂代码|コードを読む|Reading code','最初我把一段看不懂的 C 代码交给 AI，让它把每一次位运算写成二进制。现在我会先算一遍，再看解释在哪里与我的推导不同。|最初は C のビット演算を AI に一段ずつ二進数で示してもらいました。今は自分で計算し、説明と食い違う箇所を探します。|I started by asking AI to write out each bit operation in binary. Now I work it out first, then compare our reasoning.'],
['画出系统|構造を描く|Mapping a system','我尝试让 AI 先整理入口函数和中断，再画出数据流。图里最值得追问的是每一条连线：哪段代码写入，哪段代码读取？|入口と割込みを整理してからデータフローを描かせました。線ごとに、どこで書いてどこで読むのかを確かめます。|I tried mapping entry points and interrupts before drawing data flow. Each line on the diagram raises two questions. Who writes this value? Who reads it?'],
['让 AI 相互复核|AI 同士で照合する|Comparing agents','我正在试验让不同的 AI 分别整理需求、设计和测试草案。上下文太长时，结论会漂移。现在我把任务拆小，要求每个结论附上能重新核查的依据。|要求・設計・試験の草案を別々の AI に任せる実験をしています。文脈が長いと結論がぶれるため、課題を分け、確認できる根拠を求めています。|I experiment with separate agents for requirements, design and draft tests. Long conversations can shift conclusions. I break the task into smaller parts and ask for evidence I can check myself.']]
const habits=[
['Automotive SPICE','一年学习目标|1 年間の学習目標|One-year goal','为 intacs Provisional Assessor 资格做准备。通过模拟访谈，练习从一条需求追到设计、代码和验证证据。|intacs Provisional Assessor を目指して学習中です。模擬面談で要求から設計、実装、検証の証拠までを追います。|I’m preparing for the intacs Provisional Assessor qualification by tracing a requirement through design, implementation and verification in practice interviews.'],
['Embedded C','持续练习|継続中|Ongoing practice','沿着一个变量读代码，标记写入点、中断边界和读取顺序，再用测试输入验证推断。|変数を一つ選び、書込み、割込み境界、読出し順を追って、入力例で仮説を検証します。|I follow a single variable through writes, interrupt boundaries and reads, then test my interpretation with concrete inputs.'],
['Golf','挑战 120 杆|120 打を目指して|Working toward 120','练球时我给自己留的一句提醒是“握松一点”。比起再多打几码，我更想稳稳地把下一球打直。|練習中の合言葉は「少し握りを緩める」。数ヤード伸ばすより、次の一球を安定してまっすぐ打ちたいです。|My practice reminder is “loosen the grip.” I’m more interested in repeating a straight shot than squeezing out a few extra yards.']]
const link=(id,s)=>'<a href="#'+id+'">'+tr(s)+'</a>',tag=(s)=>'<small>'+s+'</small>',block=(id,en,h,body)=>'<section id="'+id+'" data-index="'+tr(h)+'">'+tag(en)+'<h2>'+tr(h)+'</h2>'+body+'</section>'
const chart=i=>'<svg class="study" aria-hidden="true" viewBox="0 0 300 88"><path stroke="#254459" d="M0 22H300M0 44H300M0 66H300M50 0V88M150 0V88M250 0V88"/>'+[
'<path d="M8 26H23V60H40V26H55V60H68V26H97M109 26H124V60H142V26H188M206 26H221V60H238V26H253V60H266V26H292"/><path stroke="#ffbd76" stroke-dasharray="4" d="M150 60H189"/>',
'<path d="M6 64H20V22H100V64H155V22H235V64H294"/><path stroke="#ffbd76" stroke-dasharray="4" d="M120 4V84M255 4V84"/><g fill="#ffbd76"><circle cx="120" cy="64" r="5"/><circle cx="255" cy="64" r="5"/></g>',
'<path d="M8 64H150V22H292"/><path stroke="#ffbd76" stroke-dasharray="4" d="M8 72H250V30H292"/><circle cx="150" cy="22" r="6" fill="#51e6df"/><circle cx="150" cy="72" r="6" stroke="#ffbd76"/>'][i]+'</svg>'
const root=el('portfolio')
const kit=[
[1,'PlantText','把一段 if/else 写成 PlantUML 活动图，逐条核对返回路径。|if/else を PlantUML のアクティビティ図にして戻り経路を確認。|Sketch an if/else in PlantUML and check each return path.'],
[1,'PlantUML','用本地渲染生成时序图，图源和设计文档一起提交。|シーケンス図をローカルで生成し、設計書と一緒に管理。|Render sequence diagrams locally and version the source with the design.'],
[1,'Mermaid Live','画出状态迁移，检查故障恢复后回到哪个状态。|状態遷移図で異常復帰先を確認。|Map state transitions and check where recovery leads.'],
[1,'draw.io','手动画模块边界，给每条接口标上数据方向。|モジュールの境界とデータの向きを明示。|Draw module boundaries and label interface directions.'],
[1,'WaveDrom','把 PWM 边沿和 ADC 采样点放在同一条时间轴上。|PWM のエッジと ADC のサンプリング点を同じ時間軸に。|Align PWM edges and ADC samples on one timeline.'],
[2,'Compiler Explorer','用小段 C 代码对比不同优化等级生成的汇编。|短い C コードで最適化レベル別のアセンブリを比較。|Compare assembly for a C snippet at different optimization levels.'],
[2,'Cppcheck','静态检查 C/C++，从未初始化变量开始排查。|C/C++ の静的解析で未初期化変数を調査。|Check C/C++ for issues such as uninitialized variables.'],
[3,'Wireshark','打开 PCAP，过滤目标报文，对照请求与响应的时间戳。|PCAP を絞り込み、要求と応答の時刻を比較。|Filter a PCAP and compare request and response timestamps.'],
[3,'SavvyCAN','按 CAN ID 筛选记录，观察操作前后哪些字节发生变化。|CAN ID で絞り、操作前後のバイト変化を確認。|Filter by CAN ID and compare payload bytes before and after an event.'],
[4,'WinMerge','比较两版生成目录，定位配置变化影响的文件。|生成フォルダーを比較し、設定変更の影響を確認。|Compare generated folders to see which files a setting changed.'],
[4,'Git','用 git log -S 追溯一个宏在哪次提交中出现。|git log -S でマクロを導入したコミットを探す。|Use git log -S to trace when a macro appeared.'],
[2,'Doxygen','配合 Graphviz 生成调用图，沿调用关系读陌生模块。|Graphviz と併用し、未知のモジュールを呼び出し関係から読む。|Generate call graphs with Graphviz to explore unfamiliar modules.']]
const steps=["输入 start、:Read;、stop，各占一行。刷新预览，再加 if 分支检查两条路径。|start、:Read;、stop を改行して入力。更新後に if を加え、両経路を確認。|Enter start, :Read; and stop on separate lines. Refresh, then add an if and check both paths.","在 .puml 中用 @startuml 和 @enduml 包住 A -> B: Request，选本地渲染并导出 SVG。|.puml で A -> B: Request を @startuml と @enduml で囲み、ローカルで SVG 出力。|Wrap A -> B: Request between @startuml and @enduml in a .puml file. Render locally to SVG.","首行写 stateDiagram-v2，下一行写 Fault --> Idle。预览后补上恢复条件。|先頭に stateDiagram-v2、次行に Fault --> Idle と書き、復帰条件を追記。|Start with stateDiagram-v2, add Fault --> Idle on the next line, then label the recovery condition.","新建空白图，放两个矩形，用箭头连接。双击连线写信号名和单位。|白紙に長方形を二つ置き、矢印で接続。線をダブルクリックし信号名と単位を入力。|Connect two boxes on a blank canvas. Double-click the arrow to add the signal and unit.","打开编辑器，给 PWM 和 ADC 分别填波形 01..0 和 0.10.，逐列比较上升沿。|エディターで PWM に 01..0、ADC に 0.10. を設定し、立ち上がりを列ごとに比較。|In the editor set PWM and ADC wave strings to 01..0 and 0.10. respectively. Compare rising edges by column.","选择 C 和 GCC，输入 int f(int x){return x*2;}，分别用 -O0 和 -O2 比较指令。|C と GCC を選び int f(int x){return x*2;} を入力。-O0 と -O2 の命令を比較。|Select C and GCC. Compile int f(int x){return x*2;} with -O0 and -O2 and compare instructions.","安装后在示例目录运行 cppcheck --enable=warning . ，按行号回到源码核实告警。|導入後に例題のフォルダーで cppcheck --enable=warning . を実行し、該当行を確認。|Run cppcheck --enable=warning . in a sample folder and inspect the flagged lines.","打开抓包，输入显示过滤器 dns，按同一事务 ID 配对，再比较 Time 列。|キャプチャを開き dns で表示を絞る。同じ取引 ID の要求と応答の Time 列を比較。|Open a capture, filter on dns, match transaction IDs and compare the Time column.","导入离线 CAN 日志，只保留一个 ID，对照事件前后连续几帧的同一字节。|保存済みログを読み込み、ID を一つに絞り、イベント前後で同じバイトを比較。|Load an offline CAN log, isolate one ID and compare the same byte across frames around the event.","左侧选旧目录，右侧选新目录，运行比较，双击有差异的文件逐行核对。|左に旧版、右に新版のフォルダーを指定。比較後、差分ファイルを開いて行ごとに確認。|Select old and new folders on the left and right. Compare and open a changed file for a line diff.","在仓库中运行 git log -S FLAG_READY -p，检查补丁中首次增加该宏的行。|リポジトリで git log -S FLAG_READY -p を実行し、マクロが追加された行を探す。|Run git log -S FLAG_READY -p in the repo and inspect the patch that introduced the macro.","安装 Graphviz，运行 doxygen -g。将 HAVE_DOT、CALL_GRAPH、EXTRACT_ALL 设为 YES，再运行 doxygen。|Graphviz 導入後 doxygen -g を実行。HAVE_DOT、CALL_GRAPH、EXTRACT_ALL を YES にして doxygen を実行。|Install Graphviz and run doxygen -g. Set HAVE_DOT, CALL_GRAPH and EXTRACT_ALL to YES, then run doxygen.","输入“收到指令后尽快响应”，让 AI 分列触发条件、计时起点、截止时间，未知值留空，再逐项确认。|「指示後すぐ応答する」を入力。トリガー、計時開始、期限を表にし、不明欄は空けて確認。|Enter “Respond promptly after a command.” Ask for a table of trigger, clock start and deadline. Review the blanks.","新建笔记本，加入两版 PDF，要求按章节列出单位变化，逐一打开引用核实。|ノートに新旧 PDF を追加。単位の変更を章別に抽出し、引用元を確認。|Add both PDFs to a notebook. Ask for unit changes by chapter and check each citation.","粘贴匿名草稿，点选冗长句子的替代表达，最后核对日期、否定词和责任人。|匿名化した下書きを貼り、長い文の代案を選び、日付・否定・担当を再確認。|Paste an anonymized draft, choose shorter alternatives and recheck dates, negatives and ownership.","把源文件放进独立文件夹。在 Excel 数据菜单从文件夹获取数据，合并并转换，选同名表，加载后核对行数。|元ファイルを専用フォルダーに集め、Excel のデータ取得でフォルダーを指定。結合・変換で同名の表を選び、読込後に行数を照合。|Put inputs in a dedicated folder. In Excel use Data → Get Data → From Folder → Combine & Transform. Select the common table, load and check row counts.","用 Calc 打开 CSV，在导入预览中选编号列，类型设为文本，确认 0012 后另存为 XLSX。|CSV 取込画面で ID 列を選び、種類をテキストに設定。0012 を確認して XLSX で別名保存。|Open the CSV in Calc. Select the ID column in the import preview, set it to Text, verify 0012 and save a separate XLSX.","在桌面版选合并，按阅读顺序添加文件，指定新文件名，执行后检查交界页。|デスクトップ版の結合で順番に追加。別名で出力し、各資料の境目を確認。|Choose Merge, order the files, set a new output name and run. Check each section boundary.","只上传公开 PDF，选择日语并运行 OCR。下载后用 Ctrl+F 查术语，数字对照原图。|公開 PDF のみをアップロード。日本語で OCR を実行し、保存後 Ctrl+F で検索。数値は原本と照合。|Upload only a public PDF. Choose Japanese, run OCR, download and test Ctrl+F. Verify numbers against the scan.","搜索 align on，听三个片段，每段暂停跟读，再用自己的议题造句。|align on を検索し、3 例を一時停止しながら復唱。自分の議題で一文作る。|Search for align on. Pause and shadow three clips, then make a sentence about your agenda.","打开 align 词条，听发音，对比 align the wheels 和 align our goals，各写一句。|align の音声を聞き、align the wheels と align our goals で一文ずつ作る。|Play the entry audio. Write one example each with align the wheels and align our goals.","选预约相关课文，先听音频记下日期时间，再看原文，换成自己的时间复述。|予約を扱う課を選び、音声から日時をメモ。台本を確認し、別の日時で言い直す。|Pick a booking lesson. Note the date and time by ear, check the script and repeat with a different time.","在单词搜索中查 食べる，对照 食べます 的音高曲线，听音后录下自己跟读。|単語検索で食べるを調べ、食べますと音の高さを比較。音声に続いて自分の声を録音。|Look up 食べる in word search. Compare its pitch with 食べます, listen and record yourself repeating both.","搜索目的地，打开逐小时预报，对照降水量、风速和气温，出发前再看一次。|目的地の時間別予報で降水量・風速・気温を比較。出発前に再確認。|Look up the destination, compare hourly rainfall, wind and temperature, then check again before leaving.","输入起终站，选择到着，设定提前十分钟到达，比较换乘次数和步行时间。|出発駅と到着駅を入力。到着を選び、予定の10分前に設定して乗換回数と徒歩時間を比較。|Enter both stations, select 到着 and set arrival ten minutes early. Compare transfers and walking time.","搜完整型号，核对代际与颜色，打开价格走势，再比较含运费总价和保修条件。|型番で検索し世代と色を確認。価格推移を見て送料込みの総額と保証を比較。|Search the exact model. Check generation and color, inspect price history and compare delivered prices and warranty terms."]
kit.push(...[[5,"ChatGPT","把模糊需求改成可验证的问题。|曖昧な要求を検証できる問いに変える。|Turn vague requirements into testable questions."],[5,"NotebookLM","对照两份公开技术手册查版本差异。|公開マニュアルの新旧版を照合。|Compare two public manual editions."],[5,"DeepL Write","让英文跟进邮件更简洁。|英語の確認メールを簡潔にする。|Tighten a follow-up email."],[6,"Power Query","把每周同列的 Excel 测试表合成一张。|同じ列構成の週次 Excel 試験表を集約。|Combine weekly Excel test sheets with matching columns."],[6,"LibreOffice Calc","打开 CSV 时保留 0012 这样的编号。|CSV の 0012 のような先頭ゼロを保持。|Preserve leading zeros in CSV identifiers."],[7,"PDFsam Basic","把封面、报告与附录合成一本 PDF。|表紙・報告書・付録を一つの PDF に。|Assemble a cover, report and appendix offline."],[7,"PDF24 OCR","让公开的日文扫描手册可以搜索。|公開された日本語のスキャン資料を検索可能に。|Make a public Japanese scan searchable."],[8,"YouGlish","练习会议里的 align on。|会議で使う align on を聞き取る。|Practice hearing “align on” in meetings."],[8,"Merriam-Webster","弄清 align 的物理和抽象含义。|align の物理的・抽象的な意味を区別。|Distinguish literal and figurative uses of align."],[9,"いろどり","练习用日语打电话改预约。|電話で予約変更を練習。|Practice changing a booking in Japanese."],[9,"OJAD","练习日语动词变形后的重音。|活用によるアクセント変化を練習。|Practice Japanese pitch across verb forms."],[10,"tenki.jp","判断周末户外活动适合上午还是下午。|週末の外出を午前と午後で比較。|Choose a morning or afternoon outing."],[10,"Yahoo! 路線情報","按到达时间倒推日本电车班次。|到着時刻から乗る電車を逆算。|Plan a train trip in Japan by arrival time."],[10,"価格.com","判断同款耳机现在买是否合适。|イヤホンの買い時を判断。|Check whether headphones are worth buying today."]])
const domains=["www.planttext.com","plantuml.com","mermaid.live","www.drawio.com","wavedrom.com","godbolt.org","cppcheck.sourceforge.io","www.wireshark.org","www.savvycan.com","winmerge.org","git-scm.com","www.doxygen.nl"]
domains.push(...["chatgpt.com","notebooklm.google.com","www.deepl.com/en/write","learn.microsoft.com/en-us/power-query/combine-files-overview","www.libreoffice.org/discover/calc/","pdfsam.org/pdfsam-basic","tools.pdf24.org/en/ocr-pdf","youglish.com","www.merriam-webster.com/dictionary/align","www.irodori.jpf.go.jp","www.gavo.t.u-tokyo.ac.jp/ojad","tenki.jp","transit.yahoo.co.jp","kakaku.com"])
let pins=new Set(),cat=0,query='',byte=128
try{pins=new Set(JSON.parse(localStorage.benPins||'[]'))}catch{}
const toolKeys=['bits','lin','endian','pwm','price','leave','canoe','can','layout','trace','excel','database']
let activeTool=Math.max(0,toolKeys.indexOf(new URLSearchParams(location.search).get('tool')))
let showAllResources=false,restoreTool
window.addEventListener('popstate',()=>{
 const tool=toolKeys.indexOf(new URLSearchParams(location.search).get('tool'))
 if(tool>=0&&tool!==activeTool)restoreTool?.(tool)
})
const drafts=[]
function bench(box){
const ui=document.createElement('div'),byteBox=box.querySelector('.byte')
byteBox.before(ui)
ui.innerHTML=`<style>
#bench .busEntries{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:0 0 22px}
#bench .busEntries a{display:flex;flex-direction:column;justify-content:center;gap:6px;min-height:88px;padding:16px 20px;background:#0c1d2c;border:1px solid #39727e;border-radius:12px;color:var(--a);transition:border-color .15s,background .15s}
#bench .busEntries a strong{font-size:clamp(18px,2vw,23px);line-height:1.3}
#bench .busEntries a span{font-size:14px;color:#b9ccdc;line-height:1.5}
#bench .busEntries a:hover,#bench .busEntries a:focus-visible{border-color:var(--a);background:#10283b}
#bench .busEntries a:focus-visible{outline:2px solid var(--a);outline-offset:3px}
@media(max-width:580px){#bench .busEntries{grid-template-columns:1fr}#bench .busEntries a{min-height:76px;padding:14px 16px}}
#bench .miniNav{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0}#bench .fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:14px}
#bench label{display:grid;align-content:end;gap:7px;font-size:14px;color:#c0d5e5}
#bench output{display:block;white-space:pre-line;line-height:1.8;overflow-wrap:anywhere}
#bench .answer{background:#061521;padding:14px;border-left:3px solid var(--a);margin:18px 0}
#bench .answer.bad{color:#ffbb82;border-color:currentColor}
#bench .strip{height:32px;position:relative;background:#26394b;margin:14px 0;border-radius:4px;overflow:hidden}
#bench .strip i{position:absolute;top:0;bottom:0}
#bench button:focus-visible{outline:2px solid white}
</style><div class="busEntries">
<a id="busV14" href="?tool=canoe&lang=${document.documentElement.lang}#bench"><strong>Bus Diagnostics V14.0</strong><span>${tr('CANoe 日志分析|CANoe ログ解析|CANoe log analysis')}</span></a>
<a id="busV15" href="bus-diagnostics.html?lang=${document.documentElement.lang}"><strong>Bus Diagnostics V15.0</strong><span>${tr('独立故障分析工作台|独立故障解析ワークベンチ|Independent fault analysis workbench')}</span></a>
</div><small>BEN / MINI LAB</small><div class="miniNav"></div>`
ui.id='bench'
const nav=ui.querySelector('.miniNav'),panes=[],buttons=[]
function add(title,pane){
let j=panes.length,b=document.createElement('button')
b.dataset.tool=toolKeys[j];b.textContent=tr(title);b.onclick=()=>select(j);nav.append(b);buttons.push(b);ui.append(pane);panes.push(pane)}
let onTool;function select(j,remember=true){
if(remember){
 const dest=new URL(location.href)
 dest.searchParams.set('tool',toolKeys[j])
 dest.hash='bench'
 try{history.replaceState(null,'',dest.href)}catch{} // file previews may block query changes
}
activeTool=j;onTool?.(j);panes.forEach((p,i)=>{p.hidden=i!==j;buttons[i].setAttribute('aria-pressed',i===j)})}
ui.querySelector('#busV14').onclick=e=>{if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();select(6)}
add('位运算|ビット演算|Bits',byteBox)
const check=(ok,msg)=>{if(!ok)throw Error(tr(msg))},fmt=x=>Number(x.toFixed(4)),hex=n=>'0x'+n.toString(16).toUpperCase().padStart(2,'0')
function panel(title,hint,fields,calc){
let id=panes.length,p=document.createElement('div');p.className='byte'
p.innerHTML='<small>0'+(id+1)+' / LOCAL</small><h3>'+tr(title)+'</h3><p>'+tr(hint)+'</p><div class="fields"></div><div class="plot"></div><output class="answer"></output><button>'+tr('恢复示例|例に戻す|Reset example')+'</button>'
let out=p.querySelector('output'),plot=p.querySelector('.plot')
let inputs=fields.map(([label,value,type],i)=>{
let l=document.createElement('label'),x=document.createElement('input');l.textContent=tr(label);x.type=type||'number';if(!type)x.step='any'
x.autocomplete='off';x.value=drafts[id]?.[i]??value;l.append(x);p.querySelector('.fields').append(l);return x})
function update(){
drafts[id]=inputs.map(x=>x.value);plot.replaceChildren();out.classList.remove('bad')
try{out.textContent=calc(inputs.map(x=>{if(x.type!=='number')return x.value.trim()
check(x.value!==''&&Number.isFinite(+x.value)&&Math.abs(+x.value)<=1e9,'请检查数值，绝对值不超过 10⁹。|数値を確認してください。絶対値は 10⁹ 以下です。|Enter numbers with magnitude up to 10⁹.');return +x.value}),plot)}
catch(e){out.textContent=e.message;out.classList.add('bad')}}
p.oninput=update;p.querySelector('button').onclick=()=>{inputs.forEach((x,i)=>x.value=fields[i][1]);update()};update();add(title,p)}
function bytes(s){
let a=s.split(/[\s,，]+/)
check(a.every(x=>/^(0x)?[a-f\d]{2}$/i.test(x)),'每字节两位十六进制，用空格分隔。|16進数を2桁ずつ空白で区切ります。|Separate two-digit hex bytes with spaces.')
return a.map(x=>parseInt(x,16))}
panel('LIN 帧校验|LIN フレーム検算|LIN frame check','输入帧 ID 和数据，不含 PID 或校验字节。普通帧按配置选用校验模式。|ID とデータのみ入力。通常フレームは設定に合う方式を参照。|Enter ID and payload only. For normal frames use the checksum mode in your configuration.',[['ID · HEX (00–3D)','12','text'],['数据 · HEX|データ · HEX|Payload · HEX','01 02 03 04','text']],([s,d])=>{
check(/^(0x)?[\da-f]{1,2}$/i.test(s)&&parseInt(s,16)<62,'ID 应为 00–3D，3E 和 3F 保留。|ID は 00–3D。3E と 3F は予約済み。|Use 00–3D. 3E and 3F are reserved.')
let n=parseInt(s,16),a=bytes(d),b=i=>(n>>i)&1,p0=b(0)^b(1)^b(2)^b(4),p1=1^b(1)^b(3)^b(4)^b(5),pid=n|(p0<<6)|(p1<<7)
check(n<60?a.length<=8:a.length===8,'普通帧 1–8 字节，诊断帧 8 字节。|通常は1～8バイト、診断は8バイト。|Use 1–8 bytes, exactly 8 for diagnostics.')
const sum=start=>hex(255-a.reduce((m,x)=>m+x>255?m+x-255:m+x,start))
return 'PID '+hex(pid)+'   ·   P0 = '+p0+'   P1 = '+p1+'\nClassic '+sum(0)+(n<60?'   ·   Enhanced '+sum(pid):'   ·   '+tr('诊断帧仅用经典校验|診断は Classic のみ|Diagnostics: Classic only'))})
panel('字节序|バイト順|Byte order','粘贴连续的 2 或 4 个字节，比较大小端和补码。有符号值也会套用比例和偏移。|連続する2または4バイトを入力。符号付きは2の補数。物理値は生値×係数＋オフセット。|Enter 2 or 4 consecutive bytes. Compare unsigned and signed two’s complement. Scaled = raw × factor + offset.',[['HEX','FE FF','text'],['比例|係数|Factor',0.1],['偏移|オフセット|Offset',0]],([d,k,o])=>{
let a=bytes(d);check([2,4].includes(a.length),'请输入 2 或 4 个字节。|2 または 4 バイトを入力。|Enter 2 or 4 bytes.')
return [a.slice().reverse(),a].map((v,i)=>{let u=v.reduce((n,x)=>n*256+x,0),m=256**a.length,s=u>=m/2?u-m:u
return (i?'Big':'Little')+' Endian   ·   U'+8*a.length+' '+u+' → '+fmt(u*k+o)+'   ·   S'+8*a.length+' '+s+' → '+fmt(s*k+o)}).join('\n')})
panel('PWM / ADC','假设周期起点导通，橙色为采样区间，青色为扣除两侧余量后的 ON 窗口。仅作时序估算。|周期先頭で ON。橙は取得区間、青緑は両端の余裕を除く ON 窓。概算用。|Leading-edge PWM. Orange shows acquisition, teal the ON window after both margins. Timing estimate only.',[['PWM · Hz',2000],['Duty · %',40],['单侧余量 µs|片側余裕 µs|Margin per edge µs',20],['采样起点 µs|取得開始 µs|Start µs',90],['采样时长 µs|取得時間 µs|Duration µs',30]],([f,d,m,t,w],plot)=>{
check(f>=0.001&&f<=1e6&&d>=0&&d<=100&&m>=0&&t>=0&&w>0,'检查频率 (0.001–1000000 Hz)、占空比及时间。|周波数 0.001～1000000 Hz、Duty 0～100%、時間を確認。|Check frequency (0.001–1000000 Hz), duty (0–100%) and times.')
let T=1e6/f,end=T*d/100,r=end-m,ok=t>=m&&t+w<=r+1e-10&&r>m
plot.innerHTML='<div class="strip"><i style="background:#32607a;width:'+d+'%"></i><i style="background:#43d9ca;left:'+Math.min(100,100*m/T)+'%;width:'+100*Math.max(0,r-m)/T+'%"></i><i style="background:#ffac54;top:35%;left:'+Math.min(100,100*t/T)+'%;width:'+Math.min(100,100*w/T)+'%"></i></div>'
return 'T = '+fmt(T)+' µs   ·   ON = '+fmt(end)+' µs\n'+(r>m?fmt(m)+' – '+fmt(r)+' µs':tr('无可用窗口|有効窓なし|No window'))+'   ·   ADC '+fmt(t)+' – '+fmt(t+w)+' µs\n'+tr(ok?'采样完整落在窗口内|窓内に収まります|Inside window':'采样超出窗口|窓から外れます|Outside window')})
panel('日元比价|価格比較|Price check','输入含税价。积分按 1 点抵 1 日元且全部用掉估算。|税込価格を入力。獲得ポイントは1点1円で全額利用と仮定。|Use tax-inclusive prices. Assumes every earned point is redeemed at ¥1.', ['A','B'].flatMap((shop,i)=>['含税价 ¥|税込 ¥|Price ¥','运费 ¥|送料 ¥|Shipping ¥','优惠券 ¥|クーポン ¥|Coupon ¥','获赠积分|獲得ポイント|Points earned'].map((s,j)=>[s.split('|').map(x=>shop+' · '+x).join('|'),[[24980,0,0,250],[25800,500,500,1800]][i][j]])),a=>{
check(a.every(x=>Number.isInteger(x)&&x>=0)&&a[2]<=a[0]&&a[6]<=a[4],'请输入非负整数，优惠券不超过商品价。|0以上の整数で入力。割引は商品価格まで。|Use whole nonnegative amounts. Coupons cannot exceed the price.')
let x=a[0]+a[1]-a[2],y=a[4]+a[5]-a[6],yen=v=>'¥'+v.toLocaleString('en-US')
function compare(u,v){return '   A '+yen(u)+' / B '+yen(v)+'   ·   '+(u===v?tr('相同|同額|Equal'):(u<v?'A':'B')+tr(' 少 | が安い | saves ')+yen(Math.abs(u-v)))}
return tr('实付|支払額|Checkout')+compare(x,y)+'\n'+tr('折算后|実質額|After points')+compare(x-a[3],y-a[7])})
panel('出门倒推|出発時刻|Leave by','按目的地当地时间倒推，路程另加停车和步行时间。|現地時刻で逆算。移動のほか駐車・徒歩も加算。|Work backward in local time. Allow separately for parking and walking.',[['约定时间|予定時刻|Appointment','09:00','time'],['路程 min|移動 min|Travel min',65],['停车与步行 min|駐車と徒歩 min|Park & walk min',15],['提前到达 min|余裕 min|Buffer min',10],['出门准备 min|支度 min|Get ready min',30]],([s,a,b,c,d])=>{
check(s&&[a,b,c,d].every(x=>Number.isInteger(x)&&x>=0)&&a+b+c+d<1440,'请填写时间，合计需少于 24 小时且为非负整分钟。|時刻と0以上の整数分を入力。合計24時間未満。|Enter a time and nonnegative whole minutes totaling less than a day.')
let [h,m]=s.split(':').map(Number),leave=h*60+m-a-b-c
function clock(n){return (n<0?tr('前一天 |前日 |Previous day '):'')+[Math.floor((n+1440)%1440/60),(n+1440)%60].map(x=>String(x).padStart(2,'0')).join(':')}
return tr('开始准备 |支度開始 |Get ready ')+clock(leave-d)+'\n'+tr('最晚出门 |出発期限 |Leave by ')+clock(leave)+'\n'+tr('预计到达 |到着予定 |Arrive ')+clock(leave+a+b)})

function extras(){
const E=(tag,t)=>{let x=document.createElement(tag);if(t!=null)x.textContent=t;return x}
const bad=(t='格式错误或超出限制|形式または上限を確認|Invalid format or limit exceeded')=>{throw Error(tr(t))}
const H=(n,w=2)=>n.toString(16).toUpperCase().padStart(w,'0'),hexdata=a=>Array.from(a,n=>H(n)).join(' ')
ui.append(E('style',`
#bench .pro textarea,#bench .pro select{font:15px/1.6 monospace;width:100%;background:#061521;color:#ecf6ff;border:1px solid #486174;border-radius:6px;padding:10px}
#bench .pro textarea{min-height:105px;resize:vertical}
#bench .pro label{min-width:0}
#bench .pro .wide{grid-column:1/-1}
#bench .sc{max-height:370px;overflow:auto;margin:14px 0;border-radius:8px}
#bench .pro table{border-collapse:collapse;width:100%;font:14px/1.6 monospace}
#bench .pro th,#bench .pro td{text-align:left;padding:9px;border-bottom:1px solid #294456;max-width:470px;white-space:pre-wrap;overflow-wrap:anywhere;min-width:74px}
#bench .pro th{position:sticky;top:0;background:#153347;color:#85eee2}
#bench .pro tr:hover{background:#17364d}
#bench .pro .warn{color:#ffc484}
#bench .pro .mem{display:grid;grid-template-columns:repeat(8,1fr);gap:3px}
#bench .mem span{padding:8px 0;text-align:center;background:#154759;font:14px monospace}
#bench .mem span.pad{background:#684629;color:#ffe1ba}
#bench .pro input[type=file]{max-width:100%;font-size:13px}
#bench .pro button{margin:10px 6px 0 0}
#bench .pro{min-width:0;overflow-wrap:anywhere}
`))
function panel(title,hint){
let p=E('div'),form=E('div'),out=E('div'),bar=E('div')
p.className='byte pro';form.className='fields';add(title,p)
p.append(E('small','BEN / LOCAL LAB'),E('h3',tr(title)),E('p',tr(hint)),form,bar,out)
function field(s,v='',type='text',wide=false){
let l=E('label',tr(s)),x=E(type==='area'?'textarea':Array.isArray(type)?'select':'input')
if(Array.isArray(type))type.forEach((t,i)=>x.add(new Option(tr(t),i)))
else if(type!=='area'){x.type=type;if(type==='number')x.step='any'}
if(wide)l.className='wide'
x.value=v;l.append(x);form.append(l);return x}
function msg(s,b=false){let x=E('output',s);x.className='answer'+(b?' bad':'');out.append(x)}
let seq=0
function run(fn){return async()=>{let i=++seq;out.replaceChildren();try{await fn(()=>i===seq)}catch(e){if(i===seq){out.replaceChildren();msg(e.message,true)}}}}
function action(s,fn){let b=E('button',tr(s));b.onclick=run(fn);bar.append(b);return b}
function table(head,rows,download=false){
head=head.map(x=>tr(x))
if(download){let b=E('button',tr('导出 CSV|CSV 出力|Export CSV'));out.append(b)
b.onclick=()=>{let quote=v=>{let s=String(v);if(/^\s*[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
let a=E('a'),url=URL.createObjectURL(new Blob(['\uFEFF',[head,...rows].map(r=>r.map(quote).join(',')).join('\r\n')],{type:'text/csv'}));a.href=url;a.download='ben-review.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)}}
let sc=E('div'),t=E('table'),h=E('tr');sc.className='sc';sc.append(t);t.append(h);head.forEach(x=>h.append(E('th',x)))
for(let row of rows.slice(0,150)){let r=E('tr');for(let v of row){let c=E('td');if(v instanceof Node)c.append(v);else c.textContent=v;if(/⚠|ERROR/.test(c.textContent))c.className='warn';r.append(c)}t.append(r)}
out.append(sc);if(rows.length>150)out.append(E('small','150 / '+rows.length))}
return {p,field,form,action,run,table,msg,out}}
const number=x=>{if(!x.value.trim()||!Number.isFinite(+x.value))bad();return +x.value}
let log=panel('CANoe 日志|CANoe ログ|CANoe logs','本地读取 BLF（CAN、CAN FD、LIN）、ASC（十六进制 CAN、CAN FD）或 TRC 1.0–2.1（CAN、CAN FD）。candump · 64 MiB / 30 万条。切换语言会重置本组输入。|BLF（CAN、CAN FD、LIN）、ASC（16進 CAN、CAN FD）、TRC 1.0–2.1（CAN、CAN FD）を端末内で処理。candump · 64 MiB / 30万件。言語変更で入力をリセット。|Local BLF (CAN, CAN FD, LIN) / hex ASC (CAN, CAN FD) / TRC 1.0–2.1 (CAN, CAN FD). candump · 64 MiB / 300k events. Switching languages resets these tools.')
let ci=panes.length,c=panel('CAN 信号|CAN 信号|CAN signal','仅粘贴数据区。DBC 锯齿编号，Intel 从最低位开始，Motorola 从最高位开始。|データのみ入力。DBC の開始ビットは Intel で LSB、Motorola で MSB。|Payload only. DBC sawtooth bit numbering. Intel starts at LSB, Motorola at MSB.')
let raw=c.field('Data · HEX','34 12 FE FF 00 00 00 00','area',true),start=c.field('起始位|開始ビット|Start bit',0,'number'),len=c.field('位长|ビット長|Length',16,'number'),order=c.field('字节序|バイト順|Order',0,['Intel','Motorola']),sign=c.field('类型|型|Type',0,['Unsigned','Signed']),factor=c.field('系数|係数|Factor',0.1,'number'),offset=c.field('偏移|オフセット|Offset',0,'number')
let decode=c.run(()=>{
let a=raw.value.trim().replace(/0x/gi,'').replace(/[\s,，]/g,'').match(/.{1,2}/g)||[]
if(!a.length||a.length>64||a.some(x=>!/^[0-9a-f]{2}$/i.test(x)))bad('输入 1–64 字节 HEX|1～64 バイトの HEX を入力|Enter 1–64 hex bytes')
let k=number(start),n=number(len),m=+order.value,val=0n,path=[]
if(!Number.isInteger(k)||!Number.isInteger(n)||n<1||n>64)bad()
for(let j=0;j<n;j++){
if(k<0||k>=a.length*8)bad('信号超出数据区|データ範囲外|Signal exceeds payload')
path.push(k);let bit=(parseInt(a[k>>3],16)>>(k%8))&1
val|=BigInt(bit)<<BigInt(m?n-1-j:j);k=m?(k%8?k-1:k+15):k+1}
let v=+sign.value?BigInt.asIntN(n,val):val,f=number(factor),o=number(offset),ans=Number(v)*f+o
if(!Number.isFinite(ans))bad()
c.msg('RAW  0x'+H(val,Math.ceil(n/4))+' = '+v+'\n'+tr('物理值|物理値|Physical')+'  '+v+' × '+f+' + '+o+' ≈ '+Number(ans.toPrecision(14)))
c.out.append(E('p','BIT  '+path.join(' → ')))})
c.form.oninput=decode;decode()
async function unzip(a,mode,max){
let rd=new Blob([a]).stream().pipeThrough(new DecompressionStream(mode)).getReader(),parts=[],size=0
while(true){let {done,value}=await rd.read();if(done)break
if((size+=value.length)>max){await rd.cancel();bad()}parts.push(value)}
return new Uint8Array(await new Blob(parts).arrayBuffer())}
const view=a=>new DataView(a.buffer,a.byteOffset,a.length)
// PEAK TRC offsets are already in milliseconds. L = DLC, l = byte count.
// Reference: PEAK CAN TRC File Format, v1.0–2.1 (peak-system.com).
function parseTRC(text,put,ignore,record=()=>{}){
const versions=['1.0','1.1','1.2','1.3','2.0','2.1']
const versionHeader=text.match(/^\s*;\s*\$FILEVERSION\s*=\s*([^\s;]+)/im)
const colHeader=text.match(/^\s*;\s*\$COLUMNS\s*=\s*([^\r\n;]+)/im)
let version=versionHeader?.[1]||(colHeader?'2.x':'1.0')
if(version!=='2.x'&&!versions.includes(version))
bad('不支持的 TRC 版本|未対応の TRC バージョン|Unsupported TRC version')
let modern=version==='2.x'||version.startsWith('2.'),columns
if(modern){
let tokens=(colHeader?.[1]||'').split(',').map(x=>x.trim())
columns=tokens.join('')
// Required order, with only the documented optional columns. Keep case!
if(tokens.some(x=>x.length!==1)||!/^N?OTB?IdR?[lL]D$/.test(columns))
bad('TRC 2.x 缺少或不支持 $COLUMNS|TRC 2.x の $COLUMNS が未対応または欠落|Missing or unsupported TRC 2.x $COLUMNS')
if(version==='2.0'&&/[BR]/.test(columns))
bad('TRC 2.0 列与版本不符|TRC 2.0 列の不一致|TRC 2.0 columns do not match version')
}else if(colHeader)bad('TRC 版本与列不符|TRC バージョンと列の不一致|TRC version/columns mismatch')
const fdBytes=[0,1,2,3,4,5,6,7,8,12,16,20,24,32,48,64]
const integer=s=>/^\d+$/.test(s||'')&&Number.isSafeInteger(+s)
const direction=s=>/^rx$/i.test(s||'')?'Rx':/^tx$/i.test(s||'')?'Tx':''
const bytes=a=>a.every(x=>/^[\da-f]{2}$/i.test(x))?a.map(x=>parseInt(x,16)):null
function address(s){
if(!/^[\da-f]{1,8}x?$/i.test(s||''))return null
let n=parseInt(s,16),ext=/x$/i.test(s)||s.length>4
if(n>(ext?0x1fffffff:0x7ff))return null
return H(n,3)+(ext?'x':'')
}
for(let [lineIndex,line] of text.split(/\r\n|\n|\r/).entries()){
record(lineIndex+1,line,'line');line=line.trim();if(!line||line.startsWith(';'))continue
let a=line.split(/\s+/),i=0,t,ch='1',type,addr,dir='',res='-',length,data
const malformed=()=>ignore('TRC format')
if(!modern||columns.startsWith('N')){
if(!/^\d+\)?$/.test(a[i++]||'')){malformed();continue}}
let ts=a[i++];t=Number(ts)
if(!/^\d+(?:\.\d+)?$/.test(ts||'')||!Number.isFinite(t)){malformed();continue}
if(modern){
type=(a[i++]||'').toUpperCase()
if(columns.includes('B'))ch=a[i++]
}else{
if(version==='1.2'||version==='1.3')ch=a[i++]
if(version!=='1.0'){
let v=a[i++];dir=direction(v);type=dir?'DT':/^error$/i.test(v||'')?'ER':/^warng$/i.test(v||'')?'ST':''}
else type='DT'
}
if(type==='EV'){ignore('TRC event');continue}
if(!integer(ch)||+ch<1||+ch>16){malformed();continue}
let bus='CAN'+Number(ch)
if(modern&&['ST','ER','EC'].includes(type)){
// 2.0 leaves I and length blank; 2.1 uses "-" and a length.
if(a[i]==='-')i++
dir=direction(a[i++])
if(columns.includes('R')&&a[i++]!=='-'){malformed();continue}
let n=type==='ST'?4:type==='ER'?5:2
if(version==='2.1'||a.length-i===n+1){
length=a[i++]
if(!integer(length)||+length!==n){malformed();continue}}
data=bytes(a.slice(i))
if(!dir||!data||data.length!==n){malformed();continue}
if(type==='EC'||type==='ST'&&data.every(x=>x===0)){ignore('TRC '+type+' info');continue}
put(t,bus,'-',data,type==='ER'?'CAN ERROR':'CAN STATUS ERROR',dir);continue
}
if(!['DT','FD','FB','FE','BI','RR','ST','ER'].includes(type)){
ignore('TRC unsupported type');continue
}
addr=a[i++]
if(modern)dir=direction(a[i++])
if((modern&&columns.includes('R'))||version==='1.3')res=a[i++]
if(res!=='-'){ignore('TRC J1939/Reserved');continue}
length=a[i++]
if(!integer(length)||modern&&!dir){malformed();continue}
let raw=a.slice(i),n=+length
if(!modern&&(type==='ST'||/^f{8}$/i.test(addr))){
let status=bytes(raw.slice(0,4))
if(version==='1.0'&&!status&&raw[2]==='--'&&raw[3]==='--')status=bytes(raw.slice(0,2))
if(n!==4||!status||(status.length!==4&&!(version==='1.0'&&status.length===2))){malformed();continue}
if(status.every(x=>x===0)){ignore('TRC ST info');continue}
put(t,bus,'-',status,'CAN STATUS ERROR',dir);continue
}
if(!modern&&(type==='ER'||version==='1.0'&&/^error$/i.test(raw[0]||''))){
if(version==='1.0')raw=raw.slice(1)
data=bytes(raw)
if(n!==4||!data||data.length!==4){malformed();continue}
put(t,bus,'-',data,'CAN ERROR',dir);continue
}
let id=address(addr)
if(!id){malformed();continue}
if(type==='RR'||!modern&&raw.length===1&&/^RTR$/i.test(raw[0])){
if(n>8||modern&&raw.length){malformed();continue}
put(t,bus,id,[],'',dir,{type:'RTR',dlc:n,rawTime:ts,unit:'ms'});continue
}
let fd=['FD','FB','FE','BI'].includes(type)
if(fd&&modern&&columns.includes('L'))n=fdBytes[n]
if(!Number.isInteger(n)||n>(fd?64:8)){
ignore(!fd&&version==='1.3'?'TRC J1939/length':'TRC format');continue
}
data=bytes(raw)
if(!data){malformed();continue}
put(t,bus,id,data,'',dir,{type:fd?'FD':'DATA',dlc:+length,declaredBytes:n,rawTime:ts,unit:'ms',quality:data.length!==n?'DLC_MISMATCH':''})
}
return 'TRC '+version
}
async function parse(file){
let events=[],skip=new Map(),evidence=[],current=null,segment=0,lastTime=null,keys=new Set()
function record(index,raw,position='line'){if(evidence.length>=600000)bad('记录数超出候选版限制|レコード数の上限超過|Record evidence limit exceeded');current={source:file.name||'',position,index,raw:raw.length>8192?raw.slice(0,8192)+' … [source record truncated; original retained in input]':raw,disposition:'metadata'};evidence.push(current)}
function ignore(k){skip.set(k,(skip.get(k)||0)+1);if(current){current.disposition='unparsed';current.reason=k}}
function put(t,bus,id,data,err='',dir='',meta={}){
if(events.length>=300000)bad('超过 30 万帧，请拆分日志|30万フレーム超過。ログを分割してください|More than 300,000 events; split the capture')
if(lastTime!==null&&t<lastTime-1e-8){segment++;if(segment>=128)bad('时基分段超过128，请按测量分割|時刻区間が128を超過。測定別に分割|Over 128 timebase segments; split by measurement')}
lastTime=t
let type=meta.type|| (err?'ERROR':'DATA'),quality=meta.quality||'',resolution=meta.resolution??(current?.timeUnit==='10us'?0.01:current?.timeUnit==='ns'?0.000001:null)??(typeof meta.rawTime==='string'&&['ms','s'].includes(meta.unit)?10**(-(meta.rawTime.split('.')[1]?.length||0))*(meta.unit==='s'?1000:1):null)
if(!Number.isFinite(t)||t<0)quality='INVALID_TIME'
let e={t,bus,id,data,err,dir,type,dlc:meta.dlc??data.length,declaredBytes:meta.declaredBytes??data.length,quality,resolution,
 source:file.name||'',record:current?.index??null,position:current?.position||'',rawTime:meta.rawTime??current?.rawTime??t,timeUnit:meta.unit||current?.timeUnit||'ms',segment,ide:bus.startsWith('CAN')&&id!=='-'?(/x$/i.test(id)?'EXT':'STD'):'',raw:current?.raw??''}
if(current){current.disposition=err?'error':quality?'invalid':type==='RTR'?'remote':type==='REQUEST'?'request':'parsed';current.event=events.length}
keys.add(bus+' '+id+' '+dir);if(keys.size>8192)bad('超过8192个通道/ID/方向组合，请拆分|CH/ID/方向の組合せが8192超過。分割してください|More than 8192 channel/ID/direction groups; split the capture');events.push(e)}
function finish(format){return {events,skip,format,evidence,segments:segment+1,source:file.name||'',sourceSize:file.size,sha256:sourceHash}}

if(file.size>64*1024*1024)bad('日志超过64 MiB，请拆分|64 MiB超過。ログを分割|Log exceeds 64 MiB; split the capture')
let sourceHash=globalThis.crypto?.subtle?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join(''):null
let magic=new Uint8Array(await file.slice(0,4).arrayBuffer())
if(magic.join(',')!=='76,79,71,71'){
let text=await file.text()
if(/\.trc$/i.test(file.name||'')||/^\s*;\s*\$(?:FILEVERSION|COLUMNS)\s*=/im.test(text)||/^\s*\d+\)\s+\d+(?:\.\d+)?\s+[\da-f]{4,8}\s+\d+\b/im.test(text)){
let format=parseTRC(text,put,ignore,record)
return finish(format)
}
let relative=false,t=0,dumpStart=null
for(let [lineIndex,line] of text.split(/\r\n|\n|\r/).entries()){
record(lineIndex+1,line,'line');if(/^\s*base\s+dec/i.test(line))bad('请导出 HEX|HEX で出力|Export base hex')
if(/timestamps\s+relative/i.test(line))relative=true
if(/Begin Triggerblock/i.test(line)&&events.length)bad('请按触发块拆分|トリガー別に分割|Split by trigger block')
// Known ASC measurement marker is metadata; do not treat it as a lost log record.
if(/^\s*\d+(?:\.\d+)?\s+Start of measurement\s*$/i.test(line))continue
let remote=line.trim().match(/^\(([0-9]+(?:\.[0-9]+)?)\)\s+([\w.-]+)\s+([\da-f]{3,8})#R([0-8])?$/i)
if(remote){let [,ts,channel,addr,dlc]=remote,n=parseInt(addr,16),ext=addr.length>3
 if(n>(ext?0x1fffffff:0x7ff)){ignore('candump RTR identifier');continue}
 if(dumpStart===null)dumpStart=+ts;put((+ts-dumpStart)*1000,channel.toUpperCase(),H(n,3)+(ext?'x':''),[],'','',{type:'RTR',dlc:dlc==null?null:+dlc,rawTime:ts,unit:'s'});continue}
let dump=line.trim().match(/^\(([0-9]+(?:\.[0-9]+)?)\)\s+([\w.-]+)\s+([\da-f]{3,8})#(?:#[\da-f])?([\da-f]*)$/i)
if(dump){
let [,ts,channel,addr,data]=dump
if(data.length%2||data.length>128){ignore('candump format');continue}
let n=parseInt(addr,16),err=n&0x20000000,fd=line.includes('##'),ext=addr.length>3
if(!err&&(n>(ext?0x1fffffff:0x7ff)||!fd&&data.length>16)){ignore('candump ID/length');continue}
if(dumpStart===null)dumpStart=+ts;put((+ts-dumpStart)*1000,channel.toUpperCase(),err?'-':H(n&0x1fffffff,3)+(ext?'x':''),(data.match(/../g)||[]).map(x=>parseInt(x,16)),err?'CAN ERROR':'','',{type:err?'ERROR':fd?'FD':'DATA',rawTime:ts,unit:'s'})
continue}
if(/^\s*\(/.test(line)){ignore('text');continue}
let v=line.trim().split(/\s+/);if(!/^\d+(\.\d+)?$/.test(v[0])){if(line.trim()&&!/^\s*(?:date\b|base\b|internal events\b|no internal events\b|Begin Triggerblock\b|End TriggerBlock\b|\/\/|;)/i.test(line))ignore('ASC unrecognized record');continue}
t=(relative?t:0)+Number(v[0])*1000
let fd=v[1]==='CANFD',ch=v[fd?2:1],id=v[fd?4:2],dir=v[3]
if(!/^\d+$/.test(ch)){ignore('ASC other');continue}
if(v.slice(2,6).some(x=>/^ErrorFrame$/i.test(x))){put(t,'CAN'+ch,'-',[],'CAN ERROR','',{rawTime:v[0],unit:'s'});continue}
if(!/^[\da-f]{1,8}x?$/i.test(id)||!/^(Rx|Tx)$/i.test(dir)){ignore('ASC other');continue}
let ext=/x$/i.test(id),addr=parseInt(id,16),canonical=H(addr,3)+(ext?'x':'')
if(addr>(ext?0x1fffffff:0x7ff)){ignore('ASC invalid identifier');continue}
if(!fd&&/^r$/i.test(v[4])){let dlc=+v[5];if(!Number.isInteger(dlc)||dlc<0||dlc>8){ignore('ASC RTR format');continue}put(t,'CAN'+ch,canonical,[],'',dir,{type:'RTR',dlc,rawTime:v[0],unit:'s'});continue}
let j=fd?(/^[01]$/.test(v[5])?8:9):5,n=+v[j],a=v.slice(j+1,j+1+n),dlc=fd?parseInt(v[j-1],16):n
if(!fd&&v[4]!=='d'||!Number.isInteger(n)||n<0||n>(fd?64:8)||a.some(x=>!/^[-\da-f]{1,2}$/i.test(x)||x.includes('-'))){ignore('ASC format');continue}
let expected=fd?[0,1,2,3,4,5,6,7,8,12,16,20,24,32,48,64][dlc]:n
put(t,'CAN'+ch,canonical,a.map(x=>parseInt(x,16)),'',dir,{type:fd?'FD':'DATA',dlc,declaredBytes:n,quality:a.length!==n||expected!==n?'DLC_MISMATCH':'',rawTime:v[0],unit:'s'})}
}else{
let src=new Uint8Array(await file.arrayBuffer()),dv=view(src),parts=[],size=0
if(src.length<16||dv.getUint32(0,true)!==0x47474f4c||dv.getUint32(4,true)<16||dv.getUint32(4,true)>src.length)bad('BLF 文件头无效|BLF ヘッダー不正|Invalid BLF file header')
function obj(v,i){
while(i<v.byteLength&&v.getUint8(i)===0)i++
if(i===v.byteLength)return null
if(i+16>v.byteLength||v.getUint32(i,true)!==0x4a424f4c)bad('BLF 对象边界无效或文件截断|BLF オブジェクト境界不正または切断|Invalid BLF object boundary or truncated file')
let h=v.getUint16(i+4,true),end=i+v.getUint32(i+8,true)
if(h<16||end>v.byteLength||end<i+h)bad()
return [i,h,end,v.getUint32(i+12,true)]}
for(let p=dv.getUint32(4,true);p<src.length;){
let o=obj(dv,p);if(!o)break
let [i,h,end,type]=o;p=end;record(i,'BLF outer object '+type,'file-byte')
if(type!==10){ignore('BLF '+type);continue}
if(h!==16||end<i+h+16)bad('不支持的 BLF 容器结构|対応外BLFコンテナ構造|Unsupported BLF container framing')
let mode=dv.getUint16(i+h,true),a=src.subarray(i+h+16,end)
if(mode===2)a=await unzip(a,'deflate',134217728-size);else if(mode!==0)bad()
if((size+=a.length)>134217728||a.length!==dv.getUint32(i+h+8,true))bad()
parts.push(a)}
let data=new Uint8Array(await new Blob(parts).arrayBuffer()),v=view(data)
for(let p=0;p<data.length;){
let o=obj(v,p);if(!o)break
let [i,h,end,z]=o;p=end;record(i,'BLF object '+z,'decompressed-byte')
if(h<32||![1,2].includes(v.getUint16(i+6,true))){ignore('Header');continue}
let timeFlags=v.getUint32(i+16,true)&3;if(![1,2].includes(timeFlags)){ignore('BLF unsupported timestamp unit');continue}
let q=i+h,t=Number(v.getBigUint64(i+24,true))*(v.getUint32(i+16,true)&1?0.01:0.000001),d=view(data.subarray(q,end)),u=j=>d.getUint8(j),w=j=>d.getUint16(j,true),l=j=>d.getUint32(j,true)
current.rawTime=String(v.getBigUint64(i+24,true));current.timeUnit=v.getUint32(i+16,true)&1?'10us':'ns'
function payload(j,n,max){if(n>max||j+n>d.byteLength)bad();return data.subarray(q+j,q+j+n)}
// Raw error / unknown object preview: bounded, with original object offset and input hash.
function rawBody(){let bytes=data.subarray(q,Math.min(end,q+256));current.raw='BLF object '+z+' · '+d.byteLength+' bytes · '+Array.from(bytes,x=>H(x)).join(' ')+(d.byteLength>256?' … [preview; original at offset]':'')}
let minimum={1:8,86:8,100:20,101:40,2:8,73:32,104:44,11:24,12:24,14:16,15:8,16:8,18:16,57:132,60:128,58:56,59:40,61:128}[z]
if(minimum!=null&&d.byteLength<minimum){rawBody();ignore('BLF short object '+z);continue}
if([1,86,100,101].includes(z)){
let f=z===101,fd=z===100?!!(u(13)&1):f?!!(l(12)&0x1000):false,n=f?u(2):z===100?u(14):u(3),id=l(4)
let channel='CAN'+(f?u(0):w(0)),addr=id&0x1fffffff,ext=!!(id>>>31),key=H(addr,3)+(ext?'x':''),direction=(f?u(34):u(2)&1)?'Tx':'Rx',meta={rawTime:String(v.getBigUint64(i+24,true)),unit:v.getUint32(i+16,true)&1?'10us':'ns'}
if(addr>(ext?0x1fffffff:0x7ff)){ignore('BLF invalid identifier');continue}
let dlc=f?u(1):u(3),expected=fd?[0,1,2,3,4,5,6,7,8,12,16,20,24,32,48,64][dlc]:dlc
if(f?!!(l(12)&0x10):!!(u(2)&128)){put(t,channel,key,[],'',direction,{...meta,type:'RTR',dlc,quality:fd||dlc>8?'DLC_MISMATCH':''});continue}
let offset=f?40:z===100?20:8,available=f?Math.min(d.byteLength,(u(35)||end-i)-h)-offset:d.byteLength-offset
// A truncated FD body or inconsistent DLC is evidence, never a valid frame.
if(available<0||n>(fd?64:8)||!Number.isFinite(expected)||expected>(fd?64:8)){ignore('BLF invalid DLC/length');continue}
let bytes=payload(offset,Math.min(n,available),fd?64:8)
put(t,channel,key,bytes,'',direction,{...meta,type:fd?'FD':'DATA',declaredBytes:expected,dlc,quality:bytes.length!==expected||n!==expected?'DLC_MISMATCH':''})
}else if([2,73,104].includes(z)){
rawBody();let bytes=[],dlc=0
if(z===73){dlc=u(10);bytes=payload(24,Math.min(dlc,8),8)}
if(z===104){dlc=u(1);let available=Math.max(0,Math.min(d.byteLength,(u(10)||end-i)-h)-44);bytes=payload(44,Math.min(u(2),64,available),64)}
put(t,'CAN'+(z===104?u(0):w(0)),'-',bytes,'CAN ERROR '+z,'',{dlc,declaredBytes:bytes.length})
}else if([11,57,12,60].includes(z)){
let f=z>=57,err=[12,60].includes(z),id=u(f?37:2),n=u(f?38:3),channel=w(f?12:0),dirCode=u(f?122:18),dir=['Rx','Tx','TxRequest'][dirCode]
if(err)rawBody()
if(!channel||id>63||n>8||!dir){rawBody();ignore('BLF invalid LIN fields '+z);continue}
// TxRequest is not an observed response. Keep it visible, but never decode or time it.
put(t,'LIN'+channel,H(id),payload(f?112:4,n,8),err?'LIN CRC ERROR':'',dir,{type:!err&&dirCode===2?'REQUEST':err?'ERROR':'DATA'})
}else if([14,15,16,18,58,59,61].includes(z)){
rawBody()
let reason=({14:'RX',15:'TX',16:'TIMEOUT',18:'SYNC',58:'TX',59:'SYNC',61:'RX'})[z],addr=([14,15].includes(z)?u(2):[58,61].includes(z)?u(37):null)
put(t,'LIN'+w(z>=58?12:0),addr!=null&&addr<=63?H(addr):'-',[],'LIN '+reason+' ERROR')
}
else{rawBody();ignore('BLF '+z)}}
}
return finish(magic.join(',')==='76,79,71,71'?'BLF':'ASC / candump')}


let file=log.field('BLF / ASC / TRC / candump · LOG / TXT','','file',true),id=log.field('ID · HEX'),bus=log.field('通道|チャンネル|Channel'),limit=log.field('间隔上限 ms (0 = OFF)|間隔上限 ms (0 = OFF)|Gap limit ms (0 = OFF)',0,'number'),mode=log.field('显示|表示|Show',0,['全部|すべて|All','仅异常|異常のみ|Alerts']),page=log.field('页码|ページ|Page',1,'number')
bus.placeholder='CAN1 / LIN1';id.placeholder='123 / 18FF0101x';file.accept='.blf,.asc,.trc,.log,.txt'

// Cycle diagnostics: time units are ms throughout; no network access.
// A profile lists ordered recurrence intervals (including wraparound).
function scheduleIntervals(t){
 const at=new Map(),next=new Map()
 for(let i=0;i<t.slots.length;i++){let s=t.slots[i],a=at.get(s.name)||[];a.push(i);at.set(s.name,a)}
 for(let a of at.values())for(let j=0;j<a.length;j++){
  let i=a[j],n=a[j+1],dt=n==null?t.time+t.slots[a[0]].at-t.slots[i].at:t.slots[n].at-t.slots[i].at
  next.set(i,t.partial?null:dt)
 }
 return t.slots.map((s,i)=>({...s,i,dt:next.get(i)}))
}
function periodProfiles(db,frame){
 if(!db||!frame)return []
 if(db.kind==='CAN')return frame.sendType==='cyclic'&&Number.isFinite(frame.cycle)&&frame.cycle>0?[{name:'GenMsgCycleTime',seq:[frame.cycle]}]:[]
 return (db.schedules||[]).flatMap(t=>{
  if(t.partial||!(t.time>0))return []
  let seq=scheduleIntervals(t).filter(s=>s.name===frame.name).map(s=>s.dt)
  return seq.length&&seq.every(n=>Number.isFinite(n)&&n>0)?[{name:t.name,seq}]:[]
 })
}
const periodRound=n=>n==null?null:+n.toFixed(6)
const periodAlert=s=>['DEVIATION','LOSS','SWITCH?','SWITCH','PHASE','AMBIGUOUS','UNSCHEDULED','TIMEBASE','QUALITY','UNVERIFIED'].includes(s)
function parsePeriodPlan(text,lookup){
 const plan=new Map()
 let lines=text.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);if(lines.length>128)throw Error('Over 128 schedule switches; split the capture')
 for(let line of lines){
  let a=line.split(',').map(s=>s.trim()),ch=a[0]?.toUpperCase(),time=Number(a[1]),name=a[2]
  if(a.length!==3||!/^LIN\d+$/.test(ch)||!a[1]||!Number.isFinite(time)||time<0||!name||!(lookup(ch)?.schedules||[]).some(t=>t.name===name&&!t.partial&&t.time>0))
   throw Error('LIN channel, ms, Schedule Table: '+line)
  let list=plan.get(ch)||[];list.push({time,name});plan.set(ch,list)
 }
 for(let list of plan.values()){list.sort((a,b)=>a.time-b.time);if(list.some((x,i)=>i&&x.time===list[i-1].time))throw Error('Duplicate schedule switch timestamp')}
 return plan
}
function periodSegment(plan,time){
 let l=0,h=plan.length
 while(l<h){let m=(l+h)>>1;if(plan[m].time<=time)l=m+1;else h=m}
 return l-1
}
// The finite phase set follows ordered gaps. Never use a simple unordered set
// of allowed values: 10,30,10,30 is not the same as arbitrary 10/30.
function makePeriodTracker(profiles,settings,plan=[]){
 const cache=new Map(),statesFor=name=>{if(!cache.has(name))cache.set(name,profiles.filter(p=>!name||p.name===name).flatMap(p=>p.seq.map((_,i)=>({p,i})))) ;return cache.get(name)}
 let previous=null,segment=-2,states=[]
 const {abs,pct,maxMissing}=settings
 const tolerance=n=>Math.max(abs,n*pct/100)
 const close=(actual,expected)=>Math.abs(actual-expected)<=tolerance(expected)+1e-8
 const names=a=>[...new Set(a.map(x=>x.p.name))].join(' / ')
 const advance=paths=>{
  let unique=new Map()
  for(let x of paths)unique.set(x.s.p.name+'\0'+x.next,{p:x.s.p,i:x.next})
  states=[...unique.values()]
 }
 function paths(pool,actual,missing=false){
  let out=[]
  for(let s of pool){
   let sum=0
   for(let k=0;k<=(missing?maxMissing:0);k++){
    sum+=s.p.seq[(s.i+k)%s.p.seq.length]
    if((missing?k>0:true)&&close(actual,sum))out.push({s,expected:sum,next:(s.i+k+1)%s.p.seq.length,miss:k})
    // All later sums grow. With pct<100, once above the band no later sum fits.
    if(sum-tolerance(sum)>actual+1e-8)break
   }
  }return out
 }
 function nominal(pool,actual){
  let unique=[...new Set(pool.map(s=>periodRound(s.p.seq[s.i])))]
  return unique.sort((a,b)=>Math.abs(a-actual)-Math.abs(b-actual)||a-b)[0]??null
 }
 function result(status,actual,expected=null,miss=null,source='',note='',jitter=false){
  return {status,actual:periodRound(actual),expected:periodRound(expected),tol:expected==null?null:periodRound(tolerance(expected)),delta:expected==null?null:periodRound(actual-expected),miss,source,note,jitter}
 }
 return function(t){
  let seg=periodSegment(plan,t),name=plan[seg]?.name||'',all=statesFor(name)
  let actual=previous==null?null:t-previous
  previous=t
  if(segment===-2){segment=seg;states=all;return null}
  if(seg!==segment){segment=seg;states=all;return result('SWITCH',actual,null,null,name,'BOUNDARY')}
  if(!(actual>0)){states=all;return result('TIMEBASE',actual,null,null,name,'NONPOSITIVE')}
  if(!all.length)return result(name?'UNSCHEDULED':'UNKNOWN',actual,null,null,name,name?'NOT_IN_TABLE':'NO_PROFILE')
  if(!states.length)states=all
  let direct=paths(states,actual),alternativeLoss=paths(all,actual,true)
  if(direct.length&&alternativeLoss.length){
   advance([...direct,...alternativeLoss]);let alternatives=[...new Set([...direct,...alternativeLoss].map(x=>x.s.p.name+': '+periodRound(x.expected)+' ms / '+x.miss+' missing'))]
   let r=result('AMBIGUOUS',actual,null,null,names(states),'LOSS_OR_MATCH');r.alternatives=alternatives;return r
  }
  if(direct.length){
   let candidates=[...direct,...paths(all.filter(x=>!states.some(y=>y.p.name===x.p.name)),actual)];let values=[...new Set(candidates.map(x=>periodRound(x.expected)))];advance(candidates)
   return result(values.length===1?'OK':'AMBIGUOUS',actual,values.length===1?values[0]:null,0,names(states),values.length===1?'MATCH':'OVERLAP',values.length===1)
  }
  // Other table fits directly: report a possible switch, not a missing frame.
  let currentNames=new Set(states.map(s=>s.p.name)),other=paths(all.filter(s=>!currentNames.has(s.p.name)),actual)
  if(other.length){if(alternativeLoss.length){advance([...other,...alternativeLoss]);let r=result('AMBIGUOUS',actual,null,null,names(states),'LOSS_OR_MATCH');r.alternatives=[...new Set([...other,...alternativeLoss].map(x=>x.s.p.name+': '+periodRound(x.expected)+' ms / '+x.miss+' missing'))];return r}advance(other);return result('SWITCH?',actual,null,null,names(states),'OTHER_TABLE')}
  let lost=paths(states,actual,true),resync=paths(all,actual)
  if(lost.length&&resync.length){
   advance([...lost,...resync]);return result('AMBIGUOUS',actual,null,null,names(states),'LOSS_OR_PHASE')
  }
  if(lost.length){
   let counts=[...new Set(lost.map(x=>x.miss))],values=[...new Set(lost.map(x=>periodRound(x.expected)))]
   advance(lost)
   if(counts.length===1&&values.length===1)return result('LOSS',actual,values[0],counts[0],names(states),'MULTI_SLOT')
   return result('AMBIGUOUS',actual,null,null,names(states),'MULTIPLE_LOSS')
  }
  if(resync.length){advance(resync);return result('PHASE',actual,null,null,names(states),'SEQUENCE')}
  let expected=nominal(states,actual),source=names(states),uniqueNominal=new Set(states.map(s=>periodRound(s.p.seq[s.i]))).size===1
  // Reacquire phase after a deviation; don't cascade a single anomaly.
  states=all
  return result('DEVIATION',actual,uniqueNominal?expected:null,null,source,uniqueNominal?'OUTSIDE':'OUTSIDE_AMBIG',uniqueNominal)
 }
}
function periodStats(rows){
 let measured=0,sum=0,min=null,max=null,jitterN=0,jitterSS=0,maxJitter=null,miss=0,alerts=0,known=0,ok=0,counts={}
 for(let r of rows){
  counts[r.status]=(counts[r.status]||0)+1
  if(r.actual!=null){measured++;sum+=r.actual;min=Math.min(min??r.actual,r.actual);max=Math.max(max??r.actual,r.actual)}
  if(['OK','LOSS','DEVIATION'].includes(r.status)&&r.expected!=null)known++
  if(r.status==='OK')ok++
  if(periodAlert(r.status))alerts++
  if(r.status==='LOSS')miss+=r.miss
  if(r.jitter&&r.delta!=null){jitterN++;jitterSS+=r.delta*r.delta;maxJitter=Math.max(maxJitter??0,Math.abs(r.delta))}
 }
 return {measured,known,ok,alerts,miss,min,max,mean:measured?periodRound(sum/measured):null,jitterN,maxJitter:periodRound(maxJitter),rms:jitterN?periodRound(Math.sqrt(jitterSS/jitterN)):null,counts}
}

// Channel-wide schedule verification. Never infer a switch from one ID.
// Each surviving candidate preserves one table, one anchor and ordered slots.
function verifyLINChannel(events,db,settings,plan=[]){
 const result={windows:[],inventory:[],byEvent:new Map()};let work=0
 if(!db)return result
 const groups=new Map()
 for(let e of events){if(e.err||e.quality||['RTR','REQUEST'].includes(e.type))continue
   let seg=e.segment??0,i=periodSegment(plan,e.t),k=seg+':'+i
   if(!groups.has(k))groups.set(k,{seg,i,events:[]});groups.get(k).events.push(e)}
 for(let w of groups.values()){
  let a=w.events,first=a[0],last=a.at(-1),declared=plan[w.i]?.name,choices=(db.schedules||[]).filter(t=>!t.partial&&t.time>0&&(!declared||t.name===declared)),candidates=[]
  let cap=256,overflow=false
  for(let table of choices)for(let [i,slot] of table.slots.entries()){
   let id=slot.id??[...db.frames.values()].find(f=>f.name===slot.name)?.id
   if(id!==first.id)continue
   if(candidates.length>=cap){overflow=true;break}
   candidates.push({table,origin:first.t-slot.at,first:i,last:i})
  }
  // Test against a common time origin, not independently per ID. Keep
  // all feasible ordered slot paths; cap ambiguity rather than guess.
  for(let j=1;j<a.length&&candidates.length&&!overflow;j++){
   let e=a[j],next=new Map()
   if(e.t<=a[j-1].t){candidates=[];break}
   for(let c of candidates){
    let table=c.table,N=table.slots.length
    for(let [i,slot] of table.slots.entries()){
     if(++work>2000000){overflow=true;break}
     let id=slot.id??[...db.frames.values()].find(f=>f.name===slot.name)?.id
     if(id!==e.id)continue
     let priorDelay=table.slots[(i+N-1)%N].delay,tol=2*Math.max(settings.abs,settings.pct*priorDelay/100),center=(e.t-c.origin-slot.at)/table.time
     let lo=Math.ceil(center-tol/table.time-1e-8),hi=Math.floor(center+tol/table.time+1e-8)
     if(hi-lo>cap){overflow=true;break}
     for(let cycle=lo;cycle<=hi;cycle++){
      let k=cycle*N+i;if(k<=c.last)continue
      let v={...c,last:k},key=table.name+'|'+c.origin+'|'+c.first+'|'+k
      if(next.has(key))v.historyAmbiguous=true;next.set(key,v)
      if(next.size>cap){overflow=true;break}
     }
     if(overflow)break
    }
    if(overflow)break
   }
   candidates=[...next.values()]
  }
  let verified=a.length>=2&&!overflow&&candidates.length===1&&!candidates[0].historyAmbiguous, c=verified?candidates[0]:null
  let status=verified?'ALIGNED':overflow?'AMBIGUOUS_BUDGET':a.length<2?'INSUFFICIENT':candidates.length?'AMBIGUOUS':'NO_ALIGNMENT'
  let win={segment:w.seg,from:first.t,to:last.t,status,table:c?.table.name||declared||'',candidateCount:overflow?null:candidates.length}
  result.windows.push(win)
  for(let e of a)result.byEvent.set(e,win)
  // Interior complete schedule slots only. This is observation evidence,
  // not a claim that the sender failed or that the logger was complete.
  if(c){
   let table=c.table,N=table.slots.length,seen=new Map()
   for(let e of a)seen.set(e.id,(seen.get(e.id)||0)+1)
   let nominal=new Map()
   for(let [i,slot] of table.slots.entries()){
    let n=Math.floor((c.last-i)/N)-Math.ceil((c.first-i)/N)+1
    if(n<=0)continue
    let id=slot.id??[...db.frames.values()].find(f=>f.name===slot.name)?.id
    nominal.set(id,(nominal.get(id)||0)+n)
   }
   for(let [id,expected] of nominal){let observed=seen.get(id)||0
    if(expected>observed)result.inventory.push({id,segment:w.seg,from:first.t,to:last.t,table:table.name,expected,observed,status:observed?'SLOT_NOT_OBSERVED':'ID_NOT_OBSERVED'})}
  }
 }
 return result
}
function qualityOf(e,frame){
 if(e.quality)return e.quality
 if(e.err||['RTR','REQUEST'].includes(e.type))return ''
 if(!Number.isFinite(e.t)||e.t<0)return 'INVALID_TIME'
 if(e.declaredBytes!=null&&e.declaredBytes!==e.data.length)return 'DLC_MISMATCH'
 if(frame&&frame.len!==e.data.length)return 'DB_LENGTH_MISMATCH'
 return ''
}
function captureEvidence(events,dbFor,settings,skip){
 let channels=new Map(),quality=new Map(),inventory=[],windows=[],alignment=new Map(),errors=[],limited=false,inventoryWork=0
 for(let [i,e] of events.entries()){
  let db=dbFor(e.bus),q=qualityOf(e,db?.frames.get(e.id))
  if(q)quality.set(e,q)
  if(e.err)errors.push({e,i})
  if(!channels.has(e.bus))channels.set(e.bus,[])
  if(!e.err&&!q&&!['RTR','REQUEST'].includes(e.type))channels.get(e.bus).push(e)
 }
 if(settings)for(let [bus,es] of channels){
  let db=dbFor(bus)
  if(!db||!es.length)continue
  if(db.kind==='LIN'){
   let r=verifyLINChannel(es,db,settings,settings.plan.get(bus)||[])
   for(let x of r.windows){windows.push({...x,bus});if(x.status==='AMBIGUOUS_BUDGET')limited=true}for(let x of r.inventory){if(inventory.length>=20000){limited=true;break}inventory.push({...x,bus})}
   for(let [e,w] of r.byEvent)alignment.set(e,w)
  }else{
   let segments=new Map()
   for(let e of es){let seg=e.segment??0;if(!segments.has(seg))segments.set(seg,[]);segments.get(seg).push(e)}
   for(let [segment,a] of segments){let from=a[0].t,to=a.at(-1).t,seen=new Map()
    for(let e of a){let k=seen.get(e.id);seen.set(e.id,{first:k?.first??e.t,last:e.t,count:(k?.count||0)+1})}
    for(let f of db.frames.values()){
     if(++inventoryWork>250000||inventory.length>=20000){limited=true;break}
     if(f.sendType!=='cyclic'||!(f.cycle>0))continue
     let observed=seen.get(f.id),t= Math.max(settings.abs,f.cycle*settings.pct/100)
     if(!observed&&to-from>f.cycle+t)inventory.push({bus,id:f.id,segment,from,to,expected:null,observed:0,status:'ID_NOT_OBSERVED'})
     else if(observed&&to-observed.last>f.cycle+t)inventory.push({bus,id:f.id,segment,from:observed.last,to,expected:null,observed:observed.count,status:'TAIL_NOT_OBSERVED'})
    }
   }
  }
 }
 return {quality,inventory,windows,alignment,errors,limited,unparsed:skip?.size>0}
}

// Local timing settings and diagnostics. The manual gap limit is a fallback.
const periodOn=log.field('周期自动校验|周期自動照合|Automatic cycle check',0,['启用|有効|On','关闭|無効|Off'])
const periodAbs=log.field('最小容差 ms|最小許容差 ms|Absolute tolerance ms',1,'number')
const periodPct=log.field('相对容差 %|相対許容差 %|Relative tolerance %',10,'number')
const mappingConfirmed=log.field('已核对本次日志的通道与数据库版本|今回のログとDBバージョンを確認済み|Confirm channel/database revision for this capture',1,['已核对|確認済|Confirmed','未核对|未確認|Not confirmed'])
const periodPlan=log.field('LIN 调度切换（可选）|LIN 切替指定（任意）|LIN schedule changes (optional)','','area',true)
periodPlan.placeholder='LIN1,0,Normal\nLIN1,1000,Slow'
periodPlan.rows=2
const cycleHint=E('p',tr('留空自动推断；已知切换时刻可逐行输入 通道,日志时刻ms,表名。容差取 max(ms, % × 期望间隔)。未知周期才使用统一上限。|空欄は推定。既知の切替はチャネル,ログ時刻ms,テーブル名を1行ずつ。許容差=max(ms, % × 期待間隔)。共通上限は周期不明時のみ。|Blank = infer. Known changes: channel, log time ms, table name per line. Tolerance = max(ms, % × expected interval). Gap limit applies only when timing is unknown.'))
log.form.after(cycleHint)
const periodLabels={
 OK:'正常|正常|OK',DEVIATION:'⚠ 周期偏差|⚠ 周期逸脱|⚠ Timing deviation',LOSS:'⚠ 疑似丢帧|⚠ 欠落疑い|⚠ Suspected loss',
 'SWITCH?':'⚠ 可能切换|⚠ 切替の可能性|⚠ Possible switch',SWITCH:'⚠ 指定切换边界|⚠ 指定切替境界|⚠ Declared switch boundary',
 PHASE:'⚠ 顺序不符|⚠ 順序不一致|⚠ Phase mismatch',AMBIGUOUS:'⚠ 多解待确认|⚠ 複数候補|⚠ Ambiguous',
 TIMEBASE:'⚠ 时基不确定|⚠ 時間基準不明|⚠ Timebase uncertain',QUALITY:'⚠ 数据质量异常|⚠ データ品質異常|⚠ Data quality',UNVERIFIED:'⚠ LIN 全局调度未验证|⚠ LIN 全体未検証|⚠ LIN schedule unverified',UNSCHEDULED:'⚠ 不在指定表|⚠ 指定表にない|⚠ Not in selected table',UNKNOWN:'未定义|未定義|Unknown'
}
const periodReasons={
 NONPOSITIVE:'重复时间或时基回退，不判正常|重複時刻・時間基準の戻り、判定不可|Duplicate or backward timestamp; no pass verdict',
 LOSS_OR_MATCH:'合法间隔与漏帧解释同时成立|正規間隔と欠落の両方が成立|Valid interval and missing-frame explanations overlap',
 CAPTURE_QUALITY:'采集含未解析或无效记录，不能判正常|未解析・無効レコードあり、正常判定不可|Capture contains unparsed or invalid records; no pass verdict',
 CHANNEL_UNVERIFIED:'整条通道槽位或相位无法唯一确认|チャネル全体のスロット・位相が確定できない|Whole-channel slot alignment not verified',
 MATCH:'按预期顺序到达|期待順で受信|Matched expected sequence',
 OUTSIDE:'不在当前期望容差内；检查发送任务、总线负载、休眠或采集中断|許容差外。送信処理・バス負荷・スリープ・取得中断を確認|Outside tolerance; check sender task, bus load, sleep or capture interruption',
 OUTSIDE_AMBIG:'超出候选容差，但相位不唯一；需核对调度|候補の許容差外だが位相未確定。スケジュール確認|Outside candidate bands, phase uncertain; check schedule',
 MULTI_SLOT:'跨过多个预期出现位置；核查发送端、捕获遗漏及错误帧|複数の予定スロットを経過。送信・取得漏れ・エラーフレームを確認|Spans multiple expected occurrences; check sender, capture loss and error frames',
 OTHER_TABLE:'另一调度表可解释此间隔；需核对实际调度|別テーブルで説明可能。実際のスケジュールを確認|Another table fits; confirm actual schedule',
 BOUNDARY:'已指定切换；跨边界不判丢帧|指定切替を横断。欠落判定なし|Declared boundary; no loss verdict across it',
 SEQUENCE:'间隔值可匹配但顺序不符；重新同步|間隔は一致するが順序不一致。再同期|Interval fits but phase order does not; resync',
 OVERLAP:'容差内有多个不同期望值|許容差内に複数の期待値|Multiple nominal values within tolerance',
 LOSS_OR_PHASE:'可能丢帧或相位改变|欠落または位相変化の可能性|Loss or phase change both fit',
 MULTIPLE_LOSS:'可能丢帧数不唯一|欠落数の候補が複数|Multiple loss counts fit',
 NOT_IN_TABLE:'指定表无该固定时隙，不能判周期|指定表に固定スロットなし。周期判定不可|No fixed slot in selected table',
 NO_PROFILE:'数据库无可用周期；检查匹配、旧库或事件型帧|周期定義なし。照合・旧DB・イベント型を確認|No usable cycle; check mapping, legacy DB or event-driven traffic'
}
const periodText=r=>tr(periodLabels[r.status])
function lookupDB(channel){
 if(trace.caseDB)return trace.caseConfirmed&&String(mappingConfirmed.value)==='0'?trace.caseDB.get(channel):undefined
 return trace.demo?trace.sample?.kind===channel.replace(/\d+$/,'')?trace.sample:undefined:(String(mappingConfirmed.value)==='0'&&databases.get(channel)?.schema===2&&databases.get(channel)?.sha256?databases.get(channel):undefined)
}
function timingSettings(){
 let abs=number(periodAbs),pct=number(periodPct)
 if(abs<0||pct<0||pct>=100)bad('容差须 ≥0 且相对容差 <100%|許容差は0以上、相対は100%未満|Tolerance ≥0 and relative tolerance <100%')
 let plan
 try{plan=parsePeriodPlan(periodPlan.value,lookupDB)}catch(e){bad('调度输入无效|スケジュール指定が無効|Invalid schedule plan') }
 return {abs,pct,maxMissing:8,plan}
}
function cycleGroup(g,settings){
 let [channel,id]=g.k.split(' '),database=lookupDB(channel),frame=database?.frames.get(id)
 let profiles=periodProfiles(database,frame),plan=settings.plan.get(channel)||[],alignedTables=new Set(g.points.map(e=>trace.integrity?.alignment.get(e)).filter(w=>w?.status==='ALIGNED').map(w=>w.table)),mixedTypes=new Set(g.points.map(e=>e.type||'DATA')).size>1
 if(channel.startsWith('LIN')&&!plan.length&&alignedTables.size===1)profiles=profiles.filter(p=>alignedTables.has(p.name))
 let phaseCost=g.points.length*profiles.reduce((n,p)=>n+p.seq.length,0),overBudget=phaseCost>2000000;let tracker=makePeriodTracker(overBudget?[]:profiles,settings,plan),rows=[],prior=null
 for(let e of g.points){
  if(prior&&(prior.segment??0)!==(e.segment??0)){tracker=makePeriodTracker(profiles,settings,plan);prior=null}
  let r=tracker(e.t);if(r&&overBudget){r={...r,status:'UNVERIFIED',miss:null,jitter:false,note:'CHANNEL_UNVERIFIED'};trace.integrity.limited=true}
  if(r&&r.status==='OK'&&r.expected!=null&&Math.max(e.resolution||0,prior?.resolution||0)>=r.expected){r={...r,status:'TIMEBASE',miss:null,jitter:false,note:'NONPOSITIVE'}}
  if(r&&channel.startsWith('LIN')&&r.status!=='SWITCH'&&trace.integrity?.alignment.get(e)?.status!=='ALIGNED'){
   r={...r,status:'UNVERIFIED',miss:null,jitter:false,note:'CHANNEL_UNVERIFIED'}
  }
  if(r&&['OK','LOSS','DEVIATION'].includes(r.status)&&(mixedTypes||trace.integrity?.unparsed||trace.integrity?.limited||trace.integrity?.quality.size)){
   r={...r,status:'QUALITY',miss:null,jitter:false,note:'CAPTURE_QUALITY'}
  }
  if(r){Object.assign(r,{e,prior,group:g.k,frame:frame?.name||'',db:database?.file||(trace.demo?'Demo':'')})
   rows.push(r)}
  prior=e
 }
 return {rows,profiles,frame,db:database,stats:periodStats(rows)}
}
function renderPeriods(groups,all,graph,settings,events){
 const p=E('section');p.style.cssText='border:1px solid #295063;border-radius:9px;padding:12px;margin:15px 0'
 log.out.append(p);p.append(E('h4',tr('通信周期诊断|通信周期診断|Communication cycle diagnostics')))
 let counts=periodStats(all)
 let a=E('div');a.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(115px,1fr));gap:8px'
 for(let [title,value,col] of [
  ['有周期依据的间隔|周期定義のある間隔|Defined intervals',counts.known,'#51e6df'],
  ['未定义间隔|未定義間隔|Undefined intervals',counts.measured-counts.known,'#a5bbce'],
  ['待确认间隔|要確認間隔|Review intervals',counts.alerts,'#ffc484'],
  ['疑似丢帧数|欠落疑い数|Suspected missing',counts.miss,'#ffc484'],
  ['最大绝对抖动 ms|最大絶対ジッタ ms|Max abs jitter ms',counts.maxJitter??'—','#51e6df']]){
  let box=E('div'),v=E('strong',value);box.style.cssText='background:#071621;padding:10px;border-radius:6px';v.style.cssText='display:block;font-size:24px;color:'+col
  box.append(v,E('small',tr(title)));a.append(box)
 }p.append(a)
 p.append(E('p',tr('橙色 = 疑似周期问题或切换，红色 = 日志错误。丢帧和原因均为线索，不是根因结论。丢帧行的期望值为跨越的多个间隔之和。未观测 ID 和尾部静默单独显示，不计为确认丢帧。|橙=周期問題または切替候補、赤=ログエラー。欠落・原因は手掛かりであり断定しません。欠落行の期待値は複数間隔の合計。未観測IDと末尾の無通信は別表示、欠落確定ではありません。|Amber = timing issue or switch candidate; red = logged error. Loss and cause are clues, not conclusions. For loss rows, expected gap is the sum of crossed intervals. Unobserved IDs and tail silence are separate evidence, not confirmed loss.').trim()))
 const exportBtn=E('button',tr('导出周期诊断 Excel|周期診断 Excel 出力|Export cycle diagnostics Excel'))
 p.append(exportBtn)
 const headings=['Bus','ID','Dir','Frame','DB','设计周期序列 ms|設計間隔列 ms|Nominal sequence ms','间隔数|間隔数|Intervals','正常|正常|OK','待确认|要確認|Review','疑似丢帧|欠落疑い|Suspected lost','Min ms','Mean ms','Max ms','Max abs jitter ms','RMS jitter ms','抖动样本数|ジッタ件数|Jitter samples']
 const summaries=[...groups.values()].filter(g=>g.period).map(g=>{
  let a=g.period,s=a.stats,[ch,id,dir]=g.k.split(' ')
  return [ch,id,dir,a.frame?.name||'',a.db?.file||(trace.demo?'Demo':''),a.profiles.map(p=>p.name+': '+p.seq.map(periodRound).join(' → ')).join(' / '),s.measured,s.ok,s.alerts,s.miss,s.min,s.mean,s.max,s.maxJitter,s.rms,s.jitterN]
 })
 const detailHead=['#','Bus','ID','Dir','Frame','DB','前一帧 ms|前フレーム ms|Previous ms','当前帧 ms|現在フレーム ms|Current ms','实际 ms|実測 ms|Actual ms','期望 ms|期待 ms|Expected ms','容差 ms|許容差 ms|Tolerance ms','偏差 ms|偏差 ms|Deviation ms','疑似丢帧|欠落疑い|Suspected lost','判定|判定|Status','候选调度|候補テーブル|Candidate table','原因线索|原因の手掛かり|Diagnostic clue','前一数据|前データ|Previous payload','当前数据|現データ|Current payload','期间同通道错误数|間隔内同一CHエラー数|Same-channel errors in gap','首个相关错误|最初の関連エラー|First correlated error']
 const row=r=>[r.index,...r.group.split(' '),r.frame,r.db,periodRound(r.prior.t),periodRound(r.e.t),r.actual,r.expected,r.tol,r.delta,r.miss,periodText(r),r.source,tr(periodReasons[r.note])+(r.alternatives?' · '+r.alternatives.join(' / '):''),hexdata(r.prior.data),hexdata(r.e.data),r.busErrors,r.firstBusError?periodRound(r.firstBusError.t)+' ms · '+r.firstBusError.err:'']
 const clean=r=>r.map(x=>x??'')
 let alerts=all.filter(r=>periodAlert(r.status))
 exportBtn.onclick=()=>{
  if(events.length>20000||(trace.evidence||[]).length>40000||trace.sourceSize>16*1024*1024){log.msg(tr('完整原始证据Excel仅限2万帧、4万记录、16 MiB。请拆分原始日志；故障包可导出初步定位报告。|全証拠Excelは2万フレーム・4万記録・16 MiBまで。元ログを分割、または一次切り分け報告を利用。|Full evidence Excel limited to 20,000 frames, 40,000 records and 16 MiB. Split original log or export initial triage report.'),true);return}
  exportBtn.disabled=true
  try{
   let meta=[['Setting','Value'],['Tolerance ms',settings.abs],['Tolerance %',settings.pct],['Max suspected losses per gap',settings.maxMissing],['Scope',bus.value+' / '+id.value],['Schedule overrides',periodPlan.value],['Trace',trace.demo?'Demo':trace.source||file.files[0]?.name||''],['Note','Suspected only; unobserved IDs/slots separately reported, no confirmed losses. Jitter excludes uncertain phase, losses and switches.']]
   let rawHead=['Index','Source','Position kind','Record/offset','Segment','Time ms','Raw time','Unit','Bus','ID','IDE','Dir','Type','DLC','Declared bytes','Actual bytes','Payload','Error','Quality','Raw record']
   let rawRow=(e,i)=>[i,e.source||trace.source||'Demo',e.position||'',e.record??'',e.segment??0,e.t,e.rawTime??e.t,e.timeUnit||'ms',e.bus,e.id,e.ide||'',e.dir,e.type||(e.err?'ERROR':'DATA'),e.dlc??e.data.length,e.declaredBytes??e.data.length,e.data.length,hexdata(e.data),e.err,trace.integrity?.quality.get(e)||'',e.raw||'']
   meta.push(['Schema','13.1'],['Evidence scope','RawEvidence and RawErrors: entire capture; intervals: selected scope'],['Capture segments',trace.segments||1],['Source size',trace.sourceSize??''],['Source SHA-256',trace.sha256||'Unavailable'],['Database binding',trace.demo?'Demo':String(mappingConfirmed.value)==='0'?'Confirmed by operator':'Unconfirmed'])
   for(let channel of new Set(events.map(e=>e.bus))){let db=lookupDB(channel);meta.push(['Database '+channel,db?db.file+' | '+(db.sha256||'Demo'):'Unverified / none'])}
   let sheets=[['Settings',meta],['Summary',[headings.map(tr),...summaries.map(clean)]],['Intervals',[detailHead.map(tr),...all.map(r=>clean(row(r)))]],['Alerts',[detailHead.map(tr),...alerts.map(r=>clean(row(r)))]],
   ['RawErrors',[rawHead,...(trace.integrity?.errors||[]).map(({e,i})=>rawRow(e,i))]],['RawEvidence',[rawHead,...events.map(rawRow)]],
   ['ParseCoverage',[['Source','Position','Record','Disposition','Reason','Event index','Raw'],...(trace.evidence||[]).map(x=>[x.source,x.position,x.index,x.disposition,x.reason||'',x.event??'',x.raw])]],
   ['Unobserved',[['Bus','ID','Segment','From ms','To ms','Table','Expected slots','Observed','Status'],...(trace.integrity?.inventory||[]).map(x=>[x.bus,x.id,x.segment,x.from,x.to,x.table||'',x.expected??'',x.observed,x.status])]],
   ['ScheduleAlignment',[['Bus','Segment','From ms','To ms','Table','Status','Candidates'],...(trace.integrity?.windows||[]).map(x=>[x.bus,x.segment,x.from,x.to,x.table,x.status,x.candidateCount??''])]]]
   let a=E('a');a.href=URL.createObjectURL(window.workbook(sheets,{numeric:true}));a.download='Ben-cycle-diagnostics.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }catch(err){log.msg(tr('导出失败；请拆分原始日志后重试。|出力失敗。元ログを分割して再試行。|Export failed; split the original log and retry.'),true)}
  finally{exportBtn.disabled=false}
 }
 if(summaries.length)log.table(headings,summaries.map(clean),true)
 const caption=E('h4',tr('周期异常 · 点击定位波形|周期異常 · クリックで波形へ|Timing alerts · locate on waveform'));log.out.append(caption)
 if(!alerts.length)log.out.append(E('p',counts.known?tr('已校验间隔无告警，不代表整条总线正常。|照合区間に警告なし。バス全体の正常を示さない。|No alerts in checked intervals; not a whole-bus pass.'):tr('没有可校验周期；先导入对应的 LDF 或 DBC。|周期照合不可。対応LDF/DBCを読込。|No checkable cycle; import the matching LDF or DBC.')))
 else log.table(['#','Bus','ID','Dir','ms','实际 ms|実測 ms|Actual ms','期望 ms|期待 ms|Expected ms','偏差 ms|偏差 ms|Deviation ms','判定|判定|Status','同通道错误|同一CHエラー|Channel errors','线索|手掛かり|Clue'],alerts.slice(0,150).map(r=>{
  let b=E('button','#'+r.index);b.onclick=()=>graph(r.index,true)
  return [b,...r.group.split(' '),periodRound(r.e.t),r.actual??'—',r.expected??'—',r.delta??'—',periodText(r),r.busErrors,tr(periodReasons[r.note])]
 }),false)
 if(alerts.length>150)log.out.append(E('small','150 / '+alerts.length+' · Excel'))
}

function mountScope(events,issues,groups,key,inspect){
if(!groups.size)return
const root=E('div'),canvas=E('canvas'),chart=E('div'),legend=E('div'),bar=E('div'),read=E('div'),controls=E('div'),picker=E('select'),source=E('select'),note=E('div')
root.className='signalScope';root.id='graphics'
root.append(E('style',`
#bench .signalScope{overflow:hidden;padding:14px;background:#06131f;border:1px solid #295063;border-radius:9px;margin:15px 0;font-size:14px}
#bench .signalScope canvas{position:static;display:block;width:100%;touch-action:pan-y;cursor:crosshair}
#bench .signalScope .channels{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
#bench .signalScope button{font-size:14px;margin:3px 4px 3px 0;padding:8px 10px}
#bench .signalScope select{max-width:100%;min-width:0;padding:7px}
#bench .signalScope .pick{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,145px),1fr));gap:8px;align-items:end}
#bench .signalScope .pick input{padding:8px}
#bench .signalScope .readout{font:14px/1.7 monospace;color:#d0deeb;margin:9px 0}
#bench .signalScope .focus{color:#ffb180}
#bench .signalScope .rail{position:absolute;pointer-events:none;top:9px;bottom:30px;border-left:1px dashed white}
#bench .signalScope .chart{position:relative}
#bench .signalScope summary{border:0}
`))
let items=Array.from(groups.values()).sort((a,b)=>b.faults-a.faults||b.changes.size-a.changes.size||b.points.length-a.points.length)
let min=Infinity,max=-Infinity
for(let g of items){min=Math.min(min,g.first);max=Math.max(max,g.last)}
if(max===min){max+=1}
let colors=['#51e6df','#ffce75','#b3a0ff','#83ceff','#f893ca','#adf084']
let {matches,missing}=matchDefs(items)
let state=trace.scope
if(!state||state.key!==key){
let tracks=[]
for(let g of items.filter(q=>q.points.length).slice(0,3)){
for(let i of [...g.changes].slice(0,2))if(tracks.length<5)tracks.push({k:g.k,i})
if((g.points.length>1||!g.width)&&tracks.length<6)tracks.push({k:g.k,i:-1})
if(!g.changes.size&&g.width&&tracks.length<6)tracks.push({k:g.k,i:0})}
state=trace.scope={key,rawTracks:tracks.slice(),tracks:matches.length?matches.slice(0,6):tracks,a:min,b:max,cursor:issues.length?events[issues[0][0]].t:max,ref:null,issue:0}
}
let S=state,tracks=S.tracks,W=0,Ht=0,left=62,right=16,dx=1,range=1,cache=new Map()
const label=t=>t.k.trim()+' / '+(t.def?(t.def.fault?'⚑ ':'')+t.def.name+(t.def.unit?' ['+t.def.unit+']':''):t.spec?t.spec.name:t.i===-1?'Δt ms':t.i===-2?tr('期望间隔 ms|期待間隔 ms|Expected gap ms'):t.i===-3?tr('偏差 ms|偏差 ms|Deviation ms'):'B'+t.i)
const fmt=v=>v==null?'—':String(+v.toFixed(5))
const button=(p,s,fn)=>{let b=E('button',tr(s));b.onclick=fn;p.append(b);return b}
function nearest(a,t){let l=0,h=a.length;while(l<h){let m=(l+h)>>1;if(a[m].t<=t)l=m+1;else h=m}return l-1}
function val(t,e,j){
if(!e)return null
if(t.def)return e.data.length===t.dlc?physical(t.def,codeOf(t.def,e)):null
if(!t.spec){if(t.i===-2||t.i===-3){let r=trace.cycleByEvent?.get(e);return t.i===-2?r?.expected??null:r?.delta??null}return t.i<0?(j?+(e.t-groups.get(t.k).points[j-1].t).toFixed(5):null):e.data[t.i]??null}
let {bits,signed,f,o}=t.spec,x=0
for(let k of bits){if(k>=e.data.length*8)return null;x=x*2+((e.data[k>>3]>>(k%8))&1)}
if(signed&&x>=2**(bits.length-1))x-=2**bits.length
return x*f+o}
function getData(t){
if(cache.has(t))return cache.get(t)
let a=groups.get(t.k).points,d=new Float64Array(a.length)
for(let i=0;i<a.length;i++)d[i]=val(t,a[i],i)??NaN
cache.set(t,d);return d}
const x=t=>left+(t-S.a)*dx/range
let cursor=E('div'),ref=E('div'),legendValues=[]
cursor.className=ref.className='rail';ref.style.borderColor='#ffce75'
chart.className='chart';chart.append(canvas,cursor,ref)
legend.className='channels';read.className='readout';controls.className='pick'
root.append(E('small','GRAPHICS  /  '+tr('信号变化|信号波形|Signal history')),bar,chart,read,legend,note,controls)
log.out.append(root)
let report=E('div');report.className='readout'
report.textContent=trace.demo?tr('演示数据 · 不加载项目数据库|デモ・DB 未使用|Demo · databases bypassed'):matches.length?tr('匹配信号 |一致した信号 |Matched signals ')+matches.length+' · '+tr('⚑ 按名称提示故障类信号，非故障判定。单位以数据库为准。|⚑ 名称から抽出した異常関連信号。故障判定ではありません。単位は DB 参照。|⚑ marks fault-related names, not confirmed faults. Units from database.') :tr('原始数据 · 未匹配信号定义|生データ・定義なし|Raw data · no matching definitions')
if(missing)report.textContent+=' · DLC ≠ DB × '+missing
root.insertBefore(report,bar)
if(matches.length){
button(bar,'信号优先|信号優先|Signals',()=>{tracks=S.tracks=matches.slice(0,6);cache.clear();list()})
button(bar,'原始字节|生バイト|Raw bytes',()=>{tracks=S.tracks=S.rawTracks.slice();cache.clear();list()})}
let rail=E('div'),slider=E('input'),spanText=E('div')
rail.style.cssText='display:flex;align-items:center;gap:8px'
slider.type='range';slider.min=0;slider.max=100000;slider.step=1;slider.value=0
slider.setAttribute('aria-label',tr('左右滚动时间轴|時間軸スクロール|Pan timeline'))
slider.style.cssText='min-width:0;flex:1;accent-color:#51e6df;padding:0;cursor:ew-resize'
function pan(r){let w=S.b-S.a;if(w>=max-min-1e-9){w/=2;let d=r>0?max-w:min;windowAt(d,d+w);return}let d=S.a+w*r;windowAt(d,d+w)}
button(rail,'←',()=>pan(-.5));rail.append(slider);button(rail,'→',()=>pan(.5))
slider.oninput=()=>{let w=S.b-S.a,d=min+(max-min-w)*(+slider.value/100000);windowAt(d,d+w)}
spanText.style.cssText='font:12px monospace;color:#aac0d4'
chart.after(rail,spanText)
let hint=E('p',tr('各轨独立纵轴。B0 为第一个字节，阶梯线保持上次有效值，红线为日志错误，橙线为间隔告警。点击设 A，移动看 B，拖动放大。|各軸は独立。B0 は先頭バイト。直近値を保持し赤はエラー、橙は間隔警告。クリックで A、移動で B、ドラッグで拡大。|Independent scales. B0 is the first byte. Steps hold the last valid sample. Red marks errors, amber marks gaps. Click for A, move for B, drag to zoom.'))
root.append(hint)
function values(){
for(let [line,v] of [[cursor,S.cursor],[ref,S.ref]]){
line.hidden=v==null||v<S.a||v>S.b;line.style.left=x(v)+'px'}
read.textContent=(S.ref==null?'':'A '+fmt(S.ref)+' ms   ·   Δ '+fmt(S.cursor-S.ref)+' ms   ·   ')+'B '+fmt(S.cursor)+' ms'
tracks.forEach((t,i)=>{let a=groups.get(t.k).points,j=nearest(a,S.cursor),v=val(t,a[j],j),k=nearest(a,S.ref),u=val(t,a[k],k)
let code=t.def&&a[j]?.data.length===t.dlc?codeOf(t.def,a[j]):null,stateName=t.def?.states.get(code)
legendValues[i].textContent=label(t)+'  '+(stateName!=null?stateName+' ('+code+')':(v==null&&code!=null?'RAW '+code:fmt(v)+(v!=null&&t.def?.unit?' '+t.def.unit:'')))+(v!=null&&!t.spec&&t.i>=0?' (0x'+H(v)+')':'')+(S.ref!=null&&u!=null&&v!=null?'  Δ '+fmt(v-u):'')+'  ×'})}
function draw(){
let room=max-min-(S.b-S.a)
slider.disabled=room<=1e-9
slider.value=slider.disabled?0:Math.round((S.a-min)*100000/room)
spanText.textContent=fmt(S.a)+' — '+fmt(S.b)+' ms · '+(slider.disabled?tr('全程 · 点击 ＋ 或拖动放大后可左右滚动|全体・＋ またはドラッグで拡大後にスクロール|Full range · zoom with + or drag to enable scrolling'):tr('左右滚动|横スクロール|Pan timeline'))
W=chart.clientWidth;if(!W)return
Ht=Math.max(1,tracks.length)*100+52
let r=Math.min(2,window.devicePixelRatio||1)
canvas.style.height=Ht+'px';canvas.width=Math.round(W*r);canvas.height=Math.round(Ht*r)
let ctx=canvas.getContext('2d');ctx.scale(r,r);ctx.font='11px monospace'
left=W<420?45:66;dx=W-left-right;range=S.b-S.a
function line(x1,y1,x2,y2,color){ctx.beginPath();ctx.strokeStyle=color;ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke()}
const steps=Math.max(1,Math.floor(dx/115))
for(let i=0;i<=steps;i++){let xx=left+dx*i/steps
line(xx,10,xx,Ht-30,'#203b50');ctx.fillStyle='#a4bdd0';ctx.textAlign=i===0?'left':i===steps?'right':'center';ctx.fillText(fmt(S.a+range*i/steps)+' ms',xx,Ht-10,Math.max(54,dx/steps-3))}
tracks.forEach((t,i)=>{
let g=groups.get(t.k),a=g.points,d=getData(t),from=Math.max(0,nearest(a,S.a)),to=nearest(a,S.b),lo=Infinity,hi=-Infinity,y0=36+i*100,bottom=y0+58
for(let j=from;j<=to;j++)if(isFinite(d[j])){lo=Math.min(lo,d[j]);hi=Math.max(hi,d[j])}
ctx.fillStyle=colors[i];ctx.textAlign='left';ctx.fillText(label(t),left,y0-10,dx)
for(let yy of [bottom,y0,(bottom+y0)/2])line(left,yy,W-right,yy,'#163447')
if(!isFinite(lo)){ctx.fillText('—',left,y0+25);return}
ctx.textAlign='right';ctx.fillStyle='#b3ccdc'
ctx.fillText(fmt(hi),left-6,hi===lo?y0+33:y0+4,left-8)
if(hi!==lo)ctx.fillText(fmt(lo),left-6,bottom+4,left-8)
let y=v=>hi===lo?y0+29:bottom-(v-lo)/(hi-lo)*58
ctx.beginPath();ctx.strokeStyle=colors[i];ctx.lineWidth=1.65
let last=-1
for(let j=from;j<=to;j++){
let xx=Math.max(left,x(a[j].t))
if(last>=0)ctx.lineTo(xx,y(d[last]))
if(!isFinite(d[j])){last=-1;continue}
if(last<0)ctx.moveTo(xx,y(d[j]));else ctx.lineTo(xx,y(d[j]))
last=j}
if(last>=0)ctx.lineTo(W-right,y(d[last]));ctx.stroke();ctx.lineWidth=1
if(to-from<150){ctx.fillStyle=colors[i];for(let j=from;j<=to;j++)if(isFinite(d[j])&&a[j].t>=S.a)ctx.fillRect(x(a[j].t)-2,y(d[j])-2,4,4)}
})
if(!tracks.length){ctx.fillStyle='#e9c482';ctx.textAlign='left';ctx.fillText('EVENTS  /  '+issues.length,left,62)}
let seen=new Set()
for(let [j] of issues){let e=events[j],xx=x(e.t),k=Math.round(xx)+'/'+!!e.err
if(xx<left||xx>W-right||seen.has(k))continue
seen.add(k);let color=e.err?'#ff696f':'#ffae42';line(xx,8,xx,Ht-30,color);ctx.fillStyle=color;ctx.fillRect(xx-3,4,6,6)}
values()}
function windowAt(a,b){
let w=Math.min(max-min,Math.max(Math.min(.00001,max-min),b-a));S.a=Math.max(min,Math.min(max-w,a));S.b=S.a+w;if(S.cursor<S.a||S.cursor>S.b)S.cursor=(S.a+S.b)/2;draw()}
function zoom(z){let m=S.cursor>=S.a&&S.cursor<=S.b?S.cursor:(S.a+S.b)/2,h=(S.b-S.a)*z/2;windowAt(m-h,m+h)}
function list(){
legend.replaceChildren();legendValues=tracks.map((t,i)=>{
let b=button(legend,'×',()=>{tracks.splice(i,1);cache.delete(t);list()});b.style.color=colors[i];return b})
draw()}
function addTrack(t){
if(tracks.length>=6){note.textContent=tr('最多六轨，先点 × 移除一轨。|最大6本。× で削除してください。|Six tracks maximum. Remove one with ×.');return}
note.textContent='';tracks.push(t);list()}
function point(ev){return S.a+Math.max(0,Math.min(1,(ev.clientX-canvas.getBoundingClientRect().left-left)/dx))*range}
let anchor=null
canvas.onpointerdown=e=>{anchor=point(e);canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{S.cursor=point(e);values()}
canvas.onpointercancel=()=>anchor=null
canvas.onpointerup=e=>{if(anchor==null)return
S.cursor=point(e);if(Math.abs(S.cursor-anchor)*dx/range>7)windowAt(Math.min(anchor,S.cursor),Math.max(anchor,S.cursor))
else{S.ref=S.cursor;values()}anchor=null}
button(bar,'＋',()=>zoom(.5));button(bar,'−',()=>zoom(2))
button(bar,'全程|全体|Fit',()=>windowAt(min,max))
button(bar,'清除 A|A 解除|Clear A',()=>{S.ref=null;values()})
note.className='focus'
function focus(j,period=false,signal=null,priorIndex=null,priorSignal=null){
let e=events[j];S.cursor=e.t
function signalTrack(event,name){if(name&&event){let def=groups.get(event.bus+' '+event.id+' '+event.dir)?.defs?.find(t=>t.def.name===name);if(def&&!tracks.some(t=>t.k===def.k&&t.def===def.def)){if(tracks.length>=6)tracks.pop();tracks.unshift(def);list()}}}
signalTrack(e,signal);if(priorIndex!=null)signalTrack(events[priorIndex],priorSignal)
let r=trace.cycleByEvent?.get(e)
if(r&&(period||periodAlert(r.status))){let k=e.bus+' '+e.id+' '+e.dir;for(let i of [-1,-2])if(!tracks.some(t=>t.k===k&&t.i===i)){if(tracks.length>=6)tracks.pop();tracks.unshift({k,i})}list()}
let g=groups.get(e.bus+' '+e.id+' '+e.dir),pts=g?.points||[],k=nearest(pts,e.t)
let unit=pts.length>1?(pts.at(-1).t-pts[0].t)/(pts.length-1):(max-min)/30
let half=Math.max(0.001,unit*4)
windowAt(Math.min(r&&(period||periodAlert(r.status))?Math.min(e.t-half,r.prior.t-half/2):e.t-half,priorIndex!=null&&events[priorIndex]?events[priorIndex].t-half/2:Infinity),e.t+half)
note.textContent='#'+j+'   '+fmt(e.t)+' ms · '+e.bus+' '+e.id+'   '+(e.err||(r?periodText(r)+' · Δt '+fmt(r.actual)+' / '+fmt(r.expected)+' ms · '+tr(periodReasons[r.note]):'Δt'))
if(rowsReady())inspect(j)}
function rowsReady(){return !+mode.value||issues.length>0}
if(issues.length){
function navIssue(i){S.issue=(i+issues.length)%issues.length;focus(issues[S.issue][0])}
button(bar,'◀',()=>navIssue(S.issue-1))
button(bar,tr('定位异常|異常へ|Focus alert')+' × '+issues.length,()=>navIssue(S.issue))
button(bar,'▶',()=>navIssue(S.issue+1))}
let valid=items.filter(g=>g.points.length)
for(let g of valid)picker.add(new Option(g.k+(g.frame?' · '+g.frame:''),g.k))
function choices(){let g=groups.get(picker.value);source.replaceChildren()
if(!g)return
g.defs.forEach((t,i)=>source.add(new Option((t.changed?'● ':'')+(t.def.fault?'⚑ ':'')+t.def.name+(t.def.unit?' ['+t.def.unit+']':''),'s'+i)))
for(let i=0;i<g.width;i++)source.add(new Option('B'+i+(g.changes.has(i)?' •':''),i))
source.add(new Option('Δt ms',-1));if(g.period?.rows.some(r=>r.expected!=null)){source.add(new Option(tr('期望间隔 ms|期待間隔 ms|Expected gap ms'),-2));source.add(new Option(tr('偏差 ms|偏差 ms|Deviation ms'),-3))}}
picker.onchange=choices;choices()
if(valid.length){
picker.setAttribute('aria-label','Bus ID');source.setAttribute('aria-label','Byte')
controls.append(picker,source)
button(controls,'＋ 添加轨道|＋ 追加|＋ Add track',()=>{if(source.value.startsWith('s')){let t=groups.get(picker.value).defs[+source.value.slice(1)]
if(!tracks.some(x=>x.k===t.k&&x.def===t.def))addTrack(t);return}
if(!tracks.some(t=>t.k===picker.value&&t.i===+source.value))addTrack({k:picker.value,i:+source.value})})
let custom=E('details'),fields=E('div');fields.className='pick'
custom.append(E('summary',tr('自定义信号 · 位段与物理值|信号設定・物理値|Custom signal · bit field and scaling')),fields);root.append(custom)
function input(title,v,type='number'){let l=E('label',tr(title)),x=E('input');x.type=type;x.value=v;x.step='any';l.append(x);fields.append(l);return x}
let name=input('信号名 / 单位|信号名 / 単位|Name / unit','Signal','text'),start=input('起始位|開始ビット|Start bit',0),length=input('长度|長さ|Length',8),f=input('系数|係数|Factor',1),o=input('偏移|オフセット|Offset',0),encoding=E('select')
for(let s of ['Intel U','Intel S','Motorola U','Motorola S'])encoding.add(new Option(s))
fields.append(encoding)
custom.append(E('p',tr('使用上方选中的通道和 ID。DBC 位编号，U 无符号，S 有符号，最多 32 位。|上で選択中の ID、DBC ビット番号、U 符号なし・S 符号あり、最大32ビット。|Uses selected bus/ID and DBC bit numbering. U unsigned, S signed. Up to 32 bits.')))
button(custom,'＋ 绘制|＋ 描画|＋ Plot',()=>{
let k=+start.value,n=+length.value,m=encoding.selectedIndex>=2,bits=[]
let ok=[start,length,f,o].every(x=>x.value!==''&&isFinite(+x.value))&&Number.isInteger(n)&&n>=1&&n<=32&&Number.isInteger(k)
if(ok)for(let j=0;j<n;j++){if(k<0||k>=groups.get(picker.value).width*8){ok=false;break}bits.push(k);k=m?(k%8?k-1:k+15):k+1}
if(!ok){note.textContent=tr('检查位范围与系数|ビット範囲と係数を確認|Check bit range and scaling');return}
addTrack({k:picker.value,spec:{bits:m?bits:bits.reverse(),signed:encoding.selectedIndex%2,f:+f.value,o:+o.value,name:name.value.slice(0,45)}})})}
list()
let observer=new ResizeObserver(()=>{if(!root.isConnected)observer.disconnect();else if(chart.clientWidth!==W)draw()});observer.observe(chart)
trace.dispose=()=>observer.disconnect()
return (j,period=false,signal=null,priorIndex=null,priorSignal=null)=>{S.issue=Math.max(0,issues.findIndex(r=>r[0]===j));focus(j,period,signal,priorIndex,priorSignal);root.scrollIntoView({block:'center'})}}



function parseDefs(text,kind){
let frames=new Map(),skips=0,total=0,schedules=[]
function field(name,start,n,intel=true,signed=false,f=1,o=0,unit=''){
if(!Number.isInteger(n)||n<1||n>53||!Number.isInteger(start)||![f,o].every(Number.isFinite))return null
let bits=[]
for(let i=0,k=start;i<n;i++){bits.push(k);k=intel?k+1:k%8?k-1:k+15}
return {name,start,intel,bits:intel?bits.reverse():bits,signed,f,o,unit,states:new Map(),ranges:[],fault:/error|fault|fail|fehler|malfunc|warn|(?:^|_)err|dtc|defect|故障|異常/i.test(name)}}
function frame(id,name,len){
if(frames.size>=4096||len<0||len>(kind==='LIN'?8:64))bad('数据库帧数量/长度超限|DBフレーム数/長さ上限超過|Database frame count/length outside supported limits')
if(frames.has(id))bad('同一 ID 对应多个帧，请核对数据库|ID 重複を確認|Duplicate frame ID')
let g={id,name,len,signals:[]};frames.set(id,g);return g}
function valid(g,d){return d&&d.bits.every(k=>k>=0&&k<g.len*8)}
if(kind==='LIN'){
text=text.replace(/"(?:\\.|[^"\\])*"|\/\/[^\n]*|\/\*[\s\S]*?\*\//g,s=>s[0]==='"'?s:' ')
function block(word){
let m=new RegExp('\\b'+word+'\\s*\\{').exec(text);if(!m)return ''
let i=m.index+m[0].length,l=1,q=false
for(let j=i;j<text.length;j++){let b=text[j];if(b==='"'&&text[j-1]!=='\\')q=!q
if(!q&&b==='{')l++;if(!q&&b==='}'&&!--l)return text.slice(i,j)}bad()}
let widths=new Map(),types=new Map(),links=new Map()
for(let [,name,w] of block('Signals').matchAll(/(\w+)\s*:\s*(0x[\da-f]+|\d+)\s*,/gi))widths.set(name,+w)
for(let [,name,body] of block('Signal_encoding_types').matchAll(/(\w+)\s*\{([^{}]*)\}/g)){
let states=new Map(),ranges=[],unsupported=false
for(let line of body.split(';')){
let [type,a,b,f,o,u]=line.split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(x=>x.trim().replace(/^"|"$/g,''))
if(type==='logical_value'&&isFinite(+a))states.set(+a,b||String(a))
else if(type==='physical_value'&&[a,b,f,o].every(x=>isFinite(+x)))ranges.push({a:+a,b:+b,f:+f,o:+o,u:u||''})
else if(type)unsupported=true}
types.set(name,{states,ranges,unsupported})}
for(let [,type,names] of block('Signal_representation').matchAll(/(\w+)\s*:\s*([^;]+);/g))
for(let n of names.split(','))links.set(n.trim(),type)
for(let [,name,id,len,body] of block('Frames').matchAll(/(\w+)\s*:\s*(0x[\da-f]+|\d+)\s*,\s*\w+\s*,\s*(\d+)\s*\{([^{}]*)\}/gi)){
let g=frame(H(+id),name,+len)
for(let [,n,k] of body.matchAll(/(\w+)\s*,\s*(0x[\da-f]+|\d+)\s*;/gi)){
let d=field(n,+k,widths.get(n)),enc=types.get(links.get(n))
if(!valid(g,d)||enc?.unsupported||links.has(n)&&!enc){skips++;continue}
if(enc){Object.assign(d,enc);let units=new Set(enc.ranges.map(x=>x.u));if(units.size>1){skips++;continue}d.unit=enc.ranges[0]?.u||''}
g.signals.push(d)}}

const master=block('Nodes').match(/\bMaster\s*:\s*(\w+)/)?.[1]
let receivers=new Map()
for(let [,n,w,rx] of block('Signals').matchAll(/(\w+)\s*:\s*(\w+)\s*,\s*(?:\{[^}]*\}|[^,;]+)\s*,\s*\w+\s*,\s*([^;]+)/g))receivers.set(n,rx.trim())
for(let [,n,id,tx] of block('Frames').matchAll(/(\w+)\s*:\s*(0x[\da-f]+|\d+)\s*,\s*(\w+)/gi)){
let g=frames.get(H(+id));if(g){g.tx=tx;for(let d of g.signals)d.rx=receivers.get(d.name)}}
for(let [,n,id,body] of block('Diagnostic_frames').matchAll(/(\w+)\s*:\s*(0x[\da-f]+|\d+)\s*\{([^{}]*)\}/gi)){
let g=frame(H(+id),n,8);g.conditional=true;g.tx=+id===60?master:'—'
for(let [,name,bit] of body.matchAll(/(\w+)\s*,\s*(0x[\da-f]+|\d+)\s*;/gi)){
let d=field(name,+bit,8);if(valid(g,d))g.signals.push(d)}}
for(let [,name,body] of block('Schedule_tables').matchAll(/(\w+)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g)){
let slots=[],time=0,partial=false
for(let item of body.split(';').map(s=>s.trim()).filter(Boolean)){
let m=item.match(/^([\s\S]+?)\s+delay\s+(\d*\.?\d+)\s*ms$/i)
if(!m||!(+m[2]>0)){partial=true;break}
let slotName=m[1].trim(),definition=[...frames.values()].find(g=>g.name===slotName)
let conditional=!!definition?.conditional||['Sporadic_frames','Event_triggered_frames'].some(b=>new RegExp('\\b'+slotName.replace(/[^\w]/g,'')+'\\s*:').test(block(b)))||/\{|MasterReq|SlaveResp|Assign|FreeFormat|NodeSetting|SaveConfiguration/i.test(slotName)
let slotType=definition&&!conditional?'unconditional':conditional?'conditional':'unknown'
if(slotType!=='unconditional')partial=true
slots.push({name:slotName,at:time,delay:+m[2],type:slotType,id:definition?.id});time=+(time+Number(m[2])).toFixed(8)}
schedules.push({name,slots,time,partial})}


}else{
let idOf=n=>H(n&0x1fffffff,3)+(n>2047?'x':'')
let g,exclude=new Set()
for(let line of text.split(/\r?\n/)){
let m=line.match(/^\s*BO_\s+(\d+)\s+(\w+)\s*:\s*(\d+)/)
if(m){g=m[2]==='VECTOR__INDEPENDENT_SIG_MSG'?null:frame(idOf(+m[1]),m[2],+m[3]);if(g)g.tx=line.slice(m[0].length).trim();continue}
if(g&&/^\s*SG_\s/.test(line)){
let r=line.match(/^\s*SG_\s+(\w+)\s*(M|m\d+)?\s*:\s*(\d+)\|(\d+)@([01])([+-])\s*\(\s*([^,]+),\s*([^)]+)\)\s*\[[^\]]*\]\s*"([^"]*)"/)
if(!r){skips++;continue}
let d=field(r[1],+r[3],+r[4],r[5]==='1',r[6]==='-',+r[7],+r[8],r[9])
if(!valid(g,d)){skips++;continue}
d.rx=line.slice(r[0].length).trim();d.bounds=r[0].match(/\[([^\]]*)\]/)?.[1]
if(r[2]==='M')g.selector=d;else if(r[2])d.mux=+r[2].slice(1)
g.signals.push(d)}
let a=line.match(/^\s*(SIG_VALTYPE_|SG_MUL_VAL_)\s+(\d+)\s+(\w+)\s*:?\s*(.*)/)
if(a&&(a[1]==='SG_MUL_VAL_'||!/^\s*0\s*;/.test(a[4])))exclude.add(idOf(+a[2])+'/'+a[3])
let v=line.match(/^\s*VAL_\s+(\d+)\s+(\w+)\s+(.*)/)
if(v){let d=frames.get(idOf(+v[1]))?.signals.find(x=>x.name===v[2])
if(d)for(let [,n,t] of v[3].matchAll(/(-?\d+)\s+"([^"]*)"/g))d.states.set(+n,t)}}
// A message-scoped DBC default is applicable only when the attribute is declared.
let defaultCycle=/^\s*BA_DEF_\s+BO_\s+"GenMsgCycleTime"\s+/m.test(text)?Number(text.match(/^\s*BA_DEF_DEF_\s+"GenMsgCycleTime"\s+([\d.]+)\s*;/m)?.[1]):NaN
if(Number.isFinite(defaultCycle)&&defaultCycle>0)for(let g of frames.values())g.cycle=defaultCycle
for(let [,id,cycle] of text.matchAll(/^\s*BA_\s+"GenMsgCycleTime"\s+BO_\s+(\d+)\s+([\d.]+)\s*;/gm)){
let g=frames.get(idOf(+id));if(g)g.cycle=+cycle}
let sendEnum=text.match(/^\s*BA_DEF_\s+BO_\s+"GenMsgSendType"\s+ENUM\s+([^;]+);/m)
let sendNames=sendEnum?[...sendEnum[1].matchAll(/"([^"]*)"/g)].map(m=>m[1]):[]
let sendDefault=text.match(/^\s*BA_DEF_DEF_\s+"GenMsgSendType"\s+("[^"]*"|\d+)\s*;/m)?.[1]
const classifySend=x=>{let label=x?.startsWith('"')?x.slice(1,-1):sendNames[Number(x)];return !sendEnum||!sendNames.includes(label)?'unknown':/^(cyclic|periodic|cycle)$/i.test(label)?'cyclic':/^(event|onchange|onwrite|triggered)$/i.test(label)?'event':/cyclic|periodic|cycle/i.test(label)?'mixed':'unknown'}
for(let g of frames.values())g.sendType=classifySend(sendDefault)
for(let [,rawId,value] of text.matchAll(/^\s*BA_\s+"GenMsgSendType"\s+BO_\s+(\d+)\s+("[^"]*"|\d+)\s*;/gm)){let g=frames.get(idOf(+rawId));if(g)g.sendType=classifySend(value)}
for(let g of frames.values()){
g.signals=g.signals.filter(d=>{if(exclude.has(g.id+'/'+d.name)||d.mux!=null&&(!g.selector||exclude.has(g.id+'/'+g.selector.name))){skips++;return false}
if(d.mux!=null)d.selector=g.selector;return true})}}
for(let g of frames.values())total+=g.signals.length
if(total>65536||schedules.length>32||schedules.reduce((n,t)=>n+t.slots.length,0)>1024)bad('数据库信号或调度槽位超限|DB信号/スロット上限超過|Database signal or schedule budget exceeded')
if(!frames.size)bad('没有可解析的报文|フレームなし|No supported frames')
return {frames,skips,total,kind,schedules}}
function bitsOf(d,e){
let x=0
for(let k of d.bits){if(k>=e.data.length*8)return null;x=x*2+((e.data[k>>3]>>(k%8))&1)}
return d.signed&&x>=2**(d.bits.length-1)?x-2**d.bits.length:x}
function codeOf(d,e){
if(!e||d.selector&&bitsOf(d.selector,e)!==d.mux)return null
return bitsOf(d,e)}
function physical(d,x){
if(x==null)return null
if(d.ranges.length){let r=d.ranges.find(r=>r.a<=x&&x<=r.b)
return r&&!d.states.has(x)?x*r.f+r.o:null}
return x*d.f+d.o}
const databases=new Map(),dbPanel=E('div'),dbList=E('div'),dbMessage=E('div'),dbInput=E('input'),dbChannel=E('input')
dbInput.type='file';dbInput.accept='.ldf,.dbc';dbInput.multiple=true
dbChannel.placeholder=tr('可选 · LIN1 / CAN1|任意 · LIN1 / CAN1|Optional · LIN1 / CAN1')
dbInput.setAttribute('aria-label','LDF / DBC');dbChannel.setAttribute('aria-label','Database channel')
dbPanel.style.cssText='border:1px solid #264858;border-radius:10px;padding:14px;margin:10px 0 20px'
let grid=E('div');grid.className='fields';grid.append(dbInput,dbChannel)
dbPanel.append(E('small','LDF / DBC  ·  LOCAL'),E('p',tr('浏览可留空。诊断须导入具体通道（如 LIN1），每次日志加载后确认版本。旧库需重载。同一范围再次导入会替换；仅本地保存。|閲覧は空欄可。診断はチャネル別DBを読込、ログごとに版を確認。旧DBは再読込。同じ範囲は上書き、ローカル保存のみ。|Blank is for browsing only. Diagnostics require an exact channel and revision confirmation per capture. Re-import legacy DBs. Re-import replaces the same scope; local storage only.')),grid,dbList,dbMessage)
log.form.before(dbPanel)
let updateExplorer;function dbRender(){
updateExplorer?.()
dbList.replaceChildren()
for(let [key,d] of databases){
let row=E('div'),b=E('button',tr('移除|削除|Remove'))
row.append(E('span',key+' · '+d.file+' · '+(d.schema===2&&d.sha256?'SHA-256 '+d.sha256.slice(0,12):tr('旧库，需重载|旧DB、再読込|Legacy, re-import'))+' · '+d.total+tr(' 个信号| 信号| signals')+(d.skips?' · '+tr('跳过 |除外 |skipped ')+d.skips:'')+'  '),b)
b.onclick=async()=>{try{if(storeDB)await persist(key,null);databases.delete(key);dbMessage.textContent='';updateDB()}catch{dbMessage.textContent=tr('移除失败|削除失敗|Remove failed')}}
dbList.append(row)}}
function updateDB(){mappingConfirmed.value=1;dbRender();if(trace){trace.scope=null;refresh()}}
let storeDB
function persist(key,value){return new Promise((ok,no)=>{
if(!storeDB){no();return}
let tx=storeDB.transaction('defs','readwrite'),s=tx.objectStore('defs')
tx.oncomplete=ok;tx.onabort=no;tx.onerror=no
if(value)s.put(value,key);else s.delete(key)})}
const dbReady=new Promise((ok,no)=>{
let r=indexedDB.open('ben.bus.definitions.v1',1)
r.onupgradeneeded=()=>r.result.createObjectStore('defs')
r.onerror=no;r.onblocked=no
r.onsuccess=()=>{storeDB=r.result
let cursor=storeDB.transaction('defs').objectStore('defs').openCursor()
cursor.onerror=no;cursor.onsuccess=()=>{let c=cursor.result;if(c){databases.set(c.key,c.value);c.continue()}else{dbRender();ok()}}}
}).catch(()=>{dbMessage.textContent=tr('浏览器禁止本地存储，仅本次有效|保存不可。この画面のみ有効|Storage unavailable. Session only.')})
dbInput.onchange=async()=>{
let files=[...dbInput.files],ch=dbChannel.value.trim().toUpperCase()
dbInput.disabled=true;dbMessage.textContent=''
await dbReady
for(let f of files)try{
let kind=/\.ldf$/i.test(f.name)?'LIN':/\.dbc$/i.test(f.name)?'CAN':''
if(!kind||f.size>8388608||ch&&!new RegExp('^'+kind+'[0-9]+$').test(ch))bad('检查通道与文件类型，最大 8 MiB|チャネルと形式を確認。上限 8 MiB|Check channel and type. Max 8 MiB.')
let buf=await f.arrayBuffer(),txt
try{txt=new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch{txt=new TextDecoder('windows-1252').decode(buf)}
let db=parseDefs(txt,kind),k=ch||kind
db.file=f.name;db.schema=2;db.sha256=globalThis.crypto?.subtle?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf)),x=>x.toString(16).padStart(2,'0')).join(''):null
mappingConfirmed.value=1
if(storeDB)await persist(k,db)
else dbMessage.textContent=tr('仅本次有效|今回のみ|Session only')
databases.set(k,db);dbPanel.dataset.latest=k
}catch(e){dbMessage.textContent+=' ⚠ '+f.name+' · '+e.message}
dbInput.disabled=false;dbInput.value='';updateDB()}
function matchDefs(items){
let matches=[],missing=0
for(let g of items){
let [channel,id]=g.k.split(' '),db=lookupDB(channel),frame=db?.frames.get(id)
g.defs=[]
if(!frame||!g.points.length||new Set(g.points.map(e=>e.type||'DATA')).size>1)continue
if(!g.points.some(e=>e.data.length===frame.len)){missing++;continue}
g.frame=frame.name
for(let d of frame.signals){
let last=null,changed=false,seen=false,active=false
for(let e of g.points){
if(e.data.length!==frame.len)continue
let v=codeOf(d,e);if(v==null)continue
if(seen&&last!==v)changed=true
seen=true;last=v;if(d.fault&&v!==0)active=true
if(changed&&(!d.fault||active))break}
if(!seen)continue
let rank=changed&&d.fault?5:changed?4:active?3:d.fault?2:1
let track={k:g.k,def:d,dlc:frame.len,rank,changed}
matches.push(track);g.defs.push(track)}
g.defs.sort((a,b)=>b.rank-a.rank)}
return {matches:matches.sort((a,b)=>b.rank-a.rank),missing}}


let trace=null
// Incident package workflow: one capture at a time, session-only exact bindings.
let incidentState=null
const incidentPanel=E('section'),incidentInput=E('input'),incidentPick=E('select'),incidentOpen=E('button'),incidentStatus=E('p'),incidentManifest=E('div'),incidentMap=E('div'),incidentNote=E('textarea')
incidentPanel.style.cssText='border:1px solid #51e6df;border-radius:10px;padding:16px;margin:10px 0;background:#071621'
incidentInput.type='file';incidentInput.multiple=true;incidentInput.accept='.zip,.blf,.asc,.trc,.log,.txt,.ldf,.dbc,.json'
incidentInput.setAttribute('aria-label',tr('故障包或多文件|故障パックまたは複数ファイル|Incident package or files'))
incidentPick.setAttribute('aria-label',tr('选择日志|ログ選択|Select log'))
incidentOpen.textContent=tr('分析所选日志|選択ログを分析|Analyze selected log');incidentOpen.disabled=true
incidentNote.placeholder=tr('客户描述 / 故障现象（可选，本次会话）|申告症状（任意、このセッションのみ）|Reported symptom (optional, session only)')
incidentNote.rows=2
incidentPanel.append(E('h3',tr('故障包快速排查|故障パック一次切り分け|Incident quick triage')),E('p',tr('选择 ZIP 或同时选择日志和数据库。只在本地读取；其他文档列为未分析。不同日志独立分析，不自动合并时基。|ZIP またはログとDBを同時選択。端末内で処理し、その他資料は未解析。ログは個別解析し、時刻を自動結合しません。|Select a ZIP or log/database files together. Local-only reading; other documents are listed as not analyzed. Logs are analyzed separately; no automatic time alignment.')),E('small','ZIP ≤128 MiB · LOG ≤64 MiB · DB ≤8 MiB · ≤256 files · 300,000 events/log · 8192 ID groups'),incidentInput,incidentNote,incidentStatus,incidentManifest,incidentPick,incidentOpen,incidentMap)
dbPanel.before(incidentPanel)
function resetIncident(){
 incidentState=null;incidentInput.value='';incidentPick.replaceChildren();incidentOpen.disabled=true;incidentStatus.textContent='';incidentManifest.replaceChildren();incidentMap.replaceChildren();incidentNote.value=''
}
function renderIncidentManifest(state){
 incidentManifest.replaceChildren()
 let list=E('details');list.append(E('summary',tr('包内文件清单|パック内ファイル一覧|Package inventory')+' · '+state.entries.length))
 for(let e of state.entries)list.append(E('div',e.path+' · '+e.type+' · '+e.size.toLocaleString()+' B · '+(e.status||tr(e.type==='OTHER'?'未分析|未解析|Not analyzed':e.type==='RULE_JSON'?'规则候选（未应用）|ルール候補（未適用）|Rule candidate (not applied)':'待处理|未処理|Pending'))))
 for(let w of state.warnings)incidentManifest.append(E('p','⚠ '+w.path+' · '+w.reason))
 for(let e of state.entries.filter(e=>/REJECTED|FAILED|LIMIT/.test(e.status||'')).slice(0,10))incidentManifest.append(E('p','⚠ '+e.path+' · '+e.status))
 incidentManifest.append(list)
}
async function parseIncidentDB(entry){
 let buf=await (await entry.read()).arrayBuffer(),txt
 try{txt=new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch{txt=new TextDecoder('windows-1252').decode(buf)}
 let db=parseDefs(txt,entry.type);db.file=entry.path;db.schema=2;db.sha256=globalThis.crypto?.subtle?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf)),x=>x.toString(16).padStart(2,'0')).join(''):null
 if(!db.sha256)throw Error('SHA-256 unavailable; use localhost / HTTPS')
 return db
}
function renderIncidentMapping(t,state){
 incidentMap.replaceChildren()
 let channels=[...new Set(t.events.map(e=>e.bus))],controls=[],observed=window.BenIncident.observedIds(t.events)
 incidentMap.append(E('h4',tr('数据库匹配 · 必须确认|DB照合・確認必須|Database matching · confirmation required')))
 for(let channel of channels){
  let line=E('div'),sel=E('select'),note=E('small'),kind=channel.startsWith('LIN')?'LIN':channel.startsWith('CAN')?'CAN':'',options=state.dbs.filter(x=>x.db.kind===kind).map(x=>({...x,match:window.BenIncident.matchDatabase(observed,channel,x.db)})).sort((a,b)=>b.match.consistent-a.match.consistent||a.match.mismatch-b.match.mismatch)
  sel.setAttribute('aria-label',channel+' database');sel.add(new Option(tr('未绑定（仅原始日志）|未割当（生ログのみ）|Unbound (raw only)'),0))
  for(let [i,o] of options.entries())sel.add(new Option(o.entry.path+' · '+o.match.consistent+'/'+o.match.ids+' ID/length · '+o.match.mismatch+' mismatch',i+1))
  // A unique fit is a suggested selection, not an authorized binding.
  if(options[0]?.match.consistent>0&&!options[0].match.mismatch&&(options.length===1||options[0].match.consistent>options[1].match.consistent))sel.value='1'
  let update=()=>{let o=options[+sel.value-1];note.textContent=o?tr('候选匹配，不证明版本一致|候補一致、版の一致は証明しない|Candidate fit, not proof of revision')+' · SHA-256 '+o.db.sha256.slice(0,16):''}
  sel.onchange=()=>{update();if(trace===t&&t.caseConfirmed){t.caseConfirmed=false;t.caseDB=new Map();mappingConfirmed.value=1;t.scope=null;refresh()}};update();line.append(E('strong',channel+' '),sel,note);incidentMap.append(line);controls.push({channel,sel,options})
 }
 const apply=E('button',tr('已核对项目版本，应用所选数据库|プロジェクト版確認済・選択DBを適用|Verified project revision: apply selected databases'))
 apply.onclick=()=>{if(trace!==t||incidentState!==state)return;let bindings=new Map()
 for(let {channel,sel,options} of controls){let option=options[+sel.value-1];if(option)bindings.set(channel,option.db)}
 t.caseDB=bindings;t.caseConfirmed=true;t.scope=null;mappingConfirmed.value=0;refresh()
 }
 incidentMap.append(apply,E('p',tr('没有对应数据库也可先排查原始错误；未绑定通道不做周期与信号判断。选择不同日志须重新核对。|対応DBなしでも生エラーを一次確認できます。未割当CHの周期・信号判定は行いません。別ログ選択後は再確認。|Raw errors remain available without a DB. Unbound channels have no cycle or signal verdict. Reconfirm when selecting another log.')))
}
const openIncidentLog=log.run(async current=>{
 let state=incidentState;if(!state)return
 let entry=state.logs[+incidentPick.value];if(!entry)return
 trace?.dispose?.();trace=null;file.value='';reset();periodOn.value=0;incidentMap.replaceChildren()
 incidentOpen.disabled=true;incidentStatus.textContent=tr('正在读取所选日志…|選択ログを読込中…|Reading selected capture…')
 try{
  let t=await parse(await entry.read());if(!current()||incidentState!==state)return
  // Preserve package-relative identity even if a browser normalizes File.name.
  for(let e of t.events)e.source=entry.path;for(let e of t.evidence||[])e.source=entry.path
  t.source=entry.path;t.caseDB=new Map();t.caseConfirmed=false;t.caseState=state;t.caseEntry=entry
  entry.status='PARSED '+t.events.length+' events';trace=t;renderIncidentMapping(t,state);renderIncidentManifest(state)
  incidentStatus.textContent=entry.path+' · '+t.events.length+' '+tr('已读取记录，先看原始错误，再确认数据库|読込記録。生エラー確認後にDBを照合|loaded records; inspect raw errors, then confirm DB')
  present()
 }catch(e){if(current()&&incidentState===state){trace=null;entry.status='READ FAILED: '+e.message;renderIncidentManifest(state);incidentStatus.textContent='⚠ '+entry.status}}
 finally{if(incidentState===state)incidentOpen.disabled=false}
})
incidentOpen.onclick=openIncidentLog
incidentInput.onchange=log.run(async current=>{
 let inputs=[...incidentInput.files];trace?.dispose?.();trace=null;reset();file.value='';incidentState=null;incidentPick.replaceChildren();incidentMap.replaceChildren();incidentManifest.replaceChildren();incidentOpen.disabled=true
 if(!inputs.length)return
 incidentStatus.textContent=tr('识别故障包…|パックを識別中…|Cataloguing package…')
 try{
  let state=await window.BenIncident.catalog(inputs);if(!current())return
  state.logs=state.entries.filter(x=>x.type==='LOG');state.dbs=[];incidentState=state
  let definitions=state.entries.filter(x=>x.type==='LIN'||x.type==='CAN')
  for(let [i,e] of definitions.entries()){
   if(i>=24){e.status='DB_LIMIT: not parsed';continue}
   try{let db=await parseIncidentDB(e);if(!current()||incidentState!==state)return;state.dbs.push({entry:e,db});e.status='DB PARSED '+db.frames.size+' frames'}catch(err){e.status='DB REJECTED: '+err.message}
  }
  if(!current()||incidentState!==state)return
  state.logs.forEach((e,i)=>incidentPick.add(new Option(e.path,i)));if(state.logs.length)incidentPick.value='0';incidentOpen.disabled=!state.logs.length
  renderIncidentManifest(state)
  incidentStatus.textContent=state.logs.length+' '+tr('个日志|件のログ|logs')+' · '+state.dbs.length+' DB · '+state.warnings.length+' '+tr('个包读取失败|件のパック読込失敗|package read failures')
  if(state.logs.length===1)await openIncidentLog()
 }catch(e){if(current())incidentStatus.textContent='⚠ '+e.message}
})
const caseType={BUS_ERROR:'记录中的总线错误|ログ上のバスエラー|Logged bus error',DATA_QUALITY:'数据质量问题|データ品質問題|Data quality issue',TIMING:'周期异常线索|周期異常の手掛かり|Timing clue',UNCERTAIN:'周期/调度待确认|周期・スケジュール要確認|Timing/schedule uncertain',SIGNAL_FAULT_STATE:'明确定义的故障状态|定義された故障状態|Explicit fault state',SIGNAL_RANGE:'超出定义物理范围|定義物理範囲外|Outside defined physical range'}
const caseCheck={
 VERIFY_INPUT:'首先确认抓包完整性、过滤、时基和 LDF/DBC 版本；无法证明的通道不作正常判定。|まず取得完全性・フィルタ・時刻・DB版を確認。根拠不足のCHは正常判定しない。|First verify capture integrity, filters, timebase and DB revision; do not pass unverified channels.',
 BUS_COMMUNICATION:'优先复核 CANoe Trace 的错误类型及同通道请求/响应；再检查物理层、供电、收发器和控制器状态。错误帧本身不能证明具体硬件损坏。|CANoe Traceのエラー種別・同一CHの要求応答を確認。物理層・電源・トランシーバ・制御器状態を調べる。個別HW故障の断定不可。|Review CANoe Trace error type and same-channel request/response; check physical layer, power, transceiver and controller state. An error frame does not prove hardware failure.',
 TIMING_OR_AVAILABILITY:'检查预期发送任务、LIN 调度/睡眠唤醒、总线负载和采集遗漏；未观测槽位不等于 ECU 确认丢帧。|送信タスク・LIN切替/スリープ復帰・バス負荷・取得漏れを確認。未観測スロットはECU欠落確定ではない。|Check sender task, LIN scheduling/sleep/wake, bus load and capture loss. Unobserved slots are not confirmed ECU frame loss.',
 ECU_OR_SIGNAL_STATE:'在 CANoe 核对枚举、缩放、原始数据和相关 ECU 内部状态；故障位可能是结果而非起因。|CANoeで列挙・換算・生データ・ECU内部状態を照合。故障ビットは原因ではなく結果の場合がある。|Verify enumeration, scaling, raw data and ECU internal state in CANoe. A fault state may be a consequence rather than a cause.',
 MODE_OR_AMBIGUITY:'先确认实际调度和运行模式；合法长周期、漏观测、模式切换可能同时解释。|実スケジュール・動作モードを先に確認。正規長周期・未観測・切替の複数解あり。|Confirm actual schedule and operating mode; long intervals, unobserved frames and switches can have multiple explanations.',
 NO_CAUSE_IDENTIFIED:'尚未找到足够原因证据；请核对客户现象发生时刻，扩大抓包范围并在专业工具复现。|原因根拠不足。発生時刻を確認し、取得範囲を拡大して専用ツールで再現。|Insufficient cause evidence; verify symptom timestamp, expand capture coverage and reproduce in the professional tool.'
}
const caseLimits={ANALYSIS_BUDGET:'分析预算达到上限，结果不完整|解析上限到達、結果不完全|Analysis budget reached; incomplete results',UNPARSED_RECORDS:'存在未解析记录|未解析記録あり|Unparsed records',INVALID_RECORDS:'存在无效数据|無効データあり|Invalid records',DISCONTINUOUS_TIMEBASE:'时基中断|時間基準の中断|Discontinuous timebase',UNBOUND_CHANNELS:'通道未绑定数据库|DB未割当CH|Unbound channels',UNDEFINED_IDS:'数据库未定义报文|DB未定義ID|Undefined IDs',TIMING_DISABLED:'周期检查关闭|周期照合OFF|Timing disabled',SIGNAL_BUDGET:'信号检查达到处理上限|信号照合上限|Signal check budget reached',NO_EVENTS:'未解析到有效事件|イベントなし|No events',NO_QUALIFIED_INTERVALS:'没有可核对的周期|照合可能な周期なし|No qualified intervals',TIMING_UNCERTAIN:'周期/调度多解|周期・スケジュール不確定|Timing uncertain',NO_DECODED_SIGNALS:'无可解码信号|デコード可能な信号なし|No decoded signals',PACKAGE_FILES_NOT_READ:'包内部分文件未读取|未読込ファイルあり|Some package files unread',OTHER_LOGS_NOT_CORRELATED:'其余日志未关联|他ログ未関連付け|Other logs not correlated'}
function renderIncidentSummary(result,focus){
 let p=E('section');p.style.cssText='border:1px solid #51e6df;border-radius:10px;background:#071621;padding:15px;margin:12px 0'
 p.append(E('h3',tr('初步定位 · 先看这里|一次切り分け・最初に確認|Initial triage · start here')))
 let conclusion=result.observation==='OBSERVED_CLUES'?'发现可追溯的异常线索，根因尚未确认|追跡可能な異常所見、根本原因は未確定|Traceable abnormal clues found; root cause unconfirmed':result.observation==='INSUFFICIENT_EVIDENCE'?'证据不足，不能判正常|根拠不足、正常判定不可|Insufficient evidence; no pass verdict':'已检查范围暂未发现告警，不代表系统正常|照合範囲に警告なし、システム正常の証明ではない|No alerts in checked scope; not proof of system health'
 p.append(E('strong',tr(conclusion)),E('p',trace.source+' · '+trace.events.length+' records · SHA-256 '+(trace.sha256?.slice(0,16)||'N/A')))
 if(trace.caseConfirmed&&String(mappingConfirmed.value)==='0')for(let [ch,db] of trace.caseDB)p.append(E('p',ch+' · '+db.file+' · SHA-256 '+db.sha256.slice(0,16)))
 if(incidentNote.value.trim())p.append(E('p',tr('客户描述（未验证）|申告内容（未確認）|Reported symptom (unverified)')+': '+incidentNote.value.trim()))
 let status=E('div');status.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:8px'
 for(let [k,label] of [['BUS_ERROR','记录错误|記録エラー|Logged errors'],['TIMING','周期线索|周期所見|Timing clues'],['SIGNAL_FAULT_STATE','故障状态事件|故障状態イベント|Fault states'],['SIGNAL_RANGE','范围事件|範囲イベント|Range events'],['UNCERTAIN','待确认|要確認|Uncertain'],['missing','未观测 ID/槽位|未観測ID/スロット|Unobserved rows']]){
  let b=E('div');b.style.cssText='border:1px solid #295063;border-radius:7px;padding:9px';b.append(E('strong',k==='missing'?result.missing.length:result.counts[k]||0),E('div',tr(label)));status.append(b)
 }
 p.append(status)
 const jump=x=>{let b=E('button','#'+x.index+' · S'+x.segment+' · '+periodRound(x.t)+' ms · '+x.bus+' '+x.id);b.onclick=()=>focus(x);return b}
 p.append(E('h4',tr('最早可观测线索（按原始记录顺序；不同时间段不合并）|最初の観測所見（記録順、セグメント別）|Earliest observed clues (source record order; separate segments)')))
 for(let x of result.first.slice(0,30)){let r=E('div');r.append(jump(x),E('span',' '+tr(caseType[x.type])+' · '+x.detail));p.append(r)}
 if(result.first.length>30)p.append(E('small','30 / '+result.first.length+' · Excel'))
 if(!result.first.length)p.append(E('p',tr('没有可定位的事件；检查采集范围及数据库。|位置特定できるイベントなし。取得範囲とDBを確認。|No locatable event; check capture coverage and DB.')))
 p.append(E('h4',tr('优先复核方向（不是根因结论）|優先確認方向（根本原因の断定ではない）|Prioritized checks (not root-cause conclusions)')))
 for(let h of result.hypotheses){let r=E('div');r.append(E('p',tr(caseCheck[h.code])));for(let x of h.refs)r.append(jump(x));p.append(r)}
 if(result.limits.length)p.append(E('p',tr('结论限制：|判定制限：|Conclusion limits: ')+result.limits.map(k=>tr(caseLimits[k]||k)).join(' · ')))
 if(result.missing.length){let d=E('details');d.append(E('summary',tr('未观测报文|未観測フレーム|Unobserved IDs')+' · '+result.missing.length));for(let x of result.missing.slice(0,30))d.append(E('div',x.bus+' '+x.id+' · S'+x.segment+' · '+x.from+'–'+x.to+' ms · '+x.status));if(result.missing.length>30)d.append(E('p','30 / '+result.missing.length+' · Excel'));p.append(d)}
 let d=E('details');d.open=true;d.append(E('summary',tr('异常证据时间线|異常エビデンス時系列|Evidence timeline')+' · '+result.total))
 for(let x of result.evidence.slice(0,35)){let row=E('div');row.style.cssText='border-top:1px solid #295063;padding:5px 0';row.append(jump(x),E('span',' '+tr(caseType[x.type])+' · '+x.detail+(x.expected!=null?' · '+tr('实际|実測|Actual')+' '+x.actual+' ms / '+tr('拟合间隔|適合間隔|Fitted gap')+' '+x.expected+' ms'+(x.nominal!=null?' · '+tr('名义周期|公称周期|Nominal cycle')+' '+x.nominal+' ms':'')+(x.miss>0?' · '+tr('疑似缺失|欠落疑い|Suspected missing')+' '+x.miss:''):'')+(x.relatedError?' · '+tr('相关错误（非因果）|関連エラー（因果ではない）|Related error (not causal)')+': '+x.relatedError:'')));d.append(row)}
 if(result.total>35)d.append(E('p','35 / '+result.total+' · Excel'));p.append(d)
 let exportBtn=E('button',tr('导出初步定位报告 Excel|一次切り分け報告 Excel|Export initial triage Excel'));p.append(exportBtn)
 exportBtn.onclick=()=>{let t=trace,st=t.caseState,clean=x=>x??'',headers=['Type','Event index','Segment','Time ms','Channel','ID','Source','Position','Record','Detail','Prior index','Actual ms','Expected ms','Related error index','Signal','Raw','Physical','Baseline','Payload','Nominal CAN cycle ms','Suspected missing','Related error','Raw error record preview']
 let row=x=>[x.type,x.index,x.segment,x.t,x.bus,x.id,x.source,x.position,x.record,x.detail,x.priorIndex,x.actual,x.expected,x.relatedErrorIndex,x.signal,x.raw,x.value,x.baseline,x.payload,x.nominal,x.miss,x.relatedError,x.rawRecord].map(clean)
 let sheets=[['Case',[['Item','Value'],['Tool','Incident triage V13.1'],['Capture',t.source],['SHA-256',t.sha256||''],['Symptom (unverified)',incidentNote.value.trim()],['Observation',result.observation],['Limits',result.limits.join(' / ')],['Evidence count',result.total],['Omitted detail (cap 5000)',result.omitted],['Records',result.events],['Unparsed',result.unparsed],['Note','Triage only; confirm in CANoe. No causal or system pass verdict.'],['DB binding',t.caseConfirmed&&String(mappingConfirmed.value)==='0'?'Operator confirmed':'Not confirmed'],...([...t.caseDB].map(([ch,db])=>['DB '+ch,db.file+' · '+db.sha256]))]],
 ['NextChecks',[['Category','Suggested verification','Reference event indices'],...result.hypotheses.map(h=>[h.code,tr(caseCheck[h.code]),h.refs.map(x=>x.index).join(', ')])]],
 ['FirstEvidence',[headers,...result.first.map(row)]],['Evidence',[headers,...result.evidence.map(row)]],
 ['Unobserved',[['Bus','ID','Segment','From ms','To ms','Table','Expected','Observed','Status'],...result.missing.map(x=>[x.bus,x.id,x.segment,x.from,x.to,x.table,x.expected,x.observed,x.status].map(clean))]],
 ['Package',[['Path','Type','Bytes','Disposition'],...st.entries.map(e=>[e.path,e.type,e.size,e.status||'NOT ANALYZED']),...st.warnings.map(w=>[w.path,'ZIP','',w.reason])]]]
 try{let a=E('a');a.href=URL.createObjectURL(window.workbook(sheets,{numeric:true}));a.download='Ben-incident-triage.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}catch(e){p.append(E('p',tr('报告导出失败|報告出力失敗|Report export failed')+' · '+e.message))}
 }
 log.out.append(p)
}

const signalStatus={
 CLUE:'有异常线索（需复核）|異常所見あり（要確認）|Clue found (verify)',
 INCONCLUSIVE:'证据不足 / 部分未评价|根拠不足・一部未評価|Inconclusive / partly unchecked',
 CHECKED_NO_CLUE:'已评价范围无异常线索（非正常判定）|評価範囲に異常所見なし（正常判定ではない）|No clue in checked scope (not a pass)',
 NOT_EVALUATED:'未评价|未評価|Not evaluated'
}
const signalCode={
 EXPLICIT_FAULT_STATE:'明确定义的故障状态|定義された故障状態|Explicit fault state',
 DEFINED_PHYSICAL_RANGE:'超出定义物理范围|定義物理範囲外|Outside defined physical range',
 ENUM_UNMAPPED:'枚举表无对应编码（不等于非法）|列挙定義なし（不正確定ではない）|Unmapped enum (not necessarily invalid)',
 DB_DEFINITIONS_SKIPPED:'数据库包含未支持定义|DBに未対応定義あり|Database contains skipped/unsupported definitions',
 LDF_ENCODING_AMBIGUOUS:'LDF 物理编码区间重叠|LDF 物理符号区間重複|Overlapping LDF physical encodings',
 LDF_ENCODING_UNMAPPED:'未覆盖的 LDF 编码（需核对）|LDF 未定義符号（要確認）|LDF encoding not covered (verify)',
 STATE_CHANGE:'观察到状态变化（非异常判定）|状態変化を観測（異常判定ではない）|Observed state change (context only)',
 RULE_RANGE:'超出规则阈值|ルール範囲外|Outside configured range',
 RULE_VALUE:'不在规则允许值内|ルール許容値外|Outside configured values',
 RULE_TRANSITION:'观察到非允许状态迁移|許可外の状態遷移を観測|Observed unallowed state transition',
 RULE_RATE:'变化率超出规则阈值|変化率がルール上限超過|Rate exceeds configured threshold',
 RULE_STUCK:'观察值在指定窗口内未有效变化|指定窓内で有効な変化なし|Observed value unchanged within configured window',
 RULE_COUNTER:'观察到计数序列不符|カウンタ系列不一致を観測|Observed counter sequence mismatch',
 RULE_STALE:'有通道活动但目标信号未按规则出现|CH通信あり、対象信号の観測間隔超過|Channel active; target signal unobserved beyond specified gap',
 RULE_RESPONSE_DEADLINE:'应答未在指定截止时间内观测到|指定期限内の応答を観測せず|Expected response not observed by configured deadline',
 UNBOUND_DB:'未确认数据库|DB未確認|Unconfirmed database',
 UNDEFINED_ID:'未定义报文 ID|未定義ID|Undefined message ID',
 AMBIGUOUS_ID:'报文 ID 定义不唯一|ID定義が一意でない|Ambiguous message ID',
 UNDEFINED_SIGNAL:'未定义信号|未定義信号|Undefined signal',
 AMBIGUOUS_SIGNAL:'信号定义不唯一|信号定義が一意でない|Ambiguous signal definition',
 LDF_PHYSICAL_UNDEFINED:'LDF 未定义物理编码（请用原始值）|LDF物理符号未定義（生値を使用）|LDF physical encoding undefined (use raw domain)',
 UNIT_MISMATCH:'物理单位不匹配|物理単位不一致|Physical unit mismatch',
 MUX_STALE_UNSUPPORTED:'复用信号不能直接判断未出现|多重化信号の未出現は判定不可|Stale rule unsupported for multiplexed signal',
 COUNTER_MODULUS_WIDTH:'计数模数超出位宽容量|カウンタの法がビット幅超過|Counter modulus exceeds signal bit capacity',
 SIGNED_COUNTER_UNSUPPORTED:'有符号计数器不支持|符号付きカウンタ非対応|Signed counter unsupported',
 TIME_ORDER_UNCERTAIN:'相同/过近时间戳，顺序不确定|同一・近接時刻、順序不明|Timestamp order uncertain',
 SAMPLE_GAP:'超过规则采样间隔|規定サンプル間隔超過|Sample gap exceeds rule bound',
 RATE_TIME_RESOLUTION:'时刻分辨率无法确认变化率边界|時刻分解能で変化率境界不明|Rate boundary uncertain at timestamp resolution',
 COUNTER_OUTSIDE_MODULUS:'计数值超出指定模数|指定法の範囲外|Counter outside configured modulus',
 COUNTER_TIMING_UNVERIFIED:'周期不确定，计数间隔未验证|周期不明、カウンタ間隔未確認|Counter continuity unverified',
 RESPONSE_TIME_ORDER:'指令和应答的时间顺序不确定|指令と応答の時刻順序不明|Command/response order uncertain',
 RESPONSE_SAMPLE_GAP:'应答采样间隔不满足规则|応答サンプル間隔超過|Response sample gap exceeds rule bound',
 RESPONSE_DEADLINE_RESOLUTION:'截止时间受时刻分辨率影响|期限境界は時刻分解能の影響あり|Deadline uncertain at timestamp resolution',
 COMMAND_SUPERSEDED:'等待应答时指令改变|応答待ち中に指令変更|Command superseded while awaiting response',
 COMMAND_SAMPLE_GAP:'指令采样间隔不满足规则|指令サンプル間隔超過|Command sample gap exceeds rule bound',
 COMMAND_INITIAL_ACTIVE:'首个观察值已处于触发状态，无基线|初回からトリガー状態、基準値なし|First observation already active; no command baseline',
 COMMAND_EDGE_UNVERIFIED:'无法验证指令变化边沿|指令変化エッジ未確認|Command edge unverified',
 RESPONSE_BASELINE_UNVERIFIED:'应答基线不满足规则|応答基準値未確認|Response baseline unverified',
 CAPTURE_INCOMPLETE:'采集不完整，无法评价时序|取得不完全、時系列評価不可|Incomplete capture; temporal check withheld',
 DATA_BARRIER:'数据质量中断连续性|データ品質により連続性中断|Data issue breaks continuity',
 INVALID_SAMPLE:'无效采样|無効サンプル|Invalid sample',
 SCHEDULE_UNVERIFIED:'LIN 调度未验证|LINスケジュール未確認|LIN schedule unverified',
 RULE_SCHEDULE_CONFLICT:'规则采样上限小于已知合法调度/周期，不能评价|ルール間隔が正規スケジュール・周期未満、評価不可|Rule gap bound conflicts with known legal schedule/cycle; check withheld',
 RULE_TARGET_NOT_SCHEDULED:'目标信号在当前调度表未调度，无法评价|対象信号は現スケジュールに未配置、評価不可|Target is not scheduled in current table; check withheld',
 SCHEDULE_BOUNDARY:'LIN 调度边界|LIN 切替境界|LIN schedule boundary',
 MUX_NOT_OBSERVED:'该复用分支未出现|多重化分岐未観測|Multiplexed branch not observed',
 VALUE_UNAVAILABLE:'信号数值无法解码|信号値デコード不可|Signal value unavailable',
 VALUE_BARRIER:'信号数据连续性中断|信号データ連続性中断|Signal continuity broken',
 SEGMENT_BOUNDARY:'日志时基分段|時刻基準の区間境界|Capture timebase segment boundary',
 STALE_TIME_UNCERTAIN:'信号时序不确定|信号時系列不明|Signal time order uncertain',
 RESPONSE_CAPTURE_END:'日志结束时仍在等待应答|ログ終了時に応答待ち|Capture ended while awaiting response',
 RESPONSE_UNOBSERVED:'截止后无合格应答记录|期限後に有効な応答記録なし|No qualified response record after deadline',
 LATE_OBSERVED_RESPONSE:'首次观察到期望应答已超过截止时间|期待応答の初回観測は期限後|First observed expected response after deadline',
 EXPECTED_VALUE_NOT_OBSERVED_BY_DEADLINE:'截至截止时间未观察到期望值|期限まで期待値未観測|Expected value not observed by deadline',
 SIGNAL_NOT_OBSERVED_WITH_CHANNEL_ACTIVITY:'存在通道活动，未观察到目标信号|CH通信あり、対象信号未観測|Channel active, target signal unobserved',
 STALE_CAPTURE_END:'日志结束后无法确认后续信号|ログ終了後は信号未確認|Signal availability after capture end unknown',
 SIGNAL_NOT_OBSERVED:'未观测到指定信号|指定信号未観測|Target signal not observed',
 RESPONSE_NOT_OBSERVED:'未观测到应答信号|応答信号未観測|Response signal not observed',
 NO_COMMAND_EDGE:'没有合格的指令触发边沿|有効な指令トリガーなし|No qualified command edge',
 INSUFFICIENT_SAMPLES:'有效采样不足|有効サンプル不足|Insufficient qualified samples',
 AUTO_BUDGET:'自动信号扫描上限|自動信号スキャン上限|Automatic signal scan budget',
 RULE_BUDGET:'规则计算上限|ルール計算上限|Rule processing budget',
 SIGNAL_DETAIL_CAP:'信号明细上限|信号明細件数上限|Signal detail cap',
 EVIDENCE_DETAIL_CAP:'证据明细已截断|エビデンス明細を制限|Evidence details truncated',
 CAPTURE_BUDGET:'采集分析预算达到上限|取得解析上限到達|Capture analysis budget reached',
 INVALID_RULES:'规则文件无效，全部未应用|ルール不正、全件未適用|Invalid rule file; no user rules applied',
 RULE_CONTEXT_CHANGED:'数据库或调度配置变更，项目规则须重新核对|DB・スケジュール設定変更、ルール再確認必須|Database or schedule context changed; review and reapply project rules',
 NO_RULES:'无项目规则；不能自动判断控制语义|プロジェクトルールなし、制御意味を自動判定しない|No project rules; control semantics unchecked',
 TIMEBASE_BOUNDARY:'时基切换或回退|時刻基準切替・戻り|Timebase boundary or reset',
 UNBOUND_CHANNEL:'存在未绑定数据库通道|DB未割当CHあり|Unbound channel present',
 UNDEFINED_FRAME:'存在数据库未定义报文|DB未定義フレームあり|Undefined frame present',
 AMBIGUOUS_DEFINITION:'信号定义不唯一|信号定義が一意でない|Ambiguous definition'
}
const signalNext={
 ECU:'核对信号编码、数据库版本、发送 ECU 状态以及故障前后变化；异常状态可能是结果。|信号符号・DB版・送信ECU状態と故障前後の変化を確認。異常状態は結果の場合もあります。|Verify signal encoding, DB revision, sender ECU state and surrounding changes; an abnormal state may be a consequence.',
 CONTROL:'核对项目规定的启动条件、模式、指令/应答定义与期限；可能是模式抑制、执行器异常、通信或采集遗漏，不能直接断定原因。|プロジェクトの起動条件・モード・指令/応答定義・期限を確認。モードによる抑制、アクチュエータ、通信、取得漏れ等が候補です。|Verify project preconditions, modes, command/response definitions and deadlines; mode inhibition, actuator behavior, communication or capture loss are possible explanations.',
 AVAILABILITY:'检查调度切换、发送任务、抓包过滤/遗漏及总线错误；未观测信号或计数跳跃不等于确认丢帧。|スケジュール切替・送信処理・取得フィルタ/漏れ・バスエラーを確認。信号未観測やカウンタ飛びはフレーム欠落確定ではありません。|Check schedule switches, sender tasks, capture filters/loss and bus errors; an unobserved signal or counter jump is not confirmed frame loss.',
 RULE:'核对规则的单位、阈值、模式适用范围和版本；稳定信号或状态迁移本身可能合法。|ルールの単位、閾値、モード適用範囲と版を確認。安定値や状態遷移そのものは正常動作の場合もあります。|Verify rule units, thresholds, operating-mode applicability and revision; a stable signal or transition can be legitimate.',
 VERIFY:'先确认采集完整性、数据质量、时基和数据库/规则覆盖，再在专业工具复现；无异常线索不代表正常。|取得完全性・品質・時刻・DB/ルール対象を先に確認し、専用ツールで再現。所見なしは正常の証明ではありません。|First verify capture integrity, quality, timebase, DB and rule coverage, then reproduce in the professional tool. No clue is not a pass.'
}
function signalRuleContext(t){
 // Rules never silently survive a different DB revision, confirmation status,
 // or schedule/timing configuration. Draft remains for explicit re-application.
 t.ruleBuses??=[...new Set(t.events.map(e=>e.bus))].sort()
 return JSON.stringify([t.ruleBuses.map(ch=>{let db=lookupDB(ch);return [ch,db?.file||'',db?.sha256||'',!!db]}),String(mappingConfirmed.value),String(periodOn.value),String(periodAbs.value),String(periodPct.value),String(periodPlan.value)])
}
function renderSignalDiagnostics(result,focus){
 const t=trace,engine=window.BenSignalDiagnostics,langCode=k=>signalCode[k]||caseLimits[k]?tr(signalCode[k]||caseLimits[k]):k,statusCode=k=>tr(signalStatus[k]||k),reason=o=>Object.entries(o).map(([k,n])=>langCode(k)+' × '+n).join(' · '),clean=x=>x??''
 let p=E('section');p.className='v14SignalDiagnostics';p.style.cssText='border:1px solid #51e6df;border-radius:10px;background:#071621;padding:15px;margin:12px 0;overflow-wrap:anywhere'
 p.append(E('h3',tr('V14.0 · 信号、状态与控制诊断|V14.0 · 信号・状態・制御診断|V14.0 · Signal, state and control diagnostics')),E('strong',tr('信号评价：|信号評価：|Signal outcome: ')+statusCode(result.outcome)),E('p',tr('先检查已确认 DB 的客观编码/状态与实际记录；只使用明确项目规则评价控制行为。不推断 OEM 语义或根因。|確認済DBの符号・状態と実記録を先に照合。制御判定は明示されたプロジェクトルールのみ。OEM仕様・根因は推定しません。|Inspect confirmed DB encoding/state and actual records first. Evaluate control behavior only against explicit project rules. No inferred OEM semantics or root cause.')))
 p.append(E('p',(t.source||tr('虚构示例|合成例|Fictional demo'))+' · '+t.events.length+' records · SHA-256 '+(t.sha256?.slice(0,16)||'N/A')))
 for(let ch of t.ruleBuses){let db=lookupDB(ch);if(db)p.append(E('small',ch+' · '+(db.file||'Demo')+' · SHA-256 '+(db.sha256?.slice(0,16)||'N/A')))}
 let a=result.automatic,c=a.counts
 p.append(E('p',tr('自动检查覆盖：|自動照合範囲：|Automatic check coverage: ')+a.decodedSamples+' '+tr('有效信号采样|有効信号サンプル|decoded samples')+' · '+a.signals.length+' '+tr('信号/方向组合|信号/方向組合せ|signal/direction groups')+' · '+a.muxInactive+' '+tr('未激活复用采样|非選択多重化サンプル|inactive mux samples')+' · '+a.semanticUnknown+' '+tr('编码待确认采样|符号要確認サンプル|encoding-unknown samples')+' · '+a.invalidSamples+' '+tr('未解码信号采样|未デコード信号サンプル|undecoded signal samples')+' · '+(a.invalidRecords||0)+' '+tr('无效或错误记录|無効・エラー記録|invalid/error records')+' · '+(a.unboundRecords||0)+' '+tr('未绑定记录|未割当記録|unbound records')+' · '+(a.undefinedRecords||0)+' '+tr('未定义报文记录|未定義フレーム記録|undefined-frame records')))
 let cards=E('div');cards.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:8px'
 for(let [k,v] of [['EXPLICIT_FAULT_STATE',c.EXPLICIT_FAULT_STATE||0],['DEFINED_PHYSICAL_RANGE',c.DEFINED_PHYSICAL_RANGE||0],['ENUM_UNMAPPED',(c.ENUM_UNMAPPED||0)+(c.LDF_ENCODING_UNMAPPED||0)],['STATE_CHANGE',c.STATE_CHANGE||0],['TIMING',a.timing.clues],['UNCERTAIN',a.timing.uncertain],['missing',a.timing.unobserved]]){
  let box=E('div');box.style.cssText='border:1px solid #295063;border-radius:7px;padding:8px';box.append(E('strong',v),E('div',k==='missing'?tr('未观测 ID/槽位|未観測ID/スロット|Unobserved IDs/slots'):tr(signalCode[k]||caseType[k]||k)));cards.append(box)
 }
 p.append(cards,E('p',tr('通信周期线索、总线错误和未观测报文仍须结合下方初步定位与通信周期诊断；信号评价不是整个系统判定。|周期所見・バスエラー・未観測フレームは下記の一次切り分け・周期診断と併せて確認。信号評価はシステム全体判定ではありません。|Review communication timing clues, bus errors and unobserved IDs in the triage and cycle diagnostics below as well. Signal outcome is not a system verdict.')))
 let edit=E('details'),editor=E('textarea'),importer=E('input'),apply=E('button',tr('应用诊断规则|診断ルールを適用|Apply diagnostic rules')),template=E('button',tr('载入虚构规则模板|合成ルール例を読込|Load fictional rule template')),clear=E('button',tr('清除项目规则|プロジェクトルール消去|Clear project rules')),editNote=E('p')
 edit.open=!!t.caseRuleDraft||result.configErrors.length>0
 editor.rows=8;editor.spellcheck=false;editor.style.cssText='width:100%;font-family:monospace;box-sizing:border-box';editor.setAttribute('aria-label',tr('诊断规则 JSON|診断ルール JSON|Diagnostic rules JSON'))
 editor.value=t.caseRuleDraft??t.caseRuleText??JSON.stringify({version:1,rules:[]},null,2);importer.type='file';importer.accept='.json,application/json';importer.setAttribute('aria-label',tr('导入本地诊断规则 JSON|ローカル診断ルールJSON読込|Import local diagnostic rules JSON'))
 let exportBtn=E('button',tr('导出 V14 诊断报告 Excel|V14 診断報告 Excel|Export V14 diagnostics Excel'))
 function dirty(){t.caseRuleDraft=editor.value;let change=t.caseRuleNeedsReview||editor.value!==(t.caseRuleText??JSON.stringify({version:1,rules:[]},null,2));exportBtn.disabled=change;editNote.textContent=t.caseRuleNeedsReview?langCode('RULE_CONTEXT_CHANGED'):change?tr('编辑尚未应用；当前结果对应上次应用的规则。应用后才能导出。|編集未適用。表示は前回ルール。適用後に出力可能。|Unapplied edits: results reflect the previous applied rules. Apply before exporting.'):''}
 editor.oninput=dirty
 template.onclick=()=>{editor.value=JSON.stringify(engine.example,null,2);dirty()}
 clear.onclick=()=>{editor.value=JSON.stringify({version:1,rules:[]},null,2);apply.onclick()}
 importer.onchange=async()=>{let f=importer.files?.[0];if(!f)return;try{if(f.size>engine.limits.jsonChars*4)throw Error('RULE_FILE_LIMIT');let contents=await f.text();if(trace!==t)return;if(contents.length>engine.limits.jsonChars)throw Error('RULE_FILE_LIMIT');editor.value=contents;dirty()}catch(err){if(trace===t){editNote.textContent=tr('规则导入失败；现有规则未改动。|ルール読込失敗。既存ルールは未変更。|Rule import failed; existing rules unchanged.')+' · '+err.message}}finally{importer.value=''}}
 apply.onclick=()=>{if(trace!==t)return;t.caseRuleText=editor.value;t.caseRuleDraft=editor.value;t.caseRuleSet=engine.parseRules(editor.value);t.caseRuleContext=signalRuleContext(t);t.caseRuleNeedsReview=false;refresh()}
 edit.append(E('summary',tr('项目规则 · 本地 JSON（可选）|プロジェクトルール・ローカルJSON（任意）|Project rules · local JSON (optional)')),E('p',tr('仅本次日志有效，不上传、不持久保存。每条规则必须明确通道、十六进制报文 ID（扩展帧后缀 x）、方向 Rx/Tx/空字符串、信号名；物理域须写单位。最多 64 条。模板为虚构示例，应用前须按项目核对。规则作用于整段日志，随工况变化的要求须分段分析或另用适用规则，工具不会推断工况。|今回ログのみ有効、送信・永続保存なし。各ルールにCH、16進ID（拡張x）、方向Rx/Tx/空文字、信号名を明記。物理値は単位必須。最大64件。合成例は適用前に確認。ルールはログ全体に適用。動作モード別の仕様は区間を分けるか適切なルールで照合し、モードを推定しません。|Current capture only; never uploaded or persisted. Exact channel, hex ID (extended suffix x), direction Rx/Tx/empty string and signal name required. Physical domain requires unit. Max 64 rules. Template is fictional; verify project applicability before use. Rules apply throughout the capture; split captures or use appropriate rules for mode-dependent requirements. The tool does not infer operating mode.')),E('small','range · allowedValues · transition · rate · stuck · counter · stale · response'),importer,editor,template,apply,clear,editNote)
 if(t.caseState){
  let entries=t.caseState.entries.filter(e=>e.type==='RULE_JSON'&&e.size<=engine.limits.jsonChars*4&&typeof e.read==='function')
  if(entries.length){
   let pick=E('select'),load=E('button',tr('载入包内 JSON 供核对（不自动应用）|パック内JSONを確認用に読込（自動適用なし）|Load package JSON for review (not applied)'))
   pick.setAttribute('aria-label',tr('包内规则 JSON 候选|パック内ルールJSON候補|Package rule JSON candidate'))
   entries.forEach((e,i)=>pick.add(new Option(e.path,i)))
   load.onclick=async()=>{let e=entries[+pick.value];if(!e)return;try{let contents=await (await e.read()).text();if(trace!==t)return;if(contents.length>engine.limits.jsonChars)throw Error('RULE_FILE_LIMIT');editor.value=contents;dirty()}catch(err){if(trace===t)editNote.textContent=tr('载入失败，现有规则未改动|読込失敗、ルール未変更|Load failed; existing rules unchanged')+' · '+err.message}}
   edit.append(pick,load,E('small',tr('包内 JSON 可能不是规则或不适用，须核对项目后点击应用。|パック内JSONはルールとは限らず、適用前にプロジェクト確認必須。|Package JSON may not be a rule file or applicable; review before applying.')))
  }
 }
 p.append(edit)
 if(t.caseRuleDraft!=null)dirty()
 if(t.caseRuleNeedsReview)p.append(E('p','⚠ '+langCode('RULE_CONTEXT_CHANGED')))
 if(result.configErrors.length)p.append(E('p','⚠ '+langCode('INVALID_RULES')+' · '+result.configErrors.map(x=>x.id+': '+x.code).join(' · ')))
 let jump=(i,name='',priorIndex=null,priorSignal='')=>{let e=t.events[i];if(!e||i==null)return E('span','—');let btn=E('button','#'+i+' · S'+(e.segment??0)+' · '+periodRound(e.t)+' ms · '+e.bus+' '+e.id+' '+e.dir);btn.onclick=()=>focus({index:i,signal:name,priorIndex,priorSignal});return btn}
 p.append(E('h4',tr('规则评价范围|ルール評価範囲|Rule coverage')))
 if(!result.rules.length)p.append(E('p',langCode('NO_RULES')))
 for(let r of result.rules){
  let q=E('div');q.style.cssText='border-top:1px solid #295063;padding:8px 0'
  let s=r.config.signal,b=r.config.response?.signal
  q.append(E('strong',r.id+' · '+r.type+' · '+statusCode(r.status)),E('div',s.bus+' '+s.id+' '+(s.dir||'∅')+' '+s.name+(b?' → '+b.bus+' '+b.id+' '+(b.dir||'∅')+' '+b.name:'')),E('div',tr('已评价 / 异常 / 不确定|評価済 / 所見 / 不確定|Evaluated / clues / unknown')+': '+r.evaluated+' / '+r.violations+' / '+r.unknown+' · '+tr('匹配 / 解码|一致 / デコード|Matched / decoded')+': '+r.coverage.matched+' / '+r.coverage.decoded+(b?' · '+tr('应答 / 触发 / 完成|応答 / 起動 / 完了|Response decoded / triggers / completed')+': '+r.coverage.responseDecoded+' / '+r.coverage.triggers+' / '+r.coverage.completed:'')+' · '+tr('合格窗口 / 未监视尾部|有効窓 / 未監視末尾|Qualified windows / unmonitored tail')+': '+r.coverage.qualifiedWindows+' / '+r.coverage.unmonitoredTail))
  if(Object.keys(r.reasons).length)q.append(E('small',reason(r.reasons)+(r.designGapMs?' · '+tr('设计间隔|設計間隔|Design interval')+' '+r.designGapMs+' ms':'')));p.append(q)
 }
 let sig=E('details');sig.append(E('summary',tr('信号观测覆盖与范围（非正常判定）|信号観測範囲（正常判定ではない）|Observed signal coverage and ranges (not pass)')+' · '+a.signals.length))
 for(let x of a.signals.slice(0,80)){
  let q=E('div');q.style.cssText='border-top:1px solid #295063;padding:5px 0'
  q.append(E('strong',x.bus+' '+x.id+' '+(x.dir||'∅')+' '+x.signal),E('div',tr('采样 / 变化 / 状态变化 / 复用未激活 / 编码待确认|サンプル / 変化 / 状態変化 / 多重化非選択 / 符号要確認|Samples / changes / state changes / mux inactive / encoding unknown')+': '+[x.samples,x.changes,x.stateChanges,x.muxInactive,x.semanticUnknown].join(' / ')+' · raw '+(x.rawMin??'—')+' … '+(x.rawMax??'—')+' · '+(x.min??'—')+' … '+(x.max??'—')+' '+x.unit))
  if(x.firstIndex!=null)q.append(jump(x.firstIndex,x.signal));if(x.firstChange!=null&&x.firstChange!==x.firstIndex)q.append(jump(x.firstChange,x.signal));sig.append(q)
 }
 if(a.signals.length>80)sig.append(E('p','80 / '+a.signals.length+' · Excel'));p.append(sig)
 let clues=result.evidence.filter(x=>x.kind==='clue'),hyp=new Map()
 for(let x of clues){
  let k=['RULE_RESPONSE_DEADLINE'].includes(x.code)?'CONTROL':['RULE_STALE','RULE_COUNTER'].includes(x.code)?'AVAILABILITY':['EXPLICIT_FAULT_STATE','DEFINED_PHYSICAL_RANGE'].includes(x.code)?'ECU':'RULE'
  if(!hyp.has(k))hyp.set(k,x)
 }
 if(result.limits.length||result.rules.some(r=>r.unknown)||result.unknownTotal)hyp.set('VERIFY',null)
 if(!hyp.size)hyp.set('VERIFY',null)
 p.append(E('h4',tr('优先复核方向（非根因结论）|優先確認方向（根因断定ではない）|Prioritized verification (not root cause)')))
 let checks=[...hyp].sort(([a],[b])=>a==='VERIFY'?-1:b==='VERIFY'?1:0)
 for(let [k,x] of checks){p.append(E('p',tr(signalNext[k])));if(x)p.append(jump(x.index,x.signal||''))}
 if(result.limits.length)p.append(E('p',tr('结论限制：|判定制限：|Conclusion limits: ')+result.limits.map(langCode).join(' · ')))
 let d=E('details');d.open=true;d.append(E('summary',tr('信号诊断证据 · 点击定位波形或原始记录|信号診断エビデンス・波形/原記録へ|Signal evidence · jump to waveform or source record')+' · '+result.total))
 let ordered=clues.concat(result.evidence.filter(x=>x.kind!=='clue'))
 for(let x of ordered.slice(0,50)){
  let row=E('div');row.style.cssText='border-top:1px solid #295063;padding:6px 0'
  row.append(E('strong',(x.kind==='clue'?'⚠ ':x.kind==='uncertain'?'? ':'· ')+langCode(x.code)+(x.ruleId?' · '+x.ruleId:'')),E('div',(x.signal||x.priorSignal||'')+(x.raw!=null?' · raw '+x.raw:'')+(x.value!=null?' · physical '+x.value:'')+(x.label?' · '+x.label:'')+(x.actual!=null?' · '+tr('实际|実測|Actual')+' '+x.actual:'')+(x.expected!=null?' / '+tr('预期|期待|Expected')+' '+x.expected:'')+(x.detail?' · '+langCode(x.detail):'')),jump(x.index,x.signal,x.priorIndex,x.priorSignal))
  if(x.priorIndex!=null&&x.priorIndex!==x.index)row.append(E('span',' '+tr('先前证据|先行根拠|Prior evidence')+' '),jump(x.priorIndex,x.priorSignal));d.append(row)
 }
 if(result.total>50)d.append(E('p','50 / '+result.total+' · Excel · '+tr('明细省略|明細省略|Omitted details')+' '+result.omitted));p.append(d,exportBtn)
 exportBtn.onclick=()=>{
  if(trace!==t||exportBtn.disabled)return
  let fh=['Rule','Code','Kind','Event index','Prior index','Segment','Time ms','Prior time ms','Channel','ID','Direction','Signal','Prior signal','Raw','Physical','Prior raw','Prior physical','Label','Actual','Expected','Detail','Source','Position','Record','Payload','Raw record preview','Prior channel','Prior ID','Prior direction','Prior source','Prior position','Prior record','Prior payload']
  let fr=x=>[x.ruleId,x.code,x.kind,x.index,x.priorIndex,x.segment,x.t,x.priorTime,x.bus,x.id,x.dir,x.signal,x.priorSignal,x.raw,x.value,x.priorRaw,x.priorValue,x.label,x.actual,x.expected,x.detail,x.source,x.position,x.record,x.payload,x.rawRecord,x.priorBus,x.priorId,x.priorDir,x.priorSource,x.priorPosition,x.priorRecord,x.priorPayload].map(clean)
  let sheets=[
   ['Summary',[['Item','Value'],['Tool','Bus Diagnostics V14.0'],['Capture',t.source||'Fictional demo'],['SHA-256',t.sha256||''],['Symptom (unverified)',t.caseState?incidentNote.value.trim():''],['Outcome',result.outcome],['Limits',result.limits.join(' / ')],['Rule errors',result.configErrors.map(x=>x.id+': '+x.code).join(' / ')],['Records',t.events.length],['Decoded samples',a.decodedSamples],['Signal groups',a.signals.length],['Inactive mux samples',a.muxInactive],['Encoding unknown samples',a.semanticUnknown],['Undecoded signal samples',a.invalidSamples],['Invalid/error records',a.invalidRecords||0],['Unbound records',a.unboundRecords||0],['Undefined-frame records',a.undefinedRecords||0],['Cycle check enabled',String(periodOn.value)==='0'?'Yes':'No'],['Absolute tolerance ms',String(periodAbs.value)],['Relative tolerance %',String(periodPct.value)],['Declared LIN schedules',String(periodPlan.value)],['Timing clues',a.timing.clues],['Timing uncertain',a.timing.uncertain],['Unobserved rows',a.timing.unobserved],['Evidence total',result.total],['Omitted details',result.omitted],['Note','Local triage only; verify in CANoe. No ECU root-cause or system pass verdict.'],['Database binding',t.demo?'Fictional demo':String(mappingConfirmed.value)==='0'?'Operator confirmed (listed DBs only)':'Not confirmed'],...t.ruleBuses.map(ch=>[ch,lookupDB(ch)]).filter(([,db])=>db).map(([ch,db])=>['DB '+ch,(db.file||'Fictional demo')+' · '+(db.sha256||'')])]],
   ['Rules',[['Rule','Type','Status','Matched','Decoded','Response matched','Response decoded','Mux inactive','Invalid','Triggers','Completed','Qualified windows','Unmonitored tail','Evaluated','Clues','Unknown','Reasons','Design gap ms','Rule JSON'],...result.rules.map(r=>[r.id,r.type,r.status,r.coverage.matched,r.coverage.decoded,r.coverage.responseMatched,r.coverage.responseDecoded,r.coverage.muxInactive,r.coverage.invalid,r.coverage.triggers,r.coverage.completed,r.coverage.qualifiedWindows,r.coverage.unmonitoredTail,r.evaluated,r.violations,r.unknown,JSON.stringify(r.reasons),r.designGapMs??'',JSON.stringify(r.config)])]],
   ['Signals',[['Channel','ID','Dir','Signal','Unit','Samples','Mux inactive','Invalid','Encoding unknown','Changes','State changes','Raw min','Raw max','Physical min','Physical max','First index','Last index','First change index'],...a.signals.map(x=>[x.bus,x.id,x.dir,x.signal,x.unit,x.samples,x.muxInactive,x.invalid,x.semanticUnknown,x.changes,x.stateChanges,x.rawMin,x.rawMax,x.min,x.max,x.firstIndex,x.lastIndex,x.firstChange].map(clean))]],
   ['Evidence',[fh,...result.evidence.map(fr)]],
   ['NextChecks',[['Category','Suggested verification','Reference index','Prior index'],...checks.map(([k,x])=>[k,tr(signalNext[k]),x?.index??'',x?.priorIndex??''])]],
   ['Unobserved',[['Channel','ID','Segment','From ms','To ms','Table','Expected','Observed','Status'],...(t.integrity.inventory||[]).map(x=>[x.bus,x.id,x.segment,x.from,x.to,x.table,x.expected,x.observed,x.status].map(clean))]]
  ]
  try{let button=E('a');button.href=URL.createObjectURL(window.workbook(sheets,{numeric:true}));button.download='Ben-V14-signal-diagnostics.xlsx';button.click();setTimeout(()=>URL.revokeObjectURL(button.href),30000)}catch(err){p.append(E('p',tr('报告导出失败|報告出力失敗|Report export failed')+' · '+err.message))}
 }
 log.out.append(p)
}

function present(){
if(!trace)bad('请选择文件或载入示例|ファイルまたは例を選択|Select a file or load the demo')
let {events,skip}=trace,L=number(limit),s=id.value.trim().replace(/^0x/i,'').toUpperCase(),ch=bus.value.trim().toUpperCase(),pg=number(page)
if(L<0||pg<1||!Number.isInteger(pg)||s&&!/^[\dA-F]+X?$/.test(s))bad()
trace.dispose?.();let groups=new Map(),stats=new Map(),prev=new Map(),rows=[],issues=[],errors=0,gaps=0
const auto=String(periodOn.value)==='0',settings=auto?timingSettings():null,indices=new Map(),errorTimes=new Map(),selected=[]
trace.cycleByEvent=new Map()
trace.integrity=captureEvidence(events,lookupDB,settings,skip)
events.forEach((a,i)=>{
let key=a.bus+' '+a.id+' '+a.dir,dt='',issue=a.err||trace.integrity.quality.get(a)||(['RTR','REQUEST'].includes(a.type)?a.type:'')
if(a.err){let list=errorTimes.get(a.bus)||[];list.push(i);errorTimes.set(a.bus,list)}
if(!issue){let prior=prev.get(key);if(prior&&(a.segment??0)===(prior.segment??0))dt=+(a.t-prior.t).toFixed(5);prev.set(key,a)}
if(ch&&ch!==a.bus||s&&!a.err&&s.replace(/^0+(?=.)/,'')!==a.id.toUpperCase().replace(/^0+(?=.)/,''))return
let g=groups.get(key)
if(!g){g={k:key,points:[],first:a.t,last:a.t,changes:new Set(),width:0,faults:0};groups.set(key,g)}
g.last=a.t
if(issue)g.faults++
else{let prior=g.points.at(-1);g.points.push(a);g.width=Math.max(g.width,a.data.length)
if(prior)for(let u=0;u<a.data.length;u++)if(prior.data[u]!==a.data[u])g.changes.add(u)}
let stat=stats.get(key)
if(!stat){stat=[a.bus,a.id,a.dir,0,0,null,null];stats.set(key,stat)}
if(issue)stat[4]++
else{stat[3]++;if(dt!==''){stat[5]=Math.min(stat[5]??dt,dt);stat[6]=Math.max(stat[6]??dt,dt)}}
if(a.err)errors++
indices.set(a,i);selected.push([i,dt,issue])})
let periodRows=[]
function upper(a,n){let l=0,h=a.length;while(l<h){let m=(l+h)>>1;if(a[m]<=n)l=m+1;else h=m}return l}
if(auto)for(let g of groups.values()){
 g.period=cycleGroup(g,settings)
 for(let r of g.period.rows){r.index=indices.get(r.e);let list=errorTimes.get(r.e.bus)||[];let first=upper(list,indices.get(r.prior));r.busErrors=upper(list,r.index)-first;r.firstBusError=r.busErrors?events[list[first]]:null;trace.cycleByEvent.set(r.e,r);periodRows.push(r)}
}
periodRows.sort((a,b)=>a.index-b.index)
for(let [i,dt,issue] of selected){
 let a=events[i],r=trace.cycleByEvent.get(a)
 if(!issue&&r&&periodAlert(r.status))issue=periodText(r)
 else if(!issue&&L&&dt!==''&&dt>L&&(!auto||!r||r.status==='UNKNOWN')){gaps++;issue='⚠ Δt'}
 if(issue)issues.push([i,a.t.toFixed(5),a.bus,a.id,a.dir,dt,issue])
 if(!+mode.value||issue)rows.push([i,dt,issue])
}
log.msg((trace.format?trace.format+' · ':'')+tr('已读|読込|Read')+' '+events.length+'  ·  '+tr('筛选结果|表示対象|Matched')+' '+rows.length+'  ·  ERROR '+errors+' / '+trace.integrity.errors.length+' ('+tr('通道范围 / 全日志|CH範囲 / 全ログ|Channel scope / entire capture')+')'+'  ·  '+tr('备用阈值告警|共通上限警告|Fallback gap alerts')+' ('+L+' ms) × '+gaps+'\n'+tr('跳过|除外|Skipped')+' '+([...skip].map(x=>x.join(' × ')).join(', ')||0),!!skip.size||!events.length)
if(!events.length)log.msg(tr('未解析到支持的帧。请检查日志格式或导出十六进制 ASC / TRC。|対応フレームなし。形式を確認するか HEX ASC / TRC で出力してください。|No supported frames. Verify the format or export hex ASC / TRC.'),true)
const integrity=trace.integrity
log.out.append(E('p',tr('V14.0 · 初步排查（虚构数据验证）；专业工具复核必需|V14.0 · 一次切り分け（合成データ検証済）、専用ツールで要確認|V14.0 · Initial triage (synthetic validation); professional confirmation required')))
log.out.append(E('h4',tr('数据质量与诊断证据|データ品質と診断根拠|Data quality and diagnostic evidence')))
log.out.append(E('p',tr('仅检查已观测记录；没有根因或整车正常判定。未解析/无效记录、时基回退、未确认数据库均限制结论。|観測記録のみ。根本原因や車両正常の判定ではありません。未解析・無効・時刻戻り・未確認DBは判定を制限します。|Observed records only; not a root-cause or whole-vehicle pass verdict. Unparsed/invalid records, time resets and unconfirmed databases limit conclusions.')))
if(integrity.limited)log.out.append(E('p',tr('分析预算达到上限，结果不完整；请拆分原始日志|解析上限到達、結果不完全。元ログを分割してください|Analysis budget reached; incomplete results. Split the original capture.')))
log.out.append(E('p','Quality flags: '+integrity.quality.size+' · Segments: '+(trace.segments||1)+' · Raw error events: '+integrity.errors.length))
if(!trace.demo&&String(mappingConfirmed.value)!=='0')log.out.append(E('p',tr('数据库未确认：不自动解码或判周期。请按具体通道重新导入并核对版本。|DB未確認。自動デコード・周期判定なし。チャネル別に再読込し版を確認してください。|Database unconfirmed: no automatic decoding or timing verdict. Import by exact channel and verify revision.')))
if(integrity.windows.length)log.table(['Bus','Segment','From ms','To ms','调度表|テーブル|Schedule','槽位匹配（非正常判定）|スロット照合（正常判定ではない）|Slot alignment (not pass)','候选数|候補数|Candidates'],integrity.windows.map(x=>[x.bus,x.segment,x.from,x.to,x.table,x.status,x.candidateCount??'—']),false)
if(integrity.inventory.length){log.out.append(E('h4',tr('未观测报文/槽位（不是确认丢帧）|未観測フレーム/スロット（欠落確定ではない）|Unobserved IDs/slots (not confirmed loss)')));log.table(['Bus','ID','From ms','To ms','期望槽位|予定スロット|Expected slots','实际观测|観測数|Observed','状态|状態|Status'],integrity.inventory.map(x=>[x.bus,x.id,x.from,x.to,x.expected??'—',x.observed,x.status]),false)}
let graph
if(trace.caseState||window.BenSignalDiagnostics){
 let full=periodRows
 if(auto&&(ch||s)){
  let allGroups=new Map()
  for(let e of events){if(e.err||integrity.quality.has(e)||['RTR','REQUEST'].includes(e.type))continue;let k=e.bus+' '+e.id+' '+e.dir;if(!allGroups.has(k))allGroups.set(k,{k,points:[]});allGroups.get(k).points.push(e)}
  full=[];for(let g of allGroups.values())for(let r of cycleGroup(g,settings).rows)full.push(r)
 }
 let sourceIndices=new Map(events.map((e,i)=>[e,i]))
 for(let r of full){let cur=sourceIndices.get(r.e),prior=sourceIndices.get(r.prior),list=errorTimes.get(r.e.bus)||[],start=upper(list,prior);r.index=cur;r.priorIndex=prior
  let candidate=list[start];if(candidate!=null&&candidate<=cur&&(events[candidate].segment??0)===(r.e.segment??0)){r.relatedErrorIndex=candidate;r.firstBusError=events[candidate]}}
 if(trace.caseState){
 trace.caseResult=window.BenIncident.summarize({events,integrity,periodRows:full,dbFor:lookupDB,decode:(d,e)=>{let raw=codeOf(d,e);return {raw,label:d.states.get(raw),physical:physical(d,raw)}},skip,segments:trace.segments||1,auto})
 if(trace.caseState.warnings.length||trace.caseState.entries.some(e=>/REJECTED|FAILED|LIMIT/.test(e.status||'')))trace.caseResult.limits.push('PACKAGE_FILES_NOT_READ')
 if(trace.caseState.logs.length>1)trace.caseResult.limits.push('OTHER_LOGS_NOT_CORRELATED')
 if(trace.caseResult.limits.length&&trace.caseResult.observation==='NO_CHECKED_ALERTS')trace.caseResult.observation='INSUFFICIENT_EVIDENCE'
 }
 const focusCase=x=>{
  if(ch||s){trace.casePendingFocus=x;id.value=bus.value='';mode.value=0;page.value=1;refresh()}
  else if(graph){graph(x.index,x.type==='TIMING',x.signal,x.priorIndex,x.priorSignal);show(x.index)}else show(x.index)
 }
 if(window.BenSignalDiagnostics){
  let ruleContext=signalRuleContext(trace)
  if(trace.caseRuleSet?.rules.length&&trace.caseRuleContext!==ruleContext){trace.caseRuleSet={rules:[],errors:[]};trace.caseRuleNeedsReview=true}
  let ruleSet=trace.caseRuleSet||{rules:[],errors:[]}
  // Analyze the entire selected capture, never the filtered display. Database
  // lookup retains the package's explicit per-log revision confirmation.
  trace.signalResult=window.BenSignalDiagnostics.evaluate({events,integrity,periodRows:full,dbFor:lookupDB,decode:(d,e)=>{let raw=codeOf(d,e);return {raw,label:d.states.get(raw),physical:physical(d,raw)}},skip,rules:ruleSet.rules})
  if(ruleSet.errors.length){trace.signalResult.configErrors=ruleSet.errors;trace.signalResult.limits.push('INVALID_RULES');if(trace.signalResult.outcome!=='CLUE')trace.signalResult.outcome='INCONCLUSIVE'}
  if(trace.caseRuleNeedsReview){trace.signalResult.limits.push('RULE_CONTEXT_CHANGED');if(trace.signalResult.outcome!=='CLUE')trace.signalResult.outcome='INCONCLUSIVE'}
  if(trace.caseResult?.limits.includes('PACKAGE_FILES_NOT_READ')){trace.signalResult.limits.push('PACKAGE_FILES_NOT_READ');if(trace.signalResult.outcome!=='CLUE')trace.signalResult.outcome='INCONCLUSIVE'}
  if(trace.caseResult?.limits.includes('OTHER_LOGS_NOT_CORRELATED'))trace.signalResult.limits.push('OTHER_LOGS_NOT_CORRELATED')
  renderSignalDiagnostics(trace.signalResult,focusCase)
 }else log.out.append(E('p',tr('V14 信号诊断未加载；刷新或重新获取完整离线包，不能作信号判断。|V14信号診断未読込。再読込または完全なオフラインパックを取得してください。|V14 signal engine failed to load; refresh or obtain the complete offline package. No V14 signal verdict.')))
 if(trace.caseState)renderIncidentSummary(trace.caseResult,focusCase)
}
if(auto)renderPeriods(groups,periodRows,(j,p)=>graph?.(j,p),settings,events)
graph=(trace.segments||1)>1?(j=>show(j)):mountScope(events,issues,groups,ch+'/'+s+'/'+L+'/'+periodOn.value+'/'+periodAbs.value+'/'+periodPct.value+'/'+periodPlan.value,j=>show(j))
if((trace.segments||1)>1)log.out.append(E('p',tr('检测到时基回退；波形暂停，原始记录保留。|時刻戻りを検出。波形停止、原記録保持。|Timestamp reset detected; waveform disabled, source records retained.')))
log.out.append(E('p',tr('Δt 按通道、ID、方向比较相邻有效帧。点击异常定位查看全总线上下文。|Δt は同一チャネル・ID・方向の正常フレーム間隔。前後の全チャネルを確認できます。|Δt compares valid frames by channel, ID and direction. Select alerts to inspect nearby traffic across channels.')))
if(stats.size){log.out.append(E('h4',tr('通道与 ID 统计 · 不受仅异常开关影响|チャネルと ID 別集計・異常のみの設定を除く|Channel and ID summary · includes normal traffic')))
log.table(['Bus','ID','Dir','Frames','Errors','Min ms','Max ms'],[...stats.values()].map(r=>r.map(x=>x??'–')),true)}
if(issues.length)log.out.append(E('h4',tr('异常列表|異常一覧|Alerts')))
if(issues.length)log.table(['#','ms','Bus','ID','Dir','Δ ms','Event'],issues,true)
let issueTable=issues.length?log.out.querySelectorAll('table')[log.out.querySelectorAll('table').length-1]:null
const detail=E('div');let scope=log.out.querySelector('.signalScope');if(scope)scope.after(detail);else log.out.append(detail)
function show(j){detail.replaceChildren(E('h4',tr('事件前后 ± 5 帧|前後 5 フレーム|Context ± 5 frames')))
let r=trace.cycleByEvent.get(events[j])
if(r){detail.append(E('p',periodText(r)+' · '+tr(periodReasons[r.note])+' · '+tr('同通道间隔内错误：|間隔内の同一CHエラー: |Same-channel errors in gap: ')+r.busErrors+(r.firstBusError?' ('+periodRound(r.firstBusError.t)+' ms · '+r.firstBusError.err+')':'')+' · '+periodRound(r.prior.t)+' → '+periodRound(r.e.t)+' ms'));detail.append(E('p',hexdata(r.prior.data)+' → '+hexdata(r.e.data)))}
for(let k=Math.max(0,j-5);k<=Math.min(events.length-1,j+5);k++){let a=events[k],x=E('div',(k===j?'▶ ':'')+(a.record!=null?'['+a.position+' '+a.record+' · S'+a.segment+'] ':'')+a.t.toFixed(5)+' ms  '+a.bus+' '+a.id+' '+a.dir+' '+a.err+' '+hexdata(a.data));x.style.cssText='overflow-wrap:anywhere;font:14px/1.8 monospace;color:'+(k===j?'#ffc484':'#bcdbed');detail.append(x)}}
if(issues.length){
show(issues[0][0]);let table=issueTable
issues.slice(0,150).forEach(([j],i)=>{let btn=E('button','#'+j);btn.onclick=()=>graph(j);table.rows[i+1].cells[0].replaceChildren(btn)})}
if(trace.casePendingFocus){let x=trace.casePendingFocus;delete trace.casePendingFocus;if(graph){graph(x.index,x.type==='TIMING',x.signal,x.priorIndex,x.priorSignal);show(x.index)}else show(x.index)}
if(!rows.length)return
let total=Math.ceil(rows.length/100)
pg=Math.min(total,pg);page.value=pg
log.out.append(E('p',pg+' / '+total))
for(let d of [-1,1]){let b=E('button',d<0?'←':'→');b.disabled=pg+d<1||pg+d>total;b.onclick=()=>{page.value=pg+d;refresh()};log.out.append(b)}
log.table(['ms','Bus','ID','Dir','Δ ms','Data / Event','±5','→ CAN'],rows.slice((pg-1)*100,pg*100).map(([j,dt,issue])=>{
let a=events[j],b=E('button','#'+j),send=E('button','→ CAN')
b.onclick=()=>{show(j);detail.scrollIntoView({block:'center'})}
send.onclick=()=>{raw.value=hexdata(a.data);decode();select(ci);c.p.scrollIntoView()}
return [a.t.toFixed(5),a.bus,a.id,a.dir,dt,issue+' '+hexdata(a.data),b,a.data.length&&a.bus.startsWith('CAN')?send:'']}))}
const demoWave=log.action('波形示例|波形デモ|Wave demo',()=>{
resetIncident();trace?.dispose?.();file.value='';reset();limit.value=15
let events=[]
for(let i=0;i<=300;i++){
let t=i*10
events.push({t,bus:'LIN1',id:'22',dir:'',err:'',data:[Math.round(120+90*Math.sin(i/17)),i%80<40?0:128]})
events.push({t:t+3,bus:'LIN1',id:'32',dir:'',err:i===105||i===209?'LIN RX ERROR':'',data:[Math.round(150+55*Math.sin(i/28)),Math.floor(i/5)%16+([106,107,210,211].includes(i)?128:0)]})}
let sample=parseDefs(`Signals {
 DriveTemp: 8,0,A,B;
 Enable: 1,0,A,B;
 Load: 8,0,B,A;
 Counter: 4,0,B,A;
 ResponseError: 1,0,B,A;
}
Frames {
 Command: 0x22, A, 2 {DriveTemp,0; Enable,15;}
 Status: 0x32, B, 2 {Load,0; Counter,8; ResponseError,15;}
}
Signal_encoding_types {
 Temp { physical_value,0,255,0.5,-40,"°C"; }
 Percent {physical_value,0,255,0.4,0,"%";}
 Flag {logical_value,0,"OK"; logical_value,1,"Error";}
}
Signal_representation { Temp: DriveTemp; Percent: Load; Flag: ResponseError; }`,'LIN')
trace={events,skip:new Map(),demo:true,sample};present()})
log.action('周期诊断示例|周期診断デモ|Cycle diagnostics demo',()=>{
resetIncident();trace?.dispose?.();file.value='';reset();periodOn.value=0;periodAbs.value=1;periodPct.value=10
let sample=parseDefs('Signals { Level:8,0,A,B; Fault:1,0,B,A; } Frames { Cmd:0x12,A,1 {Level,0;} Status:0x24,B,1 {Fault,0;} } Schedule_tables { Normal {Cmd delay 10 ms; Cmd delay 10 ms; Status delay 20 ms;} Slow {Cmd delay 40 ms; Status delay 40 ms;} }','LIN')
let events=[0,10,40,50,80,120,130,160,170,200,280,360].map((t,i)=>({t,bus:'LIN1',id:'12',dir:'',err:'',data:[i*4]}))
for(let [t,v] of [[20,0],[60,0],[100,1],[140,1],[180,0],[240,0],[320,0]])events.push({t,bus:'LIN1',id:'24',dir:'',err:'',data:[v]})
events.push({t:90,bus:'LIN1',id:'12',dir:'',err:'LIN RX ERROR',data:[]})
events.sort((a,b)=>a.t-b.t)
trace={events,skip:new Map(),demo:true,sample}
periodPlan.value='LIN1,0,Normal\nLIN1,200,Slow';present()})
let refresh=log.run(present)
function reset(){mappingConfirmed.value=1;id.value=bus.value='';mode.value=0;page.value=1;limit.value=0;periodPlan.value=''}
file.onchange=log.run(async current=>{resetIncident();trace?.dispose?.();trace=null;reset();if(!file.files.length)return
log.msg(tr('读取中…|読込中…|Reading…'));let [t]=await Promise.all([parse(file.files[0]),dbReady]);if(current()){trace=t;refresh();log.out.querySelector('.signalScope')?.scrollIntoView({block:'start'})}})
for(let x of [id,bus,limit,mode,page,periodOn,periodAbs,periodPct,periodPlan,mappingConfirmed])x.onchange=()=>{if(trace){if(x!==page)page.value=1;refresh()}}
log.action('筛选|適用|Apply',present)
log.action('载入故障示例|異常例|Demo trace',async current=>{
resetIncident();trace?.dispose?.();file.value='';reset();limit.value=15
let t=await parse(new File(['0.000 1 123 Rx d 2 01 02\n0.010 1 123 Rx d 2 02 02\n0.012 1 ErrorFrame\n0.039 1 123 Rx d 2 04 02'], 'test.asc'))
if(current()){trace=t;trace.demo=true;present()}})
log.action('清空|消去|Clear',()=>{resetIncident();trace?.dispose?.();trace=null;file.value='';reset()})
if(new URLSearchParams(location.search).get("demo")==="wave")demoWave.click()
let st=panel('C 结构体|C 構造体|C layout','固定宽度整数、float、double 和一维数组。自然对齐取类型大小与 Pack 的较小值。橙色为填充。以目标 ABI 为准。|固定幅整数・float・double・一次元配列。型サイズと Pack の小さい方に整列。橙はパディング。実機 ABI を確認。|Fixed-width integers, float, double and 1D arrays. Alignment = min(type size, pack). Orange is padding. Verify the target ABI.')
let decl=st.field('C','uint8_t mode;\nuint32_t timer;\nuint16_t adc[2];\nuint8_t flag;','area',true),pack=st.field('Pack',0,['8','4','2','1'])
st.form.oninput=st.run(()=>{
let rows=[],map=[],max=1,names=new Set()
function align(n){while(map.length%n)map.push('·')}
for(let line of decl.value.replace(/\/\/.*/g,'').split(/[;\n]/).map(s=>s.trim()).filter(Boolean)){
let m=line.match(/^(u?int(?:8|16|32|64)_t|char|float|double)\s+([a-zA-Z_]\w*)\s*(?:\[\s*(\d+)\s*\])?$/)
if(!m||names.has(m[2]))bad('检查声明或重复字段|宣言と重複を確認|Check declarations and duplicate fields')
names.add(m[2]);let w=({char:1,float:4,double:8})[m[1]]||+m[1].match(/\d+/)[0]/8,n=w*Number(m[3]||1),a=Math.min(w,8>>pack.value)
if(!n||map.length+n>4096)bad()
max=Math.max(a,max);align(a);rows.push([rows.length+1,m[2],map.length,a,n]);while(n--)map.push(rows.length)}
if(!rows.length)bad();align(max);st.msg('sizeof = '+map.length+' B   ·   align = '+max+' B   ·   padding = '+map.filter(x=>x==='·').length+' B')
let mem=E('div');mem.className='mem';map.forEach((v,i)=>{let x=E('span',v);x.title='+'+i+' '+(rows[v-1]?.[1]||'padding');if(v==='·')x.className='pad';mem.append(x)});st.out.append(mem);st.table(['#','Field','Offset','Align','Bytes'],rows)})
st.form.oninput()
let trc=panel('ASPICE 追踪|ASPICE 追跡|ASPICE trace','粘贴三列（需求、设计、测试），用 Tab 或逗号分隔，无表头。每行一条关系，空白表示缺失。只查已列出的 ID，不评价内容充分性。|要求・設計・テストをタブかカンマで区切り見出しなしで貼付。空欄は欠落。記載 ID のリンクのみ確認。|Paste requirement, design, test columns as TSV or comma separated. No header. Leave missing links blank. Checks listed IDs only, not adequacy.')
let links=trc.field('REQ → DESIGN → TEST','R01,D01,T01\nR02,D02,\nR03,,\n,D03,\n,,T04','area',true)
trc.form.oninput=trc.run(()=>{
let list=[new Map(),new Map(),new Map()]
for(let row of links.value.split(/\r?\n/).filter(x=>x.trim())){
let a=row.split(row.includes('\t')?'\t':',').map(s=>s.trim());if(a.length>3||!a.some(Boolean))bad()
a.forEach((x,i)=>{if(x){if(!list[i].has(x))list[i].set(x,[new Set(),new Set(),new Set()]);a.forEach((v,j)=>{if(v&&j!==i)list[i].get(x)[j].add(v)})}})}
let rows=[],count=0
list.forEach((l,i)=>l.forEach((a,x)=>{let miss=[];if(i!==0&&!a[0].size)miss.push('REQ');if(i!==1&&!a[1].size)miss.push('DESIGN');if(i!==2&&!a[2].size)miss.push('TEST');if(miss.length)count++
rows.push([['REQ','DESIGN','TEST'][i],x,miss.length?'⚠ '+miss.join(' + '):'✓',...a.map(s=>[...s].join(', '))])}))
if(!rows.length)bad();trc.msg(tr('缺少直接关联|直接リンク不足|Missing direct links')+'  '+count+' / '+rows.length)
trc.table(['Type','ID','缺项|不足|Missing','REQ','DESIGN','TEST'],rows,true)})
trc.form.oninput()


let xl=panel('Excel 差异|Excel 差分|Excel diff','本地比较 .xlsx 的工作表、单元格原值及公式。按地址对齐，不比较格式、图片或重算结果。每份 ≤ 20 MiB。|.xlsx のシート名とセル番地で値・数式を端末内比較。書式・画像・再計算を除外。各20 MiBまで。|Local .xlsx comparison by sheet and address. Raw values and formulas only, no styling, images or recalculation. 20 MiB each.')
let old=xl.field('旧版|旧版|Before','','file'),next=xl.field('新版|新版|After','','file')
old.accept=next.accept='.xlsx';old.onchange=next.onchange=xl.run(()=>{})
async function workbook(f){
if(!f||f.size>20971520||!/\.xlsx$/i.test(f.name))bad()
let a=new Uint8Array(await f.arrayBuffer()),v=view(a),u=i=>v.getUint32(i,true),w=i=>v.getUint16(i,true),dec=new TextDecoder(),dirs=new Map(),end=a.length-22,cap=67108864
while(end>=0&&u(end)!==0x06054b50)end--
if(end<0)bad()
let p=u(end+16)
for(let j=0;j<w(end+10);j++){
if(u(p)!==0x02014b50||w(p+8)&1)bad()
let n=w(p+28),q=u(p+42),b=q+30+w(q+26)+w(q+28)
dirs.set(dec.decode(a.subarray(p+46,p+46+n)),[w(p+10),a.subarray(b,b+u(p+20)),u(p+24)])
p+=46+n+w(p+30)+w(p+32)}
async function xml(name){
if(!dirs.has(name))bad()
let [method,buf,size]=dirs.get(name)
if(size>cap||![0,8].includes(method))bad()
let x=method===8?await unzip(buf,'deflate-raw',cap):buf
if(x.length!==size)bad();cap-=size
let s=dec.decode(x);if(/<!DOCTYPE/i.test(s))bad()
let dom=new DOMParser().parseFromString(s,'application/xml')
if(dom.querySelector('parsererror'))bad();return dom}
let all=(x,n)=>Array.from(x.getElementsByTagNameNS('*',n)),text=x=>all(x,'t').map(t=>t.textContent).join('')
let strings=dirs.has('xl/sharedStrings.xml')?all(await xml('xl/sharedStrings.xml'),'si').map(text):[]
let rel=new Map(all(await xml('xl/_rels/workbook.xml.rels'),'Relationship').map(x=>[x.getAttribute('Id'),x.getAttribute('Target')]))
let cells=new Map()
for(let sheet of all(await xml('xl/workbook.xml'),'sheet')){
let name=sheet.getAttribute('name'),path=rel.get(sheet.getAttribute('r:id'))
if(!path)bad()
let document=await xml(path.startsWith('/')?path.slice(1):'xl/'+path)
cells.set(name+'!','Sheet')
for(let x of all(document,'c')){
let addr=x.getAttribute('r'),type=x.getAttribute('t')||'n',formula=all(x,'f')[0],value=all(x,'v')[0]?.textContent
if(!addr||cells.size>200000)bad()
if(formula){if(!formula.textContent)bad('请先展开共享公式|共有数式を展開してください|Expand shared formulas first');value='='+formula.textContent}
else if(type==='inlineStr')value='Text · '+text(x)
else if(value===undefined)continue
else if(type==='s'){if(strings[value]===undefined)bad();value='Text · '+strings[value]}
else value=type+' · '+value
cells.set(name+'!'+addr,value)}}
return cells}
xl.action('开始比较|比較|Compare',async current=>{
xl.msg(tr('读取中…|読込中…|Reading…'));let a=await workbook(old.files[0]),b=await workbook(next.files[0])
if(!current())return
let rows=[]
for(let k of new Set([...a.keys(),...b.keys()]))if(a.get(k)!==b.get(k))rows.push([k,!a.has(k)?'+':!b.has(k)?'−':'Δ',a.get(k)??'',b.get(k)??''])
xl.out.replaceChildren();xl.msg('Δ  '+rows.length);if(rows.length)xl.table(['Sheet!Cell','±','旧版|旧版|Before','新版|新版|After'],rows,true)})

const xp=panel('数据库浏览器|データベース|Database explorer','直接打开 LDF 或 DBC，点击色块查看位置和换算。无需日志。|LDF・DBC の色付きビットから定義を確認。ログ不要。|Open an LDF or DBC and click colored bits to inspect the encoding. No log needed.')
xp.p.classList.add('explorer')
const tag=(parent,type,text,cls)=>{let x=E(type,text);if(cls)x.className=cls;parent.append(x);return x}
const btn=(p,title,fn)=>{let b=tag(p,'button',title);b.onclick=fn;return b}
let db,frame,currentSignal,tableIx=0,chunk=0,activeSlot=0
const origin=xp.field('数据库|データベース|Database',0,[]),find=xp.field('搜索 · ID / 帧 / 信号|検索 · ID / フレーム / 信号|Search · ID / frame / signal','','search'),frames=xp.field('报文|フレーム|Frame',0,[],true)
let bitArea=tag(xp.out,'div'),timeline=tag(xp.out,'div')
const color=i=>'hsl('+((174+i*137.51)%360)+' 70% 72%)'
const textN=v=>Number.isFinite(v)?String(+v.toPrecision(10)):'—'
const demoLin=parseDefs('Signals {Speed:16,0,Main,Unit; Enable:1,0,Main,Unit; Mode:3,0,Main,Unit; Setpoint:8,0,Main,Unit; Counter:4,0,Main,Unit; Limit:12,0,Main,Unit; State:4,0,Unit,Main; ResponseError:1,0,Unit,Main; Voltage:12,0,Unit,Main; Temp:8,0,Unit,Main;} Frames {Command: 0x12,Main,8 {Speed,0;Enable,16;Mode,17;Setpoint,24;Counter,32;Limit,36;} Feedback: 0x24,Unit,8 {State,0;ResponseError,15;Voltage,16;Temp,32;}} Signal_encoding_types {Rpm {physical_value,0,65535,0.25,0,"rpm";} Degrees {physical_value,0,255,1,-40,"°C";} Volt {physical_value,0,4095,0.1,0,"V";} Flag {logical_value,0,"OK"; logical_value,1,"Error";}} Signal_representation {Rpm: Speed; Degrees: Setpoint,Temp; Volt:Voltage; Flag:ResponseError;} Schedule_tables {Normal {Command delay 10 ms; Feedback delay 20 ms; Command delay 10 ms; Feedback delay 20 ms;} Slow {Command delay 40 ms; Feedback delay 40 ms;}}','LIN')
const demoCan=parseDefs('BO_ 291 Drive: 8 ECU\n SG_ Torque : 7|16@0- (0.1,-10) [-100|100] "Nm" ECU2\n SG_ Ready : 16|1@1+ (1,0) [0|1] "" ECU2\n SG_ RPM : 24|16@1+ (1,0) [0|65000] "rpm" ECU2\nBA_ "GenMsgCycleTime" BO_ 291 20;','CAN')
const uiStyle=tag(xp.p,'style')
uiStyle.textContent=`
#bench .explorer .tileGrid{display:grid;grid-template-columns:42px repeat(8,minmax(0,1fr));gap:4px;align-items:center;text-align:center;font:13px monospace;color:#a5bbce;margin:16px 0}
#bench .explorer .tileGrid button{height:42px;margin:0;padding:0;border:0;font:bold 14px monospace;color:#06131e}
#bench .explorer .tileGrid .empty{background:#152b3c;color:#8099ad}
#bench .explorer button.chosen{outline:2px solid #fff;outline-offset:1px}
#bench .explorer .key{display:flex;flex-wrap:wrap;gap:7px;margin:12px 0}
#bench .explorer .key button{margin:0;text-align:left;font:14px/1.55 monospace;overflow-wrap:anywhere;max-width:100%;white-space:normal}
#bench .explorer .boxInfo{background:#071621;padding:15px;margin-top:10px;white-space:pre-line;line-height:1.8}
#bench .explorer h4{margin:24px 0 10px;color:#51e6df;font-size:18px}
#bench .explorer .timeRail{overflow:auto;background:#071621;margin:12px 0;padding:12px 6px}
#bench .explorer .timeRow{display:flex;align-items:stretch}
#bench .explorer .timeRow button{margin:0;padding:0 2px;border:1px solid #071621;border-radius:3px;color:#081522;flex-shrink:0;font: bold 13px/1.7 monospace;white-space:pre-line}
#bench .explorer button:hover{filter:brightness(1.15)}
#bench .explorer .route{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:14px 0}
#bench .explorer .route b{background:#183951;padding:10px;border-radius:6px;max-width:100%}
#bench .explorer .tileGrid .muted{opacity:.76}
#bench .explorer .tileGrid button:hover{opacity:1}
@media(max-width:520px){#bench .explorer{padding:12px}#bench .explorer .tileGrid{gap:3px;grid-template-columns:30px repeat(8,minmax(0,1fr))}#bench .explorer .tileGrid button{height:33px;font-size:11px}}
`
function ranges(d){
if(d.bounds)return d.bounds.replace('|',' … ')
if(d.ranges.length)return d.ranges.map(r=>[r.a*r.f+r.o,r.b*r.f+r.o].sort((x,y)=>x-y).map(textN).join(' … ')).join(', ')
return d.states.size?'—':'0 … '+(2**d.bits.length-1)}
function formula(d){
if(d.ranges.length)return d.ranges.map(r=>r.a+'…'+r.b+' → x × '+r.f+' + ('+r.o+')').join('\n')
return 'x × '+d.f+' + ('+d.o+')'}
function states(d){return Array.from(d.states,([k,v])=>k+' = '+v).join(' · ')}
function startBit(d){return d.start??(db.kind==='LIN'?d.bits.at(-1):'—')}
function orderOf(d){return (d.intel==null?(db.kind==='LIN'?'Intel':'—'):d.intel?'Intel':'Motorola')+(d.signed?' S':' U')}
function scheduleRows(t){
return scheduleIntervals(t).map(s=>({...s,dt:s.dt==null?'—':textN(s.dt),g:frameByName.get(s.name)}))}
let frameByName=new Map(),payload=new Map()
let jumpBar=xp.form.nextElementSibling
btn(jumpBar,tr('位图 ↓|ビット配置 ↓|Bit map ↓'),()=>bitArea.scrollIntoView())
let goTime=btn(jumpBar,'Schedule Table ↓',()=>timeline.scrollIntoView())

function choose(g,d){
frame=g;chunk=0;currentSignal=d||frame?.signals[0]
if(frame)frames.value=frame.id
renderBits();renderSchedule()}
function filter(){
let q=find.value.toLowerCase().trim(),arr=[]
frames.replaceChildren()
for(let g of db.frames.values()){
let d=g.signals.find(x=>x.name.toLowerCase().includes(q))
if(!d&&!('0x'+g.id+' '+g.name+' '+(g.tx||'')).toLowerCase().includes(q))continue
let label='0x'+g.id+' · '+g.name+' · '+g.len+' B'
frames.add(new Option(label,g.id));arr.push([g,d])}
choose(...(arr[0]||[]))}
frames.onchange=()=>choose(db.frames.get(frames.value))
find.oninput=filter
function renderBits(){
let p=bitArea;p.replaceChildren()
if(!db.schedules)tag(p,'p',tr('旧数据库缺少节点和调度信息，请重新导入一次。|旧データです。ノード・スケジュール用に再読込してください。|Legacy database. Reimport once for nodes and schedules.'))
tag(p,'small',db.frames.size+tr(' 帧 · | フレーム · | frames · ')+db.total+tr(' 个信号| 信号| signals')+(db.skips?' · ⚠ '+db.skips+' skipped':''))
if(!frame){tag(p,'p',tr('没有匹配的报文|該当なし|No matching frames'));return}
let g=frame
if(!Number.isInteger(g.len)||g.len<1||g.len>64){tag(p,'p','DLC —');return}
let d=currentSignal
if(d&&!d.bits.some(k=>(k>>6)===chunk))chunk=Math.floor(Math.min(...d.bits)/64)
tag(p,'h4','0x'+g.id+'  ·  '+g.name+'  /  '+g.len+' B'+(g.cycle?'  ·  '+g.cycle+' ms':''))
let route=tag(p,'div',null,'route')
for(let [i,x] of [g.tx||'—',d?.name||g.name,d?.rx||'—'].entries()){if(i)tag(route,'span','→');tag(route,'b',x)}
tag(p,'div',tr('发送节点 → 信号 → 接收节点。格内为绝对位号，· 表示未映射。|送信元 → 信号 → 受信先。セルは絶対ビット番号、· は未割当。|Sender → signal → receivers. Cells show absolute bit numbers. · means unmapped.'))
if(g.len>8){for(let i=0;i<g.len/8;i++)btn(p,'B'+i*8+'–'+Math.min(g.len-1,i*8+7),()=>{chunk=i;currentSignal=g.signals.find(x=>x.bits.some(k=>k>>6===i));renderBits()})}
let grid=tag(p,'div',null,'tileGrid')
tag(grid,'span','BIT');for(let i=7;i>=0;i--)tag(grid,'span',i)
function pick(v){currentSignal=v;renderBits()}
for(let b=chunk*8;b<Math.min(g.len,chunk*8+8);b++){
tag(grid,'span','B'+b)
for(let j=7;j>=0;j--){
let k=8*b+j,owners=g.signals.filter(x=>x.bits.includes(k)),sel=owners.includes(d)?d:owners[0]
let tile=btn(grid,sel?k:'·',()=>pick(owners[(owners.indexOf(sel)+1)%owners.length]))
if(!sel){tile.disabled=true;tile.className='empty';continue}
tile.title='B'+b+'.'+j+' · '+owners.map(x=>x.name).join(' / ')
tile.setAttribute('aria-label',tile.title);tile.style.background=color(g.signals.indexOf(sel))
if(sel!==d)tile.className='muted'
if(owners.length>1)tile.style.borderBottom='4px solid #ff685f'}}
if(g.selector)tag(p,'p',tr('红色下划线表示多个信号共用位，重复点击可切换。|赤い下線は共有ビット。クリックで信号を切替。|Red underline marks shared bits. Click repeatedly to cycle.'))
let key=tag(p,'div',null,'key')
for(let [i,x] of g.signals.entries()){
let c=btn(key,x.name+' · '+x.bits.length+'b',()=>pick(x))
c.style.borderLeft='7px solid '+color(i);if(x===d)c.className='chosen'}
if(d){
let info=tag(p,'div',null,'boxInfo')
info.style.borderLeft='4px solid '+color(g.signals.indexOf(d))
info.textContent=d.name+'   ·   '+orderOf(d)+'   ·   Start '+startBit(d)+'   ·   '+d.bits.length+' bit'+(d.mux!=null?' · MUX = '+d.mux:'')+'\nMSB → LSB   '+d.bits.join(' → ')+'\n'+formula(d)+'   |   '+ranges(d)+' '+d.unit+(d.states.size?'\n'+states(d):'')}
let label=tag(p,'label',tr('模拟数据 · 每字节两位 HEX|模擬データ · 1バイト2桁 HEX|Simulate payload · two hex digits per byte'))
let input=tag(label,'input'),result=tag(p,'div',null,'boxInfo')
input.value=payload.get(g.id)??Array(g.len).fill('00').join(' ')
input.oninput=()=>{
payload.set(g.id,input.value)
let hex=input.value.replace(/0x/ig,'').replace(/[,\s]/g,'')
if(!/^[\da-f]+$/i.test(hex)||hex.length!==2*g.len){result.textContent=tr('应输入 |必要な長さ |Expected ')+g.len+' B';return}
let e={data:hex.match(/../g).map(x=>parseInt(x,16))}
result.textContent=g.signals.map(x=>{let n=codeOf(x,e),v=physical(x,n)
return (x===d?'▶ ':'')+x.name+'   '+(n==null?'—':'RAW '+n+'  →  '+(x.states.get(n)??(v==null?'—':textN(v)+' '+x.unit)))}).join('\n')}
input.oninput()}


function renderSchedule(){
let p=timeline;p.replaceChildren();goTime.textContent=db.kind==='LIN'?'Schedule Table ↓':tr('报文周期 ↓|送信周期 ↓|Periods ↓')
tag(p,'h4',db.kind==='LIN'?'LIN / Schedule Table':tr('CAN · 报文周期|CAN · 送信周期|CAN · Message periods'))
if(db.kind==='CAN'){
tag(p,'p',tr('DBC 只列出已定义的 GenMsgCycleTime。|DBC の GenMsgCycleTime を表示。|Showing declared GenMsgCycleTime only.'))
let set=[...db.frames.values()].filter(g=>g.cycle>0),max=set.reduce((m,g)=>Math.max(g.cycle,m),1)
if(!set.length)tag(p,'p','—')
for(let g of set){
let row=btn(p,'0x'+g.id+' · '+g.name+' · '+g.cycle+' ms',()=>jump(g));row.style.cssText='width:100%;text-align:left;overflow-wrap:anywhere;background:linear-gradient(90deg,#165266 '+100*g.cycle/max+'%,transparent 0)'}
return}
if(!db.schedules?.length){tag(p,'p',tr('没有可用调度表。|スケジュールなし。|No available schedules.'));return}
let pick=tag(p,'select')
pick.setAttribute('aria-label','Schedule Table')
for(let [i,t] of db.schedules.entries())pick.add(new Option(t.name+' · '+(t.partial?'⚠':t.time+' ms'),i))
pick.value=tableIx
pick.onchange=()=>{tableIx=+pick.value;activeSlot=0;renderSchedule()}
let t=db.schedules[tableIx],slots=scheduleRows(t)
if(t.partial||!slots.length){tag(p,'p',tr('此表含未识别时隙，无法计算完整周期。|未対応スロットのため周期不明。|Unsupported slots. Full schedule timing unavailable.'));return}
tag(p,'p',slots.length+tr(' 个时隙 · 全表 | スロット · 全体 | slots · table ')+t.time+' ms · '+tr('条宽表示时隙长度，非总线占用时间。点击时隙查看下一次出现的间隔。|幅はスロット長。バス占有時間ではありません。クリックで次回までの間隔を表示。|Widths show slot duration, not bus utilization. Select a slot for its recurrence interval.'))
let rail=tag(p,'div',null,'timeRail'),row=tag(rail,'div',null,'timeRow'),palette=[...new Set(slots.map(s=>s.name))]
let scale=74/slots.reduce((m,s)=>Math.min(s.delay,m),Infinity)
row.style.minWidth='100%';let readout=tag(p,'div',null,'boxInfo'),jumpBtn=btn(p,tr('查看该帧位图 ↑|ビット配置へ ↑|Open frame ↑'),()=>jump(slots[activeSlot].g))
let keys=tag(p,'div',null,'key'),buttons=[],links=[]
function show(i,scroll=true){
activeSlot=i;let a=slots[i]
buttons.forEach((b,k)=>{b.style.opacity=slots[k].name===a.name?'1':'.78';b.style.boxShadow=i===k?'inset 0 0 0 3px white':'none'})
links.forEach((b,j)=>b.classList.toggle('chosen',palette[j]===a.name))
readout.textContent='#'+(i+1)+'   '+a.name+'   '+(a.g?'0x'+a.g.id:'')+'\n'+a.at+' → '+textN(a.at+a.delay)+' ms   ·   delay '+a.delay+' ms\n'+tr('循环执行时距下次同名时隙 |繰り返し時の次の同名スロットまで |Next same slot if repeated ')+a.dt+' ms'
jumpBtn.disabled=!a.g
if(scroll)rail.scrollLeft=buttons[i].offsetLeft-buttons[0].offsetLeft-rail.clientWidth/3}
for(let a of slots){
let b=btn(row,a.at+' ms\n'+(a.g?'0x'+a.g.id:'#'+(a.i+1))+'\n+'+a.delay,()=>show(a.i))
b.style.flexGrow=a.delay;b.style.flexBasis=0;b.style.minWidth=Math.min(a.delay*scale,2000000)+'px';b.style.background=color(palette.indexOf(a.name));b.title=a.name
buttons.push(b)}
for(let [j,n] of palette.entries()){
let matches=slots.filter(a=>a.name===n),g=matches[0].g
let b=btn(keys,(g?'0x'+g.id+' ':'')+n+' · ×'+matches.length+' · Δ '+[...new Set(matches.map(a=>a.dt))].join('/')+' ms',()=>show((matches.find(a=>a.i>activeSlot)||matches[0]).i))
b.style.borderLeft='6px solid '+color(j);links.push(b)}
let first=frame?t.slots.findIndex(x=>x.name===frame.name):-1
show(first>=0?first:activeSlot)
}
function jump(g){if(!g)return;find.value='';filter();choose(g);bitArea.scrollIntoView({block:'start'})}
function changeDB(){
db=databases.get(origin.value)||(origin.value==='demoCAN'?demoCan:demoLin)
payload.clear();find.value='';frameByName=new Map([...db.frames.values()].map(g=>[g.name,g]))
tableIx=0;activeSlot=0
if(db.schedules)db.schedules.forEach((t,i)=>{if(t.slots.length>db.schedules[tableIx].slots.length)tableIx=i})
filter()}
origin.onchange=changeDB
updateExplorer=()=>{
let old=origin.value,latest=dbPanel.dataset.latest;delete dbPanel.dataset.latest
origin.replaceChildren()
for(let [k,v] of databases)origin.add(new Option(k+' · '+v.file,k))
for(let k of ['LIN','CAN'])origin.add(new Option(tr('示例|サンプル|Demo')+' · '+(k==='LIN'?'LDF':'DBC'),'demo'+k))
if(latest&&databases.has(latest))origin.value=latest
else if(databases.has(old))origin.value=old
changeDB()}
btn(xp.form.nextElementSibling,tr('导出 Excel|Excel 出力|Export Excel'),()=>{
let overview=[['ID','Frame','Bytes','Tx']],signals=[['ID','Signal','Start / bits','Order','Range / unit','Scale (x = raw)','Rx','States','Frame']],plan=[['Table','Slot / Frame','ID','Start ms','Delay ms','Δ ms','Table ms','Tx','Index']]
for(let g of db.frames.values()){
overview.push(['0x'+g.id,g.name,g.len,g.tx||''])
for(let d of g.signals)signals.push(['0x'+g.id,d.name,startBit(d)+' / '+d.bits.length,orderOf(d),ranges(d)+' '+d.unit,formula(d),d.rx||'',states(d),g.name])
if(g.cycle)plan.push(['CAN',g.name,'0x'+g.id,'','',g.cycle,'',g.tx||'',''])}
for(let t of db.schedules||[])for(let a of scheduleRows(t))plan.push([t.name,a.name,a.g?'0x'+a.g.id:'',a.at,a.delay,a.dt,t.partial?'—':t.time,a.g?.tx||'',a.i+1])
let a=E('a'),blob=window.workbook([['Frames',overview],['Signals',signals],['Schedule',plan]])
a.href=URL.createObjectURL(blob);a.download=db.kind+'-Database.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)})
let openDB=btn(dbPanel,tr('数据库浏览器 ↗|データベース ↗|Database explorer ↗'),()=>{select(activeTool===11?6:11);ui.scrollIntoView()})
onTool=j=>{
if(j===11)xp.form.before(dbPanel);else if(j===6)log.form.before(dbPanel)
openDB.textContent=j===11?tr('转到日志分析|ログ解析へ|Open logs'):tr('打开数据库浏览器|データベースへ|Open database explorer')}
updateExplorer()


}
extras()


// Group the original controls without recreating panes, input state or handlers.
const categories=[
 ['汽车通信|車載通信|Vehicle networks',[6,7,1,11]],
 ['嵌入式开发|組込み開発|Embedded',[0,2,3,8]],
 ['工程效率|業務効率化|Productivity',[9,10]],
 ['日常生活|暮らし|Everyday',[4,5]]
]
for(const [title,indices] of categories){
 const row=document.createElement('div'),label=document.createElement('b'),slots=document.createElement('div')
 row.className='toolGroup'
 label.textContent=tr(title)
 row.setAttribute('role','group')
 row.setAttribute('aria-label',label.textContent)
 slots.append(...indices.map(i=>buttons[i]))
 row.append(label,slots)
 nav.append(row)
}
restoreTool=j=>select(j,false)
restoreTool(activeTool)
}
function toolbox(){
const box=el('toolbox'), groups=['全部|すべて|All','画图与时序|図と波形|Diagrams','读代码|コード解析|Code','总线与抓包|通信解析|Traces','版本与差异|差分管理|Changes','AI 效率|AI 活用|AI','Excel 与表格|Excel と表計算|Excel','PDF|PDF|PDF','英语|英語|English','日语|日本語|Japanese','日本生活|暮らし|Daily life','★ 常用|★ お気に入り|★ Pinned']
box.insertAdjacentHTML('beforeend',`<style>
#toolbox summary{font-size:15px;color:var(--a);padding:12px 0;border-top:1px solid #294152}#toolbox summary:after{content:"＋"}#toolbox details[open] summary:after{content:"−"}#toolbox article{overflow-wrap:anywhere}#toolbox .rack{align-items:start;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:14px}
#toolbox article,#toolbox .byte{padding:20px;background:#0c1d2c;border:1px solid #284356;border-radius:12px}
#toolbox article a{font:bold 19px Arial;color:var(--a)}
#toolbox .bar{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0}
#toolbox button[aria-pressed=true]{background:var(--a);color:#061523}
#toolbox input{width:100%;padding:13px;color:white;background:#07111d;border:1px solid #486174;border-radius:6px;font:inherit}
#toolbox .bits{display:grid;grid-template-columns:repeat(8,1fr);gap:4px;max-width:540px;margin:14px 0}
#toolbox .bits button{padding:7px 0;font:bold 18px monospace}
#toolbox .bits span{display:block;font:12px monospace;margin-bottom:6px}
#toolbox output{color:var(--a);font:16px monospace}
</style><div class="byte"><small>UINT8 / BIT MASK</small><h3>${tr('点击翻转每一位|クリックでビット反転|Click to toggle bits')}</h3><div class="bits"></div><output></output></div>
<h3 id="resources">${tr('外部资源|外部ツール|External tools')} · 26</h3>
<p>${tr('点星号把工具置顶，保存在当前浏览器。在线工具只用公开示例，项目资料留在本地。|星で先頭に固定し、このブラウザに保存。オンラインでは公開例のみを使い、案件資料はローカルで扱います。|Star a tool to pin it in this browser. Use public examples online and keep project data local.')}</p>
<input type="search" aria-label="Tool search" placeholder="${tr('搜索下方 26 款外部工具|下の外部ツール26件を検索|Search 26 external tools below')} · PWM, Excel, OCR"><div class="bar"></div><div class="rack" id="resourceList"></div><button id="moreResources" aria-controls="resourceList"></button><p class="empty"></p>`)
const get=s=>box.querySelector(s)
function bits(){
get('output').textContent='0x'+byte.toString(16).toUpperCase().padStart(2,'0')+' = '+byte+'   ·   (x & 0x80) == 0x80 → '+!!(byte&128)
get('.bits').querySelectorAll('button').forEach((b,i)=>{let v=byte>>(7-i)&1;b.innerHTML='<span>B'+(7-i)+'</span>'+v;b.setAttribute('aria-pressed',!!v)})}
for(let i=7;i>=0;i--){let b=document.createElement('button');b.onclick=()=>{byte^=1<<i;bits()};get('.bits').append(b)}bits()
const input=get('input');input.value=query
const cards=kit.map(([g,name,desc],i)=>{
let a=document.createElement('article')
a.innerHTML=`<small>${String(g).padStart(2,"0")} / ${tr(groups[g])}</small><div class="row"><a target="_blank" rel="noopener noreferrer" href="https://${domains[i]}${i<12?"/":""}">${name} ↗</a><button aria-label="${tr('常用|お気に入り|Pin')} ${name}"></button></div><p>${tr(desc)}</p><details id="how${i}"><summary>${tr("使用方法|使い方|How to use")}</summary><p>${tr(steps[i])}</p></details>`
get('.rack').append(a)
a.querySelector('button').onclick=()=>{pins.has(name)?pins.delete(name):pins.add(name);try{localStorage.benPins=JSON.stringify([...pins])}catch{}filter()}
return a})
const more=get('#moreResources')
more.onclick=()=>{showAllResources=!showAllResources;filter();if(!showAllResources)el('resources').scrollIntoView()}
function filter(){
const browsing=cat===0&&!query.trim()
more.hidden=!browsing||pins.size>=cards.length
more.setAttribute('aria-expanded',showAllResources)
more.textContent=tr(showAllResources?'收起资源列表|リストを閉じる|Show fewer tools':'查看全部 26 项|全26件を表示|Show all 26 tools')
let count=0,slots=Math.max(0,6-cards.filter((_,i)=>pins.has(kit[i][1])).length)
cards.forEach((a,i)=>{let [g,n,d]=kit[i],p=pins.has(n),b=a.querySelector('button');b.textContent=p?'★':'☆';b.setAttribute('aria-pressed',p);a.style.order=p?-1:0
a.hidden=!(cat===0||cat===g||cat===groups.length-1&&p)||!(n+' '+d+' '+steps[i]+' '+groups[g]).toLowerCase().includes(query.trim().toLowerCase());if(browsing&&!showAllResources&&!p&&slots--<=0)a.hidden=true;if(!a.hidden)count++})
get('.bar').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',cat===i))
get('.empty').textContent=count?'':tr('没有匹配项，试试全部或清空搜索。|該当なし。すべてを選ぶか検索をクリアしてください。|No matches. Try All or clear the search.') }
groups.forEach((s,i)=>{let b=document.createElement('button');b.textContent=tr(s);b.onclick=()=>{cat=i;filter()};get('.bar').append(b)})
input.oninput=()=>{query=input.value;filter()};filter();bench(box)
}
function build(){
const expanded=[...root.querySelectorAll('details[open]')].map(x=>x.id)
root.innerHTML='<div class="jump"></div>'+
block('journey','BEN / ENGINEERING IN JAPAN','从打印设备到汽车热管理|プリンターから車両熱制御へ|From printers to vehicle thermal control','<p class="opening">'+tr('我喜欢把软件里的一个变量，一直追到机器上能观察到的变化。做汽车软件以后，我也开始反过来追问：这次变化，真的符合最初那条需求吗？|ソフトウェアの変数を、機械の動きとして見えるところまで追うのが好きです。車載開発では、逆にその動きが元の要求を満たすかも考えるようになりました。|I like following a variable all the way to a change I can observe in a machine. Working in automotive software taught me to trace the path back, too. Does that change meet the original requirement?')+'</p><div class="years">'+historyRows.map(([year,h,p])=>'<div><time>'+year+'</time><h3>'+tr(h)+'</h3><p>'+tr(p)+'</p></div>').join('')+'</div>')+
block('work','FIELD NOTES / SELECTED CASES','我怎样排查问题|問題をどう切り分けるか|How I investigate a problem','<p>'+tr('以下是我做过的工作和从中总结的方法。示意图与数值均用于讲解，已省略项目和客户细节。|担当した仕事と、そこから学んだ手順です。図と数値は説明用で、案件や顧客の詳細は省いています。|These accounts describe my work and the methods I took away from it. Diagrams and numbers are illustrative. Client and project details are omitted.')+'</p><div class="trio">'+cases.map(([k,h,p,q,r,l,id],i)=>'<div class="story">'+tag(k)+'<h3>'+tr(h)+'</h3>'+chart(i)+'<div class="legend">'+tr(r)+'</div><p>'+tr(p)+'</p><details id="case'+i+'" data-index="'+k+'"><summary>'+tr('展开思路|考え方を読む|Read the reasoning')+'</summary><p>'+tr(q)+'</p></details>'+link(id,l)+'</div>').join('')+'</div>')+
block('results','CONTRIBUTIONS / PORTFOLIO','项目经历与个人作品|プロジェクト経験と個人制作|Project experience and personal work','<div class="split"><div><h3>'+tr('团队项目 · Automotive SPICE|チームでの経験 · Automotive SPICE|Team project · Automotive SPICE')+'</h3><p>'+tr('我曾参与一个在评估范围内达到 CL2 的项目。后来，我在中日团队推进流程实践时，参与设计评审和技术支持，帮助同事梳理需求、设计与测试证据之间的关系。|評価対象の範囲で CL2 を達成したプロジェクトに参加しました。その後、日中チームで設計レビューと技術支援に携わり、要求、設計、試験証拠の関係を整理しました。|I contributed to a project that achieved CL2 within its assessed scope. Later I supported teams in Japan and China through design reviews and technical discussions about how requirements, designs and test evidence fit together.')+'</p></div><div><h3>'+tr('个人作品 · 可交互的工程手册|個人制作 · 触って学ぶ技術資料|Personal work · An interactive handbook')+'</h3><p>'+tr('我把评审中反复出现的问题整理成三语手册，并借助 AI 制作了可操作的实验。你可以自己移动采样点，或试着找出覆盖率报告遗漏的错误。|レビューで繰り返し出会う疑問を三言語でまとめ、AI と一緒に実験を作りました。取得点を動かしたり、網羅率だけでは見えない誤りを探したりできます。|I turned recurring review questions into a trilingual handbook and built interactive demonstrations with AI assistance. Move a sampling instant or expose an error that a coverage report can miss.')+'</p>'+link('map','ASPICE V 模型|ASPICE V モデル|ASPICE V-model')+'　'+link('coverage','覆盖率实验|網羅率実験|Coverage lab')+'</div></div>')+
block('expertise','TECHNICAL INDEX','技术版图|技術分野|Technical map','<div class="skills">'+[
['Embedded C','位运算、条件分支、中断与采样顺序|ビット演算、条件分岐、割込み、取得順序|Bit operations, branching, interrupts and sampling order','coverage','覆盖率实验|網羅率実験|Coverage lab'],
['LIN / CANoe','协议配置、异常帧、总线日志判读|設定、異常フレーム、バスログの読解|Protocol configuration, malformed frames and trace interpretation','note1','通信手记|通信ノート|Bus notes'],
['PWM / ADC','加热器电流监测与采样窗口|電流監視とサンプリング区間|Heater current monitoring and sampling windows','lab','采样实验|取得実験|Sampling lab'],
['Automotive SPICE','需求、架构与验证之间的追踪关系|要求・構造・検証の追跡関係|Tracing requirements through design and verification','map','技术手册|技術資料|Handbook'],
['AI','探索代码阅读、数据流可视化和多智能体协作|コード読解、データフローの可視化、複数エージェントの連携を試行|Exploring code reading, data flow visualization and multiple agents','ai','成长记录|学習記録|Journal']
].map(([k,q,id,l])=>'<div><b>'+k+'</b><span>'+tr(q)+'</span>'+link(id,l)+'</div>').join('')+'</div>')+
block('toolbox','BEN / TOOLBOX','Ben 的工具箱|Ben の道具箱|Ben’s toolbox','')+
block('growth','IN PROGRESS','我在坚持的事|続けていること|What I keep practicing','<div class="trio">'+habits.map(([k,h,p])=>'<div>'+tag(k)+'<h3>'+tr(h)+'</h3><p>'+tr(p)+'</p></div>').join('')+'</div>')+
block('ai','AFTER HOURS / AI JOURNAL','我与 AI 一起成长|AI と一緒に学ぶ|Growing with AI','<div class="split"><div><p class="opening">'+tr('工作之余，我喜欢拿同一个问题，换几种问法，看 AI 的回答在哪里开始不一样。这里记下的，是我自己提问方式的变化。|仕事を離れて、同じ問いを言い換えたときに AI の答えがどこで変わるか試すのが好きです。自分の問い方の変化を記録しています。|For fun I ask the same question in different ways and watch where the answers diverge. This journal follows how my own questions have changed.')+'</p><div class="aiLinks">'+link('panorama','我的 AI 使用全景|AI 活用の全体像|Explore the AI panorama')+link('weekly','证据周志|週の記録|Weekly notes')+link('archive','数字的我|自分の記録|Digital self')+'</div></div><div>'+ai.map(([h,p],i)=>'<details id="ai'+i+'" '+(i===0?'open':'')+'><summary>'+tr(h)+'</summary><p>'+tr(p)+'</p></details>').join('')+'</div></div>')
toolbox();expanded.forEach(id=>{if(el(id))el(id).open=true})
}
document.querySelectorAll('#notes details').forEach((x,i)=>x.id='note'+i)
el('lang').addEventListener('click',build);build()
})()

