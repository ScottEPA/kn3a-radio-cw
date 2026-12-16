import {addresses,model} from './meter.ts'
// IC-7300 family and IC-705. IF width only, never infer PBT offsets.
export function direct(r:any,fallback?:unknown){
 return !r?.passband && model(r?.name,fallback) && /^(USB|LSB|SSB|DATA-USB|DATA-LSB|USB-D|LSB-D|DIGU|DIGL|FT8|FT4|RTTY|RTTY-R|RTTYR)$/i.test(r?.mode??'')
}
export async function width(host:any,r:any,selection?:string,fallback?:unknown,hz?:number){
 const kind=model(r?.name,fallback)
 if(!kind||!direct(r,fallback)||!r.id||r.transmitting||r.stale||r.problem||r.status!=='connected')return
 const send=async(data:number[])=>{
  const n=await host.readRadio(selection)
  if(n?.id!==r.id||n.mode!==r.mode||n.status!=='connected'||n.transmitting||n.stale||n.problem||n.frequencyHz!==r.frequencyHz||(data.length&&!n.canTune))throw Error('Radio changed or busy')
  const res=await host.sendRadioRaw({id:r.id,...(selection?{selection}:{}),bytes:[254,254,addresses[kind],224,26,3,...data,253],replyMs:300,until:[253]})
  if(!res?.accepted)throw Error('IF width request rejected')
  return res.reply?.bytes??[]
 }
 try{
  if(hz!==undefined){
   const index=hz<=500?hz/50-1:hz/100+4
   if(!Number.isInteger(index)||index<0||index>(r.mode.startsWith('RTTY')?31:40))throw Error('Invalid IF width')
   await send([(Math.floor(index/10)<<4)|(index%10)])
  }
  const b=await send([])
  for(let i=0;i+7<b.length;i++){
   if(b[i]!==254||b[i+1]!==254||b[i+2]!==224||b[i+4]!==26||b[i+5]!==3||b[i+7]!==253)continue
   const v=b[i+6],idx=(v>>4)*10+(v&15)
   if((v&15)>9||idx>40)continue
   const actual=idx<10?(idx+1)*50:(idx-4)*100
   if(hz!==undefined&&actual!==hz)throw Error('Radio reported a different IF width')
   return actual
  }
  if(hz!==undefined)throw Error('Could not confirm IF width')
 }catch(e){if(hz!==undefined)throw e}
}
