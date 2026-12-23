// 把项目横幅和「正在工作」用的小风景烤成图片：原画是带模糊的矢量图，每行一张会让显卡一直重算，侧栏就卡了。
// 运行：node tools/eastern-wu-isle-2/bake-views.mjs <playwright-core 的路径>，需要本机有 Chrome 和 cwebp
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
const { chromium } = await import(pathToFileURL(resolve(process.argv[2], 'index.mjs')).href)
const scene = resolve(import.meta.dirname, '../../eastern-wu-isle-2/assets/scene')
const W = 176, H = 40
const sky = { light: ['#a9ddf2', '#f2fbf3'], dark: ['#13243a', '#35606c'] }
const views = [['island', '128% auto', '100% 88%'], ['forest', '128% auto', '100% 88%'], ['snow', '128% auto', '100% 88%'], ['island', '260% auto', '4% 84%', true], ['forest', '215% auto', '74% 88%']]
const tmp = mkdtempSync(join(tmpdir(), 'views-'))
const browser = await chromium.launch({ channel: 'chrome' })
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 3.5 })
for (const mode of ['light', 'dark']) for (const [i, [name, size, at, flip]] of views.entries()) {
  await page.goto(pathToFileURL(join(scene, `${name}-${mode}.svg`)).href)
  const file = pathToFileURL(join(scene, `${name}-${mode}.svg`)).href, html = join(tmp, 'v.html')
  const { writeFileSync } = await import('node:fs')
  writeFileSync(html, `<style>body{margin:0}div{width:${W}px;height:${H}px;background:url("${file}") ${at}/${size} no-repeat,linear-gradient(${sky[mode]});${flip ? 'transform:scaleX(-1);' : ''}-webkit-mask-image:linear-gradient(${flip ? 270 : 90}deg,transparent,#000 62%)}</style><div></div>`)
  await page.goto(pathToFileURL(html).href); await page.waitForTimeout(120)
  const png = join(tmp, 'v.png'), out = join(scene, `view-${i}-${mode}.webp`)
  await page.screenshot({ path: png, omitBackground: true })
  execFileSync('cwebp', ['-quiet', '-q', '86', '-alpha_q', '90', png, '-o', out]); console.log(out.split('/').pop(), statSync(out).size)
}
await browser.close(); rmSync(tmp, { recursive: true })
