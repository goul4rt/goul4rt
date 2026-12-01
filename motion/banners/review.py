# Folhas de revisão: 2 quadros por faixa, 6 faixas por imagem → renders/review-N.png
import sys, pathlib, io
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
root = pathlib.Path(__file__).resolve().parent
keys = sys.argv[1:]
TS = [1.0, 2.7]
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1660, "height": 300})
    errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    tiles = []
    for key in keys:
        errs.clear(); pg.goto((root / "index.html").as_uri() + "?tema=" + key)
        pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(900)
        for t in TS:
            pg.evaluate(f"window.__renderAt({t})")
            im = Image.open(io.BytesIO(pg.screenshot())).resize((830, 150))
            ImageDraw.Draw(im).text((4, 136), f"{key} t={t}", fill="#ff00ff")
            tiles.append(im)
        if errs: print(key, "ERR", errs[:2])
    b.close()
per = 12
for n in range(0, len(tiles), per):
    chunk = tiles[n:n + per]
    sheet = Image.new("RGB", (830, 154 * len(chunk)), "white")
    for i, im in enumerate(chunk): sheet.paste(im, (0, i * 154))
    sheet.save(root / "renders" / f"review-{n // per + 1}.png")
print("ok", len(tiles))
