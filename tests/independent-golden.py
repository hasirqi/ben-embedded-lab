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
