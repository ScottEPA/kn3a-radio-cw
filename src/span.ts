import {bandEdges} from './band-plan.ts'
export const presets=[25,50,100,200,500]
export function range(r:any){
 const s=r?.spectrum, f=r?.frequencyHz
 const steps:number[]=[...(s?.spansHz??[])].filter(x=>x>0).sort((a,b)=>a-b)
 const fixed=s?.mode==='fixed'
 const locked=fixed&&!steps.length&&!s?.autoSpan
 const lo=s?.lowHz,hi=s?.highHz
 const current=hi>lo?hi-lo:2*(s?.spanHz??0)
 const max=Math.max(current,2*(steps.at(-1)??0))
 const edges=Object.values(bandEdges).find(([a,b])=>f>=a*1000&&f<=b*1000)
 const low=(edges?.[0]??0)*1000, high=(edges?.[1]??0)*1000
 const mid=fixed&&hi>lo?(lo+hi)/2:f
 const half=Math.max(mid-low,high-mid)
 const full=!!edges&&(locked?lo<=low&&hi>=high:max>=half*2)
 const width=full?(s?.autoSpan?half*2:high-low):max
 return {steps,fixed,max,current,full,width,half:full?half:max/2,center:full&&!s?.autoSpan?(low+high)/2:undefined,low}
}
export function toolbar(doc:any,pane:any,r:any,x:number,y:number,width:number){
 const {full,max,current,steps}=range(r)
 const limit=!full&&(!steps.length||presets.includes(max/1000))
 const compact=width<437
 const labels=presets.map(n=>String(n)+(compact?'':' kHz')).concat(full?'Full Band':limit?(max?String(Math.round(max/1000))+' limit':'Waiting'):'Max')
 const sizes=labels.map((_,i)=>i===5?68:compact?34:61)
 const title=compact?29:0
 let left=x+Math.floor((width-title-sizes.reduce((a,b)=>a+b,0)-20)/2)
 const caption=(id:string,literal:string,x:number,w:number,color:string)=>doc.layers.push({id,x,y:y+1,width:w,height:20,text:{literal,size:11,align:'center',color}})
 if(compact)caption('span-unit','kHz',left,27,'#94BACC')
 left+=title
 labels.forEach((label,i)=>{
  const w=sizes[i],n=presets[i]??0,id='kn3a-span-'+n
  const enabled=(!limit||n!==0)&&!!max&&(n*1000<=max)&&!r?.transmitting&&!r?.stale&&r?.status==='connected'
  const active=(r?.spectrum?.autoSpan||pane.span<=current)&&(n?pane.span===n*1000&&pane.centerHz==null:full&&pane.centerHz!=null)
  const fill=active?'#53DFCD':'#193750'
  doc.layers.push({id:id+'-bg',x:left,y,width:w,height:22,svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' 22"><rect width="'+w+'" height="22" rx="5" fill="'+fill+'"/></svg>'})
  caption(id+'-label',label,left,w,active?'#092432':enabled?'#FFFFFF':'#8698AA')
  if(enabled)doc.controls.push({id,label:n?n+' kHz':label,kind:'button',x:left,y,width:w,height:22,event:'span'+n+':'+encodeURIComponent(r.id)})
  left+=w+4
 })
}
