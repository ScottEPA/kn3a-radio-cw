import type {BandAnnotation} from '@ham2k/extension-sdk'
type Station={call:string;hz:number;band:string}
type Candidate=Station&{radio:string;marked:boolean}
type Tag=Station&{key:string;expires:number;logged:boolean;qsoId?:string}
export function callOf(value:unknown):string|null {
  if(typeof value!=='string')return null
  const call=value.trim().toUpperCase()
  return call.length>=3&&call.length<=24&&/[A-Z]/.test(call)&&/[0-9]/.test(call)&&/^[A-Z0-9]+(?:\/[A-Z0-9]+){0,2}$/.test(call)?call:null
}
export function stationOf(qso:unknown):Station|null {
  if(!qso||typeof qso!=='object')return null
  const q=qso as {their?:{call?:unknown};freq?:unknown;band?:unknown}
  const call=callOf(q.their?.call),hz=typeof q.freq==='number'?Math.round(q.freq*1000):NaN
  if(!call||!Number.isFinite(hz)||hz<10000||hz>1e12||typeof q.band!=='string'||!/^\d+(?:\.\d+)?(?:m|cm|mm)$/.test(q.band))return null
  return {call,hz,band:q.band}
}
export class ScopeTags {
  operation=''
  private candidate:Candidate|null=null
  private seen:Set<string>|null=null
  private tags=new Map<string,Tag>()
  private published=new Map<string,string>()
  minutes=10
  enter(operation:string,minutes:unknown){
    this.minutes=Number(minutes)===15?15:10
    if(operation!==this.operation){this.operation=operation;this.candidate=null;this.seen=null;this.tags.clear()}
  }
  private add(station:Station,now:number,logged:boolean,qsoId?:string,expires?:number){
    const key=`${this.operation}:${station.call}:${station.hz}`,old=this.tags.get(key)
    if(!old&&this.tags.size>=100)this.tags.delete(this.tags.keys().next().value!)
    this.tags.set(key,{...station,key,expires:expires??now+this.minutes*60000,logged:logged||!!old?.logged,qsoId:qsoId??old?.qsoId})
  }
  draft(qso:unknown,radio:{id?:string|null;frequencyHz?:number|null;status?:string;stale?:boolean}|null,now:number){
    if(!radio?.id||radio.status!=='connected'||radio.stale||typeof radio.frequencyHz!=='number'||!Number.isFinite(radio.frequencyHz)){
      this.candidate=null;return
    }
    const hz=Math.round(radio.frequencyHz),station=stationOf(qso)
    if(this.candidate&&this.candidate.radio!==radio.id)this.candidate=null
    // Complete a progressively typed call before considering a departure.
    if(this.candidate&&!this.candidate.marked&&station&&
       (station.call.startsWith(this.candidate.call)||this.candidate.call.startsWith(station.call)))this.candidate.call=station.call
    if(this.candidate&&!this.candidate.marked&&Math.abs(hz-this.candidate.hz)>3){
      this.add(this.candidate,now,false);this.candidate.marked=true
    }
    if(!station){this.candidate=null;return}
    if(!this.candidate||this.candidate.call!==station.call)this.candidate={...station,radio:radio.id,marked:false}
  }
  rememberDeparture(qso:unknown,radio:{id:string|null;frequencyHz?:number|null},now:number):boolean {
    if(!radio.id||typeof radio.frequencyHz!=='number'||!Number.isFinite(radio.frequencyHz))return false
    if(!qso||typeof qso!=='object')return false
    // The entry is being left at the live radio frequency, not the clicked
    // destination. Keep only its callsign/band/frequency, never log a contact.
    const station=stationOf({...qso,freq:radio.frequencyHz/1000})
    if(!station)return false
    this.add(station,now,false)
    this.candidate={...station,radio:radio.id,marked:true}
    return true
  }
  log(rows:unknown,now:number){
    if(!Array.isArray(rows)||rows.length>50000)return
    const current=new Map<string,Station>()
    for(const q of rows){
      if(!q||typeof q!=='object'||q.deleted||q.band==='event'||typeof q.uuid!=='string')continue
      const station=stationOf(q);if(station)current.set(q.uuid,station)
    }
    // First successful read is a baseline, never a replay of old contacts.
    if(this.seen){
      for(const [id,station] of current)if(!this.seen.has(id))this.add(station,now,true,id)
      for(const [key,tag] of this.tags){
        if(!tag.qsoId)continue
        const station=current.get(tag.qsoId)
        if(!station){this.tags.delete(key);continue}
        if(station.call!==tag.call||station.hz!==tag.hz||station.band!==tag.band){
          this.tags.delete(key);this.add(station,now,true,tag.qsoId,tag.expires)
        }
      }
    }
    this.seen=new Set(current.keys())
  }
  annotations(now:number):BandAnnotation[]{
    for(const [key,tag] of this.tags)if(tag.expires<=now)this.tags.delete(key)
    return [...this.tags.values()].map(tag=>({type:'general',key:tag.key,fromHz:tag.hz,band:tag.band,label:tag.call,
      importance:'primary',color:tag.logged?'#FFD166':'#76F7AA',expiresAt:tag.expires}))
  }
  async sync(now:number,put:(a:BandAnnotation[])=>Promise<void>,remove:(keys:string[])=>Promise<void>){
    const desired=this.annotations(now),keys=new Set(desired.map(a=>a.key!))
    const obsolete=[...this.published.keys()].filter(k=>!keys.has(k))
    if(obsolete.length){await remove(obsolete);for(const key of obsolete)this.published.delete(key)}
    const changed=desired.filter(a=>this.published.get(a.key!)!==JSON.stringify(a))
    if(changed.length){await put(changed);for(const a of changed)this.published.set(a.key!,JSON.stringify(a))}
  }
}
