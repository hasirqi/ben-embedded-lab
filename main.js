let jp=0,words=[],walker=document.createTreeWalker(document.body,4)
while(walker.nextNode()){let n=walker.currentNode;if(n.data.includes('|'))words.push([n,n.data.split('|')])}
words.forEach(([n,s],i)=>{s.push(homeEN[i]);n.data=s[0]})
lang.onclick=()=>{jp=(jp+1)%3;document.documentElement.lang=['zh','ja','en'][jp];words.forEach(([n,s])=>n.data=s[jp]);lang.textContent=['日本語','English','中文'][jp];update()}
function update(){
let x=+d.value*3.6+20,y=+t.value*.72+20,z=y<x?27:97
dv.value=d.value+'%';tv.value=t.value+' μs'
wave.innerHTML='<path stroke="#294356" d="M20 27H380M20 97H380"/><path stroke="#51e6df" stroke-width="3" fill="none" d="M20 97V27H'+x+'V97H380V27"/><path stroke="#ffc879" stroke-dasharray="4" d="M'+y+' 5V110"/><circle fill="#ffc879" cx="'+y+'" cy="'+z+'" r="6"/><text y="129" x="16" fill="#abc">0</text><text y="129" x="324" fill="#abc">500 μs</text>'
result.textContent=Math.min(+t.value,500-t.value,Math.abs(t.value-d.value*5))<=10?['靠近边沿，读数可能不稳定','エッジ付近・測定値に注意','Near an edge · check settling'][jp]:y<x?['采样点位于导通区','オン区間で測定','Sample in the ON interval'][jp]:['采样点位于关断区','オフ区間で測定','Sample in the OFF interval'][jp]}
d.oninput=t.oninput=update;reset.onclick=()=>{d.value=75;t.value=300;update()};update()
function draw(){
let c=car.getContext('2d'),w=car.width=car.clientWidth*2,h=car.height=car.clientHeight*2,k=Math.min(w/850,h/480)
c.translate(w/2,h/2);c.scale(k,k);c.translate(-425,-240)
function pt(x,y,z){return [145+x+.73*y,356-.235*x+.42*y-z]}
function line(a,color='#328fa9',b=1,fill){c.beginPath();for(let p of a)c.lineTo(...p);if(fill){c.fillStyle=fill;c.fill()}c.strokeStyle=color;c.lineWidth=b;c.stroke()}
let seq=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n))
for(let i=-25;i<26;i++){line([pt(-500,i*40,0),pt(1200,i*40,0)],'#24617a44');line([pt(i*40,-800,0),pt(i*40,800,0)],'#24617a44')}
let blue='#51e6ef',aqua='#8bfff9',dark='#071827'
function wheel(x,y){
let ring=(r,u=0)=>seq(72,t=>pt(x+r*Math.cos(t*6.283),y+u,58+r*Math.sin(t*6.283)))
for(let u=-30;u<=0;u+=5)line(ring(58,u),'#31819a',1,dark)
for(let r of [56,51,43,40,36,12,8])line(ring(r),r==40?blue:'#327c99',1.4)
for(let i=0;i<14;i++){let t=i*.449;line([pt(x+11*Math.cos(t),y,58+11*Math.sin(t)),pt(x+38*Math.cos(t+.25),y,58+38*Math.sin(t+.25))],blue,2)}}
wheel(122,-88);wheel(503,-88)
let profile=[[0,66],[27,97],[71,112],[183,128],[294,195],[340,204],[405,202],[460,190],[559,139],[607,127],[625,100]]
function roof(x){let i=profile.findIndex(p=>p[0]>=x)||1,A=profile[i-1],B=profile[i];return A[1]+(B[1]-A[1])*(x-A[0])/(B[0]-A[0])}
function body(x,v){let m=Math.abs(v),q=roof(x),r=Math.max(0,q-122);return pt(x+24*m**4*(1-x/312),v*(119-r*.32-14*Math.exp(-x/50)),q-12*m**3)}
for(let i=-20;i<20;i++){let v=i/20;line([...seq(100,t=>body(t*625,v)),...seq(100,t=>body(625-t*625,v+.05))],'#2e99b9',.7,'#092235')}
for(let i=0;i<=80;i++)line(seq(40,t=>body(i*625/80,t*2-1)),i%10?'#308ea8':'#54dbee',.8)
for(let x of [183,294,405,559])line(seq(40,t=>body(x,t*2-1)),blue,2)
let side=(x,t)=>{let p=body(x,1),q=pt(24+x*.923,119,29+Math.max(...[122,503].map(u=>Math.sqrt(Math.max(0,71**2-(24+x*.923-u)**2)))));return [p[0]*(1-t)+q[0]*t,p[1]*(1-t)+q[1]*t]}
line([...seq(100,t=>side(t*625,0)),...seq(100,t=>side(625-t*625,1))],blue,2,'#092135')
for(let i=0;i<70;i++)line([side(i*9,0),side(i*9,1)],'#257690',.8)
for(let i=1;i<=12;i++)line(seq(120,t=>side(625*t,i/12)),'#2c8ca8',.8)
line([body(195,1),body(300,1),body(395,1),body(451,1),body(545,1),pt(205,118,114)],blue,2,'#061a2bdd')
for(let x of [368,382,464])line([body(x,1),pt(x-8,118,117)],blue,1.6)
for(let x of [210,375])line([pt(x,118,115),side(x,1)],blue)
line([pt(193,121,34),pt(435,121,34)],aqua,3)
function front(v,t){let p=body(0,v),q=pt(19*v**4-3,v*112,24);return[p[0]*(1-t)+q[0]*t,p[1]*(1-t)+q[1]*t]}
line([...seq(40,t=>front(t*2-1,0)),...seq(40,t=>front(1-t*2,1))],blue,2,dark)
for(let i=1;i<=8;i++)line(seq(40,t=>front(t*2-1,i/8)),'#31849b')
for(let i=-20;i<=20;i++)line([front(i/20,0),front(i/20,1)],'#307692')
wheel(122,123);wheel(503,123)
c.shadowBlur=16;c.shadowColor=blue
for(let s of [-1,1])line([body(13,.35*s),body(17,.83*s),body(65,s)],aqua,5)
line(seq(50,t=>body(10,t*2-1)),blue,1.6)
line([body(578,1),body(622,1)],'#ff8276',4)
}
window.onresize=draw;draw()
const initial=['zh','ja','en'].indexOf(new URLSearchParams(location.search).get('lang'))
for(let i=0;i<initial;i++)lang.click()
