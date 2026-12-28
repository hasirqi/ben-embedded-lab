# Bus Diagnostics V15.0 — 故障分析工作台 / Investigation workbench

## 客户故障包的一次切分

1. 在网站打开 **Bus Diagnostics V15.0**（`bus-diagnostics.html`），选择 ZIP 或多个本地文件。台账列明日志、数据库、规则 JSON、其他文件、拒绝原因及独立大 ASC 分片；其他附件不会被当作已经分析的证据。
2. 点击“扫描所有日志”，逐份在本地 Worker 读取尚未分析的日志，快速比较原始错误、质量、解析覆盖与首个保留线索。已有有效项目分析和待应用项目草稿不会被 raw scan 覆盖，清单及 Excel 记录草稿未应用状态。日志间不自动合并时基。
3. 选一份日志并检查，逐通道选择匹配的 LDF/DBC，核对项目版本及 SHA-256 后勾选确认。候选 ID/DLC 匹配不是版本证明；如无数据库则保持未绑定，只查看原始记录。周期容差、LIN 调度与项目规则均针对本次日志，配置变化会使当前结果和旧对比失效，需重分析。
4. 项目规则 JSON 可以单独导入或从包内载入供审核。必须核对信号、阈值、方向、单位、工况及版本，再分析所选日志。详见 [V14-rule-guide.md](V14-rule-guide.md)。不要从名字猜测控制、计数器或故障语义。
5. 点击证据事件索引进入原始记录上下文及同一时间段局部波形。已确认数据库的信号证据可显示物理/原始值观测点；未定义物理编码或复用未满足时留空。图上的点不是连续插值，不能证明未记录时间内的状态。
6. 在“对比”中选定两份当前分析的独立日志，明确配对通道、ID、方向、时间段，必要时指定各自窗口/起止时间，或输入两侧锚点与共同相对窗口时长。候选 ID/方向列表显示双方观测、一侧未观测及周期线索，缺失不等于 ECU 丢帧。默认独立窗口，不自动对齐时钟；人工相对锚点也不证明真实同步。
7. 对比中的物理/原始信号差值必须满足两侧明确数据库确认、同 SHA-256、ID/信号定义及单位相同、有效采样覆盖。不同窗口的计数差异不做等价比较，无法比较的一侧/字段显示未知（Excel 空单元格），不填零。
8. 导出工作台 Excel，包括清单、捕获和原始来源 SHA-256、数据库版本、调度/容差、实际规则及覆盖、信号摘要、保留证据、复核方向、未观测项、比较及两侧证据引用。未分析、拒绝、预算省略或待确认均不是正常判定。

## 大文件与资源边界

- 原有 BLF、ASC、TRC、candump 范围沿用 V14 解析器：每份独立日志 ≤64 MiB、300,000 事件、600,000 原始记录、8,192 通道/ID/方向组合、128 时间段；V15 每份捕获最多 128 个实际观测通道。超过范围明确拒绝；请用专业工具按测量/触发块导出，不可任意截断 BLF/TRC。
- **V15 新增独立大 ASC**：直接选择（不是 ZIP 中）≤128 MiB、ASCII、单一绝对十六进制测量，源文件须先有 `base hex timestamps absolute`。支持 LF/CRLF、末尾有或无换行。拒绝相对时间、十进制、混合 candump/TRC、重复 header、多个触发块、NUL/非 ASCII、单独 CR、超长行等不保证语义的输入。大 ASC 在 Worker 内扫描完整原始行，按最多 200,000 行且 ≤48 MiB 的片段划分；原文件哈希及原行号和字节范围可追溯，片段的解析哈希独立记录。复制的绝对 HEX 头只是解析上下文，不冒充原始行。每个片段**独立分析**，没有跨片周期/超时/状态迁移/命令响应或因果推断。未分析片段保留在清单中。
- 最大总输入 256 MiB、归档内展开总计 384 MiB、256 清单项、24 DB 候选、12 普通日志、最多 32 独立捕获/分片；每 ZIP 128 MiB，ZIP 内单项 ≤64 MiB；每个数据库 ≤8 MiB、活动数据库总信号定义有限。每份日志保留 V13 350 条、V14 500 条诊断证据明细（总数/遗漏数显式）；信号摘要最多 1,000 组、未观测行最多 1,000 条。总运行时证据、计算预算、解析缺失均显式披露。
- Worker 一次只处理一个任务，缓存最多一份完整已解析捕获；其他日志只保留有界摘要。点击取消会终止 Worker 并清空旧结果，防止旧上下文误用，可重新载入仍选中的文件。哈希计算使用浏览器 SHA-256 API，在 Worker 中有界读取文件，非无限流式存储。
- 不上传客户文件、不写服务器、不把客户数据加入公开下载。单独目录/压缩包包含的公开工具脚本可在断网状态下运行；由于浏览器 file:// Worker 限制，V15 需要本地 HTTP 服务。Windows 解压后双击 `START_LOCAL.cmd`，或执行 `python -m http.server 8765 --bind 127.0.0.1` 并打开 `http://localhost:8765/bus-diagnostics.html`。V14 旧入口仍可在支持的浏览器直接本地打开。使用工具前确认环境符合公司客户数据政策。

## 日本語

V15 は障害パック内の独立ログを一覧化し、未解析ログをローカル Worker で順次処理します。DB 版とプロジェクトルールはログ別に確認。A/B は CH・ID・方向・区間と必要なアンカーを明示し、絶対時刻を自動結合しません。大きな ASC は絶対 HEX・ASCII・単一測定の128 MiB以内に限り、元行・バイト位置とハッシュを保持して独立片に分割します。片間の周期や応答を判定しません。Excel には未解析、制限、根拠、および比較範囲を記録します。所見は車両正常・故障原因の確定ではないため、CANoe 等で確認してください。オフライン利用は展開後 localhost の HTTP サービスで起動します。

## English

V15 inventories each incident package and sequentially scans unanalysed captures inside a local worker; existing confirmed analyses are preserved. Explicitly verify DB revision and optional rules for each capture. A/B requires exact channel, ID, direction and segment pairing. Independent windows or user-declared relative anchors never prove synchronized clocks, and unobserved data is not zero. The limited large-ASC path supports loose ASCII absolute hexadecimal single-measurement files up to 128 MiB, splits on complete original lines and retains original/fragment SHA-256 and source positions. Fragments remain independent; no cross-fragment timing or response verdict. Report coverage, retained evidence, limitations and comparison scope; verify all conclusions against the original capture and professional tools. Run the extracted offline bundle using a localhost HTTP server, not file://, to enable the Worker.
