# Bus Diagnostics — Incident Quick Triage RC1
2026-12-27 JST. **Review candidate, not production release.** Based on V13.1 RC1 commit fef754fd9be532a8062a7c702cff33a690207ea2. The previous V13.1 release gates remain open.

## User workflow / 用户流程 / 利用フロー
1. Open the existing CANoe logs / Bus Diagnostics tool using the repository's index page.
2. Select the new **Incident quick triage / 故障包快速排查 / 故障パック一次切り分け** entry. Choose a ZIP or select several loose files. Inventory records all entries; unsupported documents/nested archive entries remain unreviewed, never executed.
3. With one capture, the tool opens it automatically. With multiple logs choose one; captures are not merged or assumed to share timebases. Read raw errors even without a DB.
4. Review channel candidate scores (distinct observed IDs whose payload lengths match). Candidates are not proof of revision. Confirm the exact DB and channel by pressing the explicit apply button. No persistent DB is reused inside a package; the bundle-local bindings are session-only and cleared for another capture. A changed selection requires re-confirmation.
5. Read the top initial-triage conclusion, directly recorded errors, timing clues, explicit enumerated fault states, out-of-definition physical ranges, and unobserved IDs/slots. Select an evidence event to locate it on the waveform and in raw context. Discontinuous timestamp segments stay separate; waveform is disabled on rollback as in V13.1.
6. The prioritized checks are hypotheses and professional-tool follow-up actions, not a root cause verdict. Export the six-sheet compact report, and optionally the detailed cycle workbook including raw records. Reproduce/confirm in CANoe.

## Synthetic acceptance scenario
`tests/fixtures/Fictional_Incident.zip` created with the Python standard ZIP tool; contains fictional CAN DBC, two ASC captures, and unreviewed customer-note markdown. No company/customer data. Select Trace_Fault.asc, verify CAN1 with Fictional_Incident.dbc; use standard defaults.

| Source time | Observed evidence | Interpretation |
|---:|---|---|
| 0 / 20 ms | Data 0x123, valid payload and normal state | Baseline for this observation only |
| 35 ms | Logged CAN error, source line 5, event index 2 | Earliest observable event in this synthetic log; exact physical/root cause unknown |
| 60 ms | 0x123 at a 40 ms gap vs nominal 20 ms; 1 suspected missing | Gap fits 2 slots, related error at 35 ms on same channel; correlation is not causation |
| 60 ms | Fault enum switches Normal → Error | Observed decoded state transition, not necessarily origin |
| 60 ms | Torque -10 Nm vs DBC range 0–117.5 Nm | Outside defined range, not a physical failure verdict |
| 80–100 ms | Further frames | No confirmed root cause |
| Recovery log | Separate capture | Mapping confirmation reset; no merged clocks or stale fault evidence |

## Safety and limitations
- ZIP standard stored/deflate only; CRC and bounds checked when reading supported member; unsafe paths, duplicates, special entries, encryption, unsupported methods, ZIP64/multipart, expansion limits rejected. No extraction to filesystem. Names ASCII/UTF-8 only; nested archives, RAR, 7z, MF4, PCAP, arbitrary documents not analyzed. Unreviewed files listed explicitly. A non-log .txt may fail parsing.
- Input ZIP/loose total ≤128 MiB; expanded total ≤192 MiB, ≤256 records, each log ≤64 MiB, DB ≤8 MiB, up to 24 candidate DBs parsed, ≤300k parsed events per capture. 250:1 expansion ratio; explicit limit failures. No worker/streamed log processing yet. Actual browser performance not qualified.
- Signal diagnosis is a minimal evidence rule: explicitly recognized fault-state enumeration on a fault-related signal, and nondegenerate DBC physical range. Names or nonzero raw values alone never trigger a fault. Other OEM labels, counters, checksums, DTC/UDS, stuck signals, complex multi-signal rules are still V14 scope. Signal processing budget 2 million checks; report details capped at 5000 with counted omission. The first observed abnormal state is not the original onset; observation windows and missing source data constrain interpretation.
- Package triage is independent of frame filter; selected log only, not multi-log causal alignment. Full original evidence remains in the selected log detailed export. The quick report includes six sheets (Case, NextChecks, FirstEvidence, Evidence, Unobserved, Package) with source, event index/record/segment, raw payload, nominal CAN cycle and suspected missing count, and related raw error reference.
- No new network calls or persistent writes for package input. Network isolation not independently exercised. Use approved local/offline environment for sensitive client data. Existing V13.1 parser limits and actual browser/vendor golden validation still apply.
- Language switching still reconstructs tool session; export first. ZIP UI text and triage checks are in three languages; machine-readable status codes retained for traceability.

## Regression evidence
```
node --check incident.js
node --check portfolio.js
node tests/regression.cjs
node tests/p0-regression.cjs
node tests/integration.cjs
node tests/incident-regression.cjs
node tests/incident-integration.cjs
```
85 PASS: 60 existing V13.1 checks, 18 incident/ZIP/unit tests, 7 incident fake-DOM checks. Workbook read independently with openpyxl; exact six sheets, four evidence events in the synthetic fault log, first at 35ms, timing event 60ms refers to index 2/error, 20ms nominal and one suspected missing; 4 package entries.

Real Chrome/Edge file selection/import/graph/export has not been run on this candidate (local Chromium binary unavailable). Fake DOM is not a rendering test. Independently exported CANoe/PCAN golden trace comparisons remain mandatory. RC1 branch only; do not promote to main until those gates and the original V13.1 review are satisfied. The user should use this as an exploratory aid, with formal diagnosis in a professional tool.
