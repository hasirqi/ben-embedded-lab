"""Generate fictional CAN log fixtures using independent python-can/cantools.
Run: PYTHONPATH=<deps> python tests/independent-golden.py /tmp/ben-golden
Requires python-can==4.6.1, cantools==40.7.1, ldfparser==0.26.0, vblf==0.3.1.
"""
import json, sys
from pathlib import Path
import can, cantools
from can.io.trc import TRCFileVersion
out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
messages = []
for i, (addr, ext, channel, rx, data, fd, remote, error) in enumerate([
    (0x123,False,0,True,[0x40,0],False,False,False),
    (0x123,True,0,False,[0x50,0],False,False,False),
    (0x18fef123,True,1,True,[0x80,1],False,False,False),
    (0x123,False,0,True,[],False,True,False),
    (0,False,1,True,[],False,False,True),
    (0x456,False,1,False,list(range(12)),True,False,False),
    (0x456,False,0,True,list(range(64)),True,False,False),
    (0x123,False,0,True,[0x00,1],False,False,False),
]):
    messages.append(can.Message(timestamp=1700000000+i*.02,arbitration_id=addr,is_extended_id=ext,channel=channel,is_rx=rx,data=data,is_fd=fd,is_remote_frame=remote,is_error_frame=error,dlc=2 if remote else len(data),bitrate_switch=fd))
manifest = {}
for name, Writer, Reader, opts in [
    ('independent.asc',can.ASCWriter,can.ASCReader,{}),
    ('independent-blf-0.blf',can.BLFWriter,can.BLFReader,{'compression_level':0,'max_container_size':85}),
    ('independent-blf-6.blf',can.BLFWriter,can.BLFReader,{'compression_level':6,'max_container_size':85}),
    ('independent-1.trc',can.TRCWriter,can.TRCReader,{}),
    ('independent-21.trc',can.TRCWriter,can.TRCReader,{}),
]:
    p=out/name
    with Writer(p,**opts) as writer:
        if name=='independent-1.trc':writer.file_version=TRCFileVersion.V1_0
        for m in messages:
            if name.endswith('.trc') and (m.is_error_frame or m.is_remote_frame or m.is_fd):continue
            writer.on_message_received(m)
    with Reader(p) as reader: rows=list(reader)
    if not rows:raise AssertionError(name)
    t0=rows[0].timestamp
    manifest[name]=[{'t':round((m.timestamp-t0)*1000,3),'id':None if m.is_error_frame else f'{m.arbitration_id:03X}'+('x' if m.is_extended_id else ''),'type':'ERROR' if m.is_error_frame else 'RTR' if m.is_remote_frame else 'FD' if m.is_fd else 'DATA','dir':None if m.is_error_frame or name=='independent-1.trc' else 'Rx' if m.is_rx else 'Tx','channel':None if name=='independent-1.trc' else m.channel,'data':None if m.is_error_frame or m.is_remote_frame else list(m.data),'bytes':None if m.is_error_frame else m.dlc} for m in rows]
    print(name,len(rows), 'channels', [m.channel for m in rows])
