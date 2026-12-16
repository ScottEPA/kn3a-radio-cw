import {addresses,model} from './meter.ts'
export function makeGain(host:any){
 const cache=new Map<string,{time:number,amp?:number,att?:number,nb?:number,nr?:number,single:boolean}>()
 const busy=new Set<string>()
 return async function gain(r:any,selection?:string,fallback?:unknown,action?:string){
  const kind=model(r?.name,fallback)
  if(!kind||!r?.id||r.status!=='connected'||r.stale||r.problem)return
  const single=kind==='portable'&&r.frequencyHz>=74000000
  const key=JSON.stringify([r.id,kind,single,r.mode,Math.floor(r.frequencyHz/1000000)])
  const last=cache.get(key)
  if(r.transmitting||busy.has(r.id)||(!action&&last&&Date.now()-last.time<1800))return last??{single}
  busy.add(r.id)
  async function command(data:number[],write=false){
   const now=await host.readRadio(selection)
   if(now?.id!==r.id||now.status!=='connected'||now.transmitting||now.problem||now.stale||
    now.mode!==r.mode||now.frequencyHz!==r.frequencyHz|| (write&&!now.canTune))throw Error('Radio changed or busy')
   const resp=await host.sendRadioRaw({id:r.id,...(selection?{selection}:{}),bytes:[254,254,addresses[kind!],224,...data,253],replyMs:250,until:[253]})
   if(!resp?.accepted)throw Error('CI-V command rejected')
   const b=resp.reply?.bytes??[]
   if(write){if(b.includes(250))throw Error('Setting rejected');return}
   for(let i=0;i+5+data.length<b.length;i++){
    if(b[i]===254&&b[i+1]===254&&b[i+2]===224&&data.every((v,j)=>b[i+4+j]===v)&&b[i+5+data.length]===253)
     return b[i+4+data.length] as number
   }
  }
  async function noise(sub:number){
   try{
    const value=await command([0x16,sub])
    return value===0||value===1?value:undefined
   }catch{return undefined}
  }
  async function read(){
   const a=await command([22,2]),t=single?0:await command([17])
   return {single,nb:await noise(0x22),nr:await noise(0x40),time:Date.now(),amp:a===0||a===1||(!single&&a===2)?a:undefined,att:t===0||t===32?t:undefined}
  }
  try{
   if(action==='kn3a-nb'||action==='kn3a-nr'){
    const sub=action==='kn3a-nb'?0x22:0x40
    const before=await noise(sub)
    if(before===undefined)throw Error('No noise control reply')
    cache.delete(key)
    await command([0x16,sub,1-before],true)
    const after=await noise(sub)
    if(after!==1-before)throw Error('Radio did not confirm the noise setting')
    if(last){
     cache.set(key,{...last,[sub===0x22?'nb':'nr']:after})
     return cache.get(key)
    }
    action=undefined
   }
   let state=await read()
   if(action){
    cache.delete(key)
    if(action==='kn3a-amp'&&state.amp!==undefined){
     if(state.att===32)await command([17,0],true)
     await command([22,2,state.att===32?1:(state.amp+1)%(single?2:3)],true)
    }else if(action==='kn3a-att'&&!single&&state.att!==undefined){
     await command([17,state.att?0:32],true)
    }else throw Error('No receiver setting returned')
    state=await read()
   }
   if(cache.size>64)cache.clear()
   cache.set(key,state)
   return state
  }catch(e){if(action)throw e;return {single}}
  finally{busy.delete(r.id)}
 }
}
