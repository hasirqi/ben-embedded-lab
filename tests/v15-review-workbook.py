"""Inspect real exported V15 workbook independently with openpyxl."""
import json,sys
from pathlib import Path
from openpyxl import load_workbook
g=Path(sys.argv[1])
gold=json.loads((g/'expected.json').read_text(encoding='utf-8'))
def rows(ws):
    items=list(ws.values);return [dict(zip(items[0],r)) for r in items[1:]]
def check(file):
    w=load_workbook(file,read_only=True)
    try:
        assert {'Summary','Manifest','Captures','Databases','Rules','Signals','Evidence','Comparison','CompareEvidence','Unobserved'}<=set(w.sheetnames)
        captures=rows(w['Captures']);a=next(c for c in captures if c['Path'].endswith('Reference_Run.asc'));b=next(c for c in captures if c['Path'].endswith('Incident_Run.asc'))
        assert a['SHA-256']==gold['sha256']['Reference_Run.asc'] and b['SHA-256']==gold['sha256']['Incident_Run.asc']
        assert a['Records']==15 and b['Records']==15
        assert b['Cycle check']=='ON' and b['Absolute tolerance ms']==1 and b['Relative tolerance %']==10
        assert all(d['SHA-256']==gold['sha256']['Reference.dbc'] and d['Confirmed']=='YES' for d in rows(w['Databases']))
        rules=rows(w['Rules']);rb=next(r for r in rules if r['Capture ID']==b['Capture ID'] and r['Rule ID']=='feedback-temp')
        assert rb['Status']=='CLUE' and json.loads(rb['Rule definition'])['max']==100
        ev=[x for x in rows(w['Evidence']) if x['Capture ID']==b['Capture ID'] and x['Kind']=='clue']
        e=next(x for x in ev if x['Type']=='RULE_RANGE')
        ref=gold['Incident_Run.asc'][e['Event index']]
        assert e['Source'].endswith('Incident_Run.asc') and e['Original record']>0 and e['ID']=='322'
        assert abs(e['Time ms']-ref['t'])<.01 and [int(x,16) for x in e['Payload'].split()]==ref['data']
        assert e['Physical']==120 and e['Rule ID']=='feedback-temp'
        cmp={x['Field']:x for x in rows(w['Comparison'])}
        assert cmp['observedFrames']['A']==5 and cmp['observedFrames']['B']==4 and cmp['observedFrames']['Delta B − A']==-1
        assert cmp['signal_physicalMax']['A']==100 and cmp['signal_physicalMax']['B']==0 and cmp['signal_physicalMax']['Delta B − A']==-100
        for ev in rows(w['CompareEvidence']):
            name='Reference_Run.asc' if ev['Side']=='A' else 'Incident_Run.asc'; ref=gold[name][ev['Index']]
            assert ev['Source'].endswith(name) and abs(ev['Time ms']-ref['t'])<.01 and [int(x,16) for x in ev['Payload'].split()]==ref['data']
        assert all(c.data_type!='f' for s in w for row in s for c in row), 'unexpected formula cell'
        print('PASS independent Excel structure, original records, rule IDs, database/source hashes and comparison values')
    finally:w.close()
if __name__=='__main__':check(g/'independent-report.xlsx' if len(sys.argv)<3 else Path(sys.argv[2]))
