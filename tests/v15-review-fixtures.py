"""Independent V15 synthetic customer package. No production data or developer fixtures."""
import sys,json,hashlib,zipfile
from pathlib import Path
import can,cantools
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
dbc='''VERSION ""
NS_ :
BS_:
BU_: CTRL ACT
BO_ 801 Command: 3 CTRL
 SG_ Enable : 0|1@1+ (1,0) [0|1] "" ACT
 SG_ Mode : 1|3@1+ (1,0) [0|7] "" ACT
 SG_ Counter : 4|4@1+ (1,0) [0|15] "" ACT
 SG_ Demand : 8|16@1- (0.5,0) [-100|200] "rpm" ACT
BO_ 802 Feedback: 4 ACT
 SG_ Actual : 0|16@1- (0.5,0) [-100|200] "rpm" CTRL
 SG_ State : 16|3@1+ (1,0) [0|7] "" CTRL
 SG_ Fault : 19|1@1+ (1,0) [0|1] "" CTRL
 SG_ Alive : 20|4@1+ (1,0) [0|15] "" CTRL
 SG_ Temp : 31|8@0+ (1,-40) [-40|100] "degC" CTRL
BO_ 819 LongCounter: 1 ACT
 SG_ Index : 0|8@1+ (1,0) [0|255] "" CTRL
BA_DEF_ BO_ "GenMsgCycleTime" INT 0 10000;
BA_DEF_ BO_ "GenMsgSendType" ENUM "cyclic","event";
BA_ "GenMsgCycleTime" BO_ 801 20;
BA_ "GenMsgCycleTime" BO_ 802 20;
BA_ "GenMsgCycleTime" BO_ 819 20;
BA_ "GenMsgSendType" BO_ 801 0;
BA_ "GenMsgSendType" BO_ 802 0;
BA_ "GenMsgSendType" BO_ 819 0;
VAL_ 802 Fault 0 "Normal" 1 "Error";
VAL_ 802 State 0 "Off" 1 "Starting" 2 "Running";
'''
(out/'Reference.dbc').write_text(dbc,encoding='utf-8')
(out/'Alternate.dbc').write_text(dbc.replace('Actual : 0|16@1- (0.5,0)','Actual : 0|16@1- (2,0)'),encoding='utf-8')
db=cantools.database.load_file(str(out/'Reference.dbc'))
manifest={}
def data(name,values):
    m=db.get_message_by_name(name);return m.frame_id,m.encode(values,strict=False),m.decode(m.encode(values,strict=False),decode_choices=False)
def row(t,channel,rx,name,values):
    id,payload,phys=data(name,values);return dict(t=t,bus=f'CAN{channel+1}',dir='Rx' if rx else 'Tx',id=f'{id:03X}',data=list(payload),decoded=phys)
def raw(t,channel,rx,id,payload,ext=False):
    return dict(t=t,bus=f'CAN{channel+1}',dir='Rx' if rx else 'Tx',id=f'{id:03X}'+('x' if ext else ''),data=list(payload))
def write(name,rows):
    rows=sorted(rows,key=lambda r:r['t'])
    with can.ASCWriter(out/name) as w:
      for r in rows:
        ext=r['id'].endswith('x')
        w.on_message_received(can.Message(timestamp=1000+r['t']/1000,channel=int(r['bus'][3:])-1,is_rx=r['dir']=='Rx',arbitration_id=int(r['id'].rstrip('x'),16),is_extended_id=ext,data=r['data']))
    origin=rows[0]['t'];manifest[name]=[dict(r,t=r['t']-origin) for r in rows]
A=[];B=[raw(0,0,True,0x555,b'\x53')]
for i,t in enumerate(range(0,101,20)):
    d=0 if i<2 else 100
    A.append(row(t,0,False,'Command',dict(Enable=int(i>=2),Mode=1,Counter=(14+i)%16,Demand=d)))
    A.append(row(t+2,0,True,'Feedback',dict(Actual=[0,0,30,100,100,100][i],State=0 if i<2 else 1 if i==2 else 2,Fault=0,Alive=(14+i)%16,Temp=20)))
    B.append(row(t+100,1,False,'Command',dict(Enable=int(i>=2),Mode=1,Counter=i,Demand=d)))
    if i!=3:
      B.append(row(t+102,1,True,'Feedback',dict(Actual=0,State=0 if i<2 else 2,Fault=int(i>=4),Alive=i if i<4 else 3,Temp=120 if i>=4 else 20)))
