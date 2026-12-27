# V14.0 信号与控制规则使用说明 / Rule guide / 信号・制御ルール

## 先看自动初步定位

1. 客户发来故障包后，先读取日志清单、原始错误和解析限制；不要把其他附件当成已分析的证据。
2. 选择本次日志，逐通道核对 LDF/DBC 的具体项目、版本和 SHA-256。ID 和 DLC 匹配只说明候选相容，不证明版本正确。
3. V14 自动展示已解码采样数、信号/方向组合、样本范围与首次变化；明确的故障状态标签与数据库物理范围外值为可复核线索；枚举表未覆盖/LDF 未覆盖编码、无定义物理值、复用分支未激活均不等于 ECU 发送错误。
4. 同时查看旧版周期诊断和原始错误。LIN 非等间隔及调度切换须按实际槽位分析；CAN DBC 周期只在可信定义中使用。
5. 若有真实项目的控制接口与阈值，加载对应规则 JSON 后确认适用工况并点击应用。工具不会根据计数器、指令或状态信号名称编造规则，不根据时间先后关系判断因果。

## 规则文件结构

JSON：`{"version":1,"rules":[...]}`。规则 ID 必须唯一，1–64 个 ASCII 字母、数字、下划线、点或短横；最多 64 条规则，JSON 最多 131,072 字符。任何无效规则会使整组自定义规则拒绝应用，自动观察仍保留。包内 JSON 只列为候选，须主动载入并审核后才能应用。修改规则尚未应用时，报告导出禁用；规则既不上传，也不持久保存。

信号选择器示例：

```json
{"bus":"CAN1","id":"123","dir":"Rx","name":"Command"}
```

精确绑定通道、十六进制 ID（扩展帧后缀 `x`，不混合标准/扩展 ID）、方向（`Rx`、`Tx`、空字符串；不混合）、信号名称。没有方向信息的日志请明确使用空字符串。当前不支持跨通道 command/response 自动关联，避免跨时基及重复报文误关联。

- `domain:"raw"`：经数据库位域/有符号定义解码后的整数，适合枚举、计数器与离散控制。
- `domain:"physical"`：数据库换算后的物理值，必须给出精确 `unit`（空单位需明确写 `""`）。LDF 未定义物理编码、逻辑状态或重叠物理编码区间不评价物理值。只忽略浮点算术机器舍入误差，不引入任意工程容差。
- 时序类规则必须明确 `maxGapMs`（正数，最大 24 h）。其含义为允许观测间隔上限，不是统一 ECU 丢帧阈值。时间戳分辨率、时基分段、日志未解析/无效记录、复用、调度及覆盖不足会限制判断。
- 一条规则作用于整个选定日志。随工况变化、任务启停、LIN 休眠/唤醒、诊断模式或车型变体的阈值必须用适用规则或按工况分割日志；V14 不猜测运行模式。

### 8 类规则

下面是完全虚构的示例。真实使用必须按项目定义修改通道、ID、方向、信号名、单位、阈值、转换及时间条件；模板不是实际 OEM 规则。

```json
{
  "version": 1,
  "rules": [
    {
      "id": "temperature-range",
      "type": "range",
      "signal": {"bus":"CAN1","id":"123","dir":"Rx","name":"Temperature"},
      "domain": "physical", "unit": "degC", "min": -40, "max": 125
    },
    {
      "id": "state-values",
      "type": "allowedValues",
      "signal": {"bus":"CAN1","id":"123","dir":"Rx","name":"State"},
      "domain": "raw", "values": [0,1,2]
    },
    {
      "id": "state-transitions",
      "type": "transition",
      "signal": {"bus":"CAN1","id":"123","dir":"Rx","name":"State"},
      "domain": "raw", "allowed": [[0,1],[1,2],[2,0]], "maxGapMs": 30
    },
    {
      "id": "temperature-rate",
      "type": "rate",
      "signal": {"bus":"CAN1","id":"123","dir":"Rx","name":"Temperature"},
      "domain": "physical", "unit": "degC", "maxPerSecond": 20, "maxGapMs": 30
    },
    {
      "id": "moving-signal-stuck",
      "type": "stuck",
      "signal": {"bus":"CAN1","id":"123","dir":"Rx","name":"Position"},
      "domain": "physical", "unit": "mm", "windowMs": 200,
      "epsilon": 0.1, "minSamples": 5, "maxGapMs": 30
    },
    {
      "id": "alive-counter",
      "type": "counter",
      "signal": {"bus":"CAN1","id":"124","dir":"Rx","name":"Alive"},
      "domain": "raw", "modulus": 16, "step": 1, "maxGapMs": 30
    },
    {
      "id": "feedback-stale",
      "type": "stale",
      "signal": {"bus":"CAN1","id":"124","dir":"Rx","name":"Feedback"},
      "maxGapMs": 30
    },
    {
      "id": "command-follow",
      "type": "response",
      "signal": {"bus":"CAN1","id":"123","dir":"Tx","name":"Command"},
      "domain": "raw", "equals": 1,
      "response": {
        "signal": {"bus":"CAN1","id":"124","dir":"Rx","name":"Feedback"},
        "domain": "raw", "equals": 1
      },
      "deadlineMs": 50, "maxGapMs": 30
    }
  ]
}
```

