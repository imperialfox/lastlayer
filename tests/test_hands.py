"""Q10: Hands and moves (LL-016), Notation (LL-017) and Move drills (LL-018), the finger labels under every move (D41)
and their switch, the one-time card on Home (D40), the mirror (with a stand-in camera), and the beat."""
import json
from harness import READ, BAD_TEXT

OPEN = "[...document.querySelectorAll('.pk-push.pk-on')].map(e=>e.dataset.screen).join()"
FRESH = lambda start: {'format': 1, 'settings': {'start': start}, 'seen': [], 'tests': [], 'warmups': []}
SAVED = lambda pg: json.loads(pg.evaluate(READ, 'lastlayer'))
GONE = "!document.querySelector('.pk-push.pk-on')"
# a stand-in camera: 'ok' answers with an empty stream whose track notes being stopped, 'late' waits, else refuses
CAMERA = """(()=>{window.CAM={stopped:0,asked:0,mode:'ok',args:null};
  const st=()=>{const s=new MediaStream();s.getTracks=()=>[{stop(){CAM.stopped++}}];return s};
  Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{getUserMedia:async(a)=>{CAM.asked++;CAM.args=a;
    if(CAM.mode==='no')throw new DOMException('no','NotAllowedError');
    if(CAM.mode==='none')throw new DOMException('no','NotFoundError');
    if(CAM.mode==='late')await new Promise(r=>CAM.go=r);
    return st()}}})})()"""


