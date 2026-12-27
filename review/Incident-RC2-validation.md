# Bus Diagnostics — RC2 verification (2026-12-27 JST)
**Release decision: HOLD, review branch only.** User authorized promotion only if remaining gates pass. Previous production main: 8fd86ec27fc20977fffd08fa85b7ff216800ac35. Parent RC1: 1d06bed6134eecb53c71fd43e63141560c0eab27. No client data in tests.

## Repairs discovered against independent generators
1. ASC: standard python-can writer emits "0.000000 Start of measurement". RC1 incorrectly marked it unparsed, contaminating capture quality. RC2 treats this known marker as metadata (other unknown records still count).
2. BLF CAN FD: object types 100/101 may encode classic frames, FD frames, remote flags, valid-byte count and DLC separately. RC1 inferred FD solely from object type and treated valid byte count as expected length. RC2 reads actual FD/RTR flags, converts DLC to expected bytes, checks boundaries including FD64 extension offset, and marks short frames inconsistent rather than validating them as normal. Existing tests and independent FD64 normal/malformed/classic cases pass.

## Verification performed
- Existing test suites 29+21+10+18+7 = 85 PASS; JS syntax checks pass.
- Independent fixtures use python-can 4.6.1, cantools 40.7.1, ldfparser 0.26.0, and vblf 0.3.1. 8 fixture comparisons (39 events) + DBC and LDF comparisons = 10 PASS: ASC, compressed/uncompressed BLF CAN (classic/extended/RTR/error/FD), TRC 1.0 and 2.1, LIN objects 11 and 57 in compressed/uncompressed standard-shaped containers, FD64 type 101 including shortened payload and classic status; DBC cycle and numeric physical values; grammar-validated LDF table slots. LIN inner bodies are serialized by vblf and wrapped by python-can because vblf-native outer framing differs; the native file is rejected. These are independent synthetic reference implementations, not CANoe/PCAN exports. No claim of full vendor compatibility. Error payload/fields and LIN directions are not compared, and TRC 1.1/1.2/1.3/2.0 remain hand-authored regression, not independent vendor samples.
- Real headless Chromium 158.0.8127.0 Linux, served over same-host HTTP localhost, via Playwright: actual ZIP file selection, 2-log selection, raw triage, DB confirmation, fault state, waveform evidence click at 60 ms, real six-sheet XLSX download read by openpyxl, second capture resets fault evidence and confirmation. 35 ms recorded bus error, at 60 ms 40 ms interval vs nominal 20 ms, one suspected missing, evidence refers to error index 2, Torque -10 Nm and Fault=Error. No JS page errors and no network requests during this fictional import-analysis-export sequence. Browser test switches Chinese -> Japanese -> English before intake. This is real rendering, not Windows qualification.
- Performance smoke: actual 300,000-frame ASC (9,244,529 bytes), no DB, processed to triage in 2.44 s on this test host; all events counted. Not a 64 MiB / high-cardinality / confirmed DB worst case qualification. Reproduce with `tests/browser-performance.py`.
- Reproduce from repo root:
  ```
  python -m pip install python-can==4.6.1 cantools==40.7.1 ldfparser==0.26.0 vblf==0.3.1
  python tests/independent-golden.py /tmp/ben-golden
  node tests/independent-golden.cjs /tmp/ben-golden
  # Serve repo locally with python -m http.server 8765, then:
  # Install playwright + openpyxl and Chromium per approved environment.
  CHROMIUM=/path/to/chromium python tests/browser-validation.py
  ```

## Release gates not closed
- Independent CANoe/PCAN vendor-produced or approved reference golden coverage of remaining CAN/LIN error object types and raw error details, full LIN direction, all supported TRC versions and real switch/reset evidence. Unsupported native vblf container is rejected rather than guessed. Need approved nonconfidential traces for vendor validation; no customer data in public repository.
- Actual Windows Chrome/Edge qualification (including local DB IndexedDB refresh/reimport, language lifecycle, multi-channel mismatch, timing switch, and raw-error detailed export). Linux Chromium initial triage passed, not all Windows cases.
- Max-size 64 MiB / worst-case performance and privacy under all paths still unqualified; initial synthetic browser test network observation passed. No external upload observed for this scenario; not a general security certification.
- V14 complex diagnostic rules and V15 large-file/multi-log correlation remain planned; current initial triage is evidence and hypotheses, not a causal verdict. Do not promote main while these mandatory V13.1 release gates remain unresolved.
