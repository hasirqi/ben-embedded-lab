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
let activeTool=0
const drafts=[]
function bench(box){
const ui=document.createElement('div'),byteBox=box.querySelector('.byte')
byteBox.before(ui)
ui.innerHTML=`<style>
#bench .miniNav{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0}#bench .fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:14px}
#bench label{display:grid;align-content:end;gap:7px;font-size:14px;color:#c0d5e5}
#bench output{display:block;white-space:pre-line;line-height:1.8;overflow-wrap:anywhere}
#bench .answer{background:#061521;padding:14px;border-left:3px solid var(--a);margin:18px 0}
#bench .answer.bad{color:#ffbb82;border-color:currentColor}
#bench .strip{height:32px;position:relative;background:#26394b;margin:14px 0;border-radius:4px;overflow:hidden}
#bench .strip i{position:absolute;top:0;bottom:0}
#bench button:focus-visible{outline:2px solid white}
</style><small>BEN / MINI LAB</small><div class="miniNav"></div>`
ui.id='bench'
const nav=ui.querySelector('.miniNav'),panes=[],buttons=[]
function add(title,pane){
let j=panes.length,b=document.createElement('button')
b.textContent=tr(title);b.onclick=()=>select(j);nav.append(b);buttons.push(b);ui.append(pane);panes.push(pane)}
function select(j){activeTool=j;panes.forEach((p,i)=>{p.hidden=i!==j;buttons[i].setAttribute('aria-pressed',i===j)})}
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
select(activeTool)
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
<p>${tr('点星号把工具置顶，保存在当前浏览器。在线工具只用公开示例，项目资料留在本地。|星で先頭に固定し、このブラウザに保存。オンラインでは公開例のみを使い、案件資料はローカルで扱います。|Star a tool to pin it in this browser. Use public examples online and keep project data local.')}</p>
<input type="search" aria-label="Tool search" placeholder="${tr('搜索下方 26 款外部工具|下の外部ツール26件を検索|Search 26 external tools below')} · PWM, Excel, OCR"><div class="bar"></div><div class="rack"></div><p class="empty"></p>`)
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
function filter(){
let count=0
cards.forEach((a,i)=>{let [g,n,d]=kit[i],p=pins.has(n),b=a.querySelector('button');b.textContent=p?'★':'☆';b.setAttribute('aria-pressed',p);a.style.order=p?-1:0
a.hidden=!(cat===0||cat===g||cat===groups.length-1&&p)||!(n+' '+d+' '+steps[i]+' '+groups[g]).toLowerCase().includes(query.trim().toLowerCase());if(!a.hidden)count++})
get('.bar').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',cat===i))
get('.empty').textContent=count?'':tr('没有匹配项，试试全部或清空搜索。|該当なし。すべてを選ぶか検索をクリアしてください。|No matches. Try All or clear the search.') }
groups.forEach((s,i)=>{let b=document.createElement('button');b.textContent=tr(s);b.onclick=()=>{cat=i;filter()};get('.bar').append(b)})
input.oninput=()=>{query=input.value;filter()};filter();bench(box)
}
function build(){
const expanded=[...root.querySelectorAll('details[open]')].map(x=>x.id)
root.innerHTML='<div class="jump">'+[['journey','职业旅程|歩み|Journey'],['work','工程案例|事例|Cases'],['results','成果|実績|Work'],['expertise','技术版图|技術分野|Skills'],['toolbox','工具箱|道具箱|Toolbox'],['growth','成长与生活|学びと生活|Growth'],['ai','我与 AI|AI と私|AI journal'],['map','技术手册|技術資料|Handbook']].map(x=>link(...x)).join('')+'</div>'+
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
root.onclick=e=>{let a=e.target.closest('a');if(!a)return
if(a.hash==='#note1')el('note1').open=true
if(a.hash==='#coverage'){e.preventDefault();el('desk').querySelector('[data-act="v1"]').click();el('panel').querySelector('[data-act="pat0"]').closest('.box').scrollIntoView()}}
el('lang').addEventListener('click',build);build()
})()
