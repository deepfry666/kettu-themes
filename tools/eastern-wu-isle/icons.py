"""界面图标：缩到 16 像素、离远一点也要一眼认出。运行：python3 -I tools/eastern-wu-isle/icons.py
原画在 icon-art/，结果写到 eastern-wu-isle/assets/icons/。
1. 左侧栏和它上面那排（NAV）显示得大，原样用原画，不描边。
2. 其余有图形的（文档、上传、信封……）去掉让边缘发虚的阴影，外围加一圈细边；颜色取底板的同色深一档，不用黑棕色，免得显脏。
3. 线条类（分支、合并、issue、网页、请求……）在这里画：棕色粗线，圆点用奶白、黄、珊瑚红、青。"""
import colorsys, pathlib, re
ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT, ART = ROOT / 'eastern-wu-isle/assets/icons/ui', pathlib.Path(__file__).resolve().parent / 'icon-art/ui'
INK, CREAM, RED, SUN, SEA = '#5E4634', '#FFFDF2', '#F2705A', '#FFD54A', '#35B9A8'
TILE = dict(teal=('#8FDCC5', '#7BCBB3'), green=('#A2DA9C', '#8CCB87'), purple=('#CDA9F2', '#BA92E4'), red=('#F9A58A', '#EF8F72'), gray=('#D2CEC0', '#C0BBAB'), blue=('#A9B9F5', '#94A6EA'), lime=('#CFDC7C', '#BFCD66'), pink=('#F8B2C0', '#EF9DAF'), sun=('#F9DB85', '#F0CB66'), peach=('#F9C79A', '#F1B37E'))

def line(d, w=4.5, c=INK): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round"/>'
def cased(d, c, w=3.7, o=7.4): return line(d, o) + line(d, w, c)
def node(x, y, fill=CREAM, r=5.9, w=3): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}" stroke="{INK}" stroke-width="{w}"/>'
def box(x, y, fill=CREAM): return f'<rect x="{x}" y="{y}" width="14" height="11.5" rx="3.6" fill="{fill}" stroke="{INK}" stroke-width="2.8"/>'

def save(name, tile, body, scale=.8, round_=False):
    a, b = TILE[tile]
    ground = '<circle cx="24" cy="24" r="22" fill="url(#t)"/>' if round_ else '<rect x="1" y="1" width="46" height="46" rx="19.5" fill="url(#t)"/>'
    view = '0 0 48 48' if round_ else '1 1 46 46'
    (OUT / f'{name}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}"><defs><linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{a}"/><stop offset="1" stop-color="{b}"/></linearGradient></defs>{ground}<g transform="translate(24 24) scale({scale}) translate(-24 -24)">{body}</g></svg>')

def deep(color, light=.64, rich=.8):
    """同一个色相，深一档：描边用。"""
    r, g, b = (int(color[i:i + 2], 16) / 255 for i in (1, 3, 5))
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    return '#' + ''.join(f'{round(v * 255):02x}' for v in colorsys.hls_to_rgb(h, l * light, min(1, s * rich * .8)))

