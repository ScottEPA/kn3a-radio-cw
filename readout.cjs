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
const options=(await hook.getPanels({},{locale:'en'}))[0].form.find(f=>f.key==='readout').options
assert.equal(options.length,7)
args.environment.colors=new Proxy({},{get:(_,k)=>k==='accent'?'#09ABCF':'#DBE7EA'})
const examples=[]
for(const frequency of [7064140,14045000,146520000,432100000]){
 r.frequencyHz=frequency
 let original
 for(const {value:readout,label} of options){
  args.config={readout,position:'only'}
  const d=(await hook.render(args,ctx)).scene
  assert(d.layers.length<=512)
  assert.equal(new Set(d.layers.map(l=>l.id)).size,d.layers.length)
  const meter=d.layers.filter(l=>/^(rx-arc|tx-arc|arc-tick|tx-mark|receive-level)/.test(l.id))
  if(!original)original=meter
  assert.deepEqual(meter,original)
  assert(d.controls.find(c=>c.id==='frequency-knob'))
  if(readout==='lcd'||readout==='lcdTurquoise'){
   assert(d.layers.find(l=>l.id.startsWith('lcd-point')).svg.includes(readout==='lcd'?'#B9F598':'#70FFED'))
   for(const src of ['requested','radio.frequencyHz']){
    const digits={}
    for(const l of d.layers.filter(l=>l.id.startsWith('lcd-')&&l.opacity?.value===src)){
     const {offset,scale,samples}=l.opacity
     const v=src==='requested'?frequency/1000:frequency
     const val=Math.floor((v+offset)*scale)%10
     const [,power,seg]=l.id.split('-')
     digits[power]??=''
     if(samples[val]===1)digits[power]+='abcdefg'[seg]
    }
    const decoded=Object.keys(digits).reverse().map(k=>['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'].indexOf(digits[k])).join('')
    assert.equal(decoded,String(frequency>=1e8?Math.floor(frequency/1000):frequency))
   }
  }else assert.equal(d.layers.find(l=>l.id==='frequency-khz-radio').text.value,'radio.frequencyHz')
  if(frequency===7064140)examples.push({label,layers:d.layers.filter(l=>/^(frequency-|lcd-|readout-frame|rx-arc|arc-tick|receive-level)/.test(l.id))})
 }
}
require('fs').writeFileSync('styles.json',JSON.stringify(examples))
console.log('7 styles, HF/VHF/UHF, tuning, LCD digit bindings and meter comparison passed')
})()
