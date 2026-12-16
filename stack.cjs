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
args.environment.width=1765;args.environment.height=215
args.config={position:'top',refButtons:false,plan:'none'}
const stations=['KR8P','K1SM','AK9IT','KN3B','W1AW','K4NYM','KN3A']
ctx.getBandAnnotations=async()=>stations.map((label,i)=>({type:'general',key:label,label,source:'kn3a-scope-tags',band:'40m',fromHz:7060000+i*80}))
const pane=async()=> (await hook.render(args,ctx)).scene.controls.find(c=>c.kind==='bandScope')
const visible=s=>s.annotations.filter(a=>!a.collapsed)
for(const [height,expectedRows] of [[215,2],[320,4],[500,6]]){
 args.environment.height=height
 args.config.stackRows='0'
 const original=await pane()
 args.config.stackRows=String(expectedRows)
 const s=await pane()
 console.log(s.height,visible(original).length,visible(s).length,s.annotations.map(a=>a.collapsed?'hover':a.offset))
 assert(visible(s).length>=expectedRows)
 assert(s.annotations.some(a=>a.collapsed))
 assert.equal(s.annotations.length,stations.length)
 for(const mark of s.annotations){
  assert.equal(mark.hz,7060000+stations.indexOf(mark.text)*80)
  assert(s.layers.find(l=>l.id.startsWith('leader:')&&l.x==='freq:'+mark.hz))
  await hook.onEvent({...args,event:{controlId:s.id,phase:'activate',action:mark.event,annotation:mark.id}},ctx)
  assert.equal(writes.pop().frequencyHz,mark.hz)
 }
}
args.environment.height=500
args.config.stackRows='2'
assert.equal(visible(await pane()).length,2)
args.config.stackRows='4'
args.config.display='waterfall'
assert.equal(visible(await pane()).length,4)
args.config.display='spectrum'
assert.equal(visible(await pane()).length,4)
args.config.display='both'
args.environment.height=215
args.config.stackRows='4'
assert.equal(visible(await pane()).length,2)
ctx.getBandAnnotations=async()=>[]
ctx.getSpots=async()=>stations.map((call,i)=>({freq:7060+i*.08,their:{call},mode:'CW',band:'40m',spot:{source:'cluster',timeInMillis:now}}))
assert.equal(visible(await pane()).length,2)
console.log('Stacking passed for callsign tags and cluster spots')
})()