# Independent decoding of exactly the fictional incident DBC.
dbc=Path(__file__).parent/'fixtures/incident/Fictional_Incident.dbc'
db=cantools.database.load_file(dbc)
manifest['dbc'] = [dict(id=m.frame_id,cycle=m.cycle_time,rows=[{'data':list(d),'decoded':m.decode(bytes(d),decode_choices=False)} for d in [[0x40,0],[0x00,1],[0xff,0]]]) for m in db.messages if m.frame_id==0x123]
(out/'expected.json').write_text(json.dumps(manifest,indent=2))
# LDF grammar and schedule from ldfparser; same 10/30 slot pattern.
import re, ldfparser
ldf=Path(__file__).parent/'fixtures/Fictional_LIN.ldf'
text=re.sub(r'^ Partial .*\n','',ldf.read_text(),flags=re.M)
text+='\nNode_attributes { B { LIN_protocol = "2.0"; configured_NAD = 0x01; product_id = 0x1234, 0x5678, 0x01; response_error = Fault; P2_min = 50 ms; ST_min = 0 ms; N_As_timeout = 1000 ms; N_Cr_timeout = 1000 ms; configurable_frames { Status = 0x0001; } } }\n'
p=out/'independent.ldf';p.write_text(text)
ldf=ldfparser.parse_ldf_to_dict(str(p))
manifest['ldf']=[{'name':s['name'],'slots':[{'name':e['command']['frame'],'delay':round(e['delay']*1000,6)} for e in s['schedule']]} for s in ldf['schedule_tables']]
# Independent LIN writer/reader (not CANoe), types 11 and 57.
from vblf.writer import BlfWriter
from vblf.reader import BlfReader
from vblf.lin import LinMessage, LinMessage2, LinBusEvent, LinSynchFieldEvent, LinMessageDescriptor, LinDatabyteTimestampEvent
from vblf.general import ObjectHeader
from vblf.constants import ObjType, ObjFlags, Compression
p=out/'independent-lin.blf'
with BlfWriter(p,compression_level=Compression.NONE) as w:
    header=ObjectHeader.new(ObjectHeader.SIZE+LinMessage._FORMAT.size,ObjType.LIN_MESSAGE,ObjFlags.TIME_ONE_NANS,0,0)
    w.write(LinMessage(header,1,0x12,2,b'\x12\x34'+bytes(6),0,0,0,0,0,0,bytes(5)))
    header=ObjectHeader.new(LinMessage2._V3_SIZE,ObjType.LIN_MESSAGE2,ObjFlags.TIME_ONE_NANS,3,10000000)
    le=LinDatabyteTimestampEvent(LinMessageDescriptor(LinSynchFieldEvent(LinBusEvent(0,19200,2,bytes(2)),0,0),0,0,0,0x24,3,1),tuple([0]*9))
    w.write(LinMessage2(header,le,b'\x56\x78\x9a'+bytes(5),0,1,0,0,0,0,0,0,bytes(3),19200,19200.,0,0))
with BlfReader(p) as r:
    rows=list(r)
    print('independent LIN:',[type(m).__name__ for m in rows])
    manifest[p.name]=[]
    for m in rows:
        if isinstance(m,LinMessage):channel,id,dlc=m.channel,m.id,m.dlc
        else:
            d=m.lin_timestamp_event.lin_msg_descr_event;channel,id,dlc=d.lin_synch_field_event.lin_bus_event.channel,d.id,d.dlc
        manifest[p.name].append({'t':m.header.object_time_stamp/1e6,'id':f'{id:02X}','channel':channel,'bus':'LIN','type':'DATA','dir':None,'data':list(m.data[:dlc]),'bytes':dlc})
(out/'expected.json').write_text(json.dumps(manifest,indent=2))
# vblf 0.3.1 uses a different outer container framing from python-can;
# preserve its independently serialized LIN bodies in python-can standard containers.
# Both are deliberately synthetic, not vendor-supplied golden captures.
for mode in (0,6):
    name=f'independent-lin-standard-{mode}.blf'
    with can.BLFWriter(out/name,compression_level=mode,max_container_size=128) as w:
        for m in rows:
            w._add_object(int(m.header.base.object_type),m.pack()[ObjectHeader.SIZE:],1700000000+m.header.object_time_stamp/1e9)
    manifest[name]=manifest['independent-lin.blf']
# The vblf-native outer container conflict is a separate known incompatibility.
manifest.pop('independent-lin.blf')
(out/'expected.json').write_text(json.dumps(manifest,indent=2))
# FD64 object format 101 and deliberately inconsistent length, from independent
# vblf body serializer + python-can container serializer.
from vblf.can import CanFdMessage64
from vblf.constants import CanFdFlags
name='independent-fd64.blf'
p=out/name
with can.BLFWriter(p,compression_level=6) as w:
    for i,(dlc,valid,flags,payload) in enumerate([(9,12,0x3000,bytes(range(12))),(9,8,0x1000,bytes(range(8))),(2,2,0,bytes([1,2]))]):
        h=ObjectHeader.new(ObjectHeader.SIZE+CanFdMessage64._FORMAT.size+len(payload),ObjType.CAN_FD_MESSAGE_64,ObjFlags.TIME_ONE_NANS,0,i*20000000)
        m=CanFdMessage64(h,1,dlc,valid,0,0x456,0,CanFdFlags(flags),0,0,0,0,0,0,0,0,payload,0,0)
        w._add_object(int(h.base.object_type),m.pack()[ObjectHeader.SIZE:],1700000000+i*.02)
with can.BLFReader(p) as r:
    rows=list(r)
