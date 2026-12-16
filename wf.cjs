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
Object.assign(r.spectrum,{refLevelDb:0,refStepDb:0.5,refMinDb:-20,refMaxDb:20})
args.config.waterfallRef=-10
const control=async id=>(await doc()).controls.find(c=>c.id===id)
async function expect(db){
 const d=await doc()
 assert.equal(d.layers.find(l=>l.id==='wf-value').text.literal,(db>0?'+':'')+db+' dB')
 assert.equal(d.controls.find(c=>c.kind==='bandScope').waterfallFloor,5-db)
}
async function send(b,extra={}){
 const res=await hook.onEvent({...args,event:{controlId:b.id,action:b.event,phase:'activate',...extra}},ctx)
 args.config=JSON.parse(JSON.stringify({...args.config,...res.config}))
}
async function step(up){await send(await control(up?'wf-up':'wf-down'))}
await expect(-10)
await step(true);await expect(-9);await step(false);await expect(-10)
const stale=await control('wf-up')
r.frequencyHz=28100000;await send(stale);await expect(-10)
for(let i=0;i<10;i++)await step(true)
await expect(0)
r.frequencyHz=7100000;await expect(-10)
const old=r.id
r.id='radio2';r.name='IC-705';expected=164
for(let i=0;i<8;i++)await step(true)
await expect(-2)
r.id='radio3';r.name='IC-7300';expected=148;await expect(-10)
const scope=async()=> (await doc()).controls.find(c=>c.kind==='bandScope')
await send(await scope(),{phase:'commit',gesture:'waterfallFloor',value:10})
await expect(-5)
args.config.waterfallRef=-7
await expect(-5)
r.id='radio2';r.name='IC-705';expected=164;await expect(-2)
r.id=old;r.name='IC-7300 MK2';expected=182;await expect(-10)
r.frequencyHz=28100000;await expect(0)
r.frequencyHz=14100000;await expect(-7)
for(const width of [340,610,680,700,850,1010,1110,1250,1320,1498]){
 args.environment.width=width
 const row=(await doc()).controls.filter(c=>/^(wf-|ref-|kn3a-span-)/.test(c.id))
 assert(row.some(c=>c.id==='wf-up'))
 for(const a of row)for(const b of row)if(a!==b)assert(a.y!==b.y||a.x+a.width<=b.x||b.x+b.width<=a.x)
}
args.config.wfButtons=false;assert(!await control('wf-up'))
assert.equal(writes.length,0)
console.log('WF memory, 3 radio IDs, 3 bands, Alt-drag, zero, stale clicks, no writes and layouts passed')
})()
