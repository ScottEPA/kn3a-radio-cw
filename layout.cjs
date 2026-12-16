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
const fields=(await hook.getPanels({},{locale:'en'}))[0].form.filter(f=>f.fieldType==='checkbox'&&f.key.startsWith('show_'))
assert.equal(fields.length,5)
for(let mask=0;mask<32;mask++){
 args.config=Object.fromEntries(fields.map((f,i)=>[f.key,!!(mask&(1<<i))]))
 const scene=await render(),row=scene.controls.filter(c=>/^kn3a-(amp|att|nb|nr)$/.test(c.id))
 assert.equal(scene.controls.filter(c=>c.id.startsWith('passband-kn3a')).length,mask&1?4:0)
 for(const f of fields.slice(1))assert.equal(row.some(c=>c.id===f.key.replace('show_','kn3a-')),args.config[f.key])
 if(row.length)assert(Math.abs(row[0].x+row.at(-1).x+row.at(-1).width-width)<=1)
}
console.log('32 visibility combinations passed')
args.config={}
for(const [mode,values] of Object.entries({CW:[150,200,250,500],USB:[2100,2400,2700,3000],LSB:[2100,2400,2700,3000],'DATA-USB':[2400,2600,2800,3000],RTTY:[250,350,500,1000],AM:[3000,5000,7000,9000],FM:[]})){
 r.mode=mode
 const scene=await render()
 const controls=scene.controls.filter(c=>c.id.startsWith('passband-kn3a'))
 assert.deepEqual(controls.map(c=>Number(c.event.slice(6))),values)
}
delete r.passband
for(const mode of ['LSB','USB','DATA-USB','RTTY']){
 r.mode=mode
 const row=(await render()).controls.filter(c=>c.id.startsWith('passband-kn3a'))
 assert.equal(row.length,4)
 for(const c of row){
  await hook.onEvent({...args,event:{phase:'activate',controlId:c.id,action:c.event}},{})
  const scene=await render()
  assert(scene.layers.find(l=>l.id===c.id+'-bg').svg.includes('#53DFCD'))
  assert.equal(scene.layers.find(l=>l.id==='if-width-1').text.literal,c.label)
 }
 if(mode==='LSB')assert.deepEqual(writes.slice(-4).map(d=>d[2]),[0x25,0x28,0x31,0x34])
}
console.log('Missing passband read/write checks passed')
})()
