// SPDX-License-Identifier: MPL-2.0
import {bandEdges} from './band-plan.ts'
export const bands=[160,80,40,30,20,17,15,12,10]
const cw=[1830,3530,7030,10115,14030,18080,21030,24900,28030]
const phone=[1900,3900,7200,10115,14250,18130,21300,24950,28400]
const data=[1840,3573,7074,10136,14074,18100,21074,24915,28074]
export function bandOf(hz:number|null|undefined){
 if(!hz)return
 return bands.find(b=>{const [lo,hi]=bandEdges[b+'m'];return hz>=lo*1000&&hz<hi*1000})
}
function usable(r:any){
 return r?.id&&r.status==='connected'&&r.canTune&&!r.transmitting&&!r.stale&&!r.problem
}
export function makeBands(host:any){
 const remembered=new Map<string,{frequencyHz:number,mode:string}>()
 const busy=new Set<string>()
 return async function change(id:string,selection:string|undefined,b:number){
  if(!bands.includes(b)||busy.has(id))return
  busy.add(id)
  try{
   const key=(n:number)=>'hf-band-v1-'+encodeURIComponent(id)+'-'+n
   const saved=remembered.get(key(b))??await host.kvGet?.(key(b)).catch(()=>null)
   const r=await host.readRadio(selection)
   if(!usable(r)||r.id!==id)return
   const current=bandOf(r.frequencyHz)
   if(current===b)return
   const mode=r.mode||''
   const voice=['LSB','USB','SSB','AM','FM'].includes(mode)
   const digital=/DATA|DIG|FT[48]|-D$/.test(mode)
   const recall=Number.isInteger(saved?.frequencyHz)&&bandOf(saved.frequencyHz)===b
   const frequencyHz=recall?saved.frequencyHz:(digital?data:voice?phone:cw)[bands.indexOf(b)]*1000
   const wanted=recall?saved.mode:voice?(b===30?'CW':b>=40?'LSB':'USB'):undefined
   const restore=wanted&&mode!==wanted&&r.modes?.includes(wanted)
   const result=await host.setRadio({id,...(selection?{selection}:{}),frequencyHz,...(restore?{mode:wanted}:{})})
   if(!result?.accepted)throw Error('Band change rejected by the radio')
   if(current){
    const state={frequencyHz:r.frequencyHz,mode}
    remembered.set(key(current),state)
    await host.kvSet?.(key(current),state).catch(()=>{})
   }
  }finally{busy.delete(id)}
 }
}
