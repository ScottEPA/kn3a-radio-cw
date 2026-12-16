// SPDX-License-Identifier: MPL-2.0
// Pack compact groups without shrinking text or covering the frequency axis.
export function rows(width:number,height:number,config:any){
 const groups:{name:string,w:number}[]=[]
 if(config.spanButtons!==false&&width>=294)groups.push({name:'span',w:294})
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
