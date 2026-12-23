'use strict'
const {path:p,line:l,oval:e,dot:c,both,part}=require('./shapes.cjs')
const {beat,poses,exists,hide,rot}=require('./motion.cjs')
const inkById={ruby:'#994448',dom:'#452b26',poppy:'#2e2023',flurry:'#443335'}
function lids(a, smile=false) {
 const x=a.eyesAt[0], y=a.lidAt, r=Math.round(13*a.unit)
 const ink=inkById[a.id]||a.ink
 const h=smile?-10:6
 const d='M'+(x-r)+' '+y+' Q'+x+' '+(y+h*1.65)+' '+(x+r)+' '+y
 const line=l(d,ink,smile?5:4.5)
 if(smile&&a.id==='marshal')return [line,...a.eyes.slice(4)]
 return both(line)
}
function mouth(a) {
 const {id,mouthAt:y,unit:q}=a
 if(a.beak) {
  return [
   part('lowerBill',[100,130],[p('M62 132 Q100 118 138 132 Q131 153 100 153 Q69 153 62 132Z','#d78e23'),
    p('M66 133 Q100 123 134 133 Q125 150 100 150 Q75 150 66 133Z','#723820'),e(100,146,15,3.8,'#ff8771')],{
     pose:poses(hide,{sy:.74},{sy:1.24},hide,{sy:1.16}),
     loop:{working:{...beat(a,1,2),scaleY:.28},needs:{...beat(a,2,2),scaleY:.18},done:{...beat(a,4,2),scaleY:.19}}
    }),
   part('bill',[100,120],a.beak,{
    pose:poses(null,{sy:.86},{sy:.7,ty:-1},{sy:.91},{sy:.71,ty:-1}),
    loop:{idle:{...beat(a,0,2),bobY:.65},working:{...beat(a,1,2),scaleY:-.11},needs:{...beat(a,2,2),scaleY:-.06},done:{...beat(a,4,2),scaleY:-.075}}
   })
  ]
 }
 const small=id==='flurry', squirrel=id==='poppy', tough=id==='marshal'
 const dy=squirrel?-1:small?-1:tough?-2:0
 const archY=y+(small?1:0)+dy
 const Y=archY-4
 const grin=[
   p('M86 '+Y+' Q100 '+(Y+1.5)+' 114 '+Y+' C111 '+(Y+16)+' 89 '+(Y+16)+' 86 '+Y+'Z','#733532'),
   p('M91 '+(Y+8)+' Q100 '+(Y+2)+' 109 '+(Y+8)+' Q100 '+(Y+16)+' 91 '+(Y+8)+'Z','#ff9389')
 ]
 const tiny=small||squirrel
 return [
  part('mouth',[100,y],a.mouth,{
    pose:poses(null,{sy:.69,sx:.83,ty:1},hide,{sy:tough?.46:.54,sx:.65,ty:-.3},hide),
    loop:{idle:{...beat(a,0,2),scaleY:.047},working:{...beat(a,1,2),bobX:id==='marshal'?2:0,scaleY:.18},paused:{...beat(a,3),scaleY:.12}}
  }),
  part('surprise',[100,y],[e(100,y,5.3*q,6.6*q,'#69363a'),e(100,y+3*q,3.8*q,2.4*q,'#ee9081')],{
   pose:{...exists('needs'),needs:{ty:dy}},loop:{needs:{...beat(a,2,2),scaleY:.14}}
  }),
  part('grin',[100,archY],tough?[l('M86 149 Q100 162 114 148',a.ink,4.5)]:grin,{
   pose:{...exists('done'),done:{sx:tiny?.85:1,sy:tiny?.83:1}},
   loop:{done:{...beat(a,4,2),scaleY:.12,bobY:.45}}
  })
 ]
}
function face(a) {
 const {id,eyesAt:[x,y],cheeks:[cx,cy]}=a
 const big=id==='dom',bird=id==='chabwick',bunny=id==='ruby',fluffy=id==='flurry'
 const features=[]
 if(a.brows)features.push(part('brows',[100,y-20],a.brows,{
   pose:poses(null,{ty:3}, {ty:-3.2}, {ty:4,sy:.68}, {ty:-.6,sy:.85}),
   loop:{idle:{...beat(a,0,2),bobY:.72},working:{...beat(a,1,2),bobY:1},needs:{...beat(a,2,2),bobY:1.1}}
 }))
 if(a.bangs)features.push(part('bangs',[100,72],a.bangs,{lag:.125,
  pose:poses(null,{ty:1},{rot:-6},{ty:2,rot:4},{ty:-1}),
  loop:poses(rot(a,0,1.5),rot(a,1,3,.4,2),rot(a,2,3),rot(a,3,1.2),{...rot(a,4,4,0,2),bobY:2.1})
 }))
 features.push(
  part('flush',[100,cy],both(e(cx,cy,fluffy?10:8.6,5.1,bird?'#ffb6a3':'#ff8b96',18,.76)),{
   pose:poses(hide,hide,{op:id==='marshal'?0:.46},hide,{op:id==='marshal'?0:1}),
   loop:{done:{...beat(a,4,2),scaleY:.09}}
  }),
  part('eyes',[100,y],a.eyes,{
   pose:poses(null,{ty:2.1,sy:bird?.8:big?.94:.81},{ty:-1,sy:1.13,sx:1.014}, {sy:.26,op:0},{sy:.5,op:0}),
   loop:{
    idle:{...beat(a,0,1,.5),bobX:big?.65:1.08,bobY:.25},
    working:{...beat(a,1,1,-1.2),bobX:bird?1.5:big?2:3.3,bobY:.6,scaleY:.032},
    needs:{...beat(a,2,1,1.9),bobX:bunny?1:1.68,bobY:.7}
   }
  }),
  part('sleepEyes',[100,y],lids(a),{pose:{...exists('paused'),paused:{ty:1.7}}}),
  part('smileEyes',[100,y],lids(a,true),{pose:exists('done'),loop:{done:{...beat(a,4,2,.3),bobY:.85}}})
 )
 if(a.nose)features.push(part('nose',[100,a.mouthAt-11],a.nose,{
  loop:poses({...beat(a,0,2),bobY:.55},{...beat(a,1,2),bobY:1.1},null,{...beat(a,3),bobY:1.25},{...beat(a,4,2),bobY:.72})
 }))
 if(a.blush)features.push(part('pink',[100,139],a.blush))
 features.push(...mouth(a))
 return part('features',[100,y],[],{
   pose:poses(null,{ty:1.4},{ty:-1.2,tx:id==='marshal'||big?-1.4:1},{ty:2},{ty:0}),
   loop:poses({...beat(a,0,1,-.48),bobX:.85,bobY:.35},{...beat(a,1,2,.3),bobY:1.18,bobX:1.05},{...beat(a,2),bobX:1.25,bobY:.95},{...beat(a,3),bobY:1.2},{...beat(a,4,2),bobY:1.6}),
   parts:features
 })
}
module.exports=face
