'use strict'
const {path:p,line:l,oval:e,dot:c,white:w,part}=require('./shapes.cjs')
const {beat,pick,exists}=require('./motion.cjs')
const round=v=>Math.round(v*100)/100
const lemon='#ffce35'
const berry='#f8546a'
const border=(d,fill,sw=2.8,stroke=w)=>({...p(d,fill),stroke,sw})
function drawLocal(shapes,x,y,s=1){
 function pos(num,i){return round((i%2?y:x)+num*s)}
 return shapes.map(q=>{
  const it={...q}
  let i=0
  if(q.d) it.d=q.d.replace(/-?(?:\d+\.)?\d+/g,n=>pos(Number(n),i++))
  if(q.cx!=null){it.cx=pos(q.cx,0);it.cy=pos(q.cy,1)}
  for(const k of ['sw','rx','ry','r'])if(q[k])it[k]=round(q[k]*s)
  return it
 })
}
const star=[border('M0 -11 Q2 -2 10 0 Q2 2 0 11 Q-2 2 -10 0 Q-2 -2 0 -11Z',lemon,2.2)]
const heart=[border('M0 12 C-3 8 -15 2 -13 -6 Q-9 -16 0 -8 Q9 -16 13 -6 C15 2 3 8 0 12Z',berry)]
const accents={
 marshal:[
  border('M-11 5 L4 -10 Q7 -13 10 -10 L12 -8 Q14 -6 11 -3 L-5 12 L-14 14Z','#ffbc42',3.7),
  p('M-10 5 L-5 11 L-13 13Z','#ffebb7'),p('M-13 9 L-9 13 L-14 14Z','#653d28'),
  p('M4 -10 Q7 -13 10 -10 L12 -8 Q14 -6 11 -3 L9 -1 L2 -8Z','#ff6a79'),
  l('M2 -8 L9 -1',w,2)
 ],
 ruby:[border('M0 -14 L5 -6 L14 -4 L8 3 L9 13 L0 9 L-9 13 L-8 3 L-14 -4 L-5 -6Z',lemon,3.8)],
 flurry:[
  border('M-16 -10 Q-6 -12 0 -7 Q6 -12 16 -10 L16 10 Q6 8 0 13 Q-6 8 -16 10Z','#7962ad',3.4),
  p('M-14 -8 Q-5 -10 0 -5 Q6 -10 14 -8 L14 6 Q7 4 0 9 Q-7 4 -14 6Z','#fffbdd'),
  l('M0 -5 L0 9','#c9aa73',1.7),
  p('M6 -8 L10 -9 L10 0 L8 -2 L6 0Z','#f78285')
 ],
 dom:[
  border('M-6 -16 L-2 -4 L-7 -3 L0 11 L-1 -1 L5 -2 L1 -16Z','#ffbc27',3.5),
  l('M10 -1 L17 -8 M12 5 L21 5',w,4)
 ],
 poppy:[
  border('M-14 -8 L14 -11 L16 7 L-12 10Z','#fbd0aa',3.4),
  p('M-14 -8 L0 3 L14 -11Z','#fff9df'),l('M-14 -8 L0 3 L14 -11','#dc815f',2.1),
  ...drawLocal(heart,0,2,.39)
 ],
 chabwick:[
  l('M-7 6 L-7 -10 L10 -14 L10 2',w,8),c(-11,6,7.4,w),c(6,3,7.4,w),
  p('M-9 6 L-9 -11 L12 -16 L12 3 L8 3 L8 -9 L-5 -6 L-5 6Z','#2e59ac'),
  e(-11,6,5.8,4.7,'#2e59ac',-19),e(6,3,5.8,4.7,'#2e59ac',-19)
 ]
}
const qmark=[l('M-8 -6 C-7 -18 10 -17 9 -7 C9 -1 0 -2 0 5',w,10),c(0,13,5.8,w),l('M-8 -6 C-7 -18 10 -17 9 -7 C9 -1 0 -2 0 5','#e45636',5.1),c(0,13,3.2,'#e45636')]
const z=[l('M-8 -5 L5 -8 L-3 7 L10 4',w,7.5),l('M-8 -5 L5 -8 L-3 7 L10 4','#66548a',3.6)]
const coords={
 // work, attention, rest, joy
 marshal:[[152,144],[150,48],[144,62],[156,57]],
 ruby:[[164,63],[169,66],[159,72],[156,67]],
 flurry:[[153,151],[154,54],[146,60],[154,53]],
 dom:[[164,39],[174,42],[167,53],[169,42]],
 poppy:[[150,153],[152,48],[148,63],[159,62]],
 chabwick:[[158,53],[161,53],[156,59],[154,52]]
}
// Props move with the head. The page turns around the lower edge of the spine.
function props(a) {
 const [x,y]=coords[a.id][0]
 const moving=(id,pivot,shapes,loop,parts)=>part(id,pivot,shapes,{
  pose:exists('working'),loop:{working:loop},parts
 })
 const draw=scale=>drawLocal(accents[a.id],x,y,scale)
 if(a.id==='marshal')return [moving('pencil',[x-13,y+13],draw(1.04),
  {...beat(a,1,3),rot:9,bobX:4.6,bobY:-1.7})]
 if(a.id==='poppy')return [moving('letter',[x,y],draw(1.05),
  {...beat(a,1,1,.3),rot:8,bobX:2.5,hop:3.5})]
 if(a.id==='flurry'){
  const leaf=part('leaf',[x,y+8],drawLocal([
   border('M0 8 Q-3 -2 -2 -11 Q0 -13 2 -11 Q3 -2 0 8Z','#fffffc',1.2,'#ddbc83')
  ],x,y),{loop:{working:{...beat(a,1),rot:36}}})
  return [moving('book',[x,y],draw(1.12),{...beat(a,1,2,.15),bobY:1.2,rot:2},[leaf])]
 }
 return []
}
function ornaments(a){
 const [work,look,nap,joy]=coords[a.id], s=round(a.box[2]/193)
 const at=(i,sh,[x,y],how,amp,delay=0,scale=1,beats=1)=>({
  o:[x,y],anim:how,amp,delay,
  speed:how==='drift'?round(10/pick(a,i)):how==='flicker'?round(beat(a,i,beats).freq/2.4):beat(a,i,beats).freq,
  shapes:drawLocal(sh,x,y,s*scale)
 })
 const cheers=['flurry','poppy','dom'].includes(a.id)
 const workAccents={
  ruby:[at(1,accents.ruby,work,'bob',4.5,.08,1.04,2),at(1,star,[177,40],'flicker',0,0,.65,2)],
  dom:[at(1,accents.dom,work,'bob',3.8,.08,1.16,2)],
  chabwick:[at(1,accents.chabwick,work,'bob',5,.08,1.07,2),
    at(1,accents.chabwick,[127,32],'drift',4,.14,.58)]
 }
 return {
  working:workAccents[a.id],
  needs:[at(2,qmark,look,'bob',3.1,.1,1,2)],
  paused:[at(3,z,nap,'bob',2,.09,.95),at(3,z,[nap[0]+10,nap[1]-13],'drift',3,.14,.64)],
  done:[at(4,cheers?heart:star,joy,'bob',3,.05,1.17,2),
        at(4,star,[a.id==='dom'?33:42,a.id==='ruby'?101:123],'bob',3.4,.16,.79,2),
        at(4,star,[joy[0]+9,joy[1]+20],'flicker',0,.27,.58,2)]
 }
}
function ground(a) {
 const [x,y,s]=a.box
 const marks=[[9,34,1.05],[20,14,1.45],[42,7,1.3],[65,10,1.4],[86,21,1.2],[92,42,1.5],[8,61,1.45],[15,79,1.4],[77,87,1.3],[90,68,1.05],[29,91,1.2]]
 return marks.map(([xx,yy,r])=>c(round(x+s*xx/100),round(y+s*yy/100),r*1.55,w,.47))
}
module.exports={ornaments,ground,props}
