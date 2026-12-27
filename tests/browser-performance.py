from pathlib import Path
from playwright.sync_api import sync_playwright
import time, os, tempfile
tmp=tempfile.TemporaryDirectory()
p=Path(tmp.name)/'ben-300k.asc'
with p.open('w') as f:
 f.write('base hex timestamps absolute\n')
 for i in range(300000):f.write(f'{i*.02:.6f} 1 123 Rx d 2 40 00\n')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
 page=b.new_page();page.set_default_timeout(60000)
 page.goto(os.getenv('BEN_TEST_URL','http://127.0.0.1:8765/?tool=canoe#bench'),wait_until='networkidle')
 page.get_by_role('button',name='日本語',exact=True).click();page.get_by_role('button',name='English',exact=True).click()
 start=time.monotonic()
 page.get_by_label('Incident package or files',exact=True).set_input_files(str(p))
 page.get_by_text('Initial triage · start here',exact=True).wait_for()
 print('300k rows',p.stat().st_size,'bytes',round(time.monotonic()-start,2),'sec')
 assert '300000 loaded records' in page.locator('body').inner_text()
 print('summary',[s for s in page.locator('body').inner_text().splitlines() if '300,000' in s or '300000' in s][:10])
 b.close()
