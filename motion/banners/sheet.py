# Quadros rápidos de uma ou mais faixas: python3 sheet.py natal ano_novo ... → renders/sheet-<key>.png
import sys, pathlib, io
from playwright.sync_api import sync_playwright
from PIL import Image
root = pathlib.Path(__file__).resolve().parent
TS = [0.0, 0.8, 1.6, 2.4, 3.2]
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 1660, "height": 300})
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    for key in sys.argv[1:]:
        errs.clear()
        pg.goto((root / "index.html").as_uri() + "?tema=" + key)
        pg.wait_for_timeout(700)
        shots = []
        for t in TS:
            pg.evaluate(f"window.__renderAt({t})")
            shots.append(Image.open(io.BytesIO(pg.screenshot())).resize((830, 150)))
        sheet = Image.new("RGB", (830, 150 * len(shots) + 4 * (len(shots) - 1)), "white")
        for i, im in enumerate(shots): sheet.paste(im, (0, i * 154))
        out = root / "renders" / f"sheet-{key}.png"; sheet.save(out)
        print(key, "ERR " + " | ".join(errs) if errs else "ok", out)
    b.close()
