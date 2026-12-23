"""The speed test (Q07): the average and how times read, five solves on the timer (the look, tap to start and stop, a
second tap that doesn't count, a touch that doesn't fall through), a fair scramble for each, redoing and leaving a solve,
an unfinished test kept for the day, Start and Now, splits, what's suggested next, the widget on Practise and Home, the
retest after a level, and "Yes" at first open."""
from harness import BAD_TEXT
from test_warmup import SHOWN, SAVED, clock, shut

OPEN = "[...document.querySelectorAll('.pk-push.pk-on')].map(e=>e.dataset.screen).join()"
AT = '2026-12-23T09:00:00'
FOUNDATION = ['foundation.hands', 'foundation.cross', 'foundation.corners', 'foundation.middle', 'foundation.lastLayer']
INTERMEDIATE = ['intermediate.cross', 'intermediate.f2l', 'intermediate.oll', 'intermediate.pll']


def data(start='solver', seen=(), tests=(), **settings):
    return {'format': 1, 'settings': dict(dict(start=start, level='foundation' if start != 'solver' else 'intermediate'), **settings),
            'seen': [{'id': i, 'date': '2026-12-01'} for i in seen], 'tests': list(tests), 'warmups': []}


def test(ms, date='2026-11-12', **more):
    return dict({'id': 't' + date, 'date': date, 'solves': [{'ms': ms + d} for d in (0, 5000, -5000, 20000, -9000)]}, **more)


def later(pg, ms): pg.evaluate("ms=>{window.__now+=ms}", ms)
def tap(pg, x=200, y=500): pg.mouse.click(x, y)
def ready(pg): pg.wait_for_function("!document.querySelector('#pgTest [data-do=ready]').disabled", timeout=60000)


def solve(pg, ms, marks=()):
    """One solve on the timer, by moving the page's clock on."""
    ready(pg)
    pg.click('#pgTest [data-do="ready"]')
    later(pg, 5000); tap(pg)
    at = 0
    for m in list(marks) + [ms]:
        later(pg, m - at); at = m
        tap(pg)


