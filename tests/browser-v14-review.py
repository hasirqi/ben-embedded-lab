"""Independent V14 real-browser qualification: fictional reference data only."""
import os,sys,json,zipfile,tempfile,hashlib,re
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from openpyxl import load_workbook
gold=Path(sys.argv[1]).resolve()
url=os.getenv('BEN_TEST_URL')
if not url:
    import threading
    from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
    from functools import partial
    checkout=Path(__file__).resolve().parent.parent
    if (checkout/'incident-rc').is_dir():checkout=checkout/'incident-rc'
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(checkout)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    url=f'http://127.0.0.1:{server.server_port}/?tool=canoe#bench'
def sig(id,name,dir='Rx',domain='raw',unit=None):
    return dict(signal=dict(bus='CAN1',id=id,dir=dir,name=name),domain=domain,**({'unit':unit} if unit is not None else {}))
rules={'version':1,'rules':[
 dict(id='review-response',type='response',**sig('321','Demand','Tx','physical','rpm'),equals=100,response=dict(**sig('322','Actual','Rx','physical','rpm'),equals=100),deadlineMs=50,maxGapMs=30),
 dict(id='review-transition',type='transition',**sig('322','State'),allowed=[[0,1],[1,2],[2,3],[3,0]],maxGapMs=30),
 dict(id='review-counter',type='counter',**sig('322','Alive'),modulus=16,step=1,maxGapMs=30),
 dict(id='review-range',type='range',**sig('322','Temp','Rx','physical','degC'),min=-40,max=100)]}
def en(page):
    if page.get_by_role('button',name='日本語',exact=True).count():page.get_by_role('button',name='日本語',exact=True).click()
    if page.get_by_role('button',name='English',exact=True).count():page.get_by_role('button',name='English',exact=True).click()
    page.get_by_role('button',name='CANoe logs',exact=True).click()
def diag(page):return page.locator('.v14SignalDiagnostics')
def confirm(page):page.get_by_role('button',name='Verified project revision: apply selected databases',exact=True).click()
def enter_rules(page,fp):
    p=diag(page)
    if not p.get_by_label('Diagnostic rules JSON',exact=True).is_visible():p.get_by_text('Project rules · local JSON (optional)',exact=True).click()
    p.get_by_label('Import local diagnostic rules JSON',exact=True).set_input_files(str(fp))
    expect(p.get_by_role('button',name='Export V14 diagnostics Excel',exact=True)).to_be_disabled()
    p.get_by_role('button',name='Apply diagnostic rules',exact=True).click()
    expect(diag(page).get_by_text('review-response · response ·',exact=False)).to_be_visible()
