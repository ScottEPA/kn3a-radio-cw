// SPDX-License-Identifier: MPL-2.0
// Move each button together with its artwork and hit area. Keep the dial and meter stationary.
export function arrange(doc:any,left:number,width:number,top:number,split:boolean){
 const elements=[...doc.layers,...doc.controls]
 const rows=[/^hf-band-/,/^fine/,/^(bw-title|passband-kn3a-)/,/^kn3a-(amp|att|nb|nr)(-|$)/]
 const groups=rows.map(re=>elements.filter(el=>re.test(el.id)))
 function place(list:any[][],center:number){
  const visible=list.filter(row=>row.length)
  visible.forEach((row,index)=>{
   const x1=Math.min(...row.map(el=>el.x)),x2=Math.max(...row.map(el=>el.x+el.width))
   const dx=Math.round(center-(x1+x2)/2)
   const pitch=visible.length===4?25:30
   const dy=top+Math.round(39-(visible.length-1)*pitch/2)+index*pitch-Math.min(...row.map(el=>el.y))
   for(const el of row){el.x+=dx;el.y+=dy}
  })
 }
 const middle=left+width/2,delta=width/4+88.5
 const both=split&&groups[0].length&&groups.slice(1).some(g=>g.length)
 if(both){
  place(groups.slice(0,1),middle-delta)
  place(groups.slice(1),middle+delta)
 }else place(groups,middle-delta)
}
export function scopeRows(config:any,width:number,top:number){
 const controls=[]
 if(config.swap)controls.push({name:'fine',w:302})
 else if(config.spanButtons!==false)controls.push({name:'span',w:width>=437?437:294})
 if(config.refButtons!==false&&!config.scope)controls.push({name:'ref',w:config.refSlider!==false?330:170})
 if(config.wfButtons!==false&&!['pan','spectrum'].includes(config.display))controls.push({name:'wf',w:158})
 return controls.map((item,i)=>({...item,x:Math.floor((width-item.w)/2),y:top+Math.round(50-(controls.length*30-8)/2)+i*30}))
}
