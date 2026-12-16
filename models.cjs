const assert=require('node:assert/strict')
let expected,count,hook,def,writes=[]
global.__halo={defineExtension:d=>def=d,sharedModules:new Proxy({},{get:(_,k)=>k.endsWith('operation-data')?require('@ham2k/lib-operation-data'):({BIGCTY:{entities:{}},useBuiltinCountryFile(){},bandForFrequency:()=>'40m'})})}
require('./build/index.js')
let r={name:'Icom IC-7300 MK2',id:'radio1',mode:'CW',status:'connected',canTune:true,frequencyHz:7047400,meters:{},powerWatts:100,tuner:'bypassed',antennas:{rx:'ANT',tx:'ANT',rxPorts:['ANT'],txPorts:['ANT']},passband:{lowHz:-125,highHz:125}}
def.onActivation({registerHook:(k,h)=>hook=h.hook,hostCall:async(k,v)=>{if(k==='sendRadioRaw'){if(v.bytes[4]!==21)return {accepted:true,reply:{bytes:[254,254,224,v.bytes[2],...v.bytes.slice(4,-1),0,253]}};count++;assert.deepEqual(v.bytes,[254,254,expected,224,21,2,253]);return {accepted:true,reply:{bytes:[254,254,224,expected,21,2,1,32,253]}}}if(k==='readRadio')return r;if(k==='setRadio'){writes.push(v);return {accepted:true}}if(k==='listRadios')return [r];return null}})
;(async()=>{
for(const [width,height] of [[280,190],[340,210],[240,240],[460,380]]){
let args={config:{},clock:{realNowMillis:Date.now()},environment:{locale:'en',width,height,safeInsets:{left:0,right:0,top:0,bottom:0},typography:new Proxy({},{get:(_,k)=>({scaledFontSize:k==='display'?32:11,fontSize:k==='display'?32:11,lineHeight:1.2})}),colors:new Proxy({},{get:()=>'#123456'})}}

for (const [name,addr,full,cfg] of [
 ['Icom IC-7300',148,100,{}],['Icom IC-705',164,10,{}],['Icom IC-7300 MK2',182,100,{}],
 ['Portable',164,10,{radio:'radio1',meterModel:'portable'}],['FT-891',null,100,{}]]) {
 r.name=name; expected=addr; count=0
 args.config=cfg
 const {scene}=await hook.render(args,{})
 if(addr){
 assert.equal(count,1)
 assert.equal(scene.values.kn3aDb,-73)
 assert.equal(scene.layers.find(l=>l.id==='tx-mark-100').text.literal,full+'W')
 assert.equal(scene.controls.filter(c=>c.id.startsWith('passband-kn3a')).length,4)
 }else assert.equal(count,0)
 r.transmitting=true;count=0;await hook.render(args,{});assert.equal(count,0);r.transmitting=false
}
console.log(width,'passed')
}
})()