def outlined(src, edge=1.7, grow=1.08):
    """给原画加外围细边：把浅色图形照原样再画一份深一档的、粗一圈的垫在底下。"""
    svg = src.read_text()
    INK = deep(re.findall(r'stop-color="(#\w{6})"', svg)[-1])
    m = re.search(r'<g filter="url\(#s\)"><g transform="translate\(24 24\) scale\(([\d.]+)\) translate\(-24 -24\)">(.*)</g></g></svg>$', svg, re.S)
    if not m: return None
    size, body = float(m[1]), m[2]
    def under(tag):
        t = tag[0]
        t = re.sub(r'(stroke-width=")([\d.]+)"', lambda w: f'{w[1]}{float(w[2]) + 2 * edge:g}"', t)
        if (f := re.search(r' fill="(#\w+)"', t)) and 'stroke=' not in t:
            t = t.replace(f[0], f'{f[0]} stroke="{INK}" stroke-width="{2 * edge:g}" stroke-linejoin="round"')
        return re.sub(r'(fill|stroke)="#\w+"', lambda c: f'{c[1]}="{INK}"', t)
    # 本来就是深棕色的图形已经够清楚，不再加粗
    light = re.sub(r'<g fill="#4F3B2C">.*?</g>|<\w+[^>]*(?:fill|stroke)="#4F3B2C"[^>]*/>', '', body, flags=re.S)
    base = re.sub(r'<\w+[^>]*>', under, light)
    svg = re.sub(r'<filter.*?</filter>', '', svg, flags=re.S)
    return svg[:svg.index('<g filter=')] + f'<g transform="translate(24 24) scale({size * grow:.3g}) translate(-24 -24)">{base}{body}</g></svg>'

def folder(src, edge=1.5, INK='#8F5714'):
    """文件夹没有底板，直接沿着外形描一圈细边。"""
    svg = re.sub(r'<defs>.*?</defs>', '', src.read_text(), flags=re.S).replace('<g filter="url(#s)">', '<g>')
    body = svg[svg.index('<g>') + 3:svg.rindex('</g>')]
    base = re.sub(r'<path[^>]*fill="#(?:D9962F|F5C451)"[^>]*>', lambda t: re.sub(r'fill="#\w+"', f'fill="{INK}" stroke="{INK}" stroke-width="{2 * edge:g}" stroke-linejoin="round"', t[0]), ''.join(re.findall(r'<path[^>]*fill="#(?:D9962F|F5C451)"[^>]*/>', body)))
    return svg.replace('<g>', f'<g>{base}', 1)

# 齿轮和芯片的细齿加了边会糊成一团，原画已经够深
PLAIN = {'chip', 'ai-chip'}
NAV = {'pencil', 'chat', 'kanban', 'artifacts', 'alarm', 'store', 'pie', 'account', 'settings', 'sync-device', 'computer', 'layout', 'bug', 'clock', 'terminal'}
for src in sorted(ART.glob('*.svg')):
    if src.stem.startswith('folder'): (OUT / src.name).write_text(folder(src))
    elif src.stem in PLAIN | NAV: (OUT / src.name).write_text(src.read_text())
    elif art := outlined(src): (OUT / src.name).write_text(art)

