'use strict'
const {part,mirror}=require('./shapes.cjs')
const keys = ['idle','working','needs','paused','done']
// All secondary motion sits on a whole number of beats per cycle.
const charts = {
 marshal:  [3.8,1.96,1.86,3.85,1.8],
 ruby:     [3.8,1.6,1.50,3.50,1.8],
 flurry:   [3.8,2.4,2.24,4.10,1.8],
 dom:      [3.8,1.35,1.52,3.30,1.8],
 poppy:    [3.8,2.1,1.94,3.65,1.8],
 chabwick: [3.8,1.92,2.25,4.30,1.8]
}
const pick=(a,i)=>charts[a.id][i]
const map=f=>Object.fromEntries(keys.map((k,i)=>[k,f(k,i)]).filter(e=>e[1]))
const poses=(...p)=>map((k,i)=>p[i])
const hide={op:0}
const exists=(...show)=>map(k=>show.includes(k)?null:hide)
const beat=(a,i,n=1,phase=0)=>({freq:+(Math.PI*2*n/pick(a,i)).toFixed(5),...(phase?{phase}:{})})
const rot=(a,i,deg,phase=0,n=1)=>({...beat(a,i,n,phase),rot:deg})
const neck = {
 //  Idle lean, working lean, listening lean, sleep lean, joy offset.
 marshal:[-1.8,1,-10,10,1],
 ruby: [1.3,-1,7,-5,3],
 flurry:[1.7,2,9,-8,-2],
 dom:[-2.5,0,-11,8,3],
 poppy:[2,3,11,-10,-3],
 chabwick:[-3,-2,10,12,5]
}
function body(a) {
 const [lean,work,listen,sleep,delight]=neck[a.id], bunny=a.id==='ruby', big=a.id==='dom', bird=a.id==='chabwick'
 const o=[100,a.eyesAt[1]+8]
 return {
  o,shapes:a.base,
  pose:poses(null,
   {ty:2,rot:work,sy:.99},
   {ty:bunny?2:1,rot:listen},
   {ty:bunny?4:8,rot:sleep,sx:1.024,sy:.92,desat:.16},
   {ty:bunny?4:a.id==='flurry'?5:2.6,rot:delight}),
  loop:poses(
   {...rot(a,0,lean,0.12),bobY:bird?2.9:1.65,scaleY:.012},
   {...rot(a,1,bird?5.5:big?4.8:bunny?3.2:2,-.25),bobX:big?3.7:1.5,bobY:bird?4.4:big?4:2.05,scaleY:big?.045:.024},
   {...rot(a,2,2.8),hop:bunny?3:4.5,scaleY:.017},
   {...rot(a,3,1.6,.1),bobY:2.3,scaleY:-.028},
   {...rot(a,4,bunny?3.6:big?6.5:5.5),hop:bunny?7:big?16:8.8,scaleY:bunny?.028:.043}
  )
 }
}
function movingParts(a) {
 const {id,origin,shapes,z}=a.movable
 const horn=id==='horn', pad=id==='pad', bunny=a.id==='ruby'
 const amount=bunny?1.25:horn?.82:pad?.4:1
 return [1,-1].map(s=>{
  const left=s===1
  const motion=(i,d,phase=0,n=1)=>rot(a,i,+(s*amount*d).toFixed(3),phase,n)
  return part(id+(left?'L':'R'),[left?origin[0]:200-origin[0],origin[1]],
   left?shapes:shapes.map(mirror),{
    layer:z,lag:left?.09:.17,
    pose:poses(null,{rot:-2*s},{rot:(left?-9:3)*amount*s,ty:left?-1:0},
      {rot:-(bunny?15:horn?6:pad?2:9)*s,ty:pad?3:2},{rot:(horn?4:-6)*s}),
    loop:poses(
     {...motion(0,bunny?3:4.5,left?0:1.8,left?2:1),bobY:.7},
     {...motion(1,bunny?5.5:6.4,left?.2:1.7,2),bobY:pad?3:1.6,bobX:pad?1.8*s:0},
     {...motion(2,5,left?0:1.6,2),bobY:1.2},
     motion(3,2.8,left?0:.26),
     {...motion(4,bunny?6:8.3,left?0:.5,2),bobY:2}
    )
   })
 })
}
module.exports={keys,pick,map,poses,exists,hide,beat,rot,body,movingParts}
