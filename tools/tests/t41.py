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
    await pg.reload(); await pg.wait_for_timeout(500); await pg.evaluate('() => { LL.xp = () => {}; }'); await pg.click('#mCont'); await pg.wait_for_timeout(900)
    await pg.click('#spd [data-v="0"]')
    for t in ['small','duplex','villa']:
      await pg.evaluate("""(t) => { const L=LL; const S=__app.S; S.cash=9e7; L.moveTo(S,{type:t,area:'suburbs',cond:80,price:1},0,[]); S.building.name=L.BUILDINGS[t].name;
        for (let f=0; f<2; f++){ if(L.floorState(S).ok){ L.startFloor(S,'stay'); for(let d=0; d<185; d++){ L.tick(S); S.events=[]; S.achPop=[]; } } }
        S.building.units.forEach((u,i)=>{ const q=S.pool.find(p=>p.status==='free'&&p.unit<0&&!p.mem.formerOf); if(!q) return; u.notice={apps:[],arrivals:[]}; L.acceptApplicant(S,i,q.id,12); });
        S.building.works=[]; S.day=190; S.achPop=[]; S.events=[]; S.reacts=[]; }""", t)
      await pg.evaluate("() => { document.querySelectorAll('#mbox button').forEach(b=>b.click()); }")
      for v in ['in','out']:
        want = v=='out'
        if await pg.evaluate("() => LL.art.viewOut") != want: await pg.evaluate("() => document.querySelector('#zView').click()")
        await pg.evaluate("() => document.querySelectorAll('#toast div, #marks > *').forEach(d=>d.remove())")
        await pg.wait_for_timeout(600); await pg.screenshot(path=f'v3/os_{t}_{v}.png', clip={'x':0,'y':120,'width':390,'height':460})
    print('ERR', errs); await b.close()
asyncio.run(main()); srv.kill()