def run(b, t):
    pg = t.page(b, data=FRESH('new'), init=CAMERA)

    # ---- the finger table (D41): every move CUBE can write has a finger, a how and something to avoid ----
    bad = pg.evaluate("""[...CUBE.moves].flatMap(m=>['',"'",'2'].map(s=>m+s)).filter(l=>{const f=FINGERS.of(l);return !f||!f.short||!f.who||!f.how||!f.avoid||!FINGERS.tag(l)})""")
    t.ok(not bad, 'every move has a finger label' + (f': {bad}' if bad else ''))
    # the corner or edge the words say a finger pulls really goes where they say, checked against CUBE
    bad = pg.evaluate("""(()=>{const at=(p,n)=>CUBE.POS.findIndex((q,k)=>q.join()===p.join()&&CUBE.NRM[k].join()===n.join());
      const s=[...Array(54)].map((_,i)=>String.fromCharCode(48+i)).join('');
      // [move, the square it starts on, the way it must travel: axis and sign]
      const W=[['U',[1,1,-1],[1,0,0],2,1],["U'",[-1,1,-1],[-1,0,0],2,1],['D',[-1,-1,-1],[-1,0,0],2,1],["D'",[1,-1,-1],[1,0,0],2,1],
        ['F',[1,1,1],[1,0,0],1,-1],["F'",[-1,1,1],[-1,0,0],1,-1],['B',[-1,1,-1],[-1,0,0],1,-1],["B'",[1,1,-1],[1,0,0],1,-1],
        ["M'",[0,-1,-1],[0,-1,0],2,1],['M',[0,-1,1],[0,-1,0],2,-1],['E',[-1,0,-1],[-1,0,0],2,1],["E'",[1,0,-1],[1,0,0],2,1],
        ['S',[1,1,0],[1,0,0],1,-1],["S'",[-1,1,0],[-1,0,0],1,-1],['R',[1,1,0],[0,1,0],2,-1],['L',[-1,1,0],[0,1,0],2,1]];
      return W.filter(([m,p,n,ax,sg])=>{const i=at(p,n),j=CUBE.apply(s,m).indexOf(s[i]);return Math.sign(CUBE.POS[j][ax]-p[ax])!==sg}).map(w=>w[0])})()""")
    t.ok(not bad, 'and pulls or pushes the way the layer really goes' + (f': {bad}' if bad else ''))

    # ---- LL-016 from Home: Start here for "Not yet" ----
    w = pg.locator('#pgHome .ll-widget').first
    t.ok(w.get_attribute('data-stage') == 'foundation.hands' and 'Start here' in w.inner_text(), 'Hands and moves is the first stage and Start here for "Not yet"')
    w.click()
    t.ok(pg.evaluate(OPEN) == 'LL-016', f'it opens LL-016 · Hands and moves ({pg.evaluate(OPEN)})')
    t.ok(pg.locator('#pgHands .ll-grippic .ll-gthumb').count() == 2 and pg.locator('#pgHands .ll-grippic .ll-gindex').count() == 2, 'the grip picture has two thumbs and two index fingers')
    t.ok(pg.locator('#pgHands .ll-steps li').count() == 5, 'and five steps')
    rows = pg.evaluate("[...document.querySelectorAll('#pgHands [data-do=try]')].map(e=>e.dataset.mv)")
    t.ok(rows == ['R', "R'", 'L', "L'", 'U', "U'", 'U2', 'F', "F'", 'D', "D'", "M'", 'x'], f'the finger table has its 13 moves ({rows})')
    t.ok(pg.locator('#pgHands .ll-frow em').count() == 13, 'each with something to avoid')
    bad = []
    for m in rows:
        pg.click(f'#pgHands [data-mv="{m}"]')
        if pg.evaluate("HANDS.views.pgHands.s") != pg.evaluate("m=>CUBE.apply(CUBE.SOLVED,m)", m): bad.append(m)
        if pg.evaluate("m=>FINGERS.of(m).who", m) not in pg.locator('#pgHands [data-name="move-caption"]').inner_text(): bad.append(m + ' caption')
    t.ok(not bad, 'tapping a row plays its move from a solved cube and names the finger' + (f': {bad}' if bad else ''))
    a = pg.locator('#pgHands [data-name="video-link"]')
    t.ok(a.get_attribute('href').startswith('https://') and a.get_attribute('target') == '_blank' and 'noopener' in a.get_attribute('rel'), 'one link opens a video page outside the app')

    # ---- the mirror: asked for only when tapped, video only, stopped on close, on leaving and when it answers late ----
    t.ok(pg.evaluate("CAM.asked") == 0, 'the camera isn’t asked for until the button is tapped')
    MB, ST = '#pgHands [data-name="mirror-button"]', "document.querySelector('#pgHands .ll-mirror p').textContent"
    pg.click(MB); pg.wait_for_function(f"{ST}.includes('Nothing is recorded')")
    t.ok(pg.evaluate("CAM.args.audio===false&&CAM.args.video.facingMode==='user'"), 'it uses the front camera and no microphone')
    t.ok('-1' in pg.evaluate("getComputedStyle(document.querySelector('#pgHands video')).transform"), 'shown mirrored')
    pg.click(MB)
    t.ok(pg.evaluate("CAM.stopped") == 1 and pg.locator('#pgHands .ll-mirror').is_hidden(), 'closing the mirror stops the camera')
    pg.evaluate("CAM.mode='late'"); pg.click(MB); pg.click(MB); pg.evaluate("CAM.go()"); pg.wait_for_function("CAM.stopped===2")
    t.ok(pg.evaluate("HANDS.cam.stream") is None, 'a camera that answers after the mirror closed is stopped too')
    for mode, words in (('no', 'isn\'t allowed'), ('none', 'can\'t open a camera')):
        pg.evaluate("m=>{CAM.mode=m}", mode); pg.click(MB); pg.wait_for_function("w=>document.querySelector('#pgHands .ll-mirror p').textContent.includes(w)", arg=words)
        t.ok(pg.locator('#pgHands video').is_hidden(), f'with no camera ({mode}) it says so, plainly')
        pg.click(MB)
    pg.evaluate("CAM.mode='ok'"); pg.click(MB); pg.wait_for_function(f"{ST}.includes('Nothing is recorded')")
    pg.click('#pgHands [data-pop]'); pg.wait_for_function(GONE)
    t.ok(pg.evaluate("CAM.stopped") == 3, 'leaving the page stops the camera')
    t.ok(SAVED(pg)['seen'] == [], 'leaving without Done doesn’t mark it Seen')

    # ---- LL-017 · Notation: every key and trigger plays; B, L and D turn to show their side ----
    pg.click('#pgHome [data-stage="foundation.hands"]')
    pg.click('#pgHands [data-name="notation-door"]')
    t.ok(pg.evaluate(OPEN) == 'LL-016,LL-017', f'Notation opens over it ({pg.evaluate(OPEN)})')
    keys = pg.evaluate("[...document.querySelectorAll('#pgNotation [data-do=note]')].map(e=>e.dataset.mv)")
    t.ok(len(keys) == len(set(keys)) == 51 and {m[0] for m in keys if ' ' not in m} == set('RLUDFBrludfbMESxyz'), f'it has all 18 letters and three triggers ({len(keys)})')
    bad = pg.evaluate("""async()=>{const out=[];for(const b of document.querySelectorAll('#pgNotation [data-do=note]')){b.click();await new Promise(r=>setTimeout(r,15));
      if(HANDS.views.pgNotation.s!==CUBE.apply(CUBE.SOLVED,b.dataset.mv))out.push(b.dataset.mv);
      if(!document.querySelector('#pgNotation [data-name=move-caption]').textContent.trim())out.push(b.dataset.mv+' words')}return out}""")
    t.ok(not bad, 'every key and trigger plays its moves, with words' + (f': {bad}' if bad else ''))
    bare = pg.evaluate("[...document.querySelectorAll('#pgNotation .ll-key, #pgNotation .ll-mv')].filter(e=>!e.querySelector('.ll-finger')).length")
    t.ok(bare == 0, 'every move on it has its finger under it (D41)')
    t.ok(not pg.evaluate(BAD_TEXT), 'no undefined, NaN or null on the lesson pages')
    pg.click('#pgNotation [data-pop]')

    # ---- LL-018 · Name the move: a full round ----
    pg.click('#pgHands [data-name="drills-door"]')
    t.ok(pg.evaluate(OPEN) == 'LL-016,LL-018', f'Move drills opens ({pg.evaluate(OPEN)})')
    ok = True
    for k in range(10):
        pg.click('#pgDrills [data-do="show"]')
        r = pg.evaluate("({a:HANDS.G.ans,o:[...document.querySelectorAll('#pgDrills [data-do=answer]')].map(e=>e.dataset.mv),same:HANDS.views.pgDrills.s===CUBE.apply(CUBE.SOLVED,HANDS.G.ans),lab:document.querySelectorAll('#pgDrills .ll-key .ll-finger').length,n:document.querySelector('#pgDrills [data-name=round-count]').textContent})")
        ok = ok and r['a'] in r['o'] and len(set(r['o'])) == 4 and r['same'] and r['lab'] == 4 and r['n'] == f'Move {k + 1} of 10'
        if k == 0:
            pg.click('#pgDrills [data-do="show"]')
            t.ok(pg.evaluate("HANDS.G.q===1&&HANDS.G.ans") == r['a'], 'Show it again repeats the same move')
        choose = r['a'] if k else next(x for x in r['o'] if x != r['a'])
        pg.click(f'#pgDrills [data-do="answer"][data-mv="{choose}"]')
        said = pg.locator('#pgDrills [data-name="result"]').inner_text()
        ok = ok and said.startswith('Right' if k else 'That was')
        pg.locator('#pgDrills [data-do="answer"]').first.click(force=True)  # a second answer changes nothing
    t.ok(ok, 'ten moves, each with four different choices holding the right one, and an answer to each')
    t.ok('You named 9 of 10.' in said, f'the round ends with how many ({said})')
    t.ok(pg.locator('#pgDrills [data-do="show"]').inner_text() == 'New round', 'and offers a new one')
    pg.click('#pgDrills [data-do="show"]')
    t.ok(pg.evaluate("[HANDS.G.q,HANDS.G.right].join()") == '1,0', 'which starts again from the first move')

    # ---- Read and turn: every line, triggers boxed, nothing timed; the beat is off until switched on ----
    pg.click('#pgDrills [data-name="drill-picker"] button >> nth=1')
    lines, okl, n = [], True, pg.evaluate("HANDS.LINES.length")
    for k in range(n):
        lines.append(pg.evaluate("[...document.querySelectorAll('#pgDrills .ll-read b')].map(e=>e.textContent).join(' ')"))
        okl = okl and pg.evaluate("[...document.querySelectorAll('#pgDrills .ll-read .ll-mv')].every(e=>e.querySelector('.ll-finger'))")
        pg.click('#pgDrills [data-do="line"]')
    t.ok(lines == pg.evaluate("HANDS.LINES") and okl, 'Read and turn shows every line in full, a finger under every move')
    t.ok(pg.evaluate("HANDS.chunks(\"R U R' U' R' F\").map(c=>+c.trig+c.alg).join('|')") == "1R U R' U'|0R'|0F", 'triggers are boxed and the rest stay single')
    t.ok('All 10 lines done' in pg.locator('#pgDrills').inner_text() and pg.locator('#pgDrills [data-do="line"]').inner_text() == 'Start again', 'and ends, offering to start again')
    pg.click('#pgDrills [data-do="line"]')
    t.ok(pg.evaluate("HANDS.G.timer===null&&HANDS.G.ticks===0") and pg.locator('#pgDrills [data-name="beat-speed"]').is_hidden(), 'the beat is off at first')
    pg.click('#pgDrills [data-name="beat-switch"]')
    pg.wait_for_function("HANDS.G.ticks>=2", timeout=5000)
    t.ok(pg.locator('#pgDrills [data-name="beat-speed"] button.on').inner_text() == '60 a minute', 'switched on it ticks, at 60 a minute')
    pg.click('#pgDrills [data-name="beat-speed"] button >> nth=0')
    pg.click('#pgDrills [data-do="line"]')
    t.ok(pg.evaluate("HANDS.G.bpm===0&&HANDS.G.timer!==null"), 'a new speed is taken, and the next line keeps the beat')
    pg.click('#pgDrills [data-pop]')
    t.ok(pg.evaluate("HANDS.G.timer===null&&!HANDS.G.beat"), 'leaving the page stops it')

    # ---- Done marks the stage Seen ----
    pg.click('#pgHands [data-do="done"]'); pg.wait_for_function(GONE)
    t.ok([r['id'] for r in SAVED(pg)['seen']] == ['foundation.hands'], 'Done marks Hands and moves Seen')
    subs = pg.evaluate("[...document.querySelectorAll('#pgHome .ll-widget .ll-wsub')].map(e=>e.innerText)")
    t.ok(subs[:2] == ['Seen', 'Start here'], f'and Start here moves on to the cross ({subs})')

    # ---- labels on the guided step, on every kind of step, and hidden from Settings through a reload ----
    bad = pg.evaluate("""(()=>{const out=[];for(const L of ['foundation','intermediate'])for(let n=0;n<15;n++){
      const c=CUBE.apply(CUBE.SOLVED,SCRAMBLE.get().moves);for(const st of SOLVER.solve(c,L).stages)for(const s of st.steps)
      for(const m of CUBE.parse(s.moves)){const l=CUBE.print([m]);if(!FINGERS.tag(l))out.push(l)}}
      const algs=[...Object.values(ALGS.foundation),...ALGS.f2l.map(x=>x.alg),...ALGS.oll.map(x=>x.alg),...ALGS.pll.map(x=>x.alg)];
      for(const a of algs)for(const m of CUBE.parse(a))if(!FINGERS.tag(CUBE.print([m])))out.push(a);return out})()""")
    t.ok(not bad, 'every move of every algorithm and of 30 whole solves has a label' + (f': {bad[:4]}' if bad else ''))
    LAB = "[...document.querySelectorAll('#pgStep .ll-moves > span')].map(e=>{const s=e.querySelector('.ll-finger');return !!s&&getComputedStyle(s).display!=='none'})"
    pg.evaluate("SOLVE.openLesson('foundation.corners')")
    got = pg.evaluate(LAB)
    t.ok(got and all(got), f'each move on the guided step shows its finger ({len(got)} moves)')
    pg.evaluate("Parts.pop($('pgStep'))"); pg.wait_for_function(GONE)
    pg.wait_for_timeout(50)
    pg.click('#dock .ll-gear'); pg.click('[data-name="finger-labels-switch"]')
    t.ok(SAVED(pg)['settings']['showFingers'] is False, 'Settings › Show finger labels off is saved')
    pg.reload(); pg.wait_for_function("READY&&!document.getElementById('splash')")
    pg.evaluate("SOLVE.openLesson('foundation.corners')")
    t.ok(not any(pg.evaluate(LAB)), 'and the labels stay hidden after a reload')
    pg.context.close()

    # ---- the one-time card on Home for the other two answers (D40) ----
    for start in ('last-layer', 'solver'):
        pg = t.page(b, data=FRESH(start))
        t.ok(pg.locator('[data-name="hands-card"]').count() == 1, f'{start}: Home shows the Hands and moves card')
        t.ok('Start here' not in pg.locator('#pgHome').inner_text() or pg.locator('#pgHome .ll-here').first.get_attribute('data-stage') != 'foundation.hands', f'{start}: and doesn’t make it Start here')
        if start == 'solver':
            pg.click('[data-name="hands-card-close"]')
            t.ok(pg.evaluate(OPEN) == '', f'{start}: closing it opens nothing')
        else:
            pg.click('[data-name="hands-card-open"]')
            t.ok(pg.evaluate(OPEN) == 'LL-016', f'{start}: tapping it opens the lesson')
        t.ok(pg.locator('[data-name="hands-card"]').count() == 0 and SAVED(pg)['settings']['handsCard'] == 'closed', f'{start}: then it’s gone, and saved')
        pg.reload(); pg.wait_for_function("READY&&!document.getElementById('splash')")
        t.ok(pg.locator('[data-name="hands-card"]').count() == 0, f'{start}: for good')
        pg.context.close()

    # ---- with motion on: B turns the cube round, plays, and comes back; a new tap cuts in cleanly ----
    pg = t.page(b, data=FRESH('new'), init="localStorage.setItem('lastlayer:motion','1')")
    pg.evaluate("HANDS.open()"); pg.wait_for_timeout(700)
    pg.click('#pgHands [data-name="notation-door"]'); pg.wait_for_timeout(700)
    pg.click('#pgNotation [data-mv="B"]')
    pg.wait_for_function("HANDS.views.pgNotation.at===HANDS.LOOK.B", timeout=5000)
    t.ok(True, 'for B the cube turns to show the back')
    pg.wait_for_function("HANDS.views.pgNotation.at===HANDS.HOME&&HANDS.views.pgNotation.s===CUBE.apply(CUBE.SOLVED,'B')", timeout=8000)
    t.ok(True, 'plays the move, and turns back')
    pg.click('#pgNotation [data-mv="D"]'); pg.wait_for_timeout(150); pg.click('#pgNotation [data-mv="R"]')
    pg.wait_for_function("!HANDS.views.pgNotation.busy&&HANDS.views.pgNotation.s===CUBE.apply(CUBE.SOLVED,'R')", timeout=5000)
    pg.wait_for_timeout(1500)
    t.ok(pg.evaluate("HANDS.views.pgNotation.at===HANDS.HOME&&HANDS.views.pgNotation.s===CUBE.apply(CUBE.SOLVED,'R')&&!document.querySelector('#pgNotation .ll-turn')"), 'a new tap mid-turn starts its own move and leaves nothing behind')
    pg.context.close()
