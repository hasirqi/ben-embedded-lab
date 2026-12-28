"""Developer-authored real-browser V15 smoke (synthetic files only)."""
import json,os,tempfile,zipfile
from pathlib import Path
from urllib.parse import urljoin
from playwright.sync_api import sync_playwright,expect
from openpyxl import load_workbook

url=urljoin(os.getenv('BEN_TEST_URL','http://127.0.0.1:8765/'),'bus-diagnostics.html')
DBC='BO_ 291 Measurement: 1 ECU\n SG_ Level : 0|8@1+ (0.5,0) [0|100] "V" ECU\n'
def asc(base,channel,values):
    return 'base hex timestamps absolute\n'+'\n'.join(f'{(base+i*20)/1000:.6f} {channel} 123 Rx d 1 {v:02X}' for i,v in enumerate(values))+'\n'
rules={'version':1,'rules':[{'id':'b-range','type':'range','signal':{'bus':'CAN2','id':'123','dir':'Rx','name':'Level'},'domain':'physical','unit':'V','min':0,'max':15}]}

with tempfile.TemporaryDirectory() as td,sync_playwright() as pw:
    root=Path(td);pack=root/'DevV15.zip'
    with zipfile.ZipFile(pack,'w',compression=zipfile.ZIP_DEFLATED) as z:
        z.writestr('A.asc',asc(0,1,[10,20,30]));z.writestr('B.asc',asc(100,2,[20,25,40]))
        z.writestr('Synthetic.dbc',DBC);z.writestr('Rules.json',json.dumps(rules));z.writestr('note.md','Illustrative only')
    b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
    p=b.new_page(accept_downloads=True);p.set_default_timeout(20000)
    errors=[];req=[]
    p.on('pageerror',lambda e:errors.append(str(e)));p.on('request',lambda r:req.append(r.url))
    p.goto(url,wait_until='networkidle');p.get_by_role('button',name='English',exact=True).click()
    expect(p.get_by_label('Incident files or ZIP archives')).to_be_enabled()
    start=len(req)
    p.get_by_label('Incident files or ZIP archives').set_input_files(str(pack))
    expect(p.get_by_role('button',name='Scan all captures')).to_be_enabled()
    p.get_by_role('button',name='Scan all captures').click()
    expect(p.get_by_role('button',name='Scan all captures')).to_be_disabled()
    expect(p.get_by_role('button',name='Inspect selected capture')).to_be_enabled()
    expect(p.locator('#detail').get_by_text('Actual analysed settings: cycle OFF',exact=False)).to_be_visible()
    p.get_by_role('button',name='Inspect selected capture').click()
    expect(p.get_by_label('CAN1 database')).to_be_visible()
    p.get_by_label('CAN1 database').select_option(index=1)
    p.get_by_label('Confirm selected database revisions').check()
    p.get_by_role('button',name='Analyze selected capture').click()
    expect(p.locator('#detail').get_by_text('Actual analysed settings: cycle ON',exact=False)).to_be_visible()
    print('PASS V15 browser package -> raw scan -> exact DB confirmation -> project analysis')
    # Deliberately keep a project draft; scan cannot overwrite it.
    p.get_by_label('Capture',exact=True).select_option(index=1)
    p.get_by_role('button',name='Inspect selected capture').click()
    expect(p.get_by_label('CAN2 database')).to_be_visible()
    p.get_by_label('CAN2 database').select_option(index=1)
    p.get_by_label('Confirm selected database revisions').check()
    p.get_by_role('button',name='Scan all captures').click()
    expect(p.locator('#manifest').get_by_text('PROJECT_DRAFT_NOT_APPLIED',exact=True)).to_be_visible()
    expect(p.get_by_label('Confirm selected database revisions')).to_be_checked()
    p.get_by_text('Project rules JSON (optional)',exact=True).click()
    p.get_by_role('button',name='Load package rules for review (not applied)',exact=True).click()
    expect(p.get_by_label('Project rules JSON',exact=True)).to_have_value(json.dumps(rules))
    p.get_by_role('button',name='Analyze selected capture').click()
    row=p.locator('#detail .evidence-row').filter(has_text='RULE_RANGE').first
    expect(row).to_be_visible()
    row.get_by_role('button').first.click()
    expect(p.locator('#context').get_by_text('B.asc',exact=False).first).to_be_visible()
    expect(p.get_by_label('Waveform data').locator('option').first).to_have_text('Level physical [V]')
    print('PASS draft preserved, local rule review, range evidence -> original record/physical waveform')
    # Explicit ID/direction pairing across two captures and same DB.
    p.get_by_role('button',name='Pair 123 Rx',exact=True).click()
    p.get_by_label('Signal A',exact=True).fill('Level');p.get_by_label('Signal B',exact=True).fill('Level')
    p.get_by_role('button',name='Compare captures',exact=True).click()
    expect(p.get_by_text('Independent observed differences B − A',exact=True)).to_be_visible()
    with p.expect_download() as d:p.get_by_role('button',name='Export workbench Excel',exact=True).click()
    report=root/'report.xlsx';d.value.save_as(report)
    w=load_workbook(report,read_only=True)
    assert {'Summary','Manifest','Captures','Databases','Rules','Signals','Evidence','NextChecks','Comparison','CompareEvidence','Unobserved'}==set(w.sheetnames)
    rows=list(w['Evidence'].values);head=rows[0]
    assert any(r[head.index('Rule ID')]=='b-range' and r[head.index('Original record')]>0 for r in rows[1:])
    cmp=list(w['Comparison'].values)
    assert any(r[0]=='signal_physicalMax' and float(r[3])==5 for r in cmp),cmp
    w.close()
    assert not errors,errors
    assert len(req)==start,req[start:]
    print('PASS explicit A/B pairing, reproducible XLSX, no customer-analysis network requests or browser errors')
    b.close()
