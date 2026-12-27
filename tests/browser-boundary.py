"""Exercise maximum supported log size + count, confirmed DB, filter and export limits."""
import os,time,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
from openpyxl import load_workbook
root=Path(__file__).resolve().parent
url=os.getenv('BEN_TEST_URL','http://127.0.0.1:8765/?tool=canoe#bench')
with tempfile.TemporaryDirectory() as td:
    tmp=Path(td);log=tmp/'max.asc';header=b'base hex timestamps absolute\n';target=64*1024*1024;n=300000
    width,extra=divmod(target-len(header),n)
    with log.open('wb') as f:
        f.write(header)
        for i in range(n):
            line=f'{i*.02:.6f} 1 123 Rx d 2 40 00'.encode()
            f.write(line.ljust(width+(i<extra)-1)+b'\n')
    assert log.stat().st_size==target
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
        page=b.new_page(accept_downloads=True);page.set_default_timeout(90000)
        req=[];errors=[]
        page.on('request',lambda r:req.append((r.method,r.url,r.post_data)))
        page.on('pageerror',lambda x:errors.append(str(x)))
        page.goto(url,wait_until='networkidle');page.get_by_role('button',name='日本語',exact=True).click();page.get_by_role('button',name='English',exact=True).click();start=len(req)
        t=time.monotonic();inp=page.get_by_label('Incident package or files',exact=True)
        inp.set_input_files([str(log),str(root/'fixtures/incident/Fictional_Incident.dbc')])
        page.get_by_text('Initial triage · start here',exact=True).wait_for();print('Max size raw triage seconds',round(time.monotonic()-t,2))
        assert '300000 loaded records' in page.locator('body').inner_text()
        t=time.monotonic()
        page.get_by_role('button',name='Verified project revision: apply selected databases',exact=True).click()
        page.get_by_text('No alerts in checked scope; not proof of system health',exact=True).wait_for()
        print('Max size confirmed triage seconds',round(time.monotonic()-t,2))
        # Filter triggers full incident comparison; must not exceed arg-stack size.
        page.get_by_role('textbox',name='ID · HEX',exact=True).fill('999')
        page.get_by_role('button',name='Apply',exact=True).click()
        page.get_by_text('No alerts in checked scope; not proof of system health',exact=True).wait_for()
        print('PASS 64 MiB / 300000 frames and full incident comparison under filter')
        # Full detail export explicitly refuses high-memory captures. Quick report remains available.
        page.get_by_role('button',name='Export cycle diagnostics Excel',exact=True).click()
        page.get_by_text('Full evidence Excel limited',exact=False).first.wait_for()
        with page.expect_download() as d:page.get_by_role('button',name='Export initial triage Excel',exact=True).click()
        out=tmp/'quick.xlsx';d.value.save_as(out)
        w=load_workbook(out,read_only=True);assert len(w.sheetnames)==6;w.close()
        print('PASS detailed size limit explicit, compact report downloadable')
        assert not errors,errors
        assert len(req)==start,req[start:]
        # Oversized log rejected without stale evidence
        with log.open('ab') as f:f.write(b'X')
        inp.set_input_files(str(log))
        page.get_by_text('FILE_SIZE_LIMIT',exact=False).first.wait_for()
        expect(page.get_by_text('Initial triage · start here',exact=True)).to_have_count(0)
        print('PASS 64 MiB plus one byte rejected')
        b.close()
