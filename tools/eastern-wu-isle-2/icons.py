"""线条类图标：分支、合并、issue 这些缩到 16 像素也要一眼认出。运行：python3 -I tools/eastern-wu-isle-2/icons.py
图形用棕色粗线，圆点是深色描边的圈，不加阴影；圆点用奶白、黄、珊瑚红、青搭配，靠细描边分开。"""
import pathlib
OUT = pathlib.Path(__file__).resolve().parents[2] / 'eastern-wu-isle-2/assets/icons/ui'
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

left = line('M13 16v16') + node(13, 10.5) + node(13, 37.5, SUN)
save('branch', 'teal', line('M13 16v16M35 17c0 10-22 6-22 15') + node(13, 10.5) + node(13, 37.5, SUN) + node(35, 11.5, RED))
save('merge', 'purple', line('M13 16v16M13 16c1 9 8 11.5 16 11.5') + node(13, 10.5) + node(13, 37.5, SUN) + node(35.5, 27.5, RED))
save('pull', 'green', left + line('M36 31V20q0-7-6-7') + f'<path d="M31 6v14L24 13Z" fill="{INK}" stroke="{INK}" stroke-width="2" stroke-linejoin="round"/>' + node(36, 37.5, RED))
save('pull-draft', 'gray', left + line('M35.5 10v.1M35.5 22v.1', 5.8) + node(35.5, 37.5))
save('pull-closed', 'red', left + line('M35.5 24v7') + line('M29.5 5.5l12 12M41.5 5.5l-12 12', 4.9) + node(35.5, 37.5))
save('fork', 'blue', line('M12.5 16v2.5a6 6 0 0 0 6 6h11a6 6 0 0 0 6-6V16M24 25v7') + node(12.5, 10.5) + node(35.5, 10.5, RED) + node(24, 37.5, SUN))
save('commit', 'sun', line('M3.5 24h41', 4.8) + node(24, 24, CREAM, 9.8, 3.6) + f'<circle cx="24" cy="24" r="4" fill="{RED}"/>')
save('share', 'pink', line('M13 24 35 12M13 24l22 12', 4.2) + node(12.5, 24, CREAM, 6.2) + node(35.5, 11.5, SUN, 6.2) + node(35.5, 36.5, SEA, 6.2))
save('attachment', 'blue', cased('M38 21.5 23.5 36a9 9 0 0 1-12.7-12.7L25.5 8.6a6.2 6.2 0 0 1 8.8 8.8L20.5 31', CREAM, 3.2, 6.8), .86)
save('link', 'lime', cased('M27 20a8 8 0 0 0-11.5-.5l-5 5A8 8 0 0 0 22 36l2-2', CREAM) + cased('M21 28a8 8 0 0 0 11.5.5l5-5A8 8 0 0 0 26 12l-2 2', RED), .84)
save('webhook', 'peach', line('M24 14 13.5 33M24 14l10.5 19M13 35h22', 4) + node(24, 12, CREAM, 6.4) + node(12, 35, SEA, 6.4) + node(36, 35, RED, 6.4))
save('workflow', 'purple', line('M24 18v6M12.5 30v-1a5 5 0 0 1 5-5h13a5 5 0 0 1 5 5v1', 4) + box(17, 6.5) + box(5.5, 30, SUN) + box(28.5, 30, SEA))
save('state-open', 'green', node(24, 24, CREAM, 13.4, 3.8) + f'<circle cx="24" cy="24" r="5.4" fill="#2F9464"/>', .92, True)
save('state-record', 'pink', node(24, 24, CREAM, 13.4, 3.4) + f'<circle cx="24" cy="24" r="6.8" fill="{RED}"/>', .92, True)
save('state-blocked', 'red', cased('M14.5 24h19', CREAM, 5, 9.4), 1, True)
