const assert=require('node:assert/strict')
let hook,def,writes=[]
global.__halo={defineExtension:d=>def=d,sharedModules:new Proxy({},{get:(_,k)=>k.endsWith('operation-data')?require('@ham2k/lib-operation-data'):({BIGCTY:{entities:{}},useBuiltinCountryFile(){},bandForFrequency:()=>'40m'})})}
require('./build/index.js')
let r={name:'Icom IC-7300 MK2',id:'radio1',mode:'CW',status:'connected',canTune:true,frequencyHz:7047400,meters:{},powerWatts:100,tuner:'bypassed',antennas:{rx:'ANT',tx:'ANT',rxPorts:['ANT'],txPorts:['ANT']},passband:{lowHz:-125,highHz:125}}
def.onActivation({registerHook:(k,h)=>hook=h.hook,hostCall:async(k,v)=>{if(k==='sendRadioRaw'){if(v.bytes[4]!==21)return {accepted:true,reply:{bytes:[254,254,224,v.bytes[2],...v.bytes.slice(4,-1),0,253]}};assert.deepEqual(v.bytes,[254,254,182,224,21,2,253]);return {accepted:true,reply:{bytes:[254,254,224,182,21,2,1,32,253]}}}if(k==='readRadio')return r;if(k==='setRadio'){writes.push(v);return {accepted:true}}if(k==='listRadios')return [r];return null}})
;(async()=>{
for(const [width,height] of [[280,190],[340,210],[240,240],[460,380]]){
let args={config:{},clock:{realNowMillis:Date.now()},environment:{locale:'en',width,height,safeInsets:{left:0,right:0,top:0,bottom:0},typography:new Proxy({},{get:(_,k)=>({scaledFontSize:k==='display'?32:11,fontSize:k==='display'?32:11,lineHeight:1.2})}),colors:new Proxy({},{get:()=>'#123456'})}}
let {scene}=await hook.render(args,{})
r.transmitting=true
r.meters={swr:1.1,powerOut:85}
const tx=(await hook.render(args,{})).scene
const bars=tx.layers.filter(l=>l.id.startsWith('tx-watt-'))
assert(bars.length>=24)
for(let power of [0,25,50,75,85,100]){
assert.equal(bars.filter(l=>l.opacity.input[1]<=power).length,Math.round(bars.length*power/100))
}
assert.equal(tx.layers.find(l=>l.id==='tx-swr').text.value,'radio.swr')
assert(tx.layers.find(l=>l.id==='tx-arc').svg.includes('rotate'))
assert(!tx.layers.some(l=>l.id==='tx-fill'))
if(width===340)require('fs').writeFileSync('tx.json',JSON.stringify(tx.layers.filter(l=>l.id==='tx-arc'||l.id.startsWith('tx-mark-')||l.id==='tx-swr'||bars.includes(l)&&l.opacity.input[1]<=85)))
r.transmitting=false;r.meters={}
const arc=scene.layers.find(l=>l.id==='rx-arc')
assert(arc.svg.includes('#52E2CE'))
const caption=ss=>ss.layers.find(l=>l.id==='receive-level').text.literal
assert.equal(caption(scene),'S9.0')
const switchUnits=()=>hook.onEvent({...args,event:{phase:'activate',controlId:'meter-scale-axis',action:'toggle-scale'}},{})
await switchUnits();assert.equal(caption((await hook.render(args,{})).scene),'~-73 dBm');await switchUnits()
require('fs').writeFileSync(width+'.json',JSON.stringify(scene.layers.filter(l=>l.id==='rx-arc'||l.id.startsWith('arc-tick')||l.id==='receive-level')))
assert.equal(scene.values.kn3aDb,-73);const toggle=()=>hook.onEvent({...args,event:{phase:'activate',controlId:'kn3a-meter',action:'toggle-meter'}},{})
await toggle()
let display=async()=> (await hook.render(args,{})).scene
assert.equal((await display()).layers.find(l=>l.id==='ratio-rx').text.literal,'SWR —')
r.transmitting=true;r.meters.swr=1.4
assert.equal((await display()).layers.find(l=>l.id==='ratio-tx').text.value,'radio.swr')
r.transmitting=false;r.lastTransmission={swrAverage:1.4,endedAtMillis:Date.now()}
let sw=await display()
assert.equal(sw.layers.find(l=>l.id==='ratio-rx').text.literal,'Last SWR 1.4')
for(const val of [1,1.2,1.8,2,2.5,3,4.1]){
 r.lastTransmission.swrAverage=val
 const scene2=await display()
 const live=scene2.layers.filter(l=>l.id.startsWith('ratio-live-'))
 const prev=scene2.layers.find(l=>l.id==='ratio-last')
 const expected=Math.min(live.length,Math.round((val-1)*live.length/2))
 assert.equal(prev?.svg.match(/<rect/g)?.length??0,expected)
 assert.equal(live.filter(l=>l.opacity.input[1]<=val).length,expected)
 if(val===1.2&&width===340)require('fs').writeFileSync('swr.json',JSON.stringify(scene2.layers.filter(l=>l.id.startsWith('ratio-')&&!l.id.startsWith('ratio-live')&&l.id!=='ratio-tx')))
}
let m=sw.controls.find(c=>c.id==='kn3a-meter')
for(let c of sw.controls)if(c!==m)assert(c.x>=m.x+m.width||m.x>=c.x+c.width||m.y>=c.y+c.height||c.y>=m.y+m.height,c.id)
delete r.lastTransmission
await toggle()
assert.equal((await display()).values.kn3aDb,-73)
let btn=scene.controls.filter(c=>c.id.startsWith('passband-kn3a'))
console.log(width,height,btn.length,btn[0]?.y)
assert.equal(btn.length,4)
for(let b of btn){
assert(b.x+b.width<=width&&b.y+b.height<=height)
for(let c of scene.controls)if(c!==b)assert(c.x>=b.x+b.width||b.x>=c.x+c.width||b.y>=c.y+c.height||c.y>=b.y+b.height,c.id)
await hook.onEvent({...args,event:{phase:'activate',controlId:b.id,action:b.event}},{})
const p=writes.at(-1).passband
assert.equal(p.highHz-p.lowHz,Number(b.event.slice(6)))
}
r.transmitting=true
await hook.onEvent({...args,event:{phase:'activate',controlId:btn[0].id,action:btn[0].event}},{})
r.transmitting=false
}
assert.equal(writes.length,16)
})()
