import os
import asyncio, subprocess, time, json
from playwright.async_api import async_playwright
srv = subprocess.Popen(['python3','-m','http.server','8765','-d',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../game')],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(1)
async def shot(pg, n): await pg.wait_for_timeout(350); await pg.screenshot(path='rv/'+n)
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(); pg = await (await b.new_context(viewport={'width':390,'height':800}, device_scale_factor=2, has_touch=True)).new_page()
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append('C:'+m.text) if m.type=='error' else None)
    await pg.goto('http://localhost:8765/index.html'); await pg.wait_for_timeout(500)
    await pg.evaluate("""async () => { localStorage.clear(); localStorage.setItem('ll_settings', JSON.stringify({tips:false})); const S = await (await fetch('_save.json')).json(); S.savedAt=Date.now(); localStorage.setItem('ll_slot2', JSON.stringify(S)); }""")
    await pg.reload(); await pg.wait_for_timeout(600); await shot(pg,'00_menu.png')
    await pg.click('#mCont'); await pg.wait_for_timeout(1200); await shot(pg,'01_game.png')
    for k in range(6):
      if not await pg.is_visible('#modal.on'): break
      await shot(pg, f'02_modal{k}.png'); await pg.click('#mbox button:not([data-peek]) >> nth=0'); await pg.wait_for_timeout(300)
    await pg.evaluate("() => document.querySelector('#spd [data-v=\"0\"]').click()")
    async def sheet(sel, name):
      await pg.evaluate(f"() => document.querySelector('{sel}').click()"); await pg.wait_for_timeout(400); await shot(pg, name)
    await sheet('#bbar [data-s=\"building\"]','10_building.png')
    for go in ['tenants','worth','cond','home','season','upgrades','market']:
      await pg.evaluate("() => document.querySelector('#bbar [data-s=\"building\"]').click()"); await pg.wait_for_timeout(250)
      el = await pg.query_selector(f'#sheet [data-go="{go}"]')
      if el: await el.evaluate('e => e.click()'); await pg.wait_for_timeout(400); await shot(pg, f'11_b_{go}.png')
    await sheet('#bbar [data-s=\"tenants\"]','20_tenants.png')
    await pg.evaluate("() => document.querySelector('#sheet [data-a]').click()"); await pg.wait_for_timeout(400); await shot(pg,'21_apt.png')
    await pg.evaluate("() => { const s=document.querySelector('#sheet'); s.scrollTop=600; }"); await shot(pg,'22_apt2.png')
    await sheet('#bbar [data-s=\"tenants\"]','20b.png'); await pg.evaluate("() => document.querySelector('#tTabs [data-v=\"rel\"]').click()"); await pg.wait_for_timeout(300); await shot(pg,'23_rel.png')
    await sheet('#bbar [data-s=\"money\"]','30_money.png')
    for go in ['loan','costs','flow','worth','reviews']:
      await pg.evaluate("() => document.querySelector('#bbar [data-s=\"money\"]').click()"); await pg.wait_for_timeout(250)
      el = await pg.query_selector(f'#sheet [data-go="{go}"]')
      if el: await el.evaluate('e => e.click()'); await pg.wait_for_timeout(400); await shot(pg, f'31_m_{go}.png')
    await pg.evaluate("() => document.querySelector('#bbar [data-s=\"money\"]').click()"); await pg.wait_for_timeout(250)
    t = await pg.query_selector('#sheet .tabs [data-v="prov"], #sheet [data-v="prov"]')
    if t: await t.evaluate('e => e.click()'); await pg.wait_for_timeout(300); await shot(pg,'32_prov.png')
    await sheet('#bbar [data-s=\"menu\"]','40_menu.png')
    for el in ['#hLv','#hMail','#hBell']:
      await sheet(el, f'50_{el[1:]}.png')
    # trophies from profile
    await sheet('#hLv','51_prof.png'); tt = await pg.query_selector('#sheet [data-go="trophies"]')
    if tt: await tt.evaluate('e => e.click()'); await pg.wait_for_timeout(300); await shot(pg,'52_trophies.png')
    # an empty apartment flow if any
    await pg.evaluate("() => document.querySelector('#shX') && document.querySelector('#shX').click()")
    await pg.evaluate("() => document.querySelector('#zView').click()"); await pg.wait_for_timeout(400); await shot(pg,'60_out.png')
    await pg.evaluate("() => document.querySelector('#zRel').click()"); await pg.wait_for_timeout(400); await shot(pg,'61_rel.png')
    # run the game a while at 4x and capture popups
    await pg.evaluate("() => document.querySelector('#zView').click()")
    await pg.evaluate("() => document.querySelector('#spd [data-v=\"4\"]').click()")
    for k in range(10):
      await pg.wait_for_timeout(2500)
      if await pg.is_visible('#modal.on'):
        await shot(pg, f'70_ev{k}.png'); await pg.click('#mbox button:not([data-peek]) >> nth=0'); await pg.wait_for_timeout(300)
    print('ERR', errs[:10]); await b.close()
asyncio.run(main()); srv.kill()