manifest[name]=[{'t':round((m.timestamp-rows[0].timestamp)*1000,3),'channel':m.channel,'id':f'{m.arbitration_id:03X}','type':'FD' if m.is_fd else 'DATA','dir':'Rx' if m.is_rx else 'Tx','data':list(m.data),'bytes':m.dlc,'quality':'DLC_MISMATCH' if m.dlc!=len(m.data) else ''} for m in rows]
(out/'expected.json').write_text(json.dumps(manifest,indent=2))
# CAN error objects: independent vblf serializer, preserving raw evidence and
# payload in standard BLF containers (python-can). LIN error structures below
# use the documented field order from vector_blf 3512fc2ddca43248c95b773905d9c3ba46bc6570,
# not the JavaScript parser offsets. Synthetic reference, not Vector vendor validation.
import struct
from vblf.can import CanErrorFrame, CanErrorFrameExt, CanFdErrorFrame64, CanMessage2
def head(cls, typ, n=0):
    return ObjectHeader.new(ObjectHeader.SIZE+cls._FORMAT.size+n,typ,ObjFlags.TIME_ONE_NANS,0,0)
errrows=[
    CanErrorFrame(head(CanErrorFrame,ObjType.CAN_ERROR),2,0,0),
    CanErrorFrameExt(head(CanErrorFrameExt,ObjType.CAN_ERROR_EXT),3,0,0,0x91,7,3,0,5000,0x456,0,0,b'\xA1\xB2\xC3'+bytes(5)),
    CanFdErrorFrame64(head(CanFdErrorFrame64,ObjType.CAN_FD_ERROR_64,12),4,9,12,0x92,0,0,0,0,0,0x123,0,0,0,0,0,0,7,0,bytes(range(12)),0,0),
]
# Build a legacy CAN_MESSAGE2 as well.
normal2=CanMessage2(head(CanMessage2,ObjType.CAN_MESSAGE2),1,0,2,0x123,b'\x12\x34'+bytes(6),0,0,0,0)
name='independent-errors.blf'; expected=[]
with can.BLFWriter(out/name,compression_level=6) as w:
    for i,m in enumerate([normal2]+errrows):
        body=m.pack()[ObjectHeader.SIZE:]; typ=int(m.header.base.object_type)
        w._add_object(typ,body,1700000000+i*.02)
        if i==0:expected.append({'t':0,'id':'123','dir':'Rx','channel':0,'type':'DATA','data':[0x12,0x34],'bytes':2})
        else:
            data=[] if i==1 else [0xa1,0xb2,0xc3] if i==2 else list(range(12))
            expected.append({'t':i*20,'id':'-','dir':'','channel':i,'type':'ERROR','data':data,'bytes':len(data),'rawBody':body.hex(' ').upper(),'err':f'CAN ERROR {typ}'})
manifest[name]=expected
# LIN error layout bodies are independently assembled from named data structures.
# Old LIN: channel, frame id, DLC, FSM state, times; newer LIN:
# LinBusEvent + SynchFieldEvent + MessageDescriptor + DatabyteTimestampEvent.
def legacy_header(ch,id,dlc):return struct.pack('<HBBBBBB',ch,id,dlc,1,2,3,4)
def sync(ch):return struct.pack('<QIH2sQQ',0,19200,ch,bytes(2),0,0)
def descr(ch,id,dlc):return sync(ch)+struct.pack('<HHBBBB',1,2,3,id,dlc,1)
def stamps(ch,id,dlc):return descr(ch,id,dlc)+struct.pack('<9Q',*([0]*9))
data=b'\x91\x92'+bytes(6)
legacy_data=lambda ch,id,dlc,dr:struct.pack('<HBB8sBBBBHB5s',ch,id,dlc,data,1,2,3,4,0x82,dr,bytes(5))
lin=[
 (11,legacy_data(1,0x12,2,0),1,'12','Rx','DATA',[0x91,0x92],''),
 (11,legacy_data(1,0x12,2,2),1,'12','TxRequest','REQUEST',[0x91,0x92],''),
 (12,legacy_data(2,0x24,2,1),2,'24','Tx','ERROR',[0x91,0x92],''),
 (14,legacy_header(3,0x13,2)+struct.pack('<BBBBI',2,0x8A,1,0,0),3,'13','','ERROR',[],''),
 (15,legacy_header(4,0x14,2),4,'14','','ERROR',[],''),
 (16,struct.pack('<HBBI',5,1,2,3),5,'-','','ERROR',[],''),
 (18,struct.pack('<HH4HI',6,0,1,2,3,4,0),6,'-','','ERROR',[],''),
 (57,stamps(7,0x17,2)+struct.pack('<8sHBBBBBBB3s',data,0x82,1,0,0,0,0,0,0,bytes(3)),7,'17','Tx','DATA',[0x91,0x92],''),
 (58,descr(8,0x18,2)+struct.pack('<QBBBBI',0,0,1,2,0,0),8,'18','','ERROR',[],''),
 (59,sync(9)+struct.pack('<4H',1,2,3,4),9,'-','','ERROR',[],''),
 (60,stamps(10,0x19,2)+struct.pack('<8sHBBBBH',data,0x82,0,1,2,0,0),10,'19','Rx','ERROR',[0x91,0x92],''),
 (61,stamps(11,0x20,2)+struct.pack('<8sBBBBBBBB',data,1,2,1,0x92,1,0,0,1),11,'20','','ERROR',[],''),
]
name='independent-lin-errors.blf';expected=[]
with can.BLFWriter(out/name,compression_level=0) as w:
    for i,(typ,body,ch,id,dr,k,data,q) in enumerate(lin):
        w._add_object(typ,body,1700000000+i*.01)
        row={'t':i*10,'bus':'LIN','channel':ch,'id':id,'dir':dr,'type':k,'data':data,'bytes':len(data),'quality':q}
        if k=='ERROR':row['rawBody']=body.hex(' ').upper()
        expected.append(row)
