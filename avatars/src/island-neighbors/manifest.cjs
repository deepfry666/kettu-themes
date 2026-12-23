'use strict'
const actors=require('./portraits.cjs')
const {keys,body,movingParts}=require('./motion.cjs')
const {ornaments,ground,props}=require('./ornaments.cjs')
const face=require('./expression.cjs')
function portrait(a) {
 const [cx,cy,rx,ry]=a.floor
 return {
   v:1,box:a.box,bg:{linear:a.sky},backdrop:ground(a),defs:a.defs,
   shadow:{cx,cy,rx,ry,fill:a.shade,op:.23},
   body:body(a),parts:[...movingParts(a),face(a),...props(a)],
   face:{kind:'pixel-face',parentPart:'eyes',palette:{},states:{},blink:{rects:a.blink}},
   accents:ornaments(a)
 }
}
const manifest={
 format:1,id:'island-neighbors',version:'1.0.2',name:'动森 · 岛民邻居',
 description:'小润、月兔、雪美、茶茶丸、软糖和信雄。六位岛民的五种动态表情，按个人截图制作，非官方。',
 avatars:actors.map(a=>({
   id:a.id,name:a.name,mode:'fullBleed',
   states:Object.fromEntries(keys.map(key=>[key,'assets/'+a.id+'-'+key+'.webp'])),
   rig:portrait(a)
 }))
}
module.exports=JSON.parse(JSON.stringify(manifest))
if(require.main===module){
 const fs=require('node:fs'),path=require('node:path')
 const target=path.resolve(__dirname,'..','..',manifest.id)
 fs.mkdirSync(path.join(target,'assets'),{recursive:true})
 fs.writeFileSync(path.join(target,'avatars.json'),JSON.stringify(manifest)+'\n')
}
