"""Shared set-up for the Lastlayer tests (Suki 2.42's harness, itself adapted from Vocal Sessions).

Every test file has a run(browser, t) function. `t` collects results:
    t.ok(condition, 'what should be true')
Run everything with:  python tests/run.py
"""
import os, json, threading, functools
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP_PATH = os.path.abspath(os.environ.get('LL_APP', os.path.join(ROOT, 'index.html')))

# The app is served over http://localhost, like GitHub Pages serves it. One small server per folder.
class _Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()
_servers = {}
def url(path=APP_PATH):
    path = os.path.abspath(path); folder = os.path.dirname(path)
    if folder not in _servers:
        srv = ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(_Quiet, directory=folder))
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        _servers[folder] = srv
    return f'http://localhost:{_servers[folder].server_address[1]}/'

def offline(path=APP_PATH):
    """Switch the server off: a real "no connection" for the page and its offline helper."""
    folder = os.path.dirname(os.path.abspath(path)); srv = _servers[folder]
    srv.shutdown(); srv.server_close()

def online(path=APP_PATH):
    """Switch it back on, on the same port, so the address (and the saved offline copy) stays the same."""
    folder = os.path.dirname(os.path.abspath(path)); port = _servers[folder].server_address[1]
    srv = ThreadingHTTPServer(('127.0.0.1', port), functools.partial(_Quiet, directory=folder))
    threading.Thread(target=srv.serve_forever, daemon=True).start(); _servers[folder] = srv

OUT = os.path.join(ROOT, 'tests', 'output')
os.makedirs(OUT, exist_ok=True)

UA_IPHONE = ('Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 '
             '(KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1')

def sample():
    """Data shaped like Lastlayer's format 1, with one of each record type and an unknown field to keep."""
    return {
        'format': 1,
        'settings': {'start': 'last-layer', 'later': 'kept'},
        'seen': [{'id': 'foundation.cross', 'date': '2026-12-01'}],
        'tests': [{'id': 't1', 'date': '2026-12-02', 'scramble': "R U R' U'", 'solves': [{'ms': 134000}]}],
        'warmups': [{'date': '2026-12-03'}],
        'marks': [{'id': 'oll-sune', 'mark': 'know', 'date': '2026-12-04'}],
        'fromNewerVersion': {'keep': True},
    }

# Put data straight into Lastlayer's own storage, as an older version would have left it. o is the saved object
# (None removes it; a string is stored as it is). Device-only keys other than motion are cleared.
SEED = """o=>{const m=localStorage.getItem('lastlayer:motion');localStorage.clear();if(m!==null)localStorage.setItem('lastlayer:motion',m);
 if(o!==null&&o!==undefined)localStorage.setItem('lastlayer',typeof o==='string'?o:JSON.stringify(o));}"""
READ = "k=>localStorage.getItem(k)"

# which engine the suite runs in: chromium (Chrome's) or webkit (Safari's). run.py sets it from --browser
BROWSER = os.environ.get('LL_BROWSER', 'chromium')
# how a browser that fell over shows in a result: run.py gives a file one more go in WebKit when it sees this
CRASHED = 'the page crashed (the browser’s own process)'
CRASH_SIGNS = (CRASHED, 'Target page, context or browser has been closed', 'Target crashed', 'Page crashed')


class T:
    """Collects results for one test file."""
    def __init__(self, name):
        self.name, self.passed, self.fails, self.errors, self.skipped = name, 0, [], [], []

    def skip(self, msg):
        """A check that can't run in this engine, with why."""
        self.skipped.append(msg)
        print('  skip  ' + msg, flush=True)

    def ok(self, cond, msg):
        if cond: self.passed += 1
        else: self.fails.append(msg)
        print(('  pass  ' if cond else '  FAIL  ') + msg, flush=True)

    def page(self, b, w=390, h=844, sc='light', touch=False, ua=UA_IPHONE, data='sample', init=None, ctx_args=None):
        """A fresh app page. data='sample' seeds sample(); None leaves the app empty; a dict or string seeds that."""
        args = dict(viewport={'width': w, 'height': h}, device_scale_factor=2 if w < 500 and BROWSER == 'chromium' else 1, color_scheme=sc,
                    has_touch=touch, accept_downloads=True, timezone_id='Europe/London', locale='en-GB')
        if ua: args['user_agent'] = ua
        if BROWSER == 'webkit': args['service_workers'] = 'block'  # test_offline.py makes its own context with one
        args.update(ctx_args or {})
        ctx = b.new_context(**args)
        # motion off by default, so nothing waits on springs; a test can turn it back on with its own init
        ctx.add_init_script("try{if(localStorage.getItem('lastlayer:motion')===null)localStorage.setItem('lastlayer:motion','0')}catch(e){}")
        if init: ctx.add_init_script(init)
        pg = ctx.new_page()
        tag = f'{self.name} {w}x{h}'
        pg.on('crash', lambda p: self.errors.append(f'{tag}: {CRASHED}'))
        pg.on('pageerror', lambda e: self.errors.append(f'{tag}: {str(e).splitlines()[0]}'))
        pg.on('console', lambda m: self.errors.append(f'{tag} console: {m.text}') if m.type == 'error' else None)
        pg.goto(url())
        ready(pg)
        pg.evaluate(SEED, sample() if data == 'sample' else data)
        pg.reload()
        ready(pg)
        return pg

    def shot(self, pg, name, **kw):
        pg.screenshot(path=os.path.join(OUT, f'{self.name}-{name}.png'), **kw)


def ready(pg):
    """Wait for the launch screen to go."""
    pg.wait_for_function("!document.getElementById('splash')&&typeof READY!=='undefined'&&READY&&!!document.querySelector('#app h1')", timeout=15000)
    pg.wait_for_timeout(100)

BAD_TEXT = r"""(()=>{const t=document.body.innerText;const m=t.match(/.{0,30}(\bundefined\b|\bNaN\b|\[object Object\]|\bnull\b).{0,30}/);return m?m[0]:''})()"""
