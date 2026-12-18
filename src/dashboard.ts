import {drawSteps,steps,ready} from './waterfall.ts'
// SPDX-License-Identifier: MPL-2.0
import { arrange,scopeRows } from './wide.ts'
import { drawRef,nextRef } from './ref.ts'
import { toolbar } from './span.ts'
import { createRadioPanel } from './radio.ts'
import { rows,drawWF } from './waterfall.ts'
import { createBandScope,wfKey } from './scope/band-scope.ts'
import type {PanelHook} from '@ham2k/extension-sdk'

export function dashboard(host:any):PanelHook {
 const face=createRadioPanel(host), scope=createBandScope(host)
 const settings=(a:any)=>({...a,config:{...a.config,radio:a.config.radio==='auto'?'A':a.config.radio,
   display:a.config.display==='pan'?'spectrum':a.config.display}})
 return {
  async getPanels(a,c){
   const [radio]=await face.getPanels(a,c),[band]=await scope.getPanels(a,c)
   return [{...radio,title:'KN3A Icom Radio + Band Scope',description:'Icom controls, meters, waterfall, spots and callsign tags',
    on:['radio','tick:1','spots','qso','qsoLogged','operation'],config:band.config,
    form:[...radio.form!.filter((f:any)=>!['display','colors','trace'].includes(f.key)),
     {type:'field',fieldType:'select',key:'position',label:'Radio panel position',value:'left',options:[
      {value:'left',label:'Left'},{value:'right',label:'Right'},{value:'top',label:'Top'},{value:'only',label:'Radio only'}]},
     {type:'field',fieldType:'checkbox',key:'spanButtons',label:'Show scope span presets',value:true},
     {type:'field',fieldType:'checkbox',key:'refButtons',label:'Show radio REF controls',value:true},
     {type:'field',fieldType:'checkbox',key:'refSlider',label:'Show REF slider when space permits',value:true},
     {type:'field',fieldType:'checkbox',key:'wfButtons',label:'Show WF controls by radio and band',value:true},
     {type:'field',fieldType:'checkbox',key:'fineButtons',label:'Show Fine Tune below radio controls',value:false},
     {type:'field',fieldType:'checkbox',key:'fineToolbar',label:'Replace span presets with Fine Tune',value:false},
     {type:'field',fieldType:'select',key:'scopeFrequency',label:'Frequency label on scope',value:'auto',options:[
      {value:'auto',label:'Auto (hide when centered)'},{value:'show',label:'Always show'},{value:'hide',label:'Always hide'}]},
     ...band.form!.filter((f:any)=>f.key!=='radio').map((f:any)=>f.key==='display'?{...f,options:[...f.options,{value:'off',label:'Off'}]}:f)]}]
  },
  async render(a,c){
   const e=a.environment
   if(!e)return face.render(a,c)
   const pos=a.config.position??'left', edge=e.safeInsets
   const w=e.width-edge.left-edge.right,h=e.height-edge.top-edge.bottom
   const off=pos==='only'||a.config.display==='off'
   const side=!off&&pos!=='top'&&w>=680
   const wide=!side&&w>=1080&&h>=104
   const fw=Math.min(w,354), extra=w-fw
   const dx=side?(pos==='right'?extra:0):Math.floor(extra/2)
   const environment={...e,safeInsets:{...edge,left:edge.left+dx,right:edge.right+extra-dx}}
   const swap=w>=236&&!off&&a.config.fineToolbar===true&&!a.config.scope
   const layout={...a.config,swap}
   const result=await face.render({...a,environment,config:{...a.config,combined:true,wideRow:wide,display:'off'}},c)
   if(result.kind!=='svgScene')return result
   const doc=result.scene
   const rightWidth=Math.floor(extra/2)-16
   const right=wide&&!off?scopeRows(layout,rightWidth,edge.top):[]
   if(wide)arrange(doc,edge.left,w,edge.top,!right.length)
   if(off)return result
   const bottom=Math.max(0,...doc.layers.filter(l=>l.id!=='face'&&l.id!=='confirmation').map(l=>Number(l.y)+Number(l.height)).filter(Number.isFinite))
   const y=side?edge.top+4:Math.max(wide?edge.top+102:0,Math.ceil(bottom)+6)
   const x=edge.left+(side&&pos==='left'?fw:0)+4
   const width=w-(side?fw:0)-8,height=edge.top+h-y-6
   if(width<160||height<(a.config.display==='waterfall'||a.config.display==='spectrum'?60:100))return result
   const groups=wide?right:rows(width,height,layout)
   const bar=!wide&&groups.length?groups[groups.length-1].y+28:0
   const showDial=a.config.scopeFrequency==='show'||(a.config.scopeFrequency!=='hide'&&side)
   const scopeArgs=settings(a)
   const sub=await scope.render({...scopeArgs,config:{...scopeArgs.config,showDial},environment:{...e,width,height:height-bar,safeInsets:{left:0,right:0,top:0,bottom:0}}},c)
   if(sub.kind==='scene'){
    const pane=sub.scene.controls?.find(v=>v.kind==='bandScope')
    if(pane){
     doc.controls!.push({...pane,x,y:y+bar,width,height:height-bar,after:'face'})
     if(groups.length){
      const r=await host.readRadio(pane.radio,pane.scope?{scope:pane.scope}:undefined)
      for(const group of groups){
       const rx=(wide?edge.left+w-rightWidth-8:x)+group.x,ry=(wide?0:y)+group.y,slider=group.w===330
       if(group.name==='fine'){
        const pad=group.w-228
        if(pad)doc.layers.push({id:'fineBar-title',x:rx,y:ry+1,width:70,height:20,text:{literal:'FINE TUNE',size:10,align:'center',color:'#60E2D4'}})
        drawSteps(doc,rx+pad,ry,r,'fineBar');continue
       }
       if(group.name==='span'){toolbar(doc,pane,r,rx,ry,group.w);continue}
       if(group.name==='wf'){drawWF(doc,rx,ry,5-Number(pane.waterfallFloor),wfKey(r));continue}
       drawRef(doc,r,rx,ry)
       if(slider&&(nextRef(r,-1)!==undefined||nextRef(r,1)!==undefined)){
        const s=r.spectrum
        doc.values!.refDb=s.refLevelDb
        doc.controls!.push({id:'ref-slide',kind:'nativeSlider',label:'Radio REF (dB)',value:'refDb',min:s.refMinDb,max:s.refMaxDb,step:s.refStepDb,x:rx+175,y:ry,width:155,height:22,continuous:false,event:'ref-slide:'+encodeURIComponent(r.id)})
       }
      }
     }
    }
   }
   return {...result,kind:'scene'}
  },
  async onEvent(a,c){
   const inBar=a.event.controlId?.startsWith('fineBar')
   const step=steps.find(v=>a.event.controlId===(inBar?'fineBar':'fine')+v)
   if(step){
    if(a.config.scope||(inBar?a.config.fineToolbar:a.config.fineButtons)!==true||a.event.phase!=='activate')return {values:{}}
    const selection=typeof a.config.radio==='string'&&a.config.radio!=='auto'?a.config.radio:undefined
    const r=await host.readRadio(selection)
    if(!ready(r)||a.event.action!==a.event.controlId+':'+encodeURIComponent(r.id))return {values:{}}
    const reply=await host.setRadio({id:r.id,...(selection?{selection}:{}),frequencyHz:r.frequencyHz+step})
    if(!reply?.accepted)throw Error('Frequency change unavailable')
    return {values:{}}
   }
   const slide=a.event.controlId==='ref-slide'
   if(slide||a.event.controlId==='ref-down'||a.event.controlId==='ref-up'){
    if(a.event.phase!==(slide?'commit':'activate')||(slide&&a.config.refSlider===false)||a.config.refButtons===false||a.config.scope)return {values:{}}
    const selection=typeof a.config.radio==='string'&&a.config.radio!=='auto'?a.config.radio:undefined
    const r=await host.readRadio(selection)
    if(!r?.id||a.event.action!==a.event.controlId+':'+encodeURIComponent(r.id))return {values:{}}
    let refLevelDb=nextRef(r,a.event.controlId==='ref-down'?-1:1)
    if(slide){
     if(!Number.isFinite(a.event.value)||(nextRef(r,-1)===undefined&&nextRef(r,1)===undefined))return {values:{}}
     const {refMinDb:lo,refMaxDb:hi,refStepDb:step}=r.spectrum
     refLevelDb=Number(Math.min(hi,Math.max(lo,lo+step*Math.round((a.event.value!-lo)/step))).toFixed(3))
    }
    if(refLevelDb===undefined)return {values:{}}
    const reply=await host.setRadioSpectrum({id:r.id,...(selection?{selection}:{}),refLevelDb})
    if(!reply?.accepted)throw Error('Radio REF adjustment unavailable')
    return {values:{}}
   }
   return /^(scope|spot|wf-up|wf-down|span[0-9]+):/.test(a.event.action||'')?scope.onEvent!(settings(a),c):face.onEvent!(a,c)
  }
 }
}
