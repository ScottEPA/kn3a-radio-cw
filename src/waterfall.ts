// SPDX-License-Identifier: MPL-2.0
// Pack compact groups without shrinking text or covering the frequency axis.
export function rows(width:number,height:number,config:any){
 const groups:{name:string,w:number}[]=[]
 if(config.swap&&width>=228)groups.push({name:'fine',w:width>=302?302:228})
 else if(config.spanButtons!==false&&width>=294)groups.push({name:'span',w:294})
 if(config.refButtons!==false&&!config.scope&&width>=170)groups.push({name:'ref',w:170})
 if(config.wfButtons!==false&&!['spectrum','pan'].includes(config.display)&&width>=158)groups.push({name:'wf',w:158})
 const lines:{name:string,w:number}[][]=[]
 const used=(line:typeof groups)=>line.reduce((n,g)=>n+g.w+12,-12)
 for(const g of groups){
  const line=lines.at(-1)
  if(line&&used(line)+12+g.w<=width)line.push(g)
  else if(height>=128+28*lines.length)lines.push([g])
 }
 return lines.flatMap((line,i)=>{
  const ref=line.find(g=>g.name==='ref'),span=line.find(g=>g.name==='span')
  if(ref&&config.refSlider!==false&&used(line)+160<=width)ref.w+=160
  if(span&&used(line)+143<=width)span.w+=143
  let x=Math.floor((width-used(line))/2)
  return line.map(g=>{const group={...g,x,y:28*i};x+=g.w+12;return group})
 })
}
export function drawWF(doc:any,x:number,y:number,db:number,key:string|undefined){
 const label=(id:string,literal:string,left:number,w:number,color:string)=>doc.layers.push({id,x:left,y:y+1,width:w,height:20,text:{literal,size:11,align:'center',color}})
 label('wf-value',key?(db>0?'+':'')+Number(db.toFixed(1))+' dB':'— dB',x+46,66,'#60E2D4')
 for(const up of [false,true]){
  const id=up?'wf-up':'wf-down',bx=x+(up?114:0),active=key&&(up?db<30:db> -30)
  doc.layers.push({id:id+'-bg',x:bx,y,width:44,height:22,svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 22"><rect width="44" height="22" rx="5" fill="#193750"/></svg>'})
  label(id+'-text',up?'WF +':'WF −',bx,44,active?'#FFFFFF':'#8698AA')
  if(active)doc.controls.push({id,label:up?'Brighten waterfall':'Darken waterfall',kind:'button',x:bx,y,width:44,height:22,event:id+':'+encodeURIComponent(key!)})
 }
}
export const steps=[-50,50,-10,10]
export function ready(r:any){
 return r?.id && r.status==='connected'&&r.canTune&&!r.transmitting&&!r.stale&&!r.problem&&Number.isSafeInteger(r.frequencyHz)&&r.frequencyHz>50
}
export function drawSteps(doc:any,x:number,y:number,r:any,prefix='fine'){
 for(const [i,step] of steps.entries()){
  const id=prefix+step,bx=x+i*56+(i>=2?8:0),label=(step>0?'+':'−')+Math.abs(step)+' Hz'
  doc.layers.push({id:id+'-bg',x:bx,y,width:52,height:22,svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 22"><rect width="52" height="22" rx="5" fill="#0B6266"/></svg>'})
  doc.layers.push({id:id+'-text',x:bx,y:y+1,width:52,height:20,text:{literal:label,size:11,align:'center',color:ready(r)?'#FFFFFF':'#8698AA'}})
  if(ready(r))doc.controls.push({id,label,kind:'button',x:bx,y,width:52,height:22,event:id+':'+encodeURIComponent(r.id)})
 }
}