# Distractors with identical numeric ID but different direction, channel or frame width type.
A += [raw(23,0,False,0x322,b'\x55\x00\x00\x00'),raw(46,0,True,0x322,b'\x99\x00\x00\x00',True),raw(65,2,True,0x322,b'\x22\x00\x00\x00')]
B += [raw(125,1,False,0x322,b'\x55\x00\x00\x00'),raw(146,1,True,0x322,b'\x99\x00\x00\x00',True),raw(155,2,True,0x322,b'\x22\x00\x00\x00')]
write('Reference_Run.asc',A);write('Incident_Run.asc',B)
write('Missing_Run.asc',[raw(t,1,True,0x555,b'\x01') for t in (0,20,40,60,80,100)])
# Actual time reset, preserve by writing directly rather than library writer.
reset='base hex timestamps absolute\n0.000 1 322 Rx d 4 00 00 00 3C\n0.020 1 322 Rx d 4 00 00 10 3C\n0.000 1 322 Rx d 4 00 00 20 3C\n0.020 1 322 Rx d 4 00 00 30 3C\n'
(out/'Reset_Run.asc').write_text(reset,encoding='utf-8')
rule=lambda bus:{'version':1,'rules':[{'id':'state-order','type':'transition','signal':{'bus':bus,'id':'322','dir':'Rx','name':'State'},'domain':'raw','allowed':[[0,1],[1,2]],'maxGapMs':25},{'id':'feedback-temp','type':'range','signal':{'bus':bus,'id':'322','dir':'Rx','name':'Temp'},'domain':'physical','unit':'degC','min':-40,'max':100}]}
for name,bus in [('Reference_Rules.json','CAN1'),('Incident_Rules.json','CAN2')]: (out/name).write_text(json.dumps(rule(bus)),encoding='utf-8')
(out/'Customer_description.md').write_text('Synthetic case only. Feedback apparently remains zero after command. Unverified description.',encoding='utf-8')
with zipfile.ZipFile(out/'Fictional_MultiLog.zip','w',zipfile.ZIP_DEFLATED) as z:
    for n in ['Reference_Run.asc','Incident_Run.asc','Missing_Run.asc','Reset_Run.asc']:z.write(out/n,'captures/'+n)
    for n in ['Reference.dbc','Alternate.dbc']:z.write(out/n,'database/'+n)
    for n in ['Reference_Rules.json','Incident_Rules.json']:z.write(out/n,'rules/'+n)
    z.write(out/'Customer_description.md','notes/Customer_description.md')
# Explicitly test archive path safety and candidate isolation (do not extract to filesystem).
with zipfile.ZipFile(out/'Unsafe.zip','w') as z:z.writestr('../outside.asc','base hex timestamps absolute\n0.000 1 123 Rx d 1 00\n')
# Exact bytes, source line count and payload oracle for true 70 MiB / 320,000-record ASCII.
if '--large' in sys.argv:
    size=70*1024*1024;n=320000;header=b'base hex timestamps absolute\n';width,extra=divmod(size-len(header),n)
    f=out/'Large_Absolute.asc'
    with f.open('wb') as w:
      w.write(header)
      for i in range(n):
        line=f'{i*.02:.6f} 1 333 Rx d 1 {i%256:02X}'.encode('ascii')
        w.write(line.ljust(width+(i<extra)-1)+b'\n')
    assert f.stat().st_size==size
    manifest['large']={'records':n,'bytes':size,'firstMs':0,'lastMs':(n-1)*20,'headerBytes':len(header),'lineCount':n+1}
    # Large non-absolute log: reject by declared format without expensive decode.
    f=out/'Large_Relative.asc'
    with f.open('wb') as w:
        w.write(b'base hex timestamps relative\n');w.write(b'0.020 1 333 Rx d 1 01\n');w.truncate(65*1024*1024)
files=[p for p in out.iterdir() if p.is_file() and p.name!='expected.json']
manifest['sha256']={}
for p in files:
    h=hashlib.sha256()
    with p.open('rb') as f:
        for chunk in iter(lambda:f.read(1024*1024),b''):h.update(chunk)
    manifest['sha256'][p.name]=h.hexdigest()
(out/'expected.json').write_text(json.dumps(manifest,indent=2),encoding='utf-8')
print('Generated independent synthetic V15 package and reference:',[(k,len(v)) for k,v in manifest.items() if isinstance(v,list)])
