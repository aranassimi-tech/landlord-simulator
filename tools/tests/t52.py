import os
import asyncio, subprocess, time
from playwright.async_api import async_playwright
srv = subprocess.Popen(['python3','-m','http.server','8765','-d',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../game')],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
R=[]
def ok(n,c,i=''): R.append(('PASS' if c else 'FAIL',n,i))
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(); ctx = await b.new_context(viewport={'width':390,'height':800}, device_scale_factor=2, has_touch=True)
    pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto('http://localhost:8765/index.html')
    await pg.evaluate("""async () => { localStorage.clear(); localStorage.setItem('ll_settings', JSON.stringify({tips:false})); const S = await (await fetch('_save.json')).json(); S.savedAt=Date.now(); localStorage.setItem('ll_slot2', JSON.stringify(S)); }""")
    await pg.reload(); await pg.wait_for_timeout(600); await pg.click('#mCont'); await pg.wait_for_timeout(1200)
    async def clear():
      for k in range(12):
        if not await pg.is_visible('#modal.on'): break
        await pg.evaluate("() => { const x=document.querySelector('#mbox button, #mbox [data-i], #mbox .ch'); if (x) x.click(); else closeModal(); }"); await pg.wait_for_timeout(200)
    await clear()
    t = lambda: pg.evaluate("() => __app.S.day*10000+__app.acc")
    # important only
    await pg.evaluate("() => { setSetting('pauseOn','important'); __app.speed=1; document.querySelector('#spd [data-v=\"1\"]').click(); }")
    await pg.evaluate("() => { const S=__app.S; const p=LL.tenantsList(S)[0]; LL._ev(S,'plants','Plants','x',['a','b'],{p:p.id}); pump(); }")
    print('DBG', await pg.evaluate("() => ({ev: __app.S.events.map(e=>e.kind), set: __dbg.settings().pauseOn, w:(__app.S.waiting||[]).length})"))
    await pg.wait_for_timeout(1500)
    print('DBG2', await pg.evaluate("() => ({ev: __app.S.events.map(e=>e.kind), w:(__app.S.waiting||[]).map(e=>e.kind), m: document.querySelector('#mbox').innerText.slice(0,80)})"))
    st = await pg.evaluate("() => ({modal: document.querySelector('#modal').classList.contains('on'), w: JSON.stringify(Object.keys(__app.S)).slice(0,0), mail: (__app.S.waiting||[]).filter(e=>e.kind==='plants').length, q: (__app.queue||[]).length})")
    ok('important only: minor request goes to mail, no pop-up', not st['modal'] and st['mail']>0, str(st))
    await pg.evaluate("() => setSetting('pauseOn','all')"); await clear()
    # bgRun
    await pg.evaluate("() => { setSetting('bgRun', true); openSheet('building'); }"); await pg.wait_for_timeout(300); a=await t(); await pg.wait_for_timeout(1500); c=await t()
    ok('keep time running: runs with panel open', c-a>100, f'{c-a:.0f}')
    vis = await pg.evaluate("() => { const c=document.querySelector('.clock').getBoundingClientRect(); const e=document.elementFromPoint(c.left+c.width/2, c.top+c.height/2); return !!(e && e.closest('.clock')); }")
    ok('keep time running: clock on top of panel', vis)
    await pg.screenshot(path='rv/s_bgrun.png')
    await pg.evaluate("() => { document.querySelector('#spd [data-v=\"0\"]').click(); }"); a=await t(); await pg.wait_for_timeout(800); c=await t()
    ok('keep time running: pause works from panel', abs(c-a)<1)
    await pg.evaluate("() => { setSetting('bgRun', false); shClose(); }")
    # autosave daily
    await pg.evaluate("() => setSetting('autosave','day')"); d0 = await pg.evaluate("() => JSON.parse(localStorage.getItem('ll_slot2')).day")
    await pg.evaluate("() => document.querySelector('#spd [data-v=\"4\"]').click()"); await pg.wait_for_timeout(2500); await clear()
    d1 = await pg.evaluate("() => JSON.parse(localStorage.getItem('ll_slot2')).day"); ok('autosave every day', d1>d0, f'{d0}->{d1}')
    await pg.evaluate("() => setSetting('autosave','month')"); await pg.evaluate("() => document.querySelector('#spd [data-v=\"0\"]').click()")
    # large text in game
    await pg.evaluate("() => { setSetting('textSize','large'); openSheet('people'); }"); await pg.wait_for_timeout(400); await pg.screenshot(path='rv/s_large.png')
    ov = await pg.evaluate("() => { const s=document.querySelector('#sheet'); return s.scrollWidth - s.clientWidth; }"); ok('large text: no sideways overflow', ov<=2, str(ov))
    await pg.evaluate("() => { shClose(); setSetting('textSize','normal'); }")
    for r in R: print(*r)
    print('ERR', errs[:5]); await b.close()
asyncio.run(main()); srv.kill()
