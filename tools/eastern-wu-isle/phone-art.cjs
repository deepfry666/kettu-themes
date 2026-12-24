// 由桌面端的 SVG 画出手机端用的 PNG：iOS 只认位图背景，SVG 会被跳过
// 用法：npm run phone-art（需要本机装有 Google Chrome；别处的路径用 CHROME 指定）
const fs = require('fs'), os = require('os'), path = require('path'), { execFile } = require('child_process');
const A = path.join(__dirname, '../../eastern-wu-isle/assets');
const chrome = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const W = 402, H = 300, SCALE = 2;
// 首页底部有浮动的标签栏，地面往下多铺一截，树和帐篷才不会被挡住
const LIFT = 64;
// x、w：从 1200×420 的风景里截哪一段；tile：陆地后面铺的海面或草地
const scenes = { island: { x: 0, w: 640, tile: 'sea' }, forest: { x: 600, w: 600, tile: 'meadow' }, snow: { x: 600, w: 600, tile: 'snowfield' } };
const url = f => 'file://' + path.join(A, f);
const jobs = [];
for (const mode of ['light', 'dark']) {
  for (const [name, s] of Object.entries(scenes)) {
    const k = W / s.w, h = 420 * k;
    // 顶上渐隐，接到主题底色上
    jobs.push({ out: `scene/${name}-phone-${mode}.png`, w: W, h: H, scale: SCALE, lift: LIFT * SCALE, body: `<div style="position:absolute;inset:0;-webkit-mask-image:linear-gradient(to bottom,transparent ${H - h}px,#000 ${H - h * 0.62}px)">
      <div style="position:absolute;left:0;bottom:0;width:100%;height:${h}px;background:url('${url(`scene/${name}-${mode}.svg`)}') ${-s.x * k}px 0/${1200 * k}px ${h}px no-repeat,url('${url(`scene/${s.tile}-${mode}.svg`)}') 0 0/auto ${h}px repeat-x"></div></div>` });
  }
  jobs.push({ out: `bg/dots-${mode}.png`, w: 56, h: 56, scale: 1, body: `<img src="${url(`bg/dots-${mode}.svg`)}">` });
  jobs.push({ out: `scene/leaves-${mode}.png`, w: 120, h: 120, scale: 1, body: `<img src="${url(`scene/leaves-${mode}.svg`)}">` });
}
// 裁到大小；要抬高的，把最底下几行抹匀后往下接
const finish = `
import sys
from PIL import Image as I, ImageChops as C, ImageFilter as F
src, out, w, h, lift = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:])
a = I.open(src).convert('RGBA').crop((0, 0, w, h))
if lift:
    o = I.new('RGBA', (w, h + lift))
    row = a.crop((0, h - 12, w, h)).resize((w, 1), I.BOX).resize((w, lift + 24)).filter(F.GaussianBlur(8))
    o.paste(row, (0, h - 24))
    m = I.new('L', (1, 24)); m.putdata([255 - i * 11 for i in range(24)])
    o.paste(a.crop((0, 0, w, h - 24)), (0, 0))
    o.paste(a.crop((0, h - 24, w, h)), (0, h - 24), m.resize((w, 24)))
    a = o
if lift:
    # 列表会从风景上经过：标签栏往上的部分调淡，最小的字也有 4.5 比 1；标签栏后面保持原样
    H, near, far, faint = a.height, 72 * 2, 118 * 2, 0.5
    ramp = I.new('L', (1, H)); ramp.putdata([round(255 * (faint + (1 - faint) * min(1, max(0, (far - (H - y)) / (far - near))))) for y in range(H)])
    a.putalpha(C.multiply(a.getchannel('A'), ramp.resize(a.size)))
a.save(out, optimize=True)
`;
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'isl-phone-'));
const run = (j, i) => new Promise((ok, no) => {
  const dir = path.join(tmp, String(i)), html = path.join(dir, 'a.html');
  fs.mkdirSync(dir);
  fs.writeFileSync(html, `<!doctype html><style>*{margin:0}body{position:relative;width:${j.w}px;height:${j.h}px;overflow:hidden}img{display:block}</style>${j.body}`);
  // Chrome 的窗口有最小宽度，小图先截大再裁
  execFile(chrome, ['--headless', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files', '--default-background-color=00000000', `--user-data-dir=${dir}/p`, `--force-device-scale-factor=${j.scale}`, `--screenshot=${path.join(dir, 'a.png')}`, '--window-size=600,400', 'file://' + html], { timeout: 40000 }, e => {
    if (e) return no(e);
    execFile('python3', ['-c', finish, path.join(dir, 'a.png'), path.join(A, j.out), j.w * j.scale, j.h * j.scale, j.lift || 0], e2 => e2 ? no(e2) : ok(console.log(j.out, (fs.statSync(path.join(A, j.out)).size / 1024).toFixed(1) + ' KB')));
  });
});
(async () => {
  const queue = jobs.map((j, i) => [j, i]);
  await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await run(...queue.shift()); }));
  fs.rmSync(tmp, { recursive: true, force: true });
})();
