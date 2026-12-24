// 正在干活的果树：88×88，45 帧，每帧 40 毫秒，一轮 1.8 秒。
// 用法：在装了 playwright-core 的目录里运行 node tree.mjs，得到 tree-sheet.png（9 列 5 行），
// 再运行 python3 pack.py tree-sheet.png，写出 assets/run/tree.webp 和 tree-still.webp。
import {createRequire} from 'node:module'
const {chromium} = createRequire(process.cwd() + '/')('playwright-core')
const N=45, cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), seg=(t,a,b)=>cl((t-a)/(b-a)), back=x=>1+2.4*(x-1)**3+1.4*(x-1)**2
const apple=(x,y,s=1,o=1,r=0)=>s<=0.02||o<=0.02?'':`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" opacity="${o}"><path d="M0-7c1-3 3-4.500 5.500-5" fill="none" stroke="#8a5a34" stroke-width="2.600" stroke-linecap="round"/><circle r="8.400" fill="#e4523f"/><circle cx="-2.800" cy="-2.800" r="2.300" fill="#ff9d86"/></g>`
export const frame=t=>{
  const u=seg(t,0,.46), env=Math.sin(Math.PI*u)**.7
  const sway=u<1?8.5*env*Math.sin(u*Math.PI*5):0, idle=2.2*Math.sin(2*Math.PI*(t-.46)/.54)*(t>.46?1:0)
  const lean=sway*.45+idle*.5, top=sway*.75+idle*.6
  const sq=1+.055*env*Math.cos(u*Math.PI*10), land=seg(t,.40,.52), pop=t>.40&&t<.52?Math.sin(land*Math.PI)*.03:0
  // 掉落的果子：离枝、落地、弹一下、淡出；最后长出新的
  const fall=seg(t,.24,.40), hop=seg(t,.40,.56), roll=seg(t,.56,.72), fade=seg(t,.70,.80), grow=seg(t,.80,.98)
  const y=t<.40?46+(76-46)*fall**2:76-11*Math.sin(Math.PI*hop), x=65+5*fall+4*hop+2*roll
  const loose=t>=.24
  const crown=`<g transform="rotate(${top} 44 58) translate(44 58) scale(${2-sq} ${sq+pop}) translate(-44 -58)">
    <g fill="#58a347"><circle cx="24" cy="41" r="20"/><circle cx="64" cy="41" r="20"/><circle cx="44" cy="25" r="22"/><rect x="20" y="36" width="48" height="25.500" rx="12"/></g>
    <g fill="#6cbc4b"><circle cx="24" cy="39.500" r="17.500"/><circle cx="64" cy="39.500" r="17.500"/><circle cx="44" cy="24" r="19.500"/><rect x="22" y="33" width="44" height="25" rx="12"/></g>
    <path d="M31 17c3-5 8-7.500 13-7.500M12.500 36c1-4 3-6.500 6-8" fill="none" stroke="#b7e58c" stroke-width="4.500" stroke-linecap="round"/>
    ${apple(28,40)}${loose?(grow>0?apple(62,42,back(grow)):''):apple(62,42)}</g>`
  return `<g transform="translate(44 84) scale(.93) translate(-44 -84)"><ellipse cx="44" cy="81" rx="${31}" ry="5" fill="#7fb35f" opacity=".55"/><g transform="rotate(${lean} 44 82)"><path d="M37 54h14l2.500 27.500h-19Z" fill="#a06c3c"/><path d="M37.500 56h5l-.5 25h-7Z" fill="#bb8650"/>${crown}</g>${loose&&fade<1?apple(x,y,1,1-fade,fall*30+hop*60+roll*25):''}</g>`
}
const b=await chromium.launch({channel:'chrome'}).catch(()=>chromium.launch()); const p=await b.newPage({viewport:{width:88*9,height:88*5}})
await p.setContent(`<style>body{margin:0;background:transparent;display:grid;grid-template-columns:repeat(9,88px)}svg{display:block}</style>`+Array.from({length:N},(_,i)=>`<svg width="88" height="88" viewBox="0 0 88 88">${frame(i/N)}</svg>`).join(''))
await p.screenshot({path:'tree-sheet.png',omitBackground:true}); await b.close()
