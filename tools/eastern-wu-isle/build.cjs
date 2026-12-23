// 由 tools/<主题>/theme.source.css 生成 <主题>/theme.css。不带参数时是 eastern-wu-isle
// 等价展开：把末段里的 :is(.a,.b,…) 拆成普通选择器，让浏览器能按类名、属性、标签直接跳过，优先级不变
const path=require('path');
const fs=require('fs'),pc=require('postcss'),sp=require('postcss-selector-parser');
const name=process.argv[2]||'eastern-wu-isle';
const src=path.join(__dirname,'..',name,'theme.source.css'),out=path.join(__dirname,'../..',name,'theme.css');
const root=pc.parse(fs.readFileSync(src,'utf8'));
const spec=n=>{let a=0,b=0,c=0;n.each(x=>{if(x.type=='id')a++;else if(x.type=='class'||x.type=='attribute')b++;else if(x.type=='tag')c++;else if(x.type=='pseudo'){if(/^::/.test(x.value))c++;else if(/^:(is|not|has)$/.test(x.value)){let m=[0,0,0];x.nodes.forEach(s=>{const q=spec(s);if(q[0]*1e4+q[1]*100+q[2]>m[0]*1e4+m[1]*100+m[2])m=q});a+=m[0];b+=m[1];c+=m[2]}else if(x.value!=':where')b++}});return[a,b,c]};
const k=s=>s[0]*1e4+s[1]*100+s[2];let ex=0,skip=[];
const once=sel=>{ // sel: 选择器字符串；返回展开后的数组或 null
  let out=null;sp(r=>{const s=r.first;let last=[];for(const n of s.nodes){if(n.type=='combinator')last=[];else last.push(n)}
    const hasKey=last.some(n=>n.type=='class'||n.type=='attribute'||(n.type=='tag'));
    const is=last.find(n=>n.type=='pseudo'&&n.value==':is'&&n.nodes.length>=1);
    if(!is||hasKey)return;
    const args=is.nodes;if(args.some(a=>a.some(n=>n.type=='combinator'))&&(last[0]!==is)){skip.push(sel.slice(0,80));return}
    const mx=Math.max(...args.map(a=>k(spec(a))));out=[];
    for(const a of args){let pad='';let t=a.toString().trim();let q=spec(a);if(k(q)!=mx){const d=mx-k(q);if(d%100||d<0){skip.push('spec '+t);out=null;return}
        if(!/^:root/.test(sel.trim())){skip.push('noroot '+t);out=null;return}pad=':root'.repeat(d/100);if(/::[\w-]+$/.test(a.toString().trim())){out=null;return}}
      // 标签名必须放在最前
      let txt='';for(const n of s.nodes)txt+=(n===is)?'\u0001':n.toString();out.push(pad+txt.replace('\u0001',t).trim())}
  }).processSync(sel);return out};
const full=sel=>{const r=once(sel);if(!r)return[sel];ex++;return r.flatMap(full)};
root.walkRules(r=>{if(r.parent.type=='atrule'&&/keyframes/.test(r.parent.name))return;const n=r.selectors.flatMap(full);r.selector=[...new Set(n)].join(', ')});
fs.writeFileSync(out,root.toString());console.log('已生成 theme.css，展开',ex,'处');
