import os,tempfile,zipfile
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parent
with tempfile.TemporaryDirectory() as t:
 tmp=Path(t)
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--disable-gpu'])
  page=b.new_page(accept_downloads=True);page.set_default_timeout(15000)
  page.goto(os.getenv('BEN_TEST_URL','http://127.0.0.1:8765/?tool=canoe#bench'),wait_until='networkidle')
  page.get_by_role('button',name='日本語',exact=True).click();page.get_by_role('button',name='English',exact=True).click()
  with page.expect_download() as d:page.get_by_role('button',name='Download offline site',exact=True).click()
  z=tmp/'site.zip';d.value.save_as(z)
  with zipfile.ZipFile(z) as zf:
   assert zf.testzip() is None
   assert {'index.html','portfolio.js','incident.js','report.js','portable.js'}.issubset(zf.namelist()),zf.namelist()
   zf.extractall(tmp/'site')
  # File URI only; no internet transport. Verify real offline file intake.
  offline=b.new_page();offline.set_default_timeout(15000);network=[];errors=[]
  offline.on('request',lambda r:network.append(r.url) if r.url.startswith(('http://','https://')) else None)
  offline.on('pageerror',lambda e:errors.append(str(e)))
  offline.goto((tmp/'site/index.html').as_uri()+'?tool=canoe#bench',wait_until='networkidle')
  offline.get_by_role('button',name='日本語',exact=True).click();offline.get_by_role('button',name='English',exact=True).click()
  offline.get_by_label('Incident package or files',exact=True).set_input_files(str(root/'fixtures/Fictional_Incident.zip'))
  offline.get_by_role('button',name='Analyze selected log',exact=True).click()
  expect(offline.get_by_text('Initial triage · start here',exact=True)).to_be_visible()
  offline.get_by_role('button',name='Verified project revision: apply selected databases',exact=True).click()
  expect(offline.get_by_text('Fault = Error',exact=False).first).to_be_visible()
  assert not network,network
  assert not errors,errors
  print('PASS offline ZIP contains versioned scripts, actual file:// fault-package analysis without HTTP requests')
  b.close()
