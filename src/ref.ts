// SPDX-License-Identifier: MPL-2.0
// HaLo's radio reference request affects its automatic target. The waterfall offset is separate.
export function nextRef(r:any,sign:number){
 const s=r?.spectrum
 if(!r?.id||r.status!=='connected'||r.stale||r.problem||r.transmitting||!s||s.problem)return
 const {refLevelDb:v,refStepDb:step,refMinDb:lo,refMaxDb:hi}=s
 if(![v,step,lo,hi].every(Number.isFinite)||step<=0||hi<=lo||v<lo||v>hi)return
 const delta=Math.max(1,Math.round(1/step))*step
 const target=Number(Math.min(hi,Math.max(lo,v+sign*delta)).toFixed(3))
 if(target!==v)return target
}
export function drawRef(doc:any,r:any,x:number,y:number){
 const v=r?.spectrum?.refLevelDb
 const display=Number.isFinite(v)?(v>0?'+':'')+Number(v.toFixed(2))+' dB':'— dB'
 const text=(id:string,literal:string,x:number,width:number,color:string)=>doc.layers.push({id,x,y:y+1,width,height:20,text:{literal,size:11,align:'center',color}})
 text('kn3a-ref-value',display,x+52,66,'#53DFCD')
 for(const sign of [-1,1]){
  const id=sign<0?'ref-down':'ref-up',label=sign<0?'REF −':'REF +'
  const bx=x+(sign<0?0:120),enabled=nextRef(r,sign)!==undefined
  doc.layers.push({id:id+'-bg',x:bx,y,width:50,height:22,svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 22"><rect width="50" height="22" rx="5" fill="#193750"/></svg>'})
  text(id+'-text',label,bx,50,enabled?'#FFFFFF':'#8698AA')
  if(enabled)doc.controls.push({id,label,kind:'button',x:bx,y,width:50,height:22,event:id+':'+encodeURIComponent(r.id)})
 }
}