| type | 评价方法 | 不允许的推断 |
|---|---|---|
| range | 明确 min / max，两端包含 | 范围外不证明损坏 |
| allowedValues | 明确数值集合，仅评价已解码样本 | 默认枚举表不保证穷尽 |
| transition | 相邻合格观测值实际变化是否在 allowed 对内；同值不算状态迁移 | 中间未观测状态未知，不证明 ECU 非法迁移 |
| rate | 相邻合格观测值绝对变化量 / 实际时间（每秒），分辨率边界不确定 | 未扫描出连续数据时不判断 |
| stuck | 同连续窗口内观察值变化量不超过 epsilon，且满足 window / minSamples；另统计有变化的合格观察窗 | 稳定值可能合法，必须确认应活动工况 |
| counter | 明确无符号模数、步长、连续采样间隔；检查 modulo 环绕 | 跳值可能是采集遗漏，周期已定义却没有合格周期行时不判断；模数不得超过位宽 |
| stale | 目标信号有基线且同通道存在有效活动，未观测间隔超过规则 | 未观测不等于丢帧；没有同通道活动、捕获末尾、复用条件或目标未调度时不可判断 |
| response | 先有不触发基线，再观察触发边沿；应答也须有新鲜且未匹配的基线；重复同值指令不重启截止时间，实际观测晚到/不匹配为线索 | 开始即触发、反馈已匹配、缺失命令/反馈、相同时刻、被新指令取代或捕获结束均不证明响应失败 |

**LIN 调度保护：** 仅对齐的完整调度窗口才计算时序类规则，调度窗之间不关联。计算每张表中相邻合法槽位的间隔（包含周期回绕），例如同报文正常出现 10/30 ms，慢表合法 80 ms；若设定 maxGapMs=35，则慢表是规则与设计冲突，不能标记正常的 80 ms 为超时线索。已定义的定周期 CAN 间隔也适用这一冲突保护。

## 结果和证据

- `CLUE`：记录中观察到满足明确规则的偏离或 DB 定义线索；仍列出覆盖/不确定项及替代原因。
- `INCONCLUSIVE`：有未验证数据或部分时序/规则未评价。
- `CHECKED_NO_CLUE`：只在确实评价过的合格观察范围未发现该规则线索。不是整车正常、安全放行或完整覆盖。
- `NOT_EVALUATED`：配置/绑定等前提不满足，未评价。
- `qualifiedWindows` 是实际满足窗口/采样条件的评价数；`unmonitoredTail` 是捕获结束后的未观测尾段/未完成应答，不可当成正常结果。
- 证据保留零基事件索引、原记录位置、日志时间和时间段、通道/ID/方向、信号原始值/物理值、载荷、前一证据索引/时间/来源位置。证据按钮把波形游标设到实际事件时间，同时可加入前一证据信号轨；时基回退时只显示原记录上下文。
- 优先复核采集质量及数据库，再结合明确状态、范围、控制、调度/通信或计数序列检验。候选方向可能包含发送任务、运行模式、控制条件、执行器、总线或记录遗漏，需要在 CANoe/CANalyzer 复核。信号是故障结果也可能是起因，不可根据先后顺序断言根因。

**XLSX：** V14 独立导出 Summary（捕获 SHA-256、数据库版本 hash、时序配置、覆盖与限制）、Rules（实际评价的规则 JSON、合格样本、评价/线索/未知次数）、Signals（观测覆盖、极值、变化及事件索引）、Evidence（当前及前一事件来源和数据）、NextChecks、Unobserved。旧版初步定位与周期报告保留。证据详细行最多 2,500，超过时保留总计与省略计数，不宣称完整。自动信号组明细最多 4,000；自动检查最多 2,200,000 次，规则循环预算 12,000,000 次。建议大文件按实际测量/工况分割，保留原始文件和完整项目定义。

## 日本語要約

ルールは明示されたプロジェクト仕様に限定し、CH・16進ID・方向・信号名とデータ領域を厳密に対応させます。同一ファイル内の工況にのみ適用し、DB版・スケジュール・周期設定変更時は再確認します。コマンド応答は実際のトリガーと基準値を必要とし、時刻不確定、欠測、切替、ログ終了時は断定しません。合成データによる検証結果は実車の安全・根本原因の認定ではありません。

## English summary

Project rules are optional, explicit expectations tied to the exact channel, hexadecimal message ID, direction, signal and raw/physical domain. Physical rules require the matching unit. Temporal rules require a configured continuity bound; incomplete samples, ambiguous timing, multiplexing, schedule switches and capture tails are not treated as a pass or proven failure. Known cyclic/schedule design gaps that exceed the rule bound invalidate that scope. Rules are capture-wide: split by operating mode or use the appropriate configuration. Review before applying, since the tool cannot infer OEM requirements. Verify findings and alternatives with the raw capture and professional tools; synthetic verification is not a vehicle safety or root-cause certification.
