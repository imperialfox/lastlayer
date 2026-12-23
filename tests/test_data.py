"""Saved data: a fresh start, keeping every record type and unknown fields through a load and save, dropping one bad
record (never the whole set), copying unreadable data aside before anything saves over it, and never saving before
loading has finished."""
from harness import READ, sample

def run(b, t):
    # a fresh start: nothing saved until there's something to save
    pg = t.page(b, data=None)
    t.ok(pg.evaluate(READ, 'lastlayer') is None, 'a fresh start saves nothing on its own')
    t.ok(pg.evaluate("JSON.stringify(D)") == '{"format":1,"settings":{},"seen":[],"tests":[],"warmups":[],"marks":[]}', 'and starts from empty data')
    pg.context.close()

    # good data, with an unknown field, survives a load and a save untouched
    pg = t.page(b)
    pg.evaluate("save()")
    import json
    got = json.loads(pg.evaluate(READ, 'lastlayer'))
    t.ok(got == sample(), 'every record type and the unknown fields survive a load and a save')
    t.ok(pg.evaluate("DROPPED") == 0, 'nothing dropped from good data')
    pg.context.close()

    # one bad record in each list: only those go
    bad = sample()
    bad['seen'].append({'id': ''}); bad['tests'].append({'id': 't2'}); bad['warmups'].append('Monday')
    pg = t.page(b, data=bad)
    t.ok(pg.evaluate("[D.seen.length,D.tests.length,D.warmups.length].join()") == '1,1,1' and pg.evaluate("DROPPED") == 3,
         'a bad record is dropped on its own, the good ones kept')
    pg.context.close()

    # settings that aren't an object, and a list that isn't a list
    pg = t.page(b, data={'format': 1, 'settings': [1], 'seen': 'x', 'tests': [], 'warmups': []})
    t.ok(pg.evaluate("JSON.stringify([D.settings,D.seen])") == '[{},[]]' and pg.evaluate("DROPPED") == 2, 'settings and lists of the wrong shape start empty')
    pg.context.close()

    # data that isn't JSON is copied aside first, and stays until something new is saved
    pg = t.page(b, data='{not json')
    kept = pg.evaluate(READ, 'lastlayer:unreadable')
    t.ok(kept is not None and json.loads(kept)['raw'] == '{not json' and json.loads(kept)['why'] == 'not JSON', 'unreadable data is copied to lastlayer:unreadable, with why')
    t.ok(pg.evaluate(READ, 'lastlayer') == '{not json', 'and the original is not saved over on opening')
    pg.context.close()

    # a newer format is kept aside too, and its data still loads with unknown fields kept
    newer = dict(sample(), format=2, tests2=[1])
    pg = t.page(b, data=newer)
    pg.evaluate("save()")
    t.ok(pg.evaluate(READ, 'lastlayer:unreadable') is not None, 'data from a newer version is copied aside before saving')
    t.ok(json.loads(pg.evaluate(READ, 'lastlayer')).get('tests2') == [1] and json.loads(pg.evaluate(READ, 'lastlayer'))['format'] == 2,
         'and its unknown fields and format survive a save in this version')
    pg.context.close()

    # Q10's settings: on and not closed when absent, kept through a save; a value this version doesn't know reads as unset
    pg = t.page(b)
    t.ok(pg.evaluate("[SET.showFingers(),SET.showHandsCard()].join()") == 'true,true', 'without them saved, finger labels show and so does the Hands and moves card')
    pg.context.close()
    o = sample(); o['settings'].update(showFingers=False, handsCard='closed')
    pg = t.page(b, data=o)
    pg.evaluate("save()")
    t.ok(json.loads(pg.evaluate(READ, 'lastlayer')) == o and pg.evaluate("[SET.showFingers(),SET.showHandsCard()].join()") == 'false,false', 'showFingers and handsCard are read and kept')
    pg.context.close()
    o['settings'].update(showFingers='no', handsCard='later')
    pg = t.page(b, data=o)
    t.ok(pg.evaluate("[SET.showFingers(),SET.showHandsCard()].join()") == 'true,true', 'values it does not know read as unset')
    pg.context.close()

    # nothing saves before loading has finished
    pg = t.page(b)
    t.ok(pg.evaluate("(()=>{READY=false;const r=save();READY=true;return r})()") is False, 'save() refuses before loading has finished')
    pg.context.close()
