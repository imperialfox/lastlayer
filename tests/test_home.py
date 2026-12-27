"""Q04's screens: first open (LL-005) and its three answers, Home (LL-001) with the level picker and Your path, Learn
(LL-002) and Show Expert (LL-003, LL-004), holding a widget for its explanation (LL-006, D11), the toast for what
arrives later, settings kept through a reload, and pull to refresh's redraw and version check."""
import json
from harness import READ, BAD_TEXT

SEL_HERE = "[...document.querySelectorAll('#pgHome .ll-widget.ll-here')].map(e=>e.dataset.stage).join()"
SHOWN = "[...document.querySelectorAll('[data-screen]')].filter(e=>e.offsetParent!==null||getComputedStyle(e).position==='fixed').map(e=>e.dataset.screen)"


def toast(pg):
    pg.wait_for_selector('.pk-toast')
    return pg.evaluate("[...document.querySelectorAll('.pk-toast')].pop().innerText")


def run(b, t):
    # a fresh start asks "Can you solve a cube?" (D25); each answer sets the level and where the path starts
    for ans, level, here in (('new', 'foundation', 'foundation.hands'), ('last-layer', 'foundation', 'foundation.lastLayer'), ('solver', 'intermediate', 'intermediate.cross')):
        pg = t.page(b, data=None)
        t.ok(pg.locator('[data-screen="LL-005"]').count() == 1, f'{ans}: a fresh start opens LL-005 · First open')
        t.ok(pg.locator('[data-screen="LL-005"] [data-start]').count() == 3, f'{ans}: with three answers')
        pg.click(f'[data-screen="LL-005"] [data-start="{ans}"]')
        pg.wait_for_selector('[data-screen="LL-005"]', state='detached')
        saved = json.loads(pg.evaluate(READ, 'lastlayer'))['settings']
        t.ok(saved.get('start') == ans and saved.get('level') == level, f'{ans}: the answer and level {level} are saved ({saved})')
        t.ok(pg.evaluate(SEL_HERE) == here, f'{ans}: Home marks {here} "Start here" ({pg.evaluate(SEL_HERE)})')
        pg.reload(); pg.wait_for_function("READY&&!document.getElementById('splash')")
        t.ok(pg.locator('[data-screen="LL-005"]').count() == 0, f'{ans}: once answered, it isn’t asked again')
        pg.context.close()

    pg = t.page(b, data={'format': 1, 'settings': {'start': 'new'}, 'seen': [{'id': 'foundation.cross', 'date': '2026-12-01'}], 'tests': [], 'warmups': []})
    # LL-001 · Home in the order of D31, no large title (D01)
    t.ok(pg.locator('[data-name="hands-card"]').count() == 0, 'no Hands and moves card for "Not yet": it is already Start here')
    order = pg.evaluate("[...document.querySelectorAll('#pgHome > *')].map(e=>e.dataset.name||e.className).filter(Boolean)")
    t.ok([o for o in order if o in ('level-picker', 'solve-button', 'last-layer-button', 'path-widgets', 'hold-hint')] == ['level-picker', 'solve-button', 'last-layer-button', 'path-widgets', 'hold-hint'],
         f'Home: level picker, Solve my cube, Just the last layer, Your path, the hold hint ({order})')
    t.ok(pg.locator('#pgHome .pk-large-title').count() == 0, 'Home has no large title (D01)')
    subs = pg.evaluate("[...document.querySelectorAll('#pgHome .ll-widget .ll-wsub')].map(e=>e.innerText)")
    t.ok(subs == ['Start here', 'Seen', '–', '–', '4 parts'], f'Your path shows Seen, Start here, a dash and the count ({subs})')
    t.ok(pg.evaluate(SHOWN) == ['LL-001'], f'only LL-001 is showing ({pg.evaluate(SHOWN)})')

    # the level picker (D13) is saved, and Your path follows it
    pg.click('#pgHome .ll-levels button:nth-child(3)')
    names = pg.evaluate("[...document.querySelectorAll('#pgHome .ll-widget .ll-wname')].map(e=>e.innerText).join()")
    t.ok(names == 'Better cross,F2L pairs,2-look OLL,2-look PLL', f'Intermediate shows its stages ({names})')
    t.ok(json.loads(pg.evaluate(READ, 'lastlayer'))['settings']['level'] == 'intermediate', 'the level is saved')

    # holding a widget shows its explanation (LL-006, D11, D12) and isn't also a tap
    w = pg.locator('#pgHome .ll-widget').first
    box = w.bounding_box()
    pg.mouse.move(box['x'] + 30, box['y'] + 30); pg.mouse.down(); pg.wait_for_timeout(900); pg.mouse.up()
    pg.wait_for_selector('[data-screen="LL-006"]')
    txt = pg.locator('[data-screen="LL-006"] .ll-explain').inner_text()
    t.ok(txt.startswith('Plans the whole cross before the first turn'), f'holding Better cross explains it ({txt[:40]}…)')
    t.ok('Why' not in txt, 'the explanation has no "Why" label (D12)')
    t.ok(pg.locator('.pk-toast').count() == 0, 'the hold doesn’t also count as a tap')
    pg.keyboard.press('Escape'); pg.wait_for_selector('[data-screen="LL-006"]', state='detached')

    # Solve my cube and a stage widget open their pages (Q05; test_solve.py covers them)
    OPEN = "[...document.querySelectorAll('.pk-push.pk-on')].map(e=>e.dataset.screen).join()"
    pg.click('[data-name="solve-button"]')
    t.ok(pg.evaluate(OPEN) == 'LL-007', f'Solve my cube opens LL-007 · Enter your cube ({pg.evaluate(OPEN)})')
    pg.click('#pgEnter [data-pop]'); pg.wait_for_function("!document.querySelector('.pk-push.pk-on')")
    pg.click('#pgHome .ll-widget >> nth=1')
    t.ok(pg.evaluate(OPEN) == 'LL-009', f'a stage widget opens its lesson on LL-009 · Guided step ({pg.evaluate(OPEN)})')
    pg.click('#pgStep [data-pop]'); pg.wait_for_function("!document.querySelector('.pk-push.pk-on')")

    # LL-002 · Learn: Foundation, Intermediate and Advanced; Expert only when switched on (D04, D08)
    pg.click('#dock [data-tab="learn"]')
    t.ok(pg.evaluate(SHOWN) == ['LL-002'], f'the Learn tab shows LL-002 only ({pg.evaluate(SHOWN)})')
    heads = pg.evaluate("[...document.querySelectorAll('#pgLearn .ll-head')].map(e=>e.innerText)")
    t.ok(len(heads) == 3 and not any('EXPERT' in h.upper() for h in heads), f'Learn has three levels and no Expert ({heads})')
    t.ok('Expert' not in pg.evaluate("document.getElementById('app').innerText"), 'Expert isn’t mentioned outside Settings (D08)')
    adv = pg.evaluate("[...document.querySelectorAll('#pgLearn [data-level=advanced] .ll-wsub')].map(e=>e.innerText)")
    t.ok(adv == ['57 cases', '21 cases', 'Coming in a later version', 'Coming in a later version'], f'Full OLL and Full PLL show their cases, and the other Advanced widgets say they come later (D53, {adv})')
    pg.click('#pgLearn [data-level=advanced] .ll-widget >> nth=2')
    t.ok('later version' in toast(pg), 'and say so when tapped')
    pg.evaluate("Parts.closeAll()")

    # LL-003 · Settings and LL-004 · Levels
    pg.click('#dock [data-name="settings-button"]')
    pg.wait_for_selector('[data-screen="LL-003"]')
    ver = pg.locator('[data-screen="LL-003"] [data-name="version-line"]').inner_text()
    t.ok(ver == pg.evaluate("'Lastlayer '+APP_VERSION+' · '+RELEASE_DATE"), f'Settings shows the version and date ({ver})')
    t.ok(pg.locator('[data-name="dropped-note"]').count() == 0, 'with nothing dropped, Settings says nothing about it')
    t.ok('Beginner method' in pg.locator('[data-screen="LL-003"] [data-name="start-row"]').inner_text(), 'and where you start')
    pg.click('[data-screen="LL-003"] [data-name="levels-row"]')
    pg.wait_for_selector('[data-screen="LL-004"]')
    sw = pg.locator('[data-screen="LL-004"] .pk-switch')
    t.ok('on' not in (sw.get_attribute('class') or '').split(), 'Show Expert level is off by default (D04)')
    sw.click()
    pg.wait_for_function("D.settings.showExpert===true")
    t.ok(json.loads(pg.evaluate(READ, 'lastlayer'))['settings']['showExpert'] is True, 'switching it on is saved')
    t.ok(pg.locator('#pgLearn .ll-head', has_text='Expert').count() == 1, 'and Learn shows Expert')
    pg.evaluate("Parts.closeAll()")
    pg.wait_for_timeout(200)

    # Where you start can be changed from Settings: it opens LL-005 again
    pg.click('#dock [data-name="settings-button"]'); pg.wait_for_selector('[data-screen="LL-003"]')
    pg.click('[data-screen="LL-003"] [data-name="start-row"]')
    pg.wait_for_selector('[data-screen="LL-005"] [data-start="last-layer"]')
    pg.click('[data-screen="LL-005"] [data-start="last-layer"]')
    pg.wait_for_selector('[data-screen="LL-005"]', state='detached')
    t.ok(pg.evaluate("D.settings.start") == 'last-layer' and pg.evaluate("U.tab") == 'home', 'changing the answer saves it and goes back to Solve')

    # settings kept through a reload
    pg.reload(); pg.wait_for_function("READY&&!document.getElementById('splash')")
    t.ok(pg.evaluate("[SET.level(),SET.showExpert(),SET.start()].join()") == 'foundation,true,last-layer', 'level, Show Expert and the start survive a reload')
    t.ok(not pg.evaluate(BAD_TEXT), 'no undefined, NaN or null on screen')

    # pull to refresh: re-reads the saved data and redraws; a newer version on the server reloads, an older doesn't
    pg.evaluate("o=>{const d=JSON.parse(localStorage.getItem('lastlayer'));d.seen.push({id:'foundation.lastLayer',date:'2026-12-02'});localStorage.setItem('lastlayer',JSON.stringify(d))}", None)
    pg.evaluate("refresh()")
    pg.wait_for_function("[...document.querySelectorAll('#pgHome .ll-widget .ll-wsub')].pop().innerText==='Seen'")
    t.ok(True, 'pull to refresh redraws from the saved data')
    t.ok(pg.evaluate("[newer('0.10.0','0.9.9'),newer('1.0.0','0.9.0'),newer('0.4.0','0.4.0'),newer('0.3.9','0.4.0')].join()") == 'true,true,false,false',
         'versions compare as major.minor.patch')
    # 0.6.1: a pull iOS takes over (a call, a system gesture) lets the spinner go and doesn't refresh
    r = pg.evaluate("""() => { const h = document.querySelector('#app h1');
      const send = (type, y) => h.dispatchEvent(Object.assign(new Event(type, { bubbles: true }), { touches: y === null ? [] : [{ clientY: y }] }));
      const o = () => +getComputedStyle(document.getElementById('ptr')).opacity;
      send('touchstart', 100); send('touchmove', 300); const pulled = o(); send('touchcancel', null); return [pulled, o()]; }""")
    t.ok(r[0] > 0 and r[1] == 0, f'a pull that is interrupted puts the spinner away ({r})')
    # 0.6.1: nothing starts the scramble worker at launch, and every switch in Settings can be reached with a keyboard
    pg.wait_for_timeout(1700)
    t.ok(pg.evaluate("SCRAMBLE.state()") == 'idle', 'opening the app starts no scramble worker')
    pg.evaluate("openSettings()")
    t.ok(pg.evaluate("[...document.querySelectorAll('#layer .pk-switch')].map((s) => s.tabIndex).join()") == '0,0,0', 'the switches in Settings can be focused')
    pg.context.close()

    # settings this version doesn't know read as unset, and stay saved as they were
    pg = t.page(b, data={'format': 1, 'settings': {'start': 'later-answer', 'level': 'expert', 'showExpert': 'yes'}, 'seen': [], 'tests': [], 'warmups': []})
    t.ok(pg.evaluate("[SET.start(),SET.level(),SET.showExpert()].join()") == ',foundation,false', 'unknown setting values read as unset')
    t.ok(pg.locator('[data-screen="LL-005"]').count() == 1, 'and an unknown answer asks the question again')
    t.ok(pg.locator('[data-screen="LL-005"] .pk-sheet-close').count() == 0, 'with no Close until it is answered')
    t.ok(json.loads(pg.evaluate(READ, 'lastlayer') or '{}').get('settings', {}).get('level') == 'expert', 'and nothing is saved over them until something changes')
    pg.context.close()
