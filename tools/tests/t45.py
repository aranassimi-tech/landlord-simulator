import os
import asyncio, subprocess, time
from playwright.async_api import async_playwright
srv = subprocess.Popen(['python3','-m','http.server','8765','-d',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../game')],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(1)
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(); pg = await (await b.new_context(viewport={'width':390,'height':800}, device_scale_factor=2, has_touch=True)).new_page()
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto('http://localhost:8765/index.html'); await pg.evaluate("() => localStorage.clear()"); await pg.reload(); await pg.wait_for_timeout(800)
    await pg.click('#mNew'); await pg.wait_for_timeout(300)
    s = await pg.query_selector('[data-n="1"]')
    if s: await s.click()
    for step in range(9):
      await pg.wait_for_timeout(400); await pg.screenshot(path=f'rv/w{step}.png')
      for sel in ['[data-c="sweden"]','#wName','[data-t="handy"]','[data-t="charming"]','[data-l="1"]','[data-b]:not([disabled])','[data-h="0"]']:
        el = await pg.query_selector(sel)
        if el and await el.is_visible():
          if sel=='#wName': await el.fill('Sam Berg')
          else:
            try: await el.click(timeout=1500)
            except Exception: pass
      nx = await pg.query_selector('#wNext')
      if not nx: break
      try: await nx.click(timeout=2000)
      except Exception as ex: print('next fail', step); break
    await pg.wait_for_timeout(800)
    for k in range(14):
      await pg.screenshot(path=f'rv/g{k}.png')
      c = await pg.query_selector('#coach button.pri, #coach [data-next], #mbox button.pri')
      if not c: break
      try: await c.click(timeout=1500)
      except Exception: break
      await pg.wait_for_timeout(500)
    print('ERR', errs); await b.close()
asyncio.run(main()); srv.kill()
