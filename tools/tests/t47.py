import os
import asyncio, subprocess, time
from playwright.async_api import async_playwright
srv = subprocess.Popen(['python3','-m','http.server','8765','-d',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../game')],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(1)
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(); pg = await (await b.new_context(viewport={'width':390,'height':800}, device_scale_factor=2, has_touch=True)).new_page()
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto('http://localhost:8765/index.html'); await pg.wait_for_timeout(400)
    await pg.evaluate("""async () => { localStorage.clear(); localStorage.setItem('ll_settings', JSON.stringify({tips:false})); const S = await (await fetch('_save.json')).json(); S.achPop=[]; S.savedAt=Date.now(); localStorage.setItem('ll_slot2', JSON.stringify(S)); }""")
    await pg.reload(); await pg.wait_for_timeout(500); await pg.click('#mCont'); await pg.wait_for_timeout(1000)
    for k in range(6):
      if not await pg.is_visible('#modal.on'): break
      await pg.click('#mbox button >> nth=0'); await pg.wait_for_timeout(250)
    await pg.evaluate("() => document.querySelector('#spd [data-v=\"0\"]').click()")
    async def full(name):
      h = await pg.evaluate("() => document.querySelector('#sheet').scrollHeight")
      for k,y in enumerate(range(0, h, 560)):
        await pg.evaluate(f"() => document.querySelector('#sheet').scrollTop={y}"); await pg.wait_for_timeout(200); await pg.screenshot(path=f'rv/{name}_{k}.png')
    async def go(js, name): await pg.evaluate(js); await pg.wait_for_timeout(400); await full(name)
    await go("() => window.openSheet('apt', 2)", 'a_apt')
    await go("() => window.openSheet('building')", 'a_bld')
    await go("() => window.openSheet('money')", 'a_money')
    await go("() => window.openSheet('menu')", 'a_menu')
    await go("() => window.openSheet('upgrades')", 'a_upg')
    await go("() => window.openSheet('season')", 'a_sea')
    await go("() => window.openSheet('skills')", 'a_sk')
    print('ERR', errs); await b.close()
asyncio.run(main()); srv.kill()
