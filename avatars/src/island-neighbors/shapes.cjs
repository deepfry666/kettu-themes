'use strict'
// Coordinates describe a frontal, 200-unit portrait. Each species has its own
// viewBox to preserve the proportions between its face, ears and silhouette.
const path = (d,fill,op) => ({k:'path',d,fill,op})
const line = (d,stroke,sw,op) => ({k:'path',d,stroke,sw,op})
const oval = (cx,cy,rx,ry,fill,rot,op) => ({k:'ellipse',cx,cy,rx,ry,fill,rot,op})
const dot = (cx,cy,r,fill,op) => ({k:'circle',cx,cy,r,fill,op})
// Only absolute M L Q C and Z, in pairs. Curves remain vector geometry.
function reflect(d) {
  let i=0
  if (/[^MLCQZ0-9. ,\-]/.test(d)) throw Error('Mirror requires absolute point pairs: '+d)
  const out=d.replace(/-?(?:\d+\.)?\d+/g, v => i++%2===0?String(+(200-Number(v)).toFixed(3)):v)
  if(i%2) throw Error('Unpaired path')
  return out
}
function mirror(a) {
  if (a.k==='path') return {...a,d:reflect(a.d)}
  return {...a,cx:200-a.cx,...(a.rot?{rot:-a.rot}:{})}
}
const both = (...shapes) => [...shapes,...shapes.map(mirror)]
const part=(id,o,shapes,etc={})=>({id,o,shapes,...etc})
const soft=(id,stops)=>({id,kind:'linear',x1:0,x2:0,y1:0,y2:1,stops:stops.map(([at,color,op])=>({at,color,op}))})
const paint=id=>'url(#'+id+')'
const side = (id,origin,shapes,z='back')=>({id,origin,shapes,z})
const pink='#ffa1a6'
const white='#ffffff'
module.exports={path,line,oval,dot,reflect,mirror,both,part,soft,paint,side,pink,white}
