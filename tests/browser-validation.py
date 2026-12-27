"""Real browser test of fictional case; requires Playwright and openpyxl.
Serve repo over localhost; env CHROMIUM points to executable if non-default."""
import os, sys, re, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
from openpyxl import load_workbook
root=Path(__file__).resolve().parent
url=os.getenv('BEN_TEST_URL','http://127.0.0.1:8765/?tool=canoe#bench')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
    page=b.new_page(viewport={'width':1440,'height':1000},accept_downloads=True)
    page.set_default_timeout(5000)
    errors=[]; requests=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('request',lambda r:requests.append((r.method,r.url,r.post_data)))
    page.goto(url,wait_until='networkidle')
    page.get_by_role('button',name='日本語',exact=True).click()
    page.get_by_role('button',name='English',exact=True).click()
    inp=page.get_by_label('Incident package or files',exact=True)
    expect(inp).to_be_visible()
    before=len(requests)
    inp.set_input_files(str(root/'fixtures/Fictional_Incident.zip'))
    pick=page.get_by_label('Select log',exact=True)
    expect(pick.locator('option')).to_have_count(2)
    pick.select_option(value=pick.locator('option').filter(has_text='Trace_Fault.asc').get_attribute('value'))
    page.get_by_role('button',name='Analyze selected log',exact=True).click()
    expect(page.get_by_text('Initial triage · start here',exact=True)).to_be_visible()
    print('PASS real ZIP file selection and raw initial triage')
    page.get_by_role('button',name='Verified project revision: apply selected databases',exact=True).click()
    expect(page.get_by_text('Traceable abnormal clues',exact=False).first).to_be_visible()
    expect(page.get_by_text('Fault = Error',exact=False).first).to_be_visible()
    print('PASS mapping confirmation and fault state')
    # Click specific evidence at 60 ms; verify waveform cursor readout.
    btn=page.get_by_role('button',name=re.compile(r'#3 · S0 · 60 ms · CAN1 123')).last
    btn.click()
    expect(page.get_by_text(re.compile(r'B 60 ms')).first).to_be_visible()
    print('PASS real waveform cursor')
    with page.expect_download() as download:
        page.get_by_role('button',name='Export initial triage Excel',exact=True).click()
    with tempfile.TemporaryDirectory() as d:
        path=Path(d)/'result.xlsx';download.value.save_as(path)
        w=load_workbook(path,read_only=True)
        assert w.sheetnames==['Case','NextChecks','FirstEvidence','Evidence','Unobserved','Package'],w.sheetnames
        rows=list(w['Evidence'].values);print('Evidence rows:',rows[:5])
        assert len(rows)==5,len(rows)
        w.close()
    print('PASS real XLSX download and independent workbook read')
    pick.select_option(value=pick.locator('option').filter(has_text='Trace_Recovery.asc').get_attribute('value'))
    page.get_by_role('button',name='Analyze selected log',exact=True).click()
    expect(page.get_by_text('Fault = Error',exact=False)).to_have_count(0)
    print('PASS second capture resets evidence and mapping')
    assert not errors,errors
    assert not requests[before:],requests[before:]
    print('PASS no browser errors and no network requests during file intake/analysis/export')
    b.close()