manifest[name]=expected
# Cross-reader TRC 1.1, 1.3, 2.0 and 2.1 FD (the independent reader
# does not implement 1.2; retain explicit spec-based 1.2 regression).
for name,header,lines in [
 ('independent-11.trc',';$FILEVERSION=1.1\n;$STARTTIME=45245.0\n',['1) 0.000 Rx 0123 2 01 02','2) 20.000 Tx 00000123 1 03']),
 ('independent-13.trc',';$FILEVERSION=1.3\n;$STARTTIME=45245.0\n',['1) 0.000 1 Rx 0123 - 2 01 02','2) 20.000 2 Tx 00000123 - 1 03']),
 ('independent-20.trc',';$FILEVERSION=2.0\n;$STARTTIME=45245.0\n;$COLUMNS=N,O,T,I,d,L,D\n',['1 0.000 DT 0123 Rx 2 01 02','2 20.000 DT 00000123 Tx 1 03']),
 ('independent-21fd.trc',';$FILEVERSION=2.1\n;$STARTTIME=45245.0\n;$COLUMNS=N,O,T,B,I,d,R,L,D\n',['1 0.000 DT 1 0123 Rx - 2 01 02','2 20.000 FD 2 0456 Tx - 9 '+' '.join(f'{i:02X}' for i in range(12))]),
]:
    p=out/name;p.write_text(header+'\n'.join(lines)+'\n')
    with can.TRCReader(p) as r:rows=list(r)
    assert len(rows)==2,(name,rows)
    manifest[name]=[{'t':round((m.timestamp-rows[0].timestamp)*1000,3),'channel':m.channel,'id':f'{m.arbitration_id:03X}'+('x' if m.is_extended_id else ''),'type':'FD' if m.is_fd else 'DATA','dir':'Rx' if m.is_rx else 'Tx','data':list(m.data),'bytes':len(m.data)} for m in rows]
(out/'expected.json').write_text(json.dumps(manifest,indent=2))
# Complete fictional LIN schedule: Normal 10/30 alternating, then Slow 80 ms.
# One known missing Cmd slot and explicit CRC error before the next Cmd.
name='independent-lin-switch.blf';rows=[]
for t,id in [(0,0x12),(10,0x12),(20,0x24),(40,0x12),(50,0x12),(60,0x24),(80,0x12),(100,0x24),(120,0x12),(130,0x12),(140,0x24),(160,0x12),(170,0x12),(180,0x24),(200,0x12),(240,0x24),(280,0x12),(320,0x24),(360,0x12)]:
    body=struct.pack('<HBB8sBBBBHB5s',1,id,1,bytes([0])+bytes(7),1,2,3,4,0,0,bytes(5)); rows.append((t,11,body,id))
body=struct.pack('<HBB8sBBBBHB5s',1,0x12,1,bytes(8),1,2,3,4,0,0,bytes(5));rows.append((90,12,body,0x12));rows.sort()
with can.BLFWriter(out/name,compression_level=6) as w:
    for t,z,body,id in rows:w._add_object(z,body,1700000000+t/1000)
manifest[name]=[{'t':t,'bus':'LIN','channel':1,'id':f'{id:02X}','type':'ERROR' if z==12 else 'DATA','dir':'Rx','bytes':1,'data':[0]} for t,z,_,id in rows]
(out/'expected.json').write_text(json.dumps(manifest,indent=2))
