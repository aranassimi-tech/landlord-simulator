import os
import asyncio, subprocess, time
from playwright.async_api import async_playwright
srv = subprocess.Popen(['python3','-m','http.server','8765','-d',os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../game')],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(1)
async def shot(pg, n): await pg.wait_for_timeout(450); await pg.screenshot(path=n)
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(); pg = await (await b.new_context(viewport={'width':390,'height':800}, device_scale_factor=2, has_touch=True)).new_page()
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto('http://localhost:8765/index.html'); await pg.wait_for_timeout(500)
    await pg.evaluate("""() => { localStorage.clear(); localStorage.setItem('ll_settings', JSON.stringify({tips:false})); const S=LL.newGame({slot:2,country:'usa',name:'Test',avatar:LL.randomAvatar(30),traits:['handy','charming'],customs:[]});
      LL.takeLoan(S,2); LL.buy(S,{type:'block',area:'suburbs',cond:75,price:700000});
      S.building.units.forEach((u,i)=>{ u.notice={apps:[],arrivals:[]}; LL.acceptApplicant(S,i,S.pool[i+5].id,12); });
      const t=S.building.units.map(u=>LL.tenantOf(S,u)); const R=(a,b,v)=>S.rel[LL.relKey(a.id,b.id)]=v;
      R(t[0],t[1],32); R(t[0],t[2],-25); R(t[0],t[3],12); R(t[0],t[4],-10); R(t[0],t[5],21); R(t[0],t[6],3); R(t[3],t[4],20); R(t[5],t[6],26);
      S.ach={}; LL.ACH.forEach(a=>S.ach[a.k]=1); S.chalCd=1e9; S.achPop=[]; S.listings=LL.makeListings({prog:{lvl:14}}); S.cash=600000; S.prog={lvl:14,xp:0,total:0,pts:3,sk:{thrifty:3,adsavvy:2,haggler:2,utility:1},respecs:0};
      LL.mail(S,{cat:'building',from:'Builders',subject:'Info only',body:'x'}); LL.mail(S,{cat:'tenants',from:'Bob',subject:'Request',body:'y',act:true});
      S.hints={start:1,problem:1,complaint:1,rentday:1,notice:1,apps:1}; S.savedAt=Date.now(); localStorage.setItem('ll_slot2', JSON.stringify(S)); }""")
    await pg.reload(); await pg.wait_for_timeout(500); await pg.evaluate('() => { window.__realxp = LL.xp; LL.xp = () => {}; }'); await pg.click('#mCont'); await pg.wait_for_timeout(900)
    await pg.click('#spd [data-v="0"]')
    await pg.evaluate("""() => { const S=__app.S; LL.xp=window.__realxp||LL.xp; S.buildingDog=true; S.buildingCat=true;
      const ts=LL.tenantsList(S); const q1=S.pool.find(p=>p.status==='free'); LL.addCo(S, ts[0].unit, q1); S.rel[LL.relKey(ts[0].id,q1.id)]=45; (S.couples=S.couples||{})[LL.relKey(ts[0].id,q1.id)]=S.day; S.relSt=S.relSt||{}; 
      const b2=S.building.units.findIndex(u=>u.size==='b2'&&u.tenant); if(b2>=0){ const h=LL.tenantOf(S,S.building.units[b2]); const q2=S.pool.find(p=>p.status==='free'); LL.addCo(S,b2,q2); S.rel[LL.relKey(h.id,q2.id)]=5; }
      S.day = 360*1 + 300 - 3; }""")
    print(await pg.evaluate("() => { const S=__app.S; return [LL.relStatus(S, LL.tenantsList(S)[0], LL.coOf(S,S.building.units[LL.tenantsList(S)[0].unit])[0]), JSON.stringify(LL.holiday(S))] }"))
    await pg.wait_for_timeout(500); await shot(pg,'v3/j_day.png')
    await pg.evaluate("() => { __app.acc = 1150; }"); await pg.wait_for_timeout(600); await shot(pg,'v3/j_night.png')
    await pg.evaluate("() => { __app.acc = 4000; }")
    await pg.click('#hMail'); await pg.wait_for_timeout(400); await shot(pg,'v3/j_mail.png'); await pg.click('#shX')
    # xp + cash juice
    await pg.evaluate("() => { const S=__app.S; S.xpPop=[60]; S.prog.xp += 60; S.cash += 4200; }")
    for k in range(6):
      await pg.wait_for_timeout(180); await pg.screenshot(path=f'v3/j_fx{k}.png', clip={'x':0,'y':0,'width':390,'height':500})
    await pg.wait_for_timeout(1500); await shot(pg,'v3/j_after.png')
    print('ERR', errs); await b.close()
asyncio.run(main()); srv.kill()
