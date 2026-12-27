"""Developer-owned browser smoke test; generated fictional package/standalone logs only."""
import json,os,tempfile,zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
from openpyxl import load_workbook
URL=os.environ.get('BEN_TEST_URL','http://127.0.0.1:8765/?tool=canoe#bench')
DBC='''BO_ 291 Command: 1 Controller
 SG_ Command : 0|8@1+ (1,0) [0|1] "" Node
BO_ 292 Status: 1 Node
 SG_ Feedback : 0|8@1+ (1,0) [0|1] "" Controller
'''
signal=lambda id,name:{'bus':'CAN1','id':id,'dir':'Rx','name':name}
RULES={'version':1,'rules':[{'id':'fixture-response','type':'response','signal':signal('123','Command'),'domain':'raw','equals':1,'response':{'signal':signal('124','Feedback'),'domain':'raw','equals':1},'deadlineMs':30,'maxGapMs':20}]}
rows=[(0,'123',0),(1,'124',0),(10,'123',1),(11,'124',0),(20,'123',1),(21,'124',0),(30,'123',1),(31,'124',0),(40,'123',1),(41,'124',0),(50,'123',1),(51,'124',1)]
ASC='base hex timestamps absolute\n'+'\n'.join(f'{t/1000:.6f} 1 {id} Rx d 1 {v:02X}' for t,id,v in rows)+'\n'
def text(p,s):expect(p.get_by_text(s,exact=False).first).to_be_visible(timeout=15000)
def label(p,name,kind):return p.locator('label').filter(has_text=name).locator(kind)
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
    root=Path(tmp);dbc=root/'DevControl.dbc';asc=root/'DevFault.asc';rules=root/'DevRules.json';pack=root/'DevPackage.zip'
    dbc.write_text(DBC,encoding='utf-8');asc.write_text(ASC,encoding='utf-8');rules.write_text(json.dumps(RULES),encoding='utf-8')
    with zipfile.ZipFile(pack,'w',compression=zipfile.ZIP_DEFLATED) as z:
        for f in [dbc,asc,rules]:z.write(f,f.name)
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
    page=browser.new_page(viewport={'width':1360,'height':900},accept_downloads=True)
    errors=[];requests=[]
    page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:requests.append(r.url))
    page.goto(URL,wait_until='networkidle')
    if page.get_by_role('button',name='日本語',exact=True).count():page.get_by_role('button',name='日本語',exact=True).click()
    if page.get_by_role('button',name='English',exact=True).count():page.get_by_role('button',name='English',exact=True).click()
    page.get_by_role('button',name='CANoe logs',exact=True).click()
    start=len(requests)
    page.get_by_label('Incident package or files',exact=True).set_input_files(str(pack))
    panel=page.locator('.v14SignalDiagnostics')
    expect(panel).to_be_visible()
    text(panel,'Unconfirmed database') if panel.get_by_text('Unconfirmed database',exact=False).count() else text(page,'Database unconfirmed')
    page.get_by_role('button',name='Verified project revision: apply selected databases',exact=True).click()
    text(panel,'12 decoded samples')
    panel.get_by_text('Project rules · local JSON (optional)',exact=True).click()
    panel.get_by_role('button',name='Load package JSON for review (not applied)',exact=True).click()
    text(panel,'Unapplied edits')
    expect(panel.get_by_role('button',name='Export V14 diagnostics Excel',exact=True)).to_be_disabled()
    panel.get_by_role('button',name='Apply diagnostic rules',exact=True).click()
    text(panel,'fixture-response · response · Clue found')
    row=panel.get_by_text('Expected response not observed by configured deadline',exact=False).first.locator('..')
    expect(row.get_by_role('button').first).to_be_visible();row.get_by_role('button').first.click()
    text(page,'#9')
    print('PASS fictional zip -> explicit DB/rules -> observed late response -> source waveform focus')
    with page.expect_download() as download:
        panel.get_by_role('button',name='Export V14 diagnostics Excel',exact=True).click()
    out=root/'diagnostic.xlsx';download.value.save_as(out)
    w=load_workbook(out,read_only=True)
    assert w.sheetnames==['Summary','Rules','Signals','Evidence','NextChecks','Unobserved']
    summary=dict(w['Summary'].values);assert summary['Outcome']=='CLUE';assert summary['Cycle check enabled']=='Yes';assert len(summary['SHA-256'])==64
    e=list(w['Evidence'].values);header=e[0];i={name:j for j,name in enumerate(header)}
    a=next(x for x in e[1:] if x[i['Code']]=='RULE_RESPONSE_DEADLINE')
    assert a[i['Event index']]==9 and a[i['Prior index']]==2 and a[i['Source']].endswith('DevFault.asc') and a[i['Prior record']]>0,a
    w.close();print('PASS Excel report contains reproducible settings, rule definitions and event provenance')
    # A changed timing assumption invalidates active rules without losing draft.
    label(page,'Absolute tolerance ms','input').fill('2')
    page.get_by_role('button',name='Apply',exact=True).click()
    text(panel,'Database or schedule context changed');expect(panel.get_by_role('button',name='Export V14 diagnostics Excel',exact=True)).to_be_disabled()
    panel.get_by_role('button',name='Apply diagnostic rules',exact=True).click();text(panel,'fixture-response · response · Clue found')
    # Standalone file must not reuse prior package rules or DB confirmation.
    page.get_by_label('Database channel',exact=True).fill('CAN1');page.get_by_label('LDF / DBC',exact=True).set_input_files(str(dbc))
    text(page,'CAN1 · DevControl.dbc')
    page.locator('input[type=file][accept=".blf,.asc,.trc,.log,.txt"]').set_input_files(str(asc));text(page,'Database unconfirmed')
    label(page,'Confirm channel/database revision for this capture','select').select_option('0')
    text(panel,'12 decoded samples');text(panel,'No project rules')
    expect(panel.get_by_text('fixture-response · response · Clue found')).to_have_count(0)
    assert not errors,errors
    assert len(requests)==start,requests[start:]
    print('PASS settings invalidate rules; standalone capture resets rules/session; no network requests or page errors')
    browser.close()
