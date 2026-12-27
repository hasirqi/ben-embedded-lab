// OOXML inline strings keep evidence IDs and formula-like text literal.
function archive(files){
 const enc=new TextEncoder(),data=[],dir=[]
 let offset=0,size=0
 function pack(...args){return new Uint8Array(args.flatMap(([x,n])=>Array.from({length:n},(_,i)=>x>>>(8*i)&255)))}
 const H=x=>[x,2],I=x=>[x,4]
 for(const [path,text] of Object.entries(files)){
 let name=enc.encode(path),b=enc.encode(text),crc=-1
 for(let v of b){crc^=v;for(let i=0;i<8;i++)crc=crc&1?(crc>>>1)^0xedb88320:crc>>>1}
 let common=[H(20),H(0),H(0),H(0),H(33),I(~crc),I(b.length),I(b.length),H(name.length),H(0)]
 let h=pack(I(0x04034b50),...common),c=pack(I(0x02014b50),H(20),...common,H(0),H(0),H(0),I(0),I(offset))
 data.push(h,name,b);dir.push(c,name);size+=c.length+name.length;offset+=h.length+name.length+b.length
 }
 return new Blob([...data,...dir,pack(I(0x06054b50),H(0),H(0),H(dir.length/2),H(dir.length/2),I(size),I(offset),H(0))],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
}
function workbook(tabs,options={}){
let ns='http://schemas.openxmlformats.org/',rel=ns+'officeDocument/2006/relationships',sheet=ns+'spreadsheetml/2006/main',type='application/vnd.openxmlformats-officedocument.spreadsheetml.',files={}
let relationships=a=>'<Relationships xmlns="'+ns+'package/2006/relationships">'+a.map(([t,p],i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+rel+'/'+t+'" Target="'+p+'"/>').join('')+'</Relationships>'
files['_rels/.rels']=relationships([['officeDocument','xl/workbook.xml']])
files['[Content_Types].xml']='<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+[['workbook','sheet.main'],['styles','styles'],...tabs.map((_,i)=>['worksheets/sheet'+(i+1),'worksheet'])].map(([p,t])=>'<Override PartName="/xl/'+p+'.xml" ContentType="'+type+t+'+xml"/>').join('')+'</Types>'
files['xl/workbook.xml']='<workbook xmlns="'+sheet+'" xmlns:r="'+rel+'"><sheets>'+tabs.map(([name],i)=>'<sheet name="'+name+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>'
files['xl/_rels/workbook.xml.rels']=relationships([...tabs.map((_,i)=>['worksheet','worksheets/sheet'+(i+1)+'.xml']),['styles','styles.xml']])
files['xl/styles.xml']='<styleSheet xmlns="'+sheet+'"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF12465A"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2">'+[0,1].map(i=>'<xf fontId="'+i+'" fillId="'+2*i+'" borderId="0" numFmtId="0" xfId="0" applyAlignment="1" applyFill="1" applyFont="1"><alignment vertical="center" wrapText="1"/></xf>').join('')+'</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>'
tabs.forEach(([name,rows],i)=>{
 let widths=options.numeric?rows[0].map((_,j)=>j===0?14:Math.min(35,Math.max(14,String(rows[0][j]).length+3))):i?[18,64,22,32,42,20,18,38,19]:[28,60,24,24]
 const cell=j=>{let name='';for(j++;j;j=Math.floor((j-1)/26))name=String.fromCharCode(65+(j-1)%26)+name;return name}
 files['xl/worksheets/sheet'+(i+1)+'.xml']='<worksheet xmlns="'+sheet+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols>'+widths.map((w,j)=>'<col min="'+(j+1)+'" max="'+(j+1)+'" width="'+w+'" customWidth="1"/>').join('')+'</cols><sheetData>'+rows.map((row,k)=>'<row r="'+(k+1)+'" ht="'+(options.numeric?(k?32:44):(k?76:40))+'" customHeight="1">'+row.map((x,j)=>options.numeric&&typeof x==='number'&&Number.isFinite(x)?'<c r="'+cell(j)+(k+1)+'" s="0"><v>'+x+'</v></c>':'<c r="'+cell(j)+(k+1)+'" t="inlineStr" s="'+(k?0:1)+'"><is><t xml:space="preserve">'+esc(x).replace(/[\x00-\x08\x0b-\x1f]/g,'')+'</t></is></c>').join('')+'</row>').join('')+'</sheetData>'+(options.numeric?'<autoFilter ref="A1:'+cell(widths.length-1)+rows.length+'"/>':i?'<autoFilter ref="A1:I'+rows.length+'"/>':'')+'<pageSetup orientation="landscape" fitToWidth="1"/></worksheet>'
})
return archive(files)
}
function report(fmt){
const title=['ID','检查项|確認項目|Check','判定|判定|Verdict',...fields,'待跟进|要確認|Follow-up'].map(tr),metaRows=meta.map((m,i)=>[tr(m),run()['m'+i]||'']),tabs=stages.map(i=>['SWE.'+(i+1),[title,...rows(i).map(r=>{let x=record(r);return [r.id,r.v,tr(statusList[x.s||0]),...fields.map((_,k)=>x[k]||''),valid(r)?'—':tr('是|要|Yes')]})]])
const note=tr('项目自查 · 不代表正式能力评级|自己点検・正式評定ではありません|Project review only · no capability rating')
if(fmt==='excel'){
 let a=document.createElement('a');a.href=URL.createObjectURL(workbook([['Summary',[['PAM 4.0',note],...metaRows,['SWE',title[1],title[8],'Total'],...stages.map(i=>['SWE.'+(i+1),D(i)[0],rows(i).filter(r=>!valid(r)).length,rows(i).length])]],...tabs]));a.download='SWE-review-'+(db.run+1)+'.xlsx';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}else{
 el('paper')?.remove();let paper=document.createElement('div');paper.id='paper'
 paper.innerHTML=tabs.map(([s,rs],i)=>'<article><h2>'+s+' · '+D(i)[0]+'</h2>'+metaRows.map(r=>r.map(esc).join(' ')).join(' · ')+'<table><thead><tr>'+title.map(c=>'<th>'+esc(c)+'</th>').join('')+'</tr></thead><tbody>'+rs.slice(1).map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+note+'</article>').join('')
 document.body.append(paper);document.body.classList.add('printing');window.print()
}}
window.addEventListener('afterprint',()=>{document.body.classList.remove('printing');el('paper')?.remove()})
