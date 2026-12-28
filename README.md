# Ben | Automotive Embedded Engineering

[Website](https://hasirqi.github.io/ben-embedded-lab/) · [日本語](https://hasirqi.github.io/ben-embedded-lab/?lang=ja)

Ben 的三语个人作品集与汽车嵌入式工程手记。含 Automotive SPICE 4.0 交互式 V 模型、验收自查和 PWM 采样实验。案例为教学示例。

## Maintenance

GitHub Pages publishes the root of main. No build or external runtime required. Preview with `python -m http.server 8000`. Edit index.html and main.js for the homepage and PWM demo, swe.js, field.js, field.css, en.js, report.js and map.css for the trilingual checklist. Progress is local to each browser and origin.

## Review desk

Press / to search. Stage checks are illustrative, based on [VDA QMC PAM 4.0](https://vda-qmc.de/wp-content/uploads/2023/12/Automotive-SPICE-PAM-v40.pdf), not assessment ratings. Review notes stay in browser storage. Use sanitized references and export XLSX or print to PDF before leaving. Never commit review records.

## Portfolio

Career, selected cases, technical map and hobbies are in portfolio.js and portfolio.css. The [AI journal](https://hasirqi.github.io/ben-embedded-lab/#panorama) is native to this site. The historical aggregate is fixed. Public weekly notes live in ai-weeks.json. Newest first, one entry per period. Use ISO start/date, a list of account numbers (1–10), and zh, ja, en arrays with six plain strings each (title, question, work, evidence, reflection, next). No private chat transcripts, secrets, work materials or personal records. Local ideas are never sent to GitHub.

## Bus Diagnostics V15.0 — 独立故障分析工作台

- 入口：[Bus Diagnostics V15.0](https://hasirqi.github.io/ben-embedded-lab/bus-diagnostics.html)。现有 V14 独立工具保留。
- 客户故障包可选择 ZIP 或多个本地文件。清单及逐日志扫描保持独立时基；已完成的有效分析和未应用项目草稿不会被批量原始扫描覆盖。逐日志确认数据库版本及项目规则，证据可以定位原始记录和局部波形。
- A/B 比对需明确指定通道、十六进制 ID、方向、时间段及可选比较窗口/相对锚点。同一明确数据库 SHA-256 和信号定义才允许匹配信号差值；缺失或不确定不是零，不自动拼接绝对时钟或推断根因。
- 新增 Worker 内大 ASC 原始行索引：直接选择绝对 HEX、ASCII、单测量 ASC，≤128 MiB，按完整原始行分片，保留源文件 SHA-256、片段 SHA-256、原行与字节范围。片段独立分析，不判跨片周期/超时/响应。其他格式仍遵循 V14 的 64 MiB / 300,000 事件等已验证限制。详细容量、拒绝边界和工程使用流程见指南。
- 工作台 Excel 包括清单、每份日志和数据库 hash、实际配置及规则覆盖、证据、复核方向、未观测项和比较范围。全部在本地处理，不上传客户数据。取消 Worker 会清除本次工作台结果，可重新载入所选文件。
- 离线解压后 Windows 双击 `START_LOCAL.cmd`，或执行 `python -m http.server 8765 --bind 127.0.0.1` 并打开 `http://localhost:8765/bus-diagnostics.html`。V15 的 Worker 需要本地 HTTP 服务；无需互联网。

[V15 使用指南 · 日本語 / English](V15-workbench-guide.md)。仅虚构数据验证；诊断线索必须用专业工具和实际项目定义复核，不代表车辆正常或根因已确定。

## Bus Diagnostics V14.0

汽车 CAN / LIN 通信故障快速初步排查工具。适用于客户故障包的入口分析与证据定位，**不是 CANoe/CANalyzer 的替代品，也不能作车辆正常、安全或故障根因确认**。开发及回归测试使用完全虚构的数据，实际项目需核对原始记录、LDF/DBC、配置、工况、采集过滤器及专业工具结果。

## 使用方法（Windows / Mac/Linux）

- 在线打开 GitHub Pages 的 CANoe 日志工具（`?tool=canoe#bench`）。也可解压整站离线包（不要直接在 ZIP 内打开 HTML），推荐 Chrome / Edge。
- 离线版：双击 `index.html`。如本地文件模式无法使用浏览器的持久数据库或 SHA-256，建议在已安装 Python 的本地目录内执行 `python3 -m http.server 8765 --bind 127.0.0.1`，访问本机 `http://localhost:8765/index.html?tool=canoe#bench`。
- 在“故障包快速排查”选择 ZIP，或同时选择日志、LDF/DBC、可选规则 JSON。打开所需日志，先观察原始总线错误。每个日志独立、不可自动对齐时基；候选数据库必须逐通道按项目版本确认。每次换日志重新确认。
- 自动检查已确认数据库的可解码信号、显式故障状态、物理范围、枚举/编码未覆盖、数值及状态变化，并保留通信周期、调度、抖动、疑似漏观测与原始记录。
- 需要评价控制要求时，展开 V14 项目规则，导入/编辑 JSON，**核对项目和工况后**点击“应用诊断规则”。规则在本次日志内生效，换日志、换数据库/确认状态或修改调度及周期配置后不可自动沿用。
- 点击具体证据编号定位波形或原始记录。时基回退时禁用跨段波形，保留源记录。V13.1 初步定位报告及原周期 Excel 继续可用，V14 信号报告独立导出。
- 报告中的“未观测”“不确定”“异常线索”“已评价范围无异常线索”含义不同，均不能直接推定 ECU 损坏、系统正常或根因。

**V14 规则、判定语义、配置样例：** [V14-rule-guide.md](V14-rule-guide.md)

## 数据与边界

客户日志、故障包、规则与报告在当前浏览器本地处理，不上传；仅单独导入的 LDF/DBC 可能保存在当前浏览器 origin 的 IndexedDB。不会把任何客户文件加入整站公开离线包。ZIP 最大 128 MiB、单日志最大 64 MiB、日志最多 300,000 帧、8,192 个通道/ID/方向组合；DBC/LDF 最大 8 MiB；压缩包防路径穿越、加密、CRC 错误和解压膨胀。规则最多 64 条、JSON 最多 131,072 字符（512 KiB 文件上限），信号扫描与证据也有明确预算/省略计数，超限不能判正常。

支持已有 V13.1 BLF / ASC / TRC / candump 文本范围，不承诺支持所有厂商日志对象、DBC/LDF 扩展及完整 ECU 应用层。不能仅从计数器名字、非零值或相关性推断故障，不能从日志复原 OEM 软件逻辑或证明因果。暂不自动融合多个日志，不解析任意客户文档；大文件独立分片、故障工作台、对比及综合证据报告请使用 V15 入口。

## 日本語

ZIP またはログと LDF/DBC を選択し、個別ログのチャネルとDB版を確認後に信号・周期を評価します。プロジェクトルール JSON は端末内で明示的に適用。欠落疑い・異常所見・未評価は根本原因の断定ではありません。波形と原記録および専用ツールで必ず再確認してください。詳細は [V14-rule-guide.md](V14-rule-guide.md)。

## English

Open a ZIP or select capture/database files, select one capture, and explicitly verify the database revision for each channel. Inspect automatic signal coverage and observed communication clues, then review and apply optional project-specific JSON rules. All capture/diagnostic processing is local; a clue is not confirmed root cause and an unchecked scope is not a pass. Verify in a professional tool. See [V14-rule-guide.md](V14-rule-guide.md).

## 回归测试 / Validation

Node.js 24（CI 验证版本），在工程目录运行（全部虚构数据）：

```sh
node tests/regression.cjs
node tests/p0-regression.cjs
node tests/integration.cjs
node tests/incident-regression.cjs
node tests/incident-integration.cjs
node tests/release-safety.cjs
node tests/v14-regression.cjs
node scripts/generate-v15-core.cjs --check
node tests/v15-regression.cjs
```

开发者浏览器测试需要 Playwright、Chromium 和 openpyxl。通过现有本地 HTTP 测试服务设定 `BEN_TEST_URL`，执行 `python tests/browser-v14-dev.py` 及 `python tests/browser-v15-dev.py`。独立测试与浏览器完整套件见 CI workflow。生成的 XLSX 测试报告均为虚构样本，不是产品认证或实际项目验证。