left = line('M13 16v16') + node(13, 10.5) + node(13, 37.5, SUN)
save('branch', 'teal', line('M13 16v16M35 17c0 10-22 6-22 15') + node(13, 10.5) + node(13, 37.5, SUN) + node(35, 11.5, RED))
save('merge', 'purple', line('M13 16v16M13 16c1 9 8 11.5 16 11.5') + node(13, 10.5) + node(13, 37.5, SUN) + node(35.5, 27.5, RED))
save('pull', 'green', left + line('M36 31V20q0-7-6-7') + f'<path d="M31 6v14L24 13Z" fill="{INK}" stroke="{INK}" stroke-width="2" stroke-linejoin="round"/>' + node(36, 37.5, RED))
save('pull-draft', 'gray', left + line('M35.5 10v.1M35.5 22v.1', 5.8) + node(35.5, 37.5))
save('pull-closed', 'red', left + line('M35.5 24v7') + line('M29.5 5.5l12 12M41.5 5.5l-12 12', 4.9) + node(35.5, 37.5))
save('fork', 'blue', line('M12.5 16v2.5a6 6 0 0 0 6 6h11a6 6 0 0 0 6-6V16M24 25v7') + node(12.5, 10.5) + node(35.5, 10.5, RED) + node(24, 37.5, SUN))
save('commit', 'sun', line('M3.5 24h41', 4.8) + node(24, 24, CREAM, 9.8, 3.6) + f'<circle cx="24" cy="24" r="4" fill="{RED}"/>')
save('share', 'pink', line('M13 24 35 12M13 24l22 12', 4.2) + node(12.5, 24, CREAM, 6.2) + node(35.5, 11.5, SUN, 6.2) + node(35.5, 36.5, SEA, 6.2))
save('attachment', 'blue', line('M38 21.5 23.5 36a9 9 0 0 1-12.7-12.7L25.5 8.6a6.2 6.2 0 0 1 8.8 8.8L20.5 31a3.2 3.2 0 0 1-4.6-4.6L28 14.5', 4.4), .9)
save('link', 'lime', cased('M27 20a8 8 0 0 0-11.5-.5l-5 5A8 8 0 0 0 22 36l2-2', CREAM) + cased('M21 28a8 8 0 0 0 11.5.5l5-5A8 8 0 0 0 26 12l-2 2', RED), .84)
save('webhook', 'peach', line('M24 14 13.5 33M24 14l10.5 19M13 35h22', 4) + node(24, 12, CREAM, 6.4) + node(12, 35, SEA, 6.4) + node(36, 35, RED, 6.4))
save('workflow', 'purple', line('M24 18v6M12.5 30v-1a5 5 0 0 1 5-5h13a5 5 0 0 1 5 5v1', 4) + box(17, 6.5) + box(5.5, 30, SUN) + box(28.5, 30, SEA))
save('state-open', 'green', node(24, 24, CREAM, 13.4, 3.8) + f'<circle cx="24" cy="24" r="5.4" fill="#2F9464"/>', .92, True)
save('state-record', 'pink', node(24, 24, CREAM, 13.4, 3.4) + f'<circle cx="24" cy="24" r="6.8" fill="{RED}"/>', .92, True)
save('state-blocked', 'red', line('M14.5 24h19', 6.4), 1, True)


def paper(src, edge=1.3):
    """文件树里的图标：沿着外形描细边，沙色的几种才不会融进沙色面板。"""
    svg = re.sub(r'<defs>.*?</defs>', '', src.read_text(), flags=re.S).replace('<g filter="url(#s)">', '<g>')
    start = svg.index('<g>') + 3
    shapes = re.match(r'(?:<path[^>]*/>)+', svg[start:])[0]
    keep = [t for t in re.findall(r'<path[^>]*/>', shapes) if 'stroke=' not in t and 'opacity' not in t]
    INK = deep(re.search(r'fill="(#\w{6})"', keep[-1])[1], .66)
    base = ''.join(re.sub(r'fill="#\w+"', f'fill="{INK}" stroke="{INK}" stroke-width="{2 * edge:g}" stroke-linejoin="round"', t) for t in keep)
    return svg[:start] + base + svg[start:]

for src in sorted((ART.parent / 'files').glob('*.svg')): (OUT.parent / 'files' / src.name).write_text(paper(src))

