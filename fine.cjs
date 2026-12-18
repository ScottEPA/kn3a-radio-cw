const assert=require('node:assert/strict')
let expected,count,hook,def,writes=[]
global.__halo={defineExtension:d=>def=d,sharedModules:new Proxy({},{get:(_,k)=>k.endsWith('operation-data')?require('@ham2k/lib-operation-data'):({BIGCTY:{entities:{}},useBuiltinCountryFile(){},bandForFrequency:()=>'40m'})})}
require('./build/index.js')
let r={name:'Icom IC-7300 MK2',id:'radio1',mode:'CW',status:'connected',canTune:true,frequencyHz:7047400,meters:{},powerWatts:100,tuner:'bypassed',antennas:{rx:'ANT',tx:'ANT',rxPorts:['ANT'],txPorts:['ANT']},passband:{lowHz:-125,highHz:125}}
const noise={34:0,64:0}
let filter=0x31
let amp=0,att=0
def.onActivation({registerHook:(k,h)=>hook=h.hook,hostCall:async(k,v)=>{
 if(k==='readRadio')return r
 if(k==='setRadioSpectrum'&&v.refLevelDb!=null){assert.deepEqual(Object.keys(v).sort(),['id','refLevelDb']);writes.push(v);r.spectrum.refLevelDb=v.refLevelDb;return {accepted:true}}
 if(k==='setRadioSpectrum'){assert.deepEqual(Object.keys(v).sort(),['id','selection','spanHz']);r.spectrum.spanHz=v.spanHz;
 if(r.spectrum.mode==='fixed'){
 const mid=(r.spectrum.lowHz+r.spectrum.highHz)/2
 r.spectrum.lowHz=mid-v.spanHz;r.spectrum.highHz=mid+v.spanHz
 }return {accepted:true}}
 if(k==='setRadio'){writes.push(v);return {accepted:true}}
 if(k==='suggestQso'){throw Error('Unexpected suggestion')}
 if(k!=='sendRadioRaw')return null
 const d=v.bytes.slice(4,-1)
 assert.equal(v.bytes[2],expected)
 let reply
 if(d[0]===26){
  assert.equal(d[1],3)
  if(d.length===3){writes.push(d);filter=d[2];reply=[251]}else reply=[26,3,filter]
 }
 else if(d[0]===21)reply=[21,2,1,32]
 else if(d[0]===22&&d[1] in noise){
  if(d.length===2)reply=[22,d[1],noise[d[1]]]
  else{writes.push(d);noise[d[1]]=d[2];reply=[251]}
 }
 else if(d[0]===22&&d.length===2)reply=[22,2,amp]
 else if(d[0]===17&&d.length===1)reply=[17,att]
 else{writes.push(d);if(d[0]===17)att=d[1];else amp=d[2];reply=[251]}
 return {accepted:true,reply:{bytes:[254,254,224,expected,...reply,253]}}
}})
;(async()=>{
let width=340,height=230
let args={config:{},clock:{realNowMillis:Date.now()},environment:{locale:'en',width,height,safeInsets:{left:0,right:0,top:0,bottom:0},typography:new Proxy({},{get:(_,k)=>({scaledFontSize:k==='display'?32:11,fontSize:k==='display'?32:11,lineHeight:1.2})}),colors:new Proxy({},{get:()=>'#123456'})}}
const render=async()=> (await hook.render(args,{})).scene
const click=async id=>hook.onEvent({...args,event:{phase:'activate',controlId:'kn3a-'+id,action:'kn3a-'+id}},{})
const label=async id=>(await render()).layers.find(l=>l.id==='kn3a-'+id+'-label')?.text.literal
expected=182
expected=182
r.spectrum={lowHz:7022400,highHz:7072400,spanHz:25000}
const {ScopeTags}=require('./test-tags.ts')
const tags=new ScopeTags(),now=Date.now()
tags.enter('test',10)
tags.draft({their:{call:'KR8P'},freq:7042.4,band:'40m'},{...r,frequencyHz:7042400},now)
assert.equal(tags.annotations(now).length,0)
tags.draft(undefined,r,now+100)
const ctx={getBandAnnotations:async()=>tags.annotations(now+100).map(a=>({...a,source:'kn3a-scope-tags'})),getSpots:async()=>[]}
args.clock.nowMillis=Date.now()
args.environment.width=1498;args.environment.height=506
r.spectrum={mode:'center',spanHz:50000,spansHz:[2500,5000,10000,25000,50000,100000,250000,500000]}
const doc=async()=> (await hook.render(args,ctx)).scene
args.environment.width=1637;args.environment.height=415
r.frequencyHz=7036500
const initial=await doc()
assert(!initial.layers.some(l=>l.id.startsWith("fine")))
assert(initial.layers.some(l=>l.id.startsWith("kn3a-span-")))
args.config.fineButtons=true
const scene=await doc()
const press=button=>hook.onEvent({...args,event:{phase:'activate',controlId:button.id,action:button.event}},ctx)
for(const delta of [-50,-10,10,50]){
 const button=scene.controls.find(b=>b.id==='fine'+delta)
 assert(button)
 assert(button.x+54<=354);assert(button.y>=scene.controls.find(b=>b.id==="hf-band-40").y+22)
 assert(button.x>=0&&button.x+button.width<=1637)
 for(const b of scene.controls.filter(b=>b.kind==='button'&&b!==button))
 assert(b.x>=button.x+54||b.x+b.width<=button.x||b.y>=button.y+22||b.y+b.height<=button.y,b.id)
 await press(button)
 assert.deepEqual(writes.pop(),{id:r.id,frequencyHz:7036500+delta})
 const original=r
 for(const change of [{transmitting:true},{stale:true},{id:'other'},{canTune:false},{status:'disconnected'}]){
 r={...original,...change};await press(button)
 }
 r=original
 assert.equal(writes.length,0)
}
args.environment.width=1658;args.environment.height=225
args.config.fineButtons=false
args.config.fineToolbar=true
const bar=await doc()
for(const panel of [scene,bar])assert.deepEqual(panel.controls.filter(b=>b.id.startsWith("fine")).sort((a,b)=>a.x-b.x).map(b=>b.id.replace("fineBar","fine")),["fine-50","fine50","fine-10","fine10"])
assert(!bar.layers.some(l=>l.id.startsWith('kn3a-span-')))
const wf=bar.controls.find(b=>b.id==='wf-down')
for(const delta of [-50,-10,10,50]){
 const found=bar.controls.filter(b=>b.id==='fineBar'+delta)
 assert.equal(found.length,1)
 const b=found[0]
 assert(b.x>=354&&b.x+b.width<=wf.x&&b.y===wf.y)
 await press(b)
 assert.deepEqual(writes.pop(),{id:r.id,frequencyHz:7036500+delta})
}
args.environment.width=1620;args.environment.height=315
for(const fineButtons of [true,false])for(const fineToolbar of [true,false]){
 args.config={fineButtons,fineToolbar}
 const panel=await doc()
 const ids=[...panel.layers,...panel.controls].map(b=>b.id).filter(id=>id.startsWith('fine'))
 assert.equal(new Set(ids).size,ids.length)
 assert.equal(panel.layers.some(l=>l.id.startsWith('kn3a-span-')),!fineToolbar)
 for(const [prefix,on] of [['fine',fineButtons],['fineBar',fineToolbar]]){
  for(const delta of [-50,50,-10,10]){
   const b=panel.controls.find(b=>b.id===prefix+delta)
   assert.equal(!!b,on)
   if(b){
    assert.equal(b.x>=354,prefix==='fineBar')
    writes.length=0
    await press(b)
    assert.deepEqual(writes,[{id:r.id,frequencyHz:7036500+delta}])
   }
  }
 }
}
console.log('All four combinations passed')
})()