def run(b, t):
    pg = t.page(b, data=data(), init=clock(AT))
    part = lambda n: pg.locator(f'#pgTest [data-name="{n}"]')
    timer = lambda n: pg.locator(f'#llTimer [data-name="{n}"]')
    lines = lambda tab='pgPractise': [x.strip() for x in pg.locator(f'#{tab} [data-name="time-widget"]').inner_text().split('\n') if x.strip()]

    # numbers: never rounded up, plain from a minute
    r = pg.evaluate("[SPEED.fmt(48390),SPEED.fmt(59999),SPEED.fmt(60000),SPEED.fmt(108900),SPEED.fmt(108900,true),SPEED.fmt(3725000),SPEED.fmt(0,true)].join()")
    t.ok(r == '48.3,59.9,1:00,1:48,1:48.9,62:05,0.0', f'times read as they should ({r})')
    r = pg.evaluate("[[1,2,3,4,5],[5,5,5,5,5],[9,1,2,3,1]].map(a=>{const r=SPEED.result(a.map(x=>({ms:x*1000})));return r.ms+' '+r.best+' '+r.worst}).join()")
    t.ok(r == '3000 0 4,5000 0 4,2000 1 0', f'the average leaves out one best and one worst ({r})')
    t.ok(pg.evaluate("[[],[{ms:1}],Array(5).fill({ms:'x'}),Array(5).fill(null),null].every(s=>SPEED.result(s)===null)"), 'and is nothing without five good times')

    # the widget before any test: on Practise only (D29), and nothing has started a scramble yet
    t.ok(pg.locator('#pgHome [data-name="time-widget"]').count() == 0, 'Home has no Your time before the first test (D31)')
    pg.click('#dock [data-tab="practise"]')
    t.ok(lines() == ['Speed test', 'Five solves set your starting time'], f'Practise offers the speed test ({lines()})')
    t.ok(pg.evaluate("document.querySelector('#pgPractise [data-name]:not(h1)').dataset.name") == 'time-widget', 'at the top')
    t.ok(pg.evaluate("SCRAMBLE.state()") == 'idle', 'no scramble work until it opens')
    box = pg.locator('#pgPractise [data-name="time-widget"]').bounding_box()
    pg.mouse.move(box['x'] + 30, box['y'] + 30); pg.mouse.down(); pg.wait_for_timeout(900); pg.mouse.up()
    pg.wait_for_selector('[data-screen="LL-006"]')
    t.ok('averages the middle three' in pg.locator('[data-screen="LL-006"]').inner_text() and pg.evaluate(OPEN) == '', 'holding it explains it, and isn’t also a tap')
    pg.keyboard.press('Escape'); pg.wait_for_selector('[data-screen="LL-006"]', state='detached')
    pg.wait_for_timeout(900)
    pg.click('#pgPractise [data-name="time-widget"]')
    t.ok(pg.evaluate(OPEN) == 'LL-012' and part('solve-pill').inner_text() == 'Solve 1 of 5', 'it opens LL-012 · Speed test')
    ready(pg)
    r = pg.evaluate("(()=>{const s=SPEED.T.scramble,c=CUBE.apply(CUBE.SOLVED,s),shown=[...document.querySelectorAll('#pgTest .ll-moves > span')];return {state:SCRAMBLE.state(),same:shown.map(e=>e.firstChild.textContent).join(' ')===s,fingers:shown.every(e=>e.querySelector('.ll-finger')),ok:CUBE_CHECK.cube(c).ok&&!CUBE.isSolved(c)}})()")
    t.ok(r == {'state': 'ready', 'same': True, 'fingers': True, 'ok': True}, f'a fair scramble from the worker, each move with its finger ({r})')
    sw = lambda n: 'on' in part(n).get_attribute('class').split()
    t.ok(sw('look-switch') and not sw('splits-switch') and not part('splits-note').is_visible(), 'the look is on, splits are off (D26, D27)')

    # the timer: look, start as the finger lifts, stop as it lands
    pg.click('#pgTest [data-do="ready"]')
    t.ok('LL-013' in pg.evaluate(SHOWN) and pg.evaluate("$('pgTest').inert") and timer('timer-state').inner_text().lower() == 'look' and timer('timer-digits').inner_text() == '15', 'Ready opens LL-013 · Timer on a 15 second look')
    tap(pg)
    t.ok(pg.evaluate("SPEED.C.phase") == 'look', 'the second half of a double tap on Ready doesn’t start it')
    later(pg, 5000); pg.wait_for_timeout(120)
    t.ok(timer('timer-digits').inner_text() in ('10', '9'), f'the look counts down ({timer("timer-digits").inner_text()})')
    later(pg, 20000); pg.wait_for_timeout(120)
    t.ok(timer('timer-digits').inner_text() == '0' and timer('timer-state').inner_text().lower() == 'time to start' and pg.evaluate("SPEED.C.phase") == 'look', 'at nothing left it says so, and waits')
    pg.mouse.move(200, 500); pg.mouse.down()
    t.ok(pg.evaluate("SPEED.C.phase") == 'look', 'a finger down doesn’t start it yet')
    pg.mouse.up()
    t.ok(pg.evaluate("SPEED.C.phase") == 'solving', 'lifting it does')
    tap(pg)
    t.ok(pg.evaluate("SPEED.C.phase") == 'solving' and pg.evaluate("SPEED.T.solves.length") == 0, 'a second tap straight after doesn’t stop it')
    later(pg, 83400); pg.wait_for_timeout(120)
    t.ok(timer('timer-digits').inner_text().startswith('1:2'), f'the digits run ({timer("timer-digits").inner_text()})')
    pg.mouse.down()
    t.ok(pg.evaluate("SPEED.C.phase") == 'off' and pg.evaluate("SPEED.T.solves.length") == 1, 'a finger down stops it')
    pg.mouse.up()
    t.ok(part('solve-pill').inner_text() == 'Solve 2 of 5' and part('last-time').inner_text().startswith('Solve 1: 1:2') and not pg.evaluate("$('pgTest').inert"), 'and the time shows on the next solve’s page')

    # Do it again takes the last time away; leaving a solve needs a new scramble, leaving the look doesn't
    ready(pg); pg.click('#pgTest [data-name="redo-button"]')
    t.ok(part('solve-pill').inner_text() == 'Solve 1 of 5' and not part('last-solve').is_visible() and 'speedTest' not in pg.evaluate(SAVED)['settings'], 'Do it again takes the time away')
    ready(pg); s = pg.evaluate("SPEED.T.scramble")
    pg.click('#pgTest [data-do="ready"]'); pg.click('#llTimer [data-name="cancel-button"]')
    t.ok(pg.evaluate("SPEED.T.scramble") == s and pg.evaluate("SPEED.C.phase") == 'off', 'leaving during the look keeps the scramble')
    pg.click('#pgTest [data-do="ready"]'); later(pg, 3000); tap(pg); pg.click('#llTimer [data-name="cancel-button"]')
    ready(pg)
    t.ok(pg.evaluate("SPEED.T.scramble") != s and pg.evaluate("SPEED.T.solves.length") == 0, 'leaving a solve counts nothing and gives a new one')

    # two solves, then away and back: kept for the day, through a reload
    solve(pg, 120000); solve(pg, 90000); ready(pg)
    s = pg.evaluate("SPEED.T.scramble")
    pg.click('#pgTest [data-pop]'); shut(pg)
    t.ok(lines()[1] == '2 of 5 solves done today', f'the widget says how far the test is ({lines()})')
    pg.reload(); pg.wait_for_function("READY&&!document.getElementById('splash')")
    pg.click('#dock [data-tab="practise"]'); pg.click('#pgPractise [data-name="time-widget"]')
    t.ok(part('solve-pill').inner_text() == 'Solve 3 of 5' and pg.evaluate("SPEED.T.scramble") == s, 'it carries on with the same scramble after a reload')
    pg.evaluate("$('pgTest').querySelector('[data-pop]').click()"); shut(pg)
    pg.evaluate("window.__now+=864e5"); pg.evaluate("SPEED.open()")
    t.ok(part('solve-pill').inner_text() == 'Solve 1 of 5', 'the next day starts a new one')
    pg.evaluate("Parts.pop($('pgTest'))"); shut(pg); pg.evaluate("window.__now-=864e5"); pg.evaluate("SPEED.open()")

    # the last three, by keyboard once: the average, the brackets, the starting time
    ready(pg); pg.click('#pgTest [data-do="ready"]'); later(pg, 3000); pg.keyboard.press('Space'); later(pg, 150000); pg.keyboard.press('Space')
    t.ok(pg.evaluate("SPEED.T.solves.length") == 3, 'Space starts and stops it too')
    solve(pg, 100000); solve(pg, 110000)
    t.ok(pg.evaluate(OPEN) == 'LL-014' and part('solve-pill').inner_text() == '5 of 5', 'the fifth opens LL-014 · Results')
    t.ok(part('average').inner_text() == '1:50', f'the average of the middle three ({part("average").inner_text()})')
    outs = pg.evaluate("[...document.querySelectorAll('#pgTest .ll-times > span')].map(e=>e.firstChild.textContent).join(' ')")
    t.ok(outs == '2:00 (1:30) (2:30) 1:40 1:50', f'the best and worst are in brackets ({outs})')
    t.ok(part('starting-note').is_visible() and part('start-tile').count() == 0, 'the first test is the starting time')
    r = pg.evaluate(SAVED)
    x = r['tests'][0]
    t.ok(len(r['tests']) == 1 and 'speedTest' not in r['settings'] and x['date'] == '2026-12-23' and x['level'] == 'intermediate' and len({s['scramble'] for s in x['solves']}) == 5, 'saved with its date, level and five different scrambles')
    t.ok(not pg.evaluate(BAD_TEXT), 'no undefined, NaN or null on screen')
    pg.click('#pgTest [data-name="redo-last-button"]')
    t.ok(part('solve-pill').inner_text() == 'Solve 5 of 5' and pg.evaluate(SAVED)['tests'] == [] and len(pg.evaluate(SAVED)['settings']['speedTest']['solves']) == 4, 'the last solve can be done again, and the test isn’t finished until it is')
    solve(pg, 110000)
    t.ok(len(pg.evaluate(SAVED)['tests']) == 1, 'then it’s saved once')

    # Suggested next, with no splits: the first stage not seen, opened as its lesson over the results
    t.ok('Better cross' in part('suggested-widget').inner_text() and 'next stage of Intermediate' in part('suggested-widget').inner_text(), 'without splits it suggests the first unseen stage of the level')
    pg.click('#pgTest [data-act="suggested"]')
    t.ok(pg.evaluate(OPEN) == 'LL-014,LL-009', f'which opens its lesson ({pg.evaluate(OPEN)})')
    pg.click('#pgStep [data-pop]'); pg.wait_for_function("!document.getElementById('pgStep').classList.contains('pk-shown')")
    pg.click('#pgTest [data-do="done"]'); shut(pg)
    t.ok(lines() == ['Start 1:50', 'Today', 'Speed test'], f'Practise shows the starting time ({lines()})')
    pg.click('#dock [data-tab="home"]')
    t.ok(lines('pgHome')[0] == 'Start 1:50' and pg.evaluate("$('pgHome').lastElementChild.dataset.name") == 'time-widget', 'and so does Home, last (D31)')
    pg.reload(); pg.wait_for_function("READY&&!document.getElementById('splash')")
    t.ok(lines('pgHome')[0] == 'Start 1:50', 'through a reload')
    pg.context.close()

    # Start and Now, splits, and a level finished since
    pg = t.page(b, data=data('new', FOUNDATION, [test(134000, finished=[]), {'id': 'bad', 'date': '2026-12-01', 'solves': [{'ms': 1}]}], splits=True, look=False), init=clock(AT))
    t.ok(lines('pgHome') == ['Start 2:14', '12 Nov', "You've finished Foundation. Test again to compare.", 'Speed test'], f'a finished level suggests a retest (D28), and a test without five times is left out ({lines("pgHome")})')
    pg.click('#pgHome [data-name="time-widget"]')
    t.ok(pg.evaluate("SPEED.T.level") == 'intermediate' and 'all yellow' in part('splits-note').inner_text(), 'with Foundation finished, the splits are Intermediate’s')
    ready(pg); pg.click('#pgTest [data-do="ready"]')
    t.ok(timer('timer-state').inner_text().lower() == 'ready' and timer('timer-digits').inner_text() == '0.0', 'with the look off, it waits at nothing')
    later(pg, 1000); tap(pg)
    hints = [timer('timer-hint').inner_text()]
    for m in (15000, 45000, 27000):
        later(pg, m); tap(pg); hints.append(timer('timer-hint').inner_text())
    t.ok(hints == ['Tap when the cross is done', 'Tap when two layers are done', 'Tap when the top is all yellow', 'Tap anywhere to stop'], f'the timer asks for each stage ({hints})')
    marks = timer('splits').locator('span').all_inner_texts()
    t.ok(len(marks) == 3 and marks[0].startswith('Cross 15.') and marks[2].startswith('Yellow top 1:27.'), f'and lists them ({marks})')
    later(pg, 13000); tap(pg)
    for _ in range(4): solve(pg, 100000, (15000, 60000, 87000))
    t.ok([part(n).inner_text().split('\n')[1] for n in ('start-tile', 'now-tile')] == ['2:14', '1:40'], 'the second test shows Start and Now')
    r = part('suggested-widget').inner_text()
    t.ok('2-look OLL' in r and 'took 27% of your time. About 15% is usual' in r, f'and suggests the stage furthest above its share, not the slowest ({r!r})')
    pg.click('#pgTest [data-do="done"]'); shut(pg)
    t.ok(lines('pgHome') == ['Now 1:40', 'Start 2:14 · 12 Nov', 'Speed test'], f'Your time shows both, and the retest has gone ({lines("pgHome")})')

    # the suggestion rule, case by case
    s = lambda level, cum, seen=(), start='new', lv='foundation': pg.evaluate("""([level,cum,seen,start,lv])=>{D.seen=seen.map(id=>({id,date:'2026-12-01'}));D.settings.start=start;D.settings.level=lv;
      const x=SPEED.suggest({level,solves:Array(5).fill(cum?{ms:cum[cum.length-1],splits:cum.slice(0,-1)}:{ms:9})});return x.lesson||x.set}""", [level, cum, list(seen), start, lv])
    for what, got, want in (
        ('a slow cross', s('intermediate', [30, 75, 85, 100]), 'intermediate.cross'),
        ('slow first two layers', s('intermediate', [10, 75, 85, 100]), 'intermediate.f2l'),
        ('slow last pieces', s('intermediate', [10, 55, 65, 100]), 'intermediate.pll'),
        ('the beginner’s slow last layer', s('foundation', [10, 50, 100]), 'foundation.lastLayer'),
        ('the beginner’s first two layers, corners first', s('foundation', [10, 80, 100]), 'foundation.corners'),
        ('then the middle layer', s('foundation', [10, 80, 100], FOUNDATION[:3]), 'foundation.middle'),
        ('no splits, a new person', s('foundation', None), 'foundation.hands'),
        ('no splits, stuck on the last layer', s('foundation', None, (), 'last-layer'), 'foundation.lastLayer'),
        ('no splits, Foundation finished', s('intermediate', None, FOUNDATION), 'intermediate.cross'),
        ('no splits, on Advanced', s('intermediate', None, INTERMEDIATE[:2], 'solver', 'advanced'), 'intermediate.oll'),
        ('everything seen', s('intermediate', None, FOUNDATION + INTERMEDIATE), 'oll'),
    ):
        t.ok(got == want, f'suggested next for {what} ({got})')
    pg.context.close()

    # a finger: stopping it over Do it again or Ready presses neither
    pg = t.page(b, data=data(look=False), touch=True, init=clock(AT))
    pg.evaluate("SPEED.open()")
    for spot in ('ready-button', 'redo-button'):
        ready(pg)
        n = pg.evaluate("SPEED.T.solves.length")
        box = pg.locator(f'#pgTest [data-name="{spot}"]').bounding_box()
        pg.locator('#pgTest [data-do="ready"]').tap()
        x, y = box['x'] + box['width'] / 2, box['y'] + box['height'] / 2
        later(pg, 1000); pg.touchscreen.tap(x, y); later(pg, 60000); pg.touchscreen.tap(x, y); pg.wait_for_timeout(500)
        t.ok(pg.evaluate("[SPEED.T.solves.length,SPEED.C.phase].join()") == f'{n + 1},off', f'a touch that stops the timer over {spot} doesn’t press it too')
    # leaving the page while a scramble is being made is harmless
    pg.evaluate("Parts.pop($('pgTest'))"); shut(pg)
    pg.context.close()

    # "Yes" at first open goes to the speed test (flow step 4), once
    pg = t.page(b, data=None)
    pg.click('[data-screen="LL-005"] [data-start="solver"]')
    pg.wait_for_selector('[data-screen="LL-005"]', state='detached')
    t.ok(pg.evaluate(OPEN) == 'LL-012', '"Yes" opens the speed test')
    pg.click('#pgTest [data-pop]'); shut(pg)
    t.ok(pg.evaluate(SHOWN) == ['LL-001'], 'and Back goes Home')
    pg.context.close()
    pg = t.page(b, data=data('new', (), [test(134000)]))
    pg.evaluate("firstOpen(true)"); pg.click('[data-screen="LL-005"] [data-start="solver"]')
    t.ok(pg.evaluate(OPEN) == '', 'not when there’s a starting time already')
    pg.context.close()

    # with motion on, the timer fades out and is gone
    pg = t.page(b, data=data(look=False), init="localStorage.setItem('lastlayer:motion','1')")
    pg.evaluate("SPEED.open()"); ready(pg); pg.wait_for_timeout(700)
    pg.click('#pgTest [data-do="ready"]'); pg.wait_for_timeout(300)
    pg.click('#llTimer [data-name="cancel-button"]')
    pg.wait_for_function("$('llTimer').hidden")
    t.ok(pg.evaluate("$('pgTest').classList.contains('pk-on')"), 'with motion on, the timer fades away and leaves the page')
    pg.context.close()
