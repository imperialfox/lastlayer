"""The app at every size it runs at (iPhone upright and on its side, iPad both ways, Mac), light and dark: no sideways
scroll, nothing reading undefined, NaN or null, the launch screen gone, and a screenshot of each.
LL_LAYOUT_SIZES=iphone picks one size (run.py runs each size as its own job)."""
import os
from harness import BAD_TEXT, UA_IPHONE

SIZES = [('iphone', 390, 844, True), ('iphone-small', 375, 667, True), ('iphone-side', 852, 393, True),
         ('ipad', 820, 1180, True), ('ipad-side', 1180, 820, True), ('mac', 1440, 900, False)]


def run(b, t):
    pick = os.environ.get('LL_LAYOUT_SIZES')
    for name, w, h, phone in [s for s in SIZES if not pick or s[0] in pick.split(',')]:
        for sc in ('light', 'dark'):
            pg = t.page(b, w=w, h=h, sc=sc, touch=phone, ua=UA_IPHONE if phone else None)
            over = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
            t.ok(over <= 0, f'{name} {sc}: no sideways scroll ({over}px)')
            bad = pg.evaluate(BAD_TEXT)
            t.ok(not bad, f'{name} {sc}: no undefined, NaN or null on screen' + (f' ({bad})' if bad else ''))
            t.ok(pg.locator('#splash').count() == 0, f'{name} {sc}: the launch screen has gone')
            box = pg.locator('.home-empty .lede').bounding_box()
            t.ok(box is not None and 0 <= box['x'] and box['x'] + box['width'] <= w, f'{name} {sc}: Home’s text sits inside the screen')
            bg = pg.evaluate("getComputedStyle(document.body).backgroundColor")
            t.ok(bg == ('rgb(242, 242, 247)' if sc == 'light' else 'rgb(0, 0, 0)'), f'{name} {sc}: the page is the kit’s background ({bg})')
            t.shot(pg, f'{name}-{sc}')
            pg.context.close()
