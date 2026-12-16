const assert=require('node:assert/strict')
let expected,count,hook,def,writes=[]
global.__halo={defineExtension:d=>def=d,sharedModules:new Proxy({},{get:(_,k)=>k.endsWith('operation-data')?require('@ham2k/lib-operation-data'):({BIGCTY:{entities:{}},useBuiltinCountryFile(){},bandForFrequency:()=>'40m'})})}
require('./build/index.js')
let r={name:'Icom IC-7300 MK2',id:'radio1',mode:'CW',status:'connected',canTune:true,frequencyHz:7047400,meters:{},powerWatts:100,tuner:'bypassed',antennas:{rx:'ANT',tx:'ANT',rxPorts:['ANT'],txPorts:['ANT']},passband:{lowHz:-125,highHz:125}}
const noise={34:0,64:0}
let amp=0,att=0
def.onActivation({registerHook:(k,h)=>hook=h.hook,hostCall:async(k,v)=>{
 if(k==='readRadio')return r
 if(k!=='sendRadioRaw')return null
 const d=v.bytes.slice(4,-1)
 assert.equal(v.bytes[2],expected)
 let reply
 if(d[0]===21)reply=[21,2,1,32]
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
for(const [name,addr] of [['IC-7300',148],['IC-7300 MK2',182],['IC-705',164]]){
 r.name=name;expected=addr;r.id=name
 assert.equal(await label('amp'),'P.AMP OFF')
 for(const s of ['1','2','OFF']){await click('amp');assert.equal(await label('amp'),'P.AMP '+s)}
 await click('att');assert.equal(await label('att'),'ATT ON')
 await click('amp');assert.equal(att,0);assert.equal(amp,1)
 amp=2;const time=Date.now;Date.now=()=>time()+3000
 assert.equal(await label('amp'),'P.AMP 2');Date.now=time
 await click('amp')
 r.transmitting=true;const n=writes.length;await assert.rejects(click('att'));assert.equal(writes.length,n);r.transmitting=false
 for(const [id,sub] of [['nb',34],['nr',64]]){
  await click(id);assert.deepEqual(writes.at(-1),[22,sub,1])
  assert.equal(await label(id),id.toUpperCase()+"-ON")
  assert.ok((await render()).layers.find(l=>l.id==='kn3a-'+id+'-bg').svg.includes('#53DFCD'))
  await click(id);assert.deepEqual(writes.at(-1),[22,sub,0])
  assert.equal(await label(id),id.toUpperCase())
  r.transmitting=true;await assert.rejects(click(id));r.transmitting=false
 }
 for(const width of [240,340,349,355,460]){
  args.environment.width=width
  const row=(await render()).controls.filter(c=>['kn3a-amp','kn3a-att','kn3a-nb','kn3a-nr'].includes(c.id))
  assert.equal(row.length,4)
  for(let i=0;i<4;i++){assert(row[i].x>=0&&row[i].x+row[i].width<=width);if(i)assert.equal(row[i].x-row[i-1].x-row[i-1].width,4)}
 }
 console.log(name,'passed')
}
r.frequencyHz=146520000;assert.equal(await label('att'),undefined)
await click('amp');assert.equal(await label('amp'),'P.AMP ON')
await click('amp');assert.equal(amp,0)
})()
