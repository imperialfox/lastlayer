"""The app at every size it runs at (iPhone upright and on its side, iPad both ways, Mac), light and dark: no sideways
scroll, nothing reading undefined, NaN or null, the launch screen gone, Home's main button, the tab bar and the gear on screen, Enter your cube and the guided step (Q05), and a screenshot of each.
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
            for sel, what in (('[data-name="solve-button"]', 'Solve my cube'), ('#dock .pk-tabbar', 'the tab bar'), ('#dock .ll-gear', 'the Settings gear')):
                box = pg.locator(sel).bounding_box()
                t.ok(box is not None and 0 <= box['x'] and box['x'] + box['width'] <= w and box['y'] + box['height'] <= h, f'{name} {sc}: {what} sits inside the screen')
            g, bar = pg.locator('#dock .ll-gear').bounding_box(), pg.locator('#dock .pk-tabbar').bounding_box()
            t.ok(abs(g['x'] - (bar['x'] + bar['width']) - 8) < 1.5, f'{name} {sc}: the gear sits 8 pt right of the tab bar (D09)')
            last = pg.locator('#pgHome [data-name="hold-hint"]').bounding_box()
            t.ok(pg.evaluate("document.documentElement.scrollHeight") >= last['y'] + last['height'] + 64, f'{name} {sc}: Home scrolls clear of the tab bar')
            bg = pg.evaluate("getComputedStyle(document.body).backgroundColor")
            t.ok(bg == ('rgb(242, 242, 247)' if sc == 'light' else 'rgb(0, 0, 0)'), f'{name} {sc}: the page is the kit’s background ({bg})')
            t.shot(pg, f'{name}-{sc}')
            pg.click('#dock [data-tab="learn"]')
            t.ok(pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 0, f'{name} {sc}: Learn has no sideways scroll')
            t.shot(pg, f'{name}-{sc}-learn')
            # Q05's pages: Enter your cube and the guided step, with their main button reachable and nothing sideways
            pg.click('#dock [data-tab="home"]')
            pg.evaluate("SOLVE.openEnter()")
            for pid, btn, shot in (('pgEnter', '[data-act="next-face"]', 'enter'), ('pgStep', '[data-act="next"]', 'step')):
                if pid == 'pgStep': pg.evaluate("SOLVE.openLesson('foundation.lastLayer')")
                pg.locator(f'#{pid} {btn}').scroll_into_view_if_needed()
                box = pg.locator(f'#{pid} {btn}').bounding_box()
                t.ok(box is not None and box['x'] >= 0 and box['x'] + box['width'] <= w and box['y'] + box['height'] <= h + 0.5, f'{name} {sc}: {shot} page’s main button can be reached on screen')
                sw = pg.evaluate(f"(()=>{{const e=document.getElementById('{pid}');return e.scrollWidth-e.clientWidth}})()")
                t.ok(sw <= 0, f'{name} {sc}: the {shot} page has no sideways scroll ({sw}px)')
                pg.evaluate(f"document.getElementById('{pid}').scrollTop=0")
                t.shot(pg, f'{name}-{sc}-{shot}')
            pg.context.close()
