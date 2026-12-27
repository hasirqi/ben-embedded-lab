"""V14 independent reviewer fixtures: entirely fictional, serialized by cantools/python-can.
No engine implementation assumptions. Outputs a set of ASC captures and exact reference rows."""
from pathlib import Path
import sys,json
import can,cantools
out=Path(sys.argv[1] if len(sys.argv)>1 else 'v14-audit/golden');out.mkdir(parents=True,exist_ok=True)
dbc='''VERSION ""
NS_ :
BS_:
BU_: MAIN ACT
BO_ 801 Command: 3 MAIN
 SG_ Enable : 0|1@1+ (1,0) [0|1] "" ACT
 SG_ Mode : 1|3@1+ (1,0) [0|7] "" ACT
 SG_ Counter : 4|4@1+ (1,0) [0|15] "" ACT
 SG_ Demand : 8|16@1- (0.5,0) [-100|200] "rpm" ACT
BO_ 802 Feedback: 5 ACT
 SG_ Actual : 0|16@1- (0.5,0) [-100|200] "rpm" MAIN
 SG_ State : 16|3@1+ (1,0) [0|7] "" MAIN
 SG_ Fault : 19|1@1+ (1,0) [0|1] "" MAIN
 SG_ Alive : 20|4@1+ (1,0) [0|15] "" MAIN
 SG_ Temp : 31|8@0+ (1,-40) [-40|100] "degC" MAIN
 SG_ Current : 39|8@0- (0.25,0) [-20|20] "A" MAIN
BO_ 803 Muxed: 3 ACT
 SG_ Selector M : 0|8@1+ (1,0) [0|2] "" MAIN
 SG_ MotorCurrent m1 : 8|16@1- (0.1,0) [-20|20] "A" MAIN
 SG_ Pressure m2 : 8|16@1+ (0.1,0) [0|100] "kPa" MAIN
BA_DEF_ BO_ "GenMsgCycleTime" INT 0 10000;
BA_DEF_ BO_ "GenMsgSendType" ENUM "cyclic","event";
BA_ "GenMsgCycleTime" BO_ 801 20;
BA_ "GenMsgCycleTime" BO_ 802 20;
BA_ "GenMsgCycleTime" BO_ 803 0;
BA_ "GenMsgSendType" BO_ 801 0;
BA_ "GenMsgSendType" BO_ 802 0;
BA_ "GenMsgSendType" BO_ 803 1;
VAL_ 801 Mode 0 "Standby" 1 "Run" 2 "Service";
VAL_ 802 State 0 "Off" 1 "Starting" 2 "Running" 3 "Stopped" 4 "Unexpected";
VAL_ 802 Fault 0 "Normal" 1 "Error";
'''
p=out/'ReviewControl.dbc';p.write_text(dbc,encoding='utf-8')
db=cantools.database.load_file(str(p));manifest={}
def command(enable,target,mode=1,counter=0):return dict(Enable=enable,Mode=mode,Counter=counter,Demand=target)
def feedback(actual,state=2,fault=0,alive=0,temp=20,current=-2):return dict(Actual=actual,State=state,Fault=fault,Alive=alive,Temp=temp,Current=current)
def item(t,name,values,ch=0,rx=True):return (t,name,values,ch,rx)
def write(name,rows,sort=True):
    if sort:rows=sorted(rows,key=lambda r:r[0])
    p=out/(name+'.asc');manifest[name]=[]
    with can.ASCWriter(p) as w:
      for t,msg_name,values,ch,rx in rows:
        if msg_name=='ERROR':
          m=can.Message(timestamp=1000+t/1000,channel=ch,is_error_frame=True,arbitration_id=0,is_extended_id=False)
          ref={'t':t-rows[0][0],'bus':'CAN'+str(ch+1),'error':True}
        else:
          mdef=db.get_message_by_name(msg_name);payload=mdef.encode(values,strict=False)
          m=can.Message(timestamp=1000+t/1000,channel=ch,is_rx=rx,arbitration_id=mdef.frame_id,is_extended_id=False,data=payload)
          ref={'t':t-rows[0][0],'bus':'CAN'+str(ch+1),'dir':'Rx' if rx else 'Tx','id':f'{mdef.frame_id:03X}','data':list(payload),'decoded':mdef.decode(payload,decode_choices=False)}
        w.on_message_received(m);manifest[name].append(ref)
