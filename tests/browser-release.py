"""Browser release qualification, fictional fixtures only. Requires generated golden directory."""
import os,re,sys,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from openpyxl import load_workbook
root=Path(__file__).resolve().parent
gold=Path(sys.argv[1])
url=os.getenv('BEN_TEST_URL','http://127.0.0.1:8765/?tool=canoe#bench')
def en(page):
    if page.get_by_role('button',name='日本語',exact=True).count():page.get_by_role('button',name='日本語',exact=True).click()
    if page.get_by_role('button',name='English',exact=True).count():page.get_by_role('button',name='English',exact=True).click()
    page.get_by_role('button',name='CANoe logs',exact=True).click()
def text(page,s):expect(page.get_by_text(s,exact=False).first).to_be_visible(timeout=15000)
def field(page,label,kind):return page.locator('label').filter(has_text=label).locator(kind)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
    page=b.new_page(viewport={'width':1440,'height':1000},accept_downloads=True);page.set_default_timeout(10000)
    errors=[]; req=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('request',lambda r:req.append((r.method,r.url,r.post_data)))
    page.goto(url,wait_until='networkidle'); en(page)
    start=len(req)
    ch=page.get_by_label('Database channel',exact=True);db=page.get_by_label('LDF / DBC',exact=True)
    ch.fill('CAN1');db.set_input_files(str(gold/'independent.ldf'));text(page,'Check channel and type')
    ch.fill('LIN1');db.set_input_files(str(gold/'independent.ldf'));text(page,'LIN1 · independent.ldf · SHA-256')
    assert len(req)==start,req[start:]
    print('PASS mismatched bus/DB rejected, exact LIN binding persisted locally')
    page.reload(wait_until='networkidle');en(page);text(page,'LIN1 · independent.ldf · SHA-256');start=len(req)
    log=page.locator('input[type=file][accept=".blf,.asc,.trc,.log,.txt"]')
    log.set_input_files(str(gold/'independent-lin-switch.blf'));text(page,'Database unconfirmed')
    conf=field(page,'Confirm channel/database revision for this capture','select');expect(conf).to_have_value('1')
    conf.select_option('0')
    plan=field(page,'LIN schedule changes (optional)','textarea');plan.fill('LIN1,0,Normal\nLIN1,200,Slow')
    page.get_by_role('button',name='Apply',exact=True).click()
    text(page,'Slot alignment (not pass)')
    with page.expect_download() as d:
        page.get_by_role('button',name='Export cycle diagnostics Excel',exact=True).click()
    with tempfile.TemporaryDirectory() as td:
        f=Path(td)/'cycle.xlsx';d.value.save_as(f);w=load_workbook(f,read_only=True)
        a=list(w['ScheduleAlignment'].values); print('Alignment',a)
        assert [r[4:6] for r in a[1:]]==[('Normal','ALIGNED'),('Slow','ALIGNED')],a
        raw=list(w['RawErrors'].values); assert len(raw)==2 and abs(raw[1][5]-90)<0.002 and raw[1][17]=='LIN CRC ERROR' and 'BLF object 12' in raw[1][-1],raw
        intervals=list(w['Intervals'].values); print('Interval head',intervals[0])
        assert any(r[12]==1 and 'Suspected loss' in str(r[13]) for r in intervals),intervals
        assert len(list(w['RawEvidence'].values))==21
        w.close()
    print('PASS real LIN switch: ordered Normal + Slow alignment, missing slot/error, raw evidence workbook')
    # New log must reset confirmation; known time reset blocks waveform.
    with tempfile.TemporaryDirectory() as td:
        f=Path(td)/'reset.asc';f.write_text('base hex timestamps absolute\n0.100 1 123 Rx d 2 01 02\n0.120 1 123 Rx d 2 01 02\n0.000 1 123 Rx d 2 01 02\n0.020 1 123 Rx d 2 01 02\n')
        log.set_input_files(str(f));text(page,'Timestamp reset detected; waveform disabled')
        expect(conf).to_have_value('1')
    print('PASS time reset safety and new capture confirmation reset')
    assert not errors,errors
    assert len(req)==start,req[start:]
    print('PASS no network activity in post-refresh import, analysis, export, reset')
    # Switch language while capture active; no stale result.
    page.get_by_role('button',name='中文',exact=True).click()
    expect(page.get_by_text('时基回退',exact=False).filter(has_text='波形暂停')).to_have_count(0)
    page.get_by_role('button',name='日本語',exact=True).click();page.get_by_role('button',name='CANoe ログ',exact=True).click();text(page,'故障パック一次切り分け')
    page.get_by_role('button',name='English',exact=True).click();page.get_by_role('button',name='CANoe logs',exact=True).click();text(page,'Incident quick triage')
    text(page,'LIN1 · independent.ldf · SHA-256')
    print('PASS trilingual session reset; stored DB remains available')
    # Bad ZIP must not show stale triage or automatically analyze other files.
    inp=page.get_by_label('Incident package or files',exact=True)
    inp.set_input_files({'name':'bad.zip','mimeType':'application/zip','buffer':b'not a zip'})
    text(page,'ZIP_SIZE');expect(page.get_by_text('Initial triage · start here',exact=True)).to_have_count(0)
    print('PASS corrupted package rejected without stale analysis')
    assert not errors,errors
    b.close()
