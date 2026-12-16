// SPDX-License-Identifier: MPL-2.0
import type {SvgSceneLayer} from '@ham2k/extension-sdk'
export const styles=[
 {value:'original',label:'Original cyan'},
 {value:'lcd',label:'Digital LCD'},
 {value:'sdr',label:'Modern SDR'},
 {value:'inset',label:'Recessed display'},
 {value:'match',label:'Matching dashboard'},
 {value:'white',label:'Classic Icom'},
 {value:'lcdTurquoise',label:'Digital LCD – Turquoise'}
]
const glyphs=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg']
const segments=[
 'M3 1H15L13 3H5Z','M16 2V14L14 13V4Z','M16 16V28L14 26V17Z',
 'M3 29H15L13 27H5Z','M2 16L4 17V26L2 28Z','M2 2L4 4V13L2 14Z','M2 15L5 13.8H13L16 15L13 16.2H5Z'
]
// Each segment responds to both the live dial and a pending mouse adjustment.
export function lcd(layers:SvgSceneLayer[],left:number,baseline:number,digit:number,mhz:number,requested:number,follows:boolean,ink:string){
 const topPower=Math.max(3,Math.floor(Math.log10(Math.max(1,requested*1000))))
 const last=mhz<100?0:3
 let x=left
 for(let power=topPower;power>=last;power--){
  const small=power<3,w=digit*(small?.6:1),h=w*30/18
  for(const [i,d] of segments.entries()){
   const samples=glyphs.map(g=>g.includes('abcdefg'[i])?1:0.09)
   for(const src of follows?['radio.frequencyHz','requested']:['requested']){
    const live=src==='radio.frequencyHz'
    layers.push({id:'lcd-'+power+'-'+i+(live?'-rx':'-req'),x,y:baseline-h,width:w,height:h,
     ...(follows?{when:{value:'pending',is:live?0:1}}:{}),
     opacity:{value:src,offset:live?.001:.000001,scale:(live?1:1000)/10**power,truncate:true,modulo:10,input:[0,9],output:[0,1],samples},
     svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 18 30"><path fill="'+ink+'" d="'+d+'"/></svg>'})
   }
  }
  x+=w
  if(power>last&&(power===6||power===3)){
   layers.push({id:'lcd-point-'+power,x,y:baseline-digit*.5,width:digit*.5,height:digit*.5,svg:'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="7" r="2" fill="'+ink+'"/></svg>'})
   x+=digit*.5
  }
 }
}