# 20ms cyclic base; initially off. Demand 100 at t=100.
# Healthy: target achieved 140, transition Off→Starting→Running; counter wraps.
normal=[]
for i,t in enumerate(range(0,241,20)):
    target=0 if t<100 else 100;actual=0 if t<140 else 100;state=0 if t<100 else 1 if t<140 else 2
    normal += [item(t,'Command',command(int(t>=100),target,counter=(14+i)%16),rx=False),item(t+2,'Feedback',feedback(actual,state,alive=(14+i)%16))]
write('Normal',normal)
# Actual stuck at 0, state illegally jumps Off→Running; first explicit fault and range at 182ms;
# independent bus error at 135ms is a candidate clue, never proven cause.
fault=[]
for i,t in enumerate(range(0,241,20)):
    target=0 if t<100 else 100;state=0 if t<100 else 2
    alive=(14+i)%16 if t<180 else (14+8)%16
    fault += [item(t,'Command',command(int(t>=100),target,counter=(14+i)%16),rx=False),item(t+2,'Feedback',feedback(0,state,int(t>=180),alive,120 if t>=180 else 20,-2))]
fault.append(item(135,'ERROR',{}))
write('Fault',fault)
write('FaultNoError',[x for x in fault if x[1]!='ERROR'])
# No feedback past last deadline; capture ends before response deadline.
write('Truncated',[x for x in normal if x[0]<=122])
# Command superseded at 120ms, not a reason to restart unchanged command.
sup=[]
for i,t in enumerate(range(0,221,20)):
    target=0 if t<100 else 100 if t<120 else 60
    sup += [item(t,'Command',command(int(t>=100),target,counter=i%16),rx=False),item(t+2,'Feedback',feedback(0 if t<160 else 60,0 if t<100 else 1 if t<160 else 2,alive=i%16))]
write('Superseded',sup)
write('MissingFeedback',[x for x in normal if x[1]!='Feedback' or x[0]<=102])
# No command observations after trigger; cannot assert that the command persisted if maxGap is exceeded.
write('MissingCommand',[x for x in fault if x[1]!='ERROR' and (x[1]!='Command' or x[0]<=100)])
# Initial capture has the command already active and response already matched; no trigger witness.
write('InitialActive',[x for x in normal if x[0]>=160])
# Response is already at target prior to newly observed command; cannot assert causality.
pre=[]
for i,t in enumerate(range(0,181,20)):
    pre += [item(t,'Command',command(int(t>=100),0 if t<100 else 100,counter=i%16),rx=False),item(t+2,'Feedback',feedback(100,0 if t<100 else 2,alive=i%16))]
write('PreexistingResponse',pre)
# Timestamp tie: feedback within logger resolution cannot prove command-response ordering.
tie=[]
for i,t in enumerate(range(0,181,20)):
    tie += [item(t,'Command',command(int(t>=100),0 if t<100 else 100,counter=i%16),rx=False),item(t if t==100 else t+2,'Feedback',feedback(100 if t>=100 else 0,0 if t<100 else 2,alive=i%16))]
write('TiedResponse',tie)
# Out-of-order manually introduced at text layer (python-can writer clamps).
write('MultipleDirections',normal+[item(101,'Command',command(1,150,counter=0),rx=True),item(161,'Feedback',feedback(0),ch=1)])
write('Muxed',[item(0,'Muxed',{'Selector':1,'MotorCurrent':-7}),item(20,'Muxed',{'Selector':2,'Pressure':70}),item(40,'Muxed',{'Selector':1,'MotorCurrent':-7})])
# Sparse counter observations: actual one or more missing frames not a counter violation by itself.
write('Decimal',[item(0,'Muxed',{'Selector':1,'MotorCurrent':0.3}),item(20,'Muxed',{'Selector':1,'MotorCurrent':-0.3})])
write('Sparse',[item(t,'Feedback',feedback(0,0,alive=a)) for t,a in [(0,14),(20,15),(80,2),(100,3),(120,4)]])
(out/'expected.json').write_text(json.dumps(manifest,indent=2),encoding='utf-8')
print('Independent ASC logs:',[(n,len(v)) for n,v in manifest.items()])
