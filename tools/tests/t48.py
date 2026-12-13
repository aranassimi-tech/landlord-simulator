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
    await pg.evaluate("""() => { const L=LL, S=__app.S; const ts=L.tenantsList(S);
      const u0=S.building.units[ts[0].unit]; u0.kids=[L.newKid(S,S.day-1*120), L.newKid(S,S.day-7*120)];
      const u1=S.building.units[ts[1].unit]; u1.kids=[L.newKid(S,S.day-14*120)];
      const u2=S.building.units[ts[2].unit]; u2.kids=[L.newKid(S,S.day-5*120), L.newKid(S,S.day-9*120)];
      ts[0].dream={k:'band',prog:45,step:1,next:S.day+50}; ts[3].mem.dreamDone='garden';
      S.insp={day:S.day+12, why:'routine'}; S.building.plaque=1; S.building.out={playground:1};
      S.day = S.day - (S.day%7) + 3; }""")
    for _ in range(3): await pg.click('#zIn'); await pg.wait_for_timeout(150)
    await pg.evaluate("() => { __app.acc = 9166*17/24; }"); await pg.wait_for_timeout(700); await shot(pg,'v4/k_after.png')
    await pg.evaluate("() => { __app.acc = 9166*21/24; }"); await pg.wait_for_timeout(700); await shot(pg,'v4/k_noon.png')
    await pg.evaluate("() => window.openSheet('apt', LL.tenantsList(__app.S)[0].unit)"); await pg.wait_for_timeout(500); await pg.evaluate("() => document.querySelector('#sheet').scrollTop=280"); await shot(pg,'v4/apt.png')
    await pg.evaluate("() => window.openSheet('building')"); await pg.wait_for_timeout(400); await shot(pg,'v4/bld.png')
    await pg.evaluate("() => window.openSheet('insp')"); await pg.wait_for_timeout(400); await shot(pg,'v4/insp.png')
    await pg.evaluate("() => window.openSheet('tenants')"); await pg.wait_for_timeout(400); await shot(pg,'v4/ten.png')
    await pg.evaluate("() => document.querySelector('#shX').click()")
    await pg.evaluate("() => { const S=__app.S; S.day = S.day - (S.day%360) + 74 + 360; S.events=[]; LL.tick(S); }")
    await pg.click('#spd [data-v="1"]'); await pg.wait_for_timeout(1500); await shot(pg,'v4/meeting.png')
    await pg.evaluate("() => { const b=document.querySelector('#mbox [data-i=\"0\"]'); if(b) b.click(); }"); await pg.wait_for_timeout(600); await shot(pg,'v4/meeting2.png')
    await pg.evaluate("() => { document.querySelectorAll('#mbox button').forEach(b=>b.click()); }")
    await pg.evaluate("() => document.querySelector('#spd button').click()")
    print(await pg.evaluate("() => { try { const S=__app.S; const p=LL.tenantsList(S)[0]; achPopup({type:'dream',name:'Start a band',icon:'music',text:p.first+' played a sold-out show.',who:p.id}); return 'ok'; } catch(e) { return String(e); } }"))
    await pg.wait_for_timeout(600); await shot(pg,'v4/dream.png')
    await pg.evaluate("() => { document.querySelectorAll('#mbox button').forEach(b=>b.click()); window.openSheet('inbox'); }"); await pg.wait_for_timeout(400); await shot(pg,'v4/mail.png')
    await pg.evaluate("() => { const b=document.querySelector('#sheet [data-m]'); if(b) b.click(); }"); await pg.wait_for_timeout(500); await shot(pg,'v4/mail2.png')
    print('ERR', errs); await b.close()
asyncio.run(main()); srv.kill()
