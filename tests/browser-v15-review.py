"""Independent V15 browser qualification, including actual 70 MiB Worker input."""
import os,sys,json,zipfile,tempfile,threading,importlib.util
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright,expect
from openpyxl import load_workbook
gold=Path(sys.argv[1]).resolve()
checkout=Path(__file__).resolve().parent.parent
def serve(root):
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    return f'http://127.0.0.1:{server.server_port}'
url=serve(checkout)
def option(locator,suffix):
    options=locator.locator('option').all()
    hits=[o.get_attribute('value') for o in options if suffix in (o.inner_text() or '')]
    assert len(hits)==1,(suffix,[o.inner_text() for o in options])
    locator.select_option(hits[0])
def idle(page,ms=60000):
    expect(page.locator('#input')).to_be_enabled(timeout=ms)
    expect(page.locator('#cancel')).to_be_disabled(timeout=ms)
def by(page,s):return page.get_by_label(s,exact=True)
def select_capture(page,s):option(page.locator('#capture'),s)
def analyze(page,filename,bus,rule):
    select_capture(page,filename)
    page.locator('#inspect').click();idle(page)
    option(by(page,bus+' database'),'Reference.dbc')
    by(page,'Confirm selected database revisions').check()
    by(page,'Auto cycle check').check()
    if not by(page,'Project rules JSON').is_visible():page.get_by_text('Project rules JSON (optional)',exact=True).click()
    by(page,'Project rules JSON').fill((gold/rule).read_text(encoding='utf-8'))
    page.locator('#analyze').click();idle(page)
    expect(page.locator('#detail')).to_contain_text('feedback-temp')
def select_pair(page):
    option(by(page,'Capture A'),'Reference_Run.asc');option(by(page,'Capture B'),'Incident_Run.asc')
    by(page,'Channel A').select_option('CAN1');by(page,'Channel B').select_option('CAN2')
    by(page,'Message ID A').fill('322');by(page,'Message ID B').fill('322')
    by(page,'Direction A').select_option('Rx');by(page,'Direction B').select_option('Rx')
    by(page,'Signal A').fill('Actual');by(page,'Signal B').fill('Actual')
def compare(page):
    page.get_by_role('button',name='Compare captures',exact=True).click();idle(page)
    expect(page.locator('#compareResult')).to_contain_text('Independent observed differences')
def cell(page,key):
    r=page.locator('#compareResult tr').filter(has=page.get_by_role('cell',name=key,exact=True))
    return r.locator('td').all_inner_texts()