# 原画看不出来的，重画
WIDE = .88
save('globe', 'blue', node(24, 24, CREAM, 18.5, 3.8) + f'<ellipse cx="24" cy="24" rx="8" ry="18.5" fill="none" stroke="{INK}" stroke-width="3.2"/>' + line('M6 24h36', 3.2), WIDE)
save('search-globe', 'blue', line('M33 33l9 9', 7.5) + node(20.5, 20.5, CREAM, 15, 3.8) + f'<ellipse cx="20.5" cy="20.5" rx="6.4" ry="15" fill="none" stroke="{INK}" stroke-width="2.9"/>' + line('M6 20.5h29', 2.9), WIDE)
# 撤回和重做：开口箭头，和回车、叉同样粗细
save('undo', 'sun', line('M16.5 8.500 7 18l9.500 9.500M8 18h20.500a9.500 9.500 0 0 1 0 19H18', 5.1, '#4F3B2C'))
save('redo', 'sun', line('M31.500 8.500 41 18l-9.500 9.500M40 18H19.500a9.500 9.500 0 0 0 0 19H30', 5.1, '#4F3B2C'))
UP, DOWN = 'M13.8 38.5V10.500M6.800 17.500l7-7 7 7', 'M34.200 9.500v28M27.200 30.500l7 7 7-7'
save('activity', 'purple', line(UP, 9.4) + line(DOWN, 9.4) + line(UP, 4.8, CREAM) + line(DOWN, 4.8, SUN), .84)
save('upload', 'green', line('M7.5 28.5V35a6 6 0 0 0 6 6h21a6 6 0 0 0 6-6v-6.5', 5) + line('M24 29V8.5M14.5 17.5 24 8l9.5 9.5', 5.8), .86)
save('download', 'green', line('M7.5 28.5V35a6 6 0 0 0 6 6h21a6 6 0 0 0 6-6v-6.5', 5) + line('M24 8v20.5M14.5 20l9.5 9.5L33.5 20', 5.8), .86)
save('cloud-up', 'blue', f'<path d="M14.5 37a10 10 0 0 1-1.700-19.900A12.5 12.5 0 0 1 36.5 18a9.600 9.600 0 0 1-1.5 19Z" fill="{CREAM}" stroke="{INK}" stroke-width="3.6" stroke-linejoin="round"/>' + line('M24 42V24M16.5 30.5l7.5-7.5 7.5 7.5', 5.2), .88)
save('expand', 'blue', line('M27.5 20.5 39 9M28 8.5h11.5V20M20.5 27.5 9 39M8.5 28v11.5H20', 5.4), .84)
save('shrink', 'blue', line('M40 8 28.5 19.5M28 8.5V20h11.5M8 40l11.5-11.5M8.5 28H20v11.5', 5.4), .84)

# ---- 最后一步：把近黑的墨色调柔和 ----
# 原画和上面的线条用的都是近黑的棕色，摆在浅色底板上又重又脏。换成底板同色系、掺一点点暖棕的深色，
# 深浅按对比度算：和底板 3.5 比 1，看得清又不发黑（图标的底线是 3 比 1）。
def light(c):
    r, g, b = (v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in (int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)))
    return .2126 * r + .7152 * g + .0722 * b

def soft_ink(tile, want=3.5):
    h, _, s = colorsys.rgb_to_hls(*(int(tile[i:i + 2], 16) / 255 for i in (1, 3, 5)))
    goal, best = (light(tile) + .05) / want - .05, None
    for step in range(10, 70):
        own = colorsys.hls_to_rgb(h, step / 100, min(.42, s * .75))
        warm = colorsys.hls_to_rgb(.07, step / 100, .36)
        c = '#' + ''.join(f'{round((a * .78 + b * .22) * 255):02X}' for a, b in zip(own, warm))
        if light(c) <= goal: best = c
    return best

def soften(svg, ink):
    return re.sub(r'(?<==")#[0-9A-Fa-f]{6}(?=")', lambda m: ink if light(m[0]) < .1 else m[0], svg)

for f in sorted(OUT.glob('*.svg')):
    svg = f.read_text()
    stops = re.findall(r'stop-color="(#\w{6})"', svg)
    # 文件夹没有底板，符号用它自己的描边色
    f.write_text(soften(svg, '#8F5714' if f.stem.startswith('folder') or not stops else soft_ink(stops[1] if len(stops) > 1 else stops[0])))

# 看板里状态图标和 PR 图标排在一列，圆底的几个另存一份方圆底的（样式里按名字换上）
for f in sorted(OUT.glob('state-*.svg')):
    svg = f.read_text()
    disc = '<circle cx="24" cy="24" r="22" fill="url(#t)"/>'
    assert disc in svg, f.name
    (OUT / f'sq-{f.name}').write_text(svg.replace(disc, '<rect x="1" y="1" width="46" height="46" rx="19.5" fill="url(#t)"/>').replace('viewBox="0 0 48 48"', 'viewBox="1 1 46 46"'))
