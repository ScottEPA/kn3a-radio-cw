// IC-7300, IC-7300MK2 and IC-705 CI-V 15 02. Packed BCD, S0=0, S9=120, +60=241.
export function decode(bytes:number[]=[]){
 for(let i=0;i+8<bytes.length;i++){
  if(bytes[i]!==254||bytes[i+1]!==254||bytes[i+4]!==21||bytes[i+5]!==2||bytes[i+8]!==253)continue
  const a=bytes[i+6],b=bytes[i+7]
  if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||a>2||b<0||b>153||(b&15)>9)continue
  const n=a*100+(b>>4)*10+(b&15)
  if(n<=255)return n
 }
}
export function reading(n:number){
 const over=Math.min(60,Math.max(0,(n-120)*60/121))
 const db=n<=120?-127+n*54/120:-73+over
 return {raw:n,db:Math.round(db),label:n<=120?'S'+(n*9/120).toFixed(1):'S9+'+Math.round(over)}
}
export const addresses={original:0x94,mk2:0xb6,portable:0xa4}
export function model(name:string='',override?:unknown){
 const tag=(name||'').toUpperCase().replace(/[‐‑–—]/g,'-')
 if(/\b(?:IC[ _-]*)?7300[ _-]*(?:MK|MARK)[ _-]*(?:2|II)\b/.test(tag))return 'mk2'
 if(/\b(?:IC[ _-]*)?7300\b/.test(tag))return 'original'
 if(/\b(?:IC[ _-]*|ICOM[ _-]+)705\b/.test(tag)||tag.trim()==='705')return 'portable'
 if(override==='original'||override==='mk2'||override==='portable')return override
 return undefined
}
type Sample={value?:ReturnType<typeof reading>,status:string}
export function makeMeter(host:any){
 let pending:Promise<Sample>|undefined,last=0,id='',cached:Sample={status:'Waiting'}
 return async function sample(r:any,selection?:string,override?:unknown):Promise<Sample>{
  if(!r?.id||r.status!=='connected'||r.stale||r.problem)return {status:'Offline'}
  const kind=model(r.name,override)
  if(!kind)return {status:'Select Icom'}
  const identity=JSON.stringify([r.id,kind])
  if(r.transmitting)return {status:'TX'}
  if(pending)return id===identity?pending:{status:'Waiting'}
  if(id===identity && Date.now()-last<450)return cached
  id=identity;last=Date.now()
  pending=(async()=>{
   try{
    const res=await host.sendRadioRaw({id:r.id,...(selection?{selection}:{}),bytes:[254,254,addresses[kind],224,21,2,253],replyMs:300,until:[253]})
    if(!res?.accepted)return {status:String(res?.reason||'Rejected')}
    const n=decode(res.reply?.bytes)
    return n===undefined?{status:res.reply?.bytes?.length?'Bad reply':'No reply'}:{status:'RX',value:reading(n)}
   }catch{return {status:'CI-V error'}}
  })()
  try{cached=await pending;return cached}finally{pending=undefined}
 }
}
