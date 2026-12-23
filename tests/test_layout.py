"""The app at every size it runs at (iPhone upright and on its side, iPad both ways, Mac), light and dark: no sideways
scroll, nothing reading undefined, NaN or null, the launch screen gone, Home's main button, the tab bar and the gear on screen, Enter your cube and the guided step (Q05), Practise and its longest case (Q06), and a screenshot of each.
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
            # Q06: the Practise tab and its longest case (Y perm, 17 moves with their fingers), Next case always in view
            pg.evaluate("SOLVE.G&&[...document.querySelectorAll('.pk-push.pk-on')].reverse().forEach((p)=>Parts.pop(p))")
            pg.wait_for_function("!document.querySelector('.pk-push.pk-on')&&!document.getElementById('dock').inert")
            pg.click('#dock [data-tab="practise"]')
            t.ok(pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 0, f'{name} {sc}: Practise has no sideways scroll')
            t.shot(pg, f'{name}-{sc}-practise')
            pg.click('#pgPractise [data-set="pll"]')
            t.shot(pg, f'{name}-{sc}-case')
            # the longest case, drawn by going round to it
            for _ in range(12):
                if pg.evaluate("PRACTISE.P.order[PRACTISE.P.at].id") == 'pll-diagonal': break
                pg.click('#pgCase [data-do="next"]')
            pg.click('#pgCase [data-do="show"]')
            pic, nxt = pg.locator('#pgCase [data-name="case-picture"]').bounding_box(), pg.locator('#pgCase [data-do="next"]').bounding_box()
            t.ok(pic['y'] >= 0 and pic['y'] + pic['height'] <= h and nxt['y'] + nxt['height'] <= h + 0.5, f'{name} {sc}: the case and Next case are on screen together')
            t.ok(pg.evaluate("$('pgCase').scrollWidth-$('pgCase').clientWidth") <= 0, f'{name} {sc}: Practise a case has no sideways scroll')
            t.shot(pg, f'{name}-{sc}-case-moves')
            pg.evaluate("Parts.closeAll();Parts.pop($('pgCase'))")
            # Q08: the warm-up on its longest case (Y perm) and on a 3D one, picture and Done on screen together, and reachable text
            pg.wait_for_function("!document.querySelector('.pk-push.pk-on')&&!document.getElementById('dock').inert")
            pg.evaluate("(()=>{D.settings.warmup={date:dayOf(),cases:['pll-diagonal','corner-up','oll-line']};WARMUP.open()})()")
            for shot in ('warm', 'warm-3d'):
                pic, dn = pg.locator('#pgWarm .ll-warmpic').bounding_box(), pg.locator('#pgWarm [data-act="done"]').bounding_box()
                t.ok(pic['y'] >= 0 and pic['y'] + pic['height'] <= dn['y' if w < h else 'height'] + (0 if w < h else h) and dn['y'] + dn['height'] <= h + 0.5, f'{name} {sc}: {shot} shows its picture and Done together')
                t.ok(pg.evaluate("$('pgWarm').scrollWidth-$('pgWarm').clientWidth") <= 0, f'{name} {sc}: {shot} has no sideways scroll')
                t.shot(pg, f'{name}-{sc}-{shot}')
                pg.locator('#pgWarm [data-do="show"]').scroll_into_view_if_needed()
                pg.click('#pgWarm [data-act="done"]')
            pg.evaluate("Parts.pop($('pgWarm'))")
            # Q07: a long scramble with its fingers, the timer, and the results; the main button always on screen
            pg.wait_for_function("!document.querySelector('.pk-push.pk-on')&&!document.getElementById('dock').inert")
            pg.evaluate("(()=>{D.settings.speedTest={date:dayOf(),level:'intermediate',scramble:\"D2 F' U2 B' D2 L2 F' U2 R2 B2 L2 B' R' D' B2 L' U' F2 R2 D2 B' U\",solves:[{ms:108300},{ms:131000},{ms:99000},{ms:120000}]};D.settings.splits=true;SPEED.open()})()")
            fits = lambda n: pg.evaluate("n=>{const r=document.querySelector(`#pgTest [data-name=\"${n}\"]`).getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+0.5&&$('pgTest').scrollWidth<=$('pgTest').clientWidth}", n)
            t.ok(fits('ready-button'), f'{name} {sc}: Ready is on screen under a long scramble, with nothing sideways')
            if name == 'iphone-side': t.ok(fits('scramble'), f'{name} {sc}: the whole scramble is in view')
            t.shot(pg, f'{name}-{sc}-speed')
            pg.click('#pgTest [data-do="ready"]')
            t.shot(pg, f'{name}-{sc}-timer')
            r = pg.evaluate("(()=>{const a=$('llTimer').getBoundingClientRect();return [a.left,a.top,a.width,a.height].join()})()")
            t.ok(r == f'0,0,{w},{h}', f'{name} {sc}: the timer covers the whole screen ({r})')
            pg.click('#llTimer [data-name="cancel-button"]')
            pg.evaluate("(()=>{SPEED.C.phase='solving';SPEED.C.split=false;SPEED.C.t0=Date.now()-114000;SPEED.C.at=0;document.querySelector('#llTimer [data-name=\"timer-area\"]').dispatchEvent(new KeyboardEvent('keydown',{key:' ',bubbles:true}))})()")
            t.ok(pg.evaluate("$('pgTest').dataset.screen") == 'LL-014' and fits('done-button'), f'{name} {sc}: the results show Done on screen')
            t.shot(pg, f'{name}-{sc}-results')
            pg.click('#pgTest [data-do="done"]')
            t.shot(pg, f'{name}-{sc}-times')
            # Q11: the Algorithms tab on its longest set, and a long PLL case with a regrip; Play in reach, nothing sideways
            pg.evaluate("[...document.querySelectorAll('.pk-push.pk-on')].reverse().forEach((p)=>Parts.pop(p))")
            pg.wait_for_function("!document.querySelector('.pk-push.pk-on')&&!document.getElementById('dock').inert")
            pg.click('#dock [data-tab="algs"]')
            cut = pg.evaluate("[...document.querySelectorAll('#dock .pk-tab span')].filter(e=>e.scrollWidth>e.closest('.pk-tab').clientWidth).length")
            t.ok(cut == 0, f'{name} {sc}: all four tab names fit')
            for i in (3, 4):
                pg.click(f'#pgAlgs [data-name="set-picker"] button >> nth={i}')
                t.ok(pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth") <= 0, f'{name} {sc}: Algorithms has no sideways scroll')
                t.shot(pg, f'{name}-{sc}-algs-{i}')
            pg.click('#pgAlgs [data-id="full-pll-ga"]')
            t.shot(pg, f'{name}-{sc}-alg')
            pg.locator('#pgAlg [data-do="play"]').scroll_into_view_if_needed()
            cube, tile = pg.locator('#pgAlg [data-name="cube-area"]').bounding_box(), pg.locator('#pgAlg [data-do="play"]').bounding_box()
            t.ok(cube['y'] >= 0 and max(cube['y'] + cube['height'], tile['y'] + tile['height']) <= h + 0.5, f'{name} {sc}: the cube and Play are on screen together ({cube["y"]:.0f})')
            t.ok(pg.evaluate("$('pgAlg').scrollWidth-$('pgAlg').clientWidth") <= 0, f'{name} {sc}: Case has no sideways scroll')
            pg.evaluate("Parts.pop($('pgAlg'))")
            pg.wait_for_function("!document.querySelector('.pk-push.pk-on')&&!document.getElementById('dock').inert")
            # Q10's pages: nothing sideways, the pinned cube in view with its list scrolled, and both drills usable
            for pid, opener in (('pgHands', "HANDS.open()"), ('pgNotation', "document.querySelector('[data-do=notation]').click()")):
                pg.evaluate(opener)
                t.shot(pg, f'{name}-{sc}-{pid}')
                pg.locator(f'#{pid} [data-mv="D\'"]').scroll_into_view_if_needed()
                pg.evaluate(f"$('{pid}').scrollBy(0,60)"); pg.wait_for_timeout(50)
                box = pg.locator(f'#{pid} .ll-pin').bounding_box()
                t.ok(box['y'] >= 59 and box['y'] + box['height'] <= h, f'{name} {sc}: {pid} keeps its cube in view while the list scrolls ({box["y"]:.0f})')
                sw = pg.evaluate(f"$('{pid}').scrollWidth-$('{pid}').clientWidth")
                t.ok(sw <= 0, f'{name} {sc}: {pid} has no sideways scroll ({sw}px)')
                t.shot(pg, f'{name}-{sc}-{pid}-pinned')
            pg.evaluate("document.querySelector('[data-do=drills]').click()")
            pg.click('#pgDrills [data-do="show"]')
            a = pg.locator('#pgDrills [data-name="cube-area"]').bounding_box()
            c = pg.locator('#pgDrills [data-name="choices"]').bounding_box()
            t.ok(a['y'] >= 0 and max(a['y'] + a['height'], c['y'] + c['height']) <= h, f'{name} {sc}: Name the move shows the cube and its choices together')
            t.shot(pg, f'{name}-{sc}-drill')
            pg.click('#pgDrills [data-name="drill-picker"] button >> nth=1')
            pg.evaluate("(()=>{HANDS.G.line=HANDS.LINES.length-2;document.querySelector('#pgDrills [data-do=line]').click()})()")
            t.ok(pg.evaluate("$('pgDrills').scrollWidth-$('pgDrills').clientWidth") <= 0, f'{name} {sc}: Read and turn has no sideways scroll on its longest line')
            t.shot(pg, f'{name}-{sc}-read')
            pg.context.close()
