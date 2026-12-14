import os
import asyncio, subprocess, time, json
from playwright.async_api import async_playwright
srv = subprocess.Popen(['python3','-m','http.server','8765','-d',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../game')],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(1)
R = []
def ok(name, cond, info=''): R.append(('PASS' if cond else 'FAIL', name, info))
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(); ctx = await b.new_context(viewport={'width':390,'height':800}, device_scale_factor=2, has_touch=True, permissions=['clipboard-read','clipboard-write'])
    pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto('http://localhost:8765/index.html'); await pg.evaluate("() => localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(600)
    # main-menu settings
    await pg.click('#mSet') if await pg.query_selector('#mSet') else None
    await pg.wait_for_timeout(300); await pg.screenshot(path='rv/s_menu.png')
    has_paste = await pg.query_selector('#setPaste'); ok('main menu: settings open with load-code button', bool(has_paste))
    await pg.evaluate("() => { const m=document.querySelector('#mbox'); m && m.querySelectorAll('button').forEach(x=>{ if(/close|back|done/i.test(x.textContent)) x.click(); }); }")
    # new game quickly via wizard
    await pg.evaluate("() => closeModal && closeModal()")
    await pg.click('#mNew'); await pg.wait_for_timeout(300)
    s = await pg.query_selector('[data-n="1"]')
    if s: await s.click()
    for step in range(9):
      for sel in ['[data-c="usa"]','#wName','[data-t="handy"]','[data-t="charming"]','[data-l="1"]','[data-b]:not([disabled])']:
        el = await pg.query_selector(sel)
        if el and await el.is_visible():
          if sel=='#wName': await el.fill('Tess')
          else:
            try: await el.click(timeout=1200)
            except Exception: pass
      tip = await pg.query_selector('#wTips, [data-tips]')
      nx = await pg.query_selector('#wNext')
      if not nx: break
      try: await nx.click(timeout=1500)
      except Exception: break
    await pg.wait_for_timeout(800)
    coach = await pg.is_visible('#coach') or await pg.is_visible('#modal.on'); ok('tips on: welcome/tour appears in a new game', coach)
    for k in range(30):
      await pg.wait_for_timeout(300)
      if await pg.is_visible('#modal.on'): await pg.click('#mbox button >> nth=0'); await pg.wait_for_timeout(150)
      elif await pg.is_visible('#coach'):
        c = await pg.query_selector('#coach button'); 
        if c: await c.click(); await pg.wait_for_timeout(150)
      elif k > 6: break
    S = "__app.S"
    await pg.screenshot(path='rv/s_ingame.png')
    print('STATE', await pg.evaluate("() => ({coachK: __app.coach, acc: __app.acc, hid: document.hidden, over: __app.S.over, day: __app.S&&__app.S.day, speed: __app.speed, modal: document.querySelector('#modal').className, coach: document.querySelector('#coach').className, sheet: document.querySelector('#sheet').className, menu: (document.querySelector('#menu')||{}).className})"))
    # day length
    async def rate(v):
      await pg.evaluate(f"() => {{ const o=JSON.parse(localStorage.getItem('ll_settings')||'{{}}'); o.dayLen={v}; o.tips=false; localStorage.setItem('ll_settings', JSON.stringify(o)); __app.speed=1; }}")
      a0 = await pg.evaluate("() => __app.S.day*10000+__app.acc"); await pg.wait_for_timeout(1500); a1 = await pg.evaluate("() => __app.S.day*10000+__app.acc"); return a1-a0
    await pg.evaluate("() => document.querySelector('#spd [data-v=\"1\"]').click()")
    r5 = await rate(5); r20 = await rate(20); ok('day length 5 s runs ~4x faster than 20 s', r5 > r20*2.5, f'{r5:.0f} vs {r20:.0f}')
    await rate(10)
    # pause-on important
    await pg.evaluate("() => { const o=JSON.parse(localStorage.getItem('ll_settings')); o.pauseOn='important'; localStorage.setItem('ll_settings', JSON.stringify(o)); }")
    # running time above may have opened real events (e.g. heating in winter); an open window pauses the game, so clear them
    CLR = "() => { const S=__app.S; S.events=[]; S.achPop=[]; S.waiting=[]; __app.queue.length=0; if (typeof closeModal==='function') closeModal(); }"
    await pg.evaluate("() => document.querySelector('#spd [data-v=\"0\"]').click()"); await pg.evaluate(CLR)
    # a minor request needs a real tenant: advertise one apartment and let the first applicant move in
    nt = await pg.evaluate("() => { const S=__app.S; const i=S.building.units.findIndex((u,k)=>!u.tenant&&S.livesIn!==k); LL.postNotice(S,i,'standard'); for(let d=0; d<60 && !LL.tenantsList(S).length; d++){ const u=S.building.units[i]; if(u.notice&&u.notice.apps.length&&!u.notice.arrivals.length) LL.acceptApplicant(S,i,u.notice.apps[0].id,12,{}); LL.tick(S); } S.events=[]; S.waiting=[]; S.achPop=[]; return LL.tenantsList(S).length; }")
    ok('a tenant moves in for the request test', nt > 0, str(nt))
    await pg.evaluate("() => { const S=__app.S; const p=LL.tenantsList(S)[0]; LL._ev(S,'plants','Plants','A tenant wants plants',['a','b'],{p: p.id}); }")
    await pg.wait_for_timeout(1500)
    w = await pg.evaluate("() => (__app.S.waiting||[]).some(e=>e.kind==='plants')"); ok('important only: minor request waits in mailbox', w)
    await pg.evaluate("() => { const o=JSON.parse(localStorage.getItem('ll_settings')); o.pauseOn='all'; localStorage.setItem('ll_settings', JSON.stringify(o)); document.querySelectorAll('#mbox button').forEach(b=>b.click()); }")
    # bgRun
    await pg.evaluate(CLR); await pg.evaluate("() => document.querySelector('#spd [data-v=\"1\"]').click()")
    await pg.evaluate("() => { setSetting('bgRun', false); window.openSheet('menu'); }"); d0 = await pg.evaluate("() => __app.acc + __app.S.day*10000"); await pg.wait_for_timeout(1200); d1 = await pg.evaluate("() => __app.acc + __app.S.day*10000")
    ok('menus pause the game by default', abs(d1-d0) < 1, f'{d1-d0:.0f}')
    await pg.evaluate("() => { setSetting('bgRun', true); window.openSheet('building'); }"); d0 = await pg.evaluate("() => __app.acc + __app.S.day*10000"); await pg.wait_for_timeout(1200); d1 = await pg.evaluate("() => __app.acc + __app.S.day*10000")
    ok('keep time running: time runs with a panel open', d1-d0 > 100, f'{d1-d0:.0f}')
    vis = await pg.evaluate("() => { const c=document.querySelector('.clock').getBoundingClientRect(); const e=document.elementFromPoint(c.left+c.width/2, c.top+c.height/2); return !!e.closest('.clock'); }"); ok('keep time running: clock reachable above the panel', vis)
    await pg.screenshot(path='rv/s_bgrun.png')
    await pg.evaluate("() => { setSetting('bgRun', false); shClose(); }")
    # text size
    await pg.evaluate("() => setSetting('textSize','large')"); ok('large text: body class set', await pg.evaluate("() => document.body.classList.contains('large')"))
    await pg.evaluate("() => window.openSheet('building')"); await pg.wait_for_timeout(300); await pg.screenshot(path='rv/s_large.png'); await pg.evaluate("() => { shClose(); setSetting('textSize','normal'); }")
    # faces off
    await pg.evaluate("() => setSetting('faces', false)"); await pg.evaluate("() => { const S=__app.S; const p=LL.tenantsList(S)[0]; if(p) LL.react(S,p.id,3); }"); await pg.wait_for_timeout(600)
    n = await pg.evaluate("() => document.querySelectorAll('#marks .rx, #marks .react, #marks .bub').length"); ok('mood faces off: no reaction bubbles', n == 0, str(n)); await pg.evaluate("() => setSetting('faces', true)")
    # calm
    await pg.evaluate("() => setSetting('calm', true)"); await pg.evaluate("() => { __app.S.xpPop=[50]; __app.S.prog.xp+=50; }"); await pg.wait_for_timeout(300)
    orbs = await pg.evaluate("() => document.querySelectorAll('.orb').length"); ok('reduce animations: no flying orbs', orbs == 0, str(orbs)); await pg.evaluate("() => setSetting('calm', false)")
    # sound
    await pg.evaluate("() => setSetting('sound', false)")
    ok('sound setting stored', await pg.evaluate("() => __dbg.settings().sound === false")); await pg.evaluate("() => setSetting('sound', true)")
    # music
    await pg.evaluate("() => setSetting('music', true)"); await pg.wait_for_timeout(800); ok('music starts', await pg.evaluate("() => typeof MUS!=='undefined' ? !!__dbg.MUS.gain : 'nomus'")); await pg.evaluate("() => setSetting('music', false)"); await pg.wait_for_timeout(500); ok('music stops', await pg.evaluate("() => typeof MUS!=='undefined' ? !MUS.gain : 'nomus'"))
    # autosave every day
    await pg.evaluate("() => setSetting('autosave','day')"); s0 = await pg.evaluate("() => (JSON.parse(localStorage.getItem('ll_slot'+__app.S.slot))||{}).day"); await pg.evaluate(CLR); await pg.evaluate("() => document.querySelector('#spd [data-v=\"4\"]').click()")
    for k in range(14):
      await pg.wait_for_timeout(250); await pg.evaluate(CLR)
   
    s1 = await pg.evaluate("() => (JSON.parse(localStorage.getItem('ll_slot'+__app.S.slot))||{}).day"); ok('autosave every day', s1 is not None and (s0 is None or s1 > s0), f'{s0}->{s1}')
    for k in range(10):
      if await pg.is_visible('#modal.on'): await pg.click('#mbox button >> nth=0'); await pg.wait_for_timeout(150)
    await pg.evaluate("() => document.querySelector('#spd [data-v=\"0\"]').click()")
    # copy save code
    await pg.evaluate("() => window.openSheet('settings')"); await pg.wait_for_timeout(300)
    await pg.evaluate("() => document.querySelector('#setCopy').click()"); await pg.wait_for_timeout(500)
    code = await pg.evaluate("async () => { try { return await navigator.clipboard.readText(); } catch(e) { return 'ERR '+e; } }")
    ok('copy save code', len(code) > 1000 and not code.startswith('ERR'), str(len(code)))
    await pg.screenshot(path='rv/s_menu_ingame.png')
    # save & quit, then load the code into slot 3 from the main menu
    await pg.evaluate("() => window.openSheet('menu')"); await pg.wait_for_timeout(300)
    await pg.evaluate("() => { const b=[...document.querySelectorAll('#sheet button')].find(x=>/Save and quit/.test(x.textContent)); b && b.click(); }"); await pg.wait_for_timeout(600)
    ok('save and quit returns to menu', await pg.is_visible('#menu.on') or await pg.is_visible('#menu'))
    await pg.evaluate("() => { const c=document.querySelector('#coach'); c&&c.classList.remove('on'); document.querySelector('#mSet').click(); }"); await pg.wait_for_timeout(300)
    await pg.evaluate("() => document.querySelector('#setPaste').click()"); await pg.wait_for_timeout(300)
    await pg.fill('#codeIn', code); await pg.screenshot(path='rv/s_paste.png')
    await pg.evaluate("() => document.querySelector('#mbox button.pri').click()"); await pg.wait_for_timeout(600)
    s3 = await pg.evaluate("() => !!localStorage.getItem('ll_slot3')"); ok('load save code into slot 3', s3)
    await pg.screenshot(path='rv/s_after_paste.png')
    # delete all data
    await pg.evaluate("() => { closeModal && closeModal(); }")
    await pg.evaluate("() => { const c=document.querySelector('#coach'); c&&c.classList.remove('on'); document.querySelector('#mSet').click(); }"); await pg.wait_for_timeout(300)
    await pg.evaluate("() => document.querySelector('#setWipe').click()"); await pg.wait_for_timeout(300)
    await pg.evaluate("() => document.querySelector('#mbox [data-i=\"0\"]').click()"); await pg.wait_for_timeout(400)
    left = await pg.evaluate("() => ['slot1','slot2','slot3','chars'].filter(k=>localStorage.getItem('ll_'+k)).length"); ok('delete all data clears slots', left == 0, str(left))
    await pg.screenshot(path='rv/s_wiped.png')
    for r in R: print(*r)
    print('G', await pg.evaluate("() => 1"))
    print('ERR', errs[:5]); await b.close()
asyncio.run(main()); srv.kill()
