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
for(const [position,width,height] of [['only',1756,186],['only',1756,108],['top',1738,535],['top',1080,420],['top',1300,360],['top',1756,186]]){
 for(const refButtons of [true,false]){
 args.environment.width=width;args.environment.height=height
 args.config={position,refButtons,display:height===186?'off':'both'}
 const d=await doc()
 const scope=d.controls.find(c=>c.kind==='bandScope')
 const bands=d.controls.filter(c=>c.id.startsWith('hf-band-'))
 assert.equal(bands.length,9)
 assert(d.layers.find(l=>l.id==='rx-arc'))
 assert(bands.at(-1).x<width/2-177)
 const buttons=d.controls.filter(c=>/^(kn3a-(amp|att|nb|nr|span)|hf-band-|passband-kn3a-|wf-|ref-)/.test(c.id))
 for(const b of buttons){
 assert(b.x>=0&&b.x+b.width<=width&&b.y>=0&&b.y+b.height<=102)
 for(const other of buttons)if(b!==other)assert(b.x+b.width<=other.x||other.x+other.width<=b.x||b.y+b.height<=other.y||other.y+other.height<=b.y,b.id)
 const bg=d.layers.find(l=>l.id===b.id+'-bg')
 if(bg)assert.equal(bg.x===b.x&&bg.y===b.y,true)
 }
 if(position==='top'&&height>200){
 assert(scope.y<=110)
 assert(buttons.find(b=>b.id==='wf-up').x>width/2+177)
 }else{
 assert(!scope)
 assert(buttons.find(b=>b.id==='kn3a-amp').x>width/2+177)
 }
 }
 console.log(position,width,height,'passed')
}
})()
