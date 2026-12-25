"""Offline: after one visit online, Lastlayer opens with no connection, and a new version arrives on the next launch
(then works offline too). Runs on a copy of the app, so it can pretend to publish a new version."""
import os, re, shutil, tempfile
from harness import ROOT, SEED, sample, ready, url, offline, online

COPY = ['index.html', 'sw.js', 'manifest.json', 'icon.svg', 'icon-512.png', 'apple-touch-icon.png', 'js', 'css', 'vendor']


def controlled(pg):
    # the helper takes control once it's ready; on a busy machine that can be after the page's last load, so the page
    # loads once more, as a phone would next time (Suki's Known test issues)
    try: pg.wait_for_function("navigator.serviceWorker.controller!==null", timeout=15000)
    except Exception:
        pg.evaluate("navigator.serviceWorker.ready.then(()=>1)"); pg.reload(); ready(pg)
        pg.wait_for_function("navigator.serviceWorker.controller!==null", timeout=15000)


def run(b, t):
    ok = t.ok
    tmp = tempfile.mkdtemp()
    for f in COPY:
        src = os.path.join(ROOT, f)
        (shutil.copytree if os.path.isdir(src) else shutil.copy)(src, os.path.join(tmp, f))
    app = os.path.join(tmp, 'index.html')
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, timezone_id='Europe/London', locale='en-GB', service_workers='allow')
    open(os.path.join(tmp, 'LICENSE.txt'), 'w').write('the licence')
    ctx.add_init_script("try{localStorage.setItem('lastlayer:motion','0')}catch(e){}")
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url(app)); ready(pg)
    pg.evaluate(SEED, sample()); pg.reload(); ready(pg)
    controlled(pg)
    pg.wait_for_timeout(800)  # let the offline copy finish saving
    ok(pg.evaluate("SW_STATE") == 'Ready', 'the offline helper is ready')

    # Q12: an update to the helper leaves other apps' saved copies on the same site alone, clearing only its own old ones
    pg.evaluate("Promise.all(['suki-v3','lastlayer-v0'].map(n=>caches.open(n)))")
    with open(os.path.join(tmp, 'sw.js'), 'a', encoding='utf-8') as f: f.write('\n// newer\n')
    pg.evaluate("navigator.serviceWorker.ready.then(r=>r.update()).then(()=>1)")
    for _ in range(40):  # asked now and then: asking every frame holds up the helper's own use of the caches
        left = pg.evaluate("caches.keys()")
        if 'lastlayer-v0' not in left: break
        pg.wait_for_timeout(250)
    ok('suki-v3' in left and 'lastlayer-v0' not in left, f'a new helper clears only its own old copies ({left})')

    offline(app)
    pg.reload(); ready(pg)
    ok('Solve my cube' in pg.inner_text('#app') and pg.evaluate("D.seen.length") == 1, 'with no connection, Lastlayer still opens, with its saved data')
    # Q02: the scramble worker and its cubejs copy were saved with the version, so random-state scrambles work offline too
    pg.evaluate("SCRAMBLE.start()")
    pg.wait_for_function("SCRAMBLE.state() !== 'starting' && (SCRAMBLE.state() === 'failed' || SCRAMBLE.waiting() > 0)", timeout=60000)
    ok(pg.evaluate("SCRAMBLE.get().from") == 'cubejs', 'with no connection, scrambles still come from the worker')

    # Q12: only Lastlayer itself is saved as the app's page, whatever else its address answers
    online(app)
    html = open(app, encoding='utf-8').read()
    pg.goto(url(app) + 'LICENSE.txt'); shown = pg.inner_text('body'); pg.wait_for_timeout(400)
    open(app, 'w', encoding='utf-8').write('<h1>Sign in to the Wi-Fi</h1>')
    pg.goto(url(app)); ready(pg); pg.wait_for_timeout(500)
    offline(app)
    pg.goto(url(app)); ready(pg)
    ok('licence' in shown and 'Solve my cube' in pg.inner_text('#app'), 'another file in its folder opens as itself, and neither it nor a sign-in page replaces the saved app')
    online(app)
    open(app, 'w', encoding='utf-8').write(html)

    # publish "a new version": the saved copy opens first, and the new one is saved in the background for next launch
    html = open(app, encoding='utf-8').read()
    html = re.sub(r"APP_VERSION='[\d.]+'", "APP_VERSION='99.0.0'", html).replace('?v=', '?v=99-')
    open(app, 'w', encoding='utf-8').write(html)
    pg.reload(); ready(pg)
    ok(pg.evaluate("APP_VERSION") != '99.0.0', 'the launch after an update opens the saved copy at once')
    pg.wait_for_timeout(1500)
    pg.reload(); ready(pg)
    ok(pg.evaluate("APP_VERSION") == '99.0.0', 'and the next launch opens the new version')
    pg.wait_for_timeout(1000)
    offline(app)
    pg.reload(); ready(pg)
    ok(pg.evaluate("APP_VERSION") == '99.0.0' and pg.evaluate("D.seen.length") == 1, 'the new version works offline too, with the data')
    ok(not errs, 'no errors' + (': ' + '; '.join(errs[:3]) if errs else ''))
    online(app)
    ctx.close()
    shutil.rmtree(tmp, ignore_errors=True)