with tempfile.TemporaryDirectory() as td,sync_playwright() as pw:
    tmp=Path(td);b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'])
    page=b.new_page(accept_downloads=True,viewport={'width':1440,'height':1000});page.set_default_timeout(20000)
    errors=[];requests=[]
    page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:requests.append((r.method,r.url,r.post_data)))
    page.goto(url+'/bus-diagnostics.html',wait_until='networkidle')
    page.get_by_role('button',name='English',exact=True).click();idle(page)
    start=len(requests)
    page.locator('#input').set_input_files([str(gold/'Fictional_MultiLog.zip'),str(gold/'Unsafe.zip')]);idle(page)
    expect(page.locator('#manifest')).to_contain_text('4 independent captures')
    expect(page.locator('#manifest')).to_contain_text('Customer_description.md')
    expect(page.locator('#manifest')).to_contain_text('ZIP_UNSAFE_PATH')
    expect(page.locator('#manifest')).to_contain_text('CANDIDATE_NOT_APPLIED')
    analyze(page,'Reference_Run.asc','CAN1','Reference_Rules.json')
    first=page.locator('#detail').inner_text()
    page.locator('#scan').click();idle(page)
    expect(page.locator('#detail')).to_contain_text('feedback-temp');expect(page.locator('#detail')).to_contain_text('state-order')
    assert 'Reference.dbc' in page.locator('#detail').inner_text()
    print('PASS browser multi-log ZIP/unsafe archive manifest, explicit per-capture DB/rules, batch scan preserves analysis')
    analyze(page,'Incident_Run.asc','CAN2','Incident_Rules.json')
    expect(page.locator('#detail')).to_contain_text('RULE_RANGE · feedback-temp')
    target=page.locator('.evidence-row').filter(has_text='RULE_RANGE · feedback-temp').first
    target.get_by_role('button').first.click();idle(page)
    expect(page.locator('#context')).to_contain_text('Incident_Run.asc')
    expect(by(page,'Waveform data')).to_have_value('physical')
    expect(page.locator('#context canvas')).to_be_visible()
    assert 'Temp' in by(page,'Waveform data').locator('option').first.inner_text()
    print('PASS clue to original event, physical signal waveform and source location')
    select_pair(page)
    compare(page)
    assert cell(page,'observedFrames')==['observedFrames','6','5','-1']
    assert cell(page,'maxGapMs')==['maxGapMs','20','40','20']
    assert cell(page,'signal_physicalMax')==['signal_physicalMax','100','0','-100']
    by(page,'Comparison mode').select_option('relative')
    by(page,'Anchor A ms').fill('0');by(page,'Anchor B ms').fill('100');by(page,'Window duration ms').fill('100')
    compare(page)
    assert cell(page,'observedFrames')==['observedFrames','5','4','-1']
    print('PASS independent and explicit anchor A/B windows; cross-channel pairing and physical values')
    with page.expect_download() as d:page.locator('#export').click()
    report=tmp/'review.xlsx';d.value.save_as(report);idle(page)
    spec=importlib.util.spec_from_file_location('review_workbook',checkout/'tests/v15-review-workbook.py');mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod);mod.check(report)
    # Explicit timebase selection: a multi-segment capture must not silently default.
    option(by(page,'Capture B'),'Reset_Run.asc')
    expect(by(page,'Segment B')).to_have_value('')
    page.get_by_role('button',name='Compare captures',exact=True).click()
    expect(page.locator('#compareResult')).to_be_empty()
    option(by(page,'Capture B'),'Incident_Run.asc')
    # A draft edit invalidates the comparison and B analysis in both the UI and worker report.
    by(page,'Absolute tolerance ms').fill('2')
    expect(page.locator('#compareResult')).to_be_empty();expect(page.locator('#detail')).not_to_contain_text('RULE_RANGE')
    # A pending engineering draft is not overwritten by another raw scan.
    page.locator('#scan').click();idle(page)
    expect(page.locator('#manifest')).to_contain_text('PROJECT_DRAFT_NOT_APPLIED')
    expect(by(page,'Absolute tolerance ms')).to_have_value('2')
    with page.expect_download() as d:page.locator('#export').click()
    stale=tmp/'after-edit.xlsx';d.value.save_as(stale);idle(page)
    w=load_workbook(stale,read_only=True)
    try:
        assert not any('Incident_Run.asc' in str(row[1]) for row in list(w['Captures'].values)[1:])
        assert list(w['Comparison'].values)[1][0]=='NOT_PERFORMED'
    finally:w.close()
    print('PASS UI edits invalidate dependent analysis and report, never reuse stale evidence')
    for lang,txt in [('中文','故障包清单'),('日本語','パック一覧'),('English','Package inventory')]:
        page.get_by_role('button',name=lang,exact=True).click();expect(page.get_by_role('heading',name=txt,exact=True)).to_be_visible()
    assert not errors,errors
    assert all(method=='GET' and u.startswith(url+'/') and not post for method,u,post in requests),requests
    assert len(requests)==start,requests[start:]
    print('PASS trilingual UI and no HTTP requests after Worker initialization')
    # Browser actually processes a large file in a Worker; independent Node checks all partitions.
    if (gold/'Large_Absolute.asc').exists():
        page.locator('#input').set_input_files(str(gold/'Large_Absolute.asc'));idle(page,120000)
        expect(page.locator('#manifest')).to_contain_text('INDEXED_INDEPENDENT_FRAGMENTS')
        parts=page.locator('#capture option').count();assert parts>=2,parts
        page.locator('#scan').click();idle(page,180000)
        expect(page.locator('#overview')).to_contain_text('Insufficient evidence')
        vals=page.locator('#overview tbody tr').all()
        count=sum(int(t.locator('td').nth(2).inner_text()) for t in vals)
        assert count==320000,count
        print('PASS real browser Worker 70 MiB / 320,000 events with independent fragments')
        # Register a one-shot cancellation immediately after real file-change dispatch,
        # ensuring the test does not depend on machine speed.
        page.evaluate("""document.querySelector('#input').addEventListener('change', () => document.querySelector('#cancel').click(), {once:true})""")
        page.locator('#input').set_input_files(str(gold/'Large_Relative.asc'));idle(page)
        expect(page.locator('#manifest')).to_contain_text('No files loaded')
        expect(page.locator('#export')).to_be_disabled()
        expect(page.locator('#status')).to_contain_text('Task cancelled')
        print('PASS cancel terminates Worker, drops old results and disables export')
    assert not errors,errors
    # Download site from existing home page. No private files embedded.
    home=b.new_page(accept_downloads=True,viewport={'width':1440,'height':1000})
    home.goto(url+'/#toolbox',wait_until='networkidle')
    # Both versions must be prominently placed INSIDE toolbox; the hero is unchanged.
    expect(home.locator('.hero + #portfolio')).to_have_count(1)
    expect(home.locator('#toolbox #busV14')).to_be_visible()
    expect(home.locator('#toolbox #busV15')).to_be_visible()
    # Phase 1 has one toolbox entry and one shortcut inside the collapsed directory.
    def check_destinations(lang):
        dest='bus-diagnostics.html?lang='+lang
        expect(home.locator('#toolbox #busV15')).to_have_attribute('href',dest)
        expect(home.locator('#directory a[href="'+dest+'"]')).to_have_count(1)
        expect(home.locator('a[href^="bus-diagnostics.html"]')).to_have_count(2)
        log_dest='?tool=canoe&lang='+lang+'#bench'
        expect(home.locator('#busV14')).to_have_attribute('href',log_dest)
        expect(home.locator('#directory a[data-open-log]')).to_have_attribute('href',log_dest)
    check_destinations('zh')
    for button in ['#busV14','#busV15']:
        assert home.locator(button).bounding_box()['height']>=76
    assert abs(home.locator('#busV14').bounding_box()['y']-home.locator('#busV15').bounding_box()['y'])<2
    expect(home.locator('#busV14')).to_contain_text('CANoe 日志分析')
    expect(home.locator('#busV15')).to_contain_text('独立故障分析工作台')
    # V14 opens the existing tab in place, with its controls and without navigation.
    before=home.locator("#bench").element_handle()
    home.locator('#busV14').click()
    expect(home.get_by_role('button',name='CANoe 日志',exact=True)).to_have_attribute('aria-pressed','true')
    expect(home.get_by_text('故障包快速排查',exact=True)).to_be_visible()
    expect(home).to_have_url(url+'/?tool=canoe#bench')
    assert before.evaluate("node => node === document.getElementById('bench')")
    home.get_by_role('button',name='日本語',exact=True).click()
    check_destinations('ja')
    expect(home.locator('#busV14')).to_contain_text('CANoe ログ解析')
    expect(home.locator('#busV15')).to_contain_text('独立故障解析ワークベンチ')
    home.get_by_role('button',name='English',exact=True).click()
    check_destinations('en')
    expect(home.locator('#busV14')).to_contain_text('CANoe log analysis')
    expect(home.locator('#busV15')).to_contain_text('Independent fault analysis workbench')
    # At phone width, stack both links; neither can be clipped.
    home.set_viewport_size({'width':390,'height':844})
    a=home.locator('#busV14').bounding_box();c=home.locator('#busV15').bounding_box()
    assert c['y']>=a['y']+a['height'] and a['x']>=0 and c['x']+c['width']<=390
    home.set_viewport_size({'width':1440,'height':1000})
    home.locator('#busV15').click()
    expect(home).to_have_url(url+'/bus-diagnostics.html?lang=en')
    expect(home.locator('html')).to_have_attribute('lang','en')
    expect(home.locator('a.back')).to_have_attribute('href','index.html?tool=canoe&lang=en#bench')
    idle(home)
    home.go_back(wait_until='networkidle')
    expect(home.locator('html')).to_have_attribute('lang','en')
    expect(home.locator('#bench [data-tool="canoe"]')).to_have_attribute('aria-pressed','true')
    print('PASS toolbox cards and localized directory shortcuts for V14/V15, original hero structure, three languages, desktop/mobile layout and both navigation paths')
    with home.expect_download() as d:home.get_by_role('button',name='Download offline site',exact=True).click()
    siteZip=tmp/'site.zip';d.value.save_as(siteZip);site=tmp/'site'
    with zipfile.ZipFile(siteZip) as z:
        assert z.testzip() is None
        assert {'bus-diagnostics.html','workbench.js','workbench-core.js','workbench-worker.js','workbench.css','v15-v14-core.js','START.txt'}.issubset(z.namelist())
        assert not any('Incident_Run' in n or 'Reference.dbc' in n for n in z.namelist())
        z.extractall(site)
    direct=b.new_page()
    direct.goto((site/'bus-diagnostics.html').as_uri(),wait_until='networkidle')
    direct.get_by_role('button',name='English',exact=True).click()
    expect(direct.locator('#offlineNotice')).to_be_visible()
    expect(direct.locator('#input')).to_be_disabled()
    direct.close()
    local=serve(site)
    off=b.new_page();off_req=[];off_err=[]
    off.on('request',lambda r:off_req.append(r.url));off.on('pageerror',lambda e:off_err.append(str(e)))
    off.route('**/*',lambda route:route.continue_() if route.request.url.startswith(local+'/') else route.abort())
    off.goto(local+'/bus-diagnostics.html',wait_until='networkidle');off.get_by_role('button',name='English',exact=True).click();idle(off)
    n=len(off_req);off.locator('#input').set_input_files(str(gold/'Fictional_MultiLog.zip'));idle(off);off.locator('#scan').click();idle(off)
    expect(off.locator('#overview')).to_contain_text('Insufficient evidence')
    assert len(off_req)==n and not off_err,(off_req[n:],off_err)
    print('PASS portable ZIP extracted and served over loopback; no external Internet or customer data upload')
    b.close()
