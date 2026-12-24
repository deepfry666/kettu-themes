"""把 tree-sheet.png 切成动图和静止图。需要 Pillow。用法：python3 pack.py tree-sheet.png"""
import pathlib, sys
from PIL import Image
OUT = pathlib.Path(__file__).resolve().parents[3] / 'eastern-wu-isle/assets/run'
sheet = Image.open(sys.argv[1]).convert('RGBA')
frames = [sheet.crop((i % 9 * 88, i // 9 * 88, i % 9 * 88 + 88, i // 9 * 88 + 88)) for i in range(45)]
frames[0].save(OUT / 'tree.webp', save_all=True, append_images=frames[1:], duration=40, loop=0, quality=86, method=6)
frames[0].save(OUT / 'tree-still.webp', quality=92, method=6)