def rows(ws):return list(ws.values)
with tempfile.TemporaryDirectory() as td:
    tmp=Path(td);rf=tmp/'review-rules.json';rf.write_text(json.dumps(rules),encoding='utf-8')
    package=tmp/'FictionalReviewPack.zip'
    with zipfile.ZipFile(package,'w',compression=zipfile.ZIP_DEFLATED) as z:
        z.write(gold/'FaultNoError.asc','trace/FaultNoError.asc')
        z.write(gold/'ReviewControl.dbc','db/ReviewControl.dbc')
        z.write(rf,'rules/review-rules.json')
        z.writestr('symptom.txt','Fictional test: actuator does not follow requested target.')
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
        page=b.new_page(accept_downloads=True,viewport={'width':1440,'height':1000});page.set_default_timeout(20000)
        errors=[];req=[]
        page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:req.append((r.method,r.url,r.post_data)))
        page.goto(url,wait_until='networkidle');en(page);start=len(req)
        page.get_by_label('Incident package or files',exact=True).set_input_files(str(package))
        page.get_by_role('button',name='Analyze selected log',exact=True).click()
        expect(diag(page)).to_be_visible()
        expect(diag(page).get_by_text('Automatic check coverage: 0 decoded samples',exact=False)).to_be_visible()
        expect(diag(page).get_by_text('review-response · response ·',exact=False)).to_have_count(0)
        confirm(page)
        expect(diag(page).get_by_text('Signal outcome: Clue found (verify)',exact=True)).to_be_visible()
        expect(diag(page).get_by_text('Explicit fault state',exact=False).first).to_be_visible()
        expect(diag(page).get_by_text('Outside defined physical range',exact=False).first).to_be_visible()
        expect(diag(page).get_by_text('review-response · response ·',exact=False)).to_have_count(0)
        print('PASS package automatic clues, unconfirmed DB withdrawal, and no silently applied package rules')
        p=diag(page);p.get_by_text('Project rules · local JSON (optional)',exact=True).click()
        p.get_by_role('button',name='Load package JSON for review (not applied)',exact=True).click()
        expect(p.get_by_role('button',name='Export V14 diagnostics Excel',exact=True)).to_be_disabled()
        expect(p.get_by_text('review-response · response ·',exact=False)).to_have_count(0)
        p.get_by_role('button',name='Apply diagnostic rules',exact=True).click()
        rule=diag(page).get_by_text('review-response · response · Clue found (verify)',exact=True)
        expect(rule).to_be_visible()
        expect(diag(page).get_by_text('review-transition · transition · Clue found (verify)',exact=True)).to_be_visible()
        e=diag(page).get_by_text('Expected response not observed by configured deadline · review-response',exact=False).first
        expect(e).to_be_visible()
        e.locator('..').get_by_role('button').first.click()
        expect(page.get_by_text('Context ± 5 frames',exact=True)).to_be_visible()
        expect(page.locator('.signalScope .focus')).to_contain_text('162')
        expect(page.locator('.signalScope')).to_contain_text('Actual')
        print('PASS command-response and illegal transition and actual waveform/source jump')
        # Visual filter must not erase full-capture evidence.
        page.get_by_role('textbox',name='ID · HEX',exact=True).fill('321')
        page.get_by_role('button',name='Apply',exact=True).click()
        expect(diag(page).get_by_text('review-response · response · Clue found (verify)',exact=True)).to_be_visible()
        with page.expect_download() as d:diag(page).get_by_role('button',name='Export V14 diagnostics Excel',exact=True).click()
        report=tmp/'review.xlsx';d.value.save_as(report)
        w=load_workbook(report,read_only=True)
        try:
            assert {'Summary','Rules','Signals','Evidence','NextChecks','Unobserved'}.issubset(w.sheetnames),w.sheetnames
            summary=dict(rows(w['Summary'])[1:]);print('V14 Summary',summary)
            assert summary['SHA-256']==hashlib.sha256((gold/'FaultNoError.asc').read_bytes()).hexdigest()
            assert any(hashlib.sha256((gold/'ReviewControl.dbc').read_bytes()).hexdigest() in str(x) for x in summary.values())
            r=rows(w['Rules']);rh=r[0];ri=dict(zip(rh,next(x for x in r[1:] if x[0]=='review-response')))
            assert ri['Status']=='CLUE' and ri['Clues']==1 and ri['Completed']==1,ri
            assert json.loads(ri['Rule JSON'])['deadlineMs']==50
            ev=rows(w['Evidence']);eh=ev[0];rr=dict(zip(eh,next(x for x in ev[1:] if x[1]=='RULE_RESPONSE_DEADLINE')))
            assert rr['Rule']=='review-response' and abs(rr['Time ms']-162)<.01 and abs(rr['Prior time ms']-100)<.01,rr
            assert rr['Signal']=='Actual' and rr['Prior signal']=='Demand' and rr['Source'] and rr['Record'] is not None and rr['Payload'],rr
            assert rr['Event index']!=rr['Prior index'] and rr['Prior source'] and rr['Prior record'] is not None and rr['Prior payload']
            assert all(not str(x).startswith('=') for x in summary.values())
        finally:w.close()
        print('PASS independent V14 workbook verified, exact SHA-256 and traceable command/feedback raw records')
        # DB selection and timing context changes invalidate rules until explicit re-review.
        page.get_by_label('CAN1 database',exact=True).select_option('0')
        expect(diag(page).get_by_text('review-response · response ·',exact=False)).to_have_count(0)
        expect(diag(page).get_by_role('button',name='Export V14 diagnostics Excel',exact=True)).to_be_disabled()
        page.get_by_label('CAN1 database',exact=True).select_option('1');confirm(page)
        expect(diag(page).get_by_text('review-response · response ·',exact=False)).to_have_count(0)
        diag(page).get_by_role('button',name='Apply diagnostic rules',exact=True).click()
        expect(diag(page).get_by_text('review-response · response · Clue found (verify)',exact=True)).to_be_visible()
        print('PASS database revision change invalidates active rules until explicit re-application')
        # Invalid edit cannot leave old results downloadable as revised rules.
        p=diag(page);editor=p.get_by_label('Diagnostic rules JSON',exact=True)
        if not editor.is_visible():p.get_by_text('Project rules · local JSON (optional)',exact=True).click()
        editor.fill('{invalid')
        expect(p.get_by_role('button',name='Export V14 diagnostics Excel',exact=True)).to_be_disabled()
        p.get_by_role('button',name='Apply diagnostic rules',exact=True).click()
        expect(diag(page).get_by_text('Invalid rule file; no user rules applied',exact=False).first).to_be_visible()
        expect(diag(page).get_by_text('review-response · response ·',exact=False)).to_have_count(0)
        print('PASS dirty editor and invalid rule application cannot export stale rule findings')
        # A second package/capture must not inherit applied rules or DB confirmation.
        page.get_by_label('Incident package or files',exact=True).set_input_files([str(gold/'Normal.asc'),str(gold/'ReviewControl.dbc')])
        expect(diag(page).get_by_text('Automatic check coverage: 0 decoded samples',exact=False)).to_be_visible()
        confirm(page)
        expect(diag(page).get_by_text('review-response · response ·',exact=False)).to_have_count(0)
        assert not errors,errors;assert len(req)==start,req[start:]
        print('PASS new capture resets rule set and DB confirmation; no customer-data HTTP requests')
        # Ordinary (non-package) log path with local DB independently qualifies V14.
        page.get_by_label('Database channel',exact=True).fill('CAN1')
        page.get_by_label('LDF / DBC',exact=True).set_input_files(str(gold/'ReviewControl.dbc'))
        expect(page.get_by_text('CAN1 · ReviewControl.dbc · SHA-256',exact=False).first).to_be_visible()
        page.locator('input[type=file][accept=".blf,.asc,.trc,.log,.txt"]').set_input_files(str(gold/'MissingCommand.asc'))
        expect(diag(page)).to_be_visible()
        conf=page.locator('label').filter(has_text='Confirm channel/database revision for this capture').locator('select')
        expect(conf).to_have_value('1');conf.select_option('0')
        page.get_by_role('button',name='Apply',exact=True).click()
        enter_rules(page,rf)
        expect(diag(page).get_by_text('review-response · response · Inconclusive / partly unchecked',exact=True)).to_be_visible()
        with page.expect_download() as d:diag(page).get_by_role('button',name='Export V14 diagnostics Excel',exact=True).click()
        report2=tmp/'standalone.xlsx';d.value.save_as(report2);w=load_workbook(report2,read_only=True)
        try:
            s=dict(rows(w['Summary'])[1:]);assert s['SHA-256']==hashlib.sha256((gold/'MissingCommand.asc').read_bytes()).hexdigest(),s
            assert any(hashlib.sha256((gold/'ReviewControl.dbc').read_bytes()).hexdigest() in str(x) for x in s.values())
        finally:w.close()
        print('PASS standalone log with confirmed local DB and command gap uncertainty; workbook provenance')
        assert not errors,errors;assert len(req)==start,req[start:]
        # Language switches start a new capture; DB persists locally.
        page.get_by_role('button',name='中文',exact=True).click()
        page.get_by_role('button',name='CANoe 日志',exact=True).click()
        page.get_by_label('故障包或多文件',exact=True).set_input_files(str(package))
        page.get_by_role('button',name='分析所选日志',exact=True).click()
        expect(page.get_by_text('V14.0 · 信号、状态与控制诊断',exact=True)).to_be_visible()
        page.get_by_role('button',name='日本語',exact=True).click()
        page.get_by_role('button',name='CANoe ログ',exact=True).click()
        page.get_by_label('故障パックまたは複数ファイル',exact=True).set_input_files(str(package))
        page.get_by_role('button',name='選択ログを分析',exact=True).click()
        expect(page.get_by_text('V14.0 · 信号・状態・制御診断',exact=True)).to_be_visible()
        print('PASS Chinese and Japanese real V14 views')
        assert not errors,errors
        # Download only public static assets, then exercise actual file:// V14.
        en(page)
        with page.expect_download() as d:page.get_by_role('button',name='Download offline site',exact=True).click()
        zf=tmp/'offline-site.zip';d.value.save_as(zf)
        with zipfile.ZipFile(zf) as z:
            assert z.testzip() is None
            assert {'index.html','portfolio.js','incident.js','signal-diagnostics.js','report.js'}.issubset(z.namelist())
            assert not any('ReviewControl' in n or 'FaultNoError' in n or 'review-rules' in n for n in z.namelist())
            assert 'signal-diagnostics.js?v=14.0.0' in z.read('index.html').decode('utf-8')
            z.extractall(tmp/'site')
        offline=b.new_page(accept_downloads=True);offline.set_default_timeout(20000);network=[];offerrors=[]
        offline.on('request',lambda r:network.append(r.url) if r.url.startswith(('http://','https://')) else None)
        offline.on('pageerror',lambda e:offerrors.append(str(e)))
        offline.goto((tmp/'site/index.html').as_uri()+'?tool=canoe#bench',wait_until='networkidle');en(offline)
        offline.get_by_label('Incident package or files',exact=True).set_input_files(str(package))
        offline.get_by_role('button',name='Analyze selected log',exact=True).click();confirm(offline)
        expect(diag(offline).get_by_text('Signal outcome: Clue found (verify)',exact=True)).to_be_visible()
        enter_rules(offline,rf)
        expect(diag(offline).get_by_text('review-response · response · Clue found (verify)',exact=True)).to_be_visible()
        assert not network,network;assert not offerrors,offerrors
        print('PASS actual file:// downloaded V14 site handles fictional package and rule without any HTTP requests or embedded customer files')
        b.close()
