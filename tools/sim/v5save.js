// Writes game/v5test.json: a level-8 city-centre block, full of tenants, with a bakery already open and an empty
// ground-floor apartment ready to become a business. (The title-screen "Test save" button was removed at launch;
// load the file by hand if you need it.)
['data','logic','events','social','rules','upgrades','households','seasons','loans','stories','achievements','progression','lots','v3x','v4','biz','bizown','bizplay','reshape','basement'].forEach(f=>require(require('path').join(__dirname,'../../game/',f+'.js'))); const L=LL; const R=Math.random;
const fs=require('fs'); const path=require('path');
const S=L.newGame({slot:3,country:'usa',name:'Alex',avatar:L.randomAvatar(34),traits:['handy','charming'],customs:[]});
L.takeLoan(S,2); const price=Math.round(L.BUILDINGS.block.price*L.AREAS.centre.mult*1.02/1000)*1000; L.buy(S,{type:'block',area:'centre',cond:82,price});
S.cash=Math.max(S.cash,60000); const P=L.prog(S); P.lvl=20; P.pts=3; P.total=1400;
const answer=()=>{ let g=0; while(S.events.length && g++<30){ const e=S.events.shift(); try{ if(L.eventStale(S,e)) continue; const pv=L.choicePreview(S,e); L.resolveEvent(S,e,0); }catch(x){} } S.waiting=[]; };
for(let d=0; d<130; d++){
  S.building.units.forEach((u,i)=>{ if(u.biz||u.bizConv||(i===2&&d>=40)||(i===0&&d>=100)) return; if(!u.tenant&&!u.notice&&u.cleanUntil<=S.day&&S.livesIn!==i) L.postNotice(S,i,'standard'); if(u.notice&&!u.notice.arrivals.length&&u.notice.apps.length){ const a=u.notice.apps[0]; L.acceptApplicant(S,i,a.id,12,{}); } u.problems.forEach((p,pi)=>{ if(!p.fix) try{ L.repair(S,i,pi,'fast'); }catch(x){} }); });
  if(d===40){ const u=S.building.units[2]; if(u.tenant) L.moveOut(S,2,'moved away'); (u.co||[]).slice().forEach(()=>{}); if(u.notice) L.cancelNotice(S,2); u.cleanUntil=-1; }
  if(d===42){ S.cash+=20000; const e=L.startConvert(S,2); if(e) throw new Error('convert: '+e); }
  if(d>42 && S.building.units[2].biz && !S.building.units[2].biz.owner){ const b=S.building.units[2].biz; if(!b.ad) L.advertiseSpace(S,2); if(b.ad && !b.ad.arrivals.length && !b.owner){ b.ad.pitches.slice().forEach(x=>L.rejectPitch(S,2,x.id)); const x=L.makePitch(S,2,'cafe','bakery'); b.ad.pitches.push(x); L.acceptPitch(S,2,x.id); } }
  if(d===100){ const u=S.building.units[0]; if(u.notice) L.cancelNotice(S,0); if(u.tenant) L.moveOut(S,0,'bought a house'); }
  if(d>=100){ const u=S.building.units[0]; if(u.notice) L.cancelNotice(S,0); }
  L.tick(S); answer();
}
// your own café in another ground-floor unit, a while in: staff hired, some reviews, Local spot
const fill=()=>S.building.units.forEach((u,i)=>{ if(i===0||u.biz||u.bizConv||S.livesIn===i) return; if(!u.tenant&&!u.notice&&u.cleanUntil<=S.day) L.postNotice(S,i,'standard'); if(u.notice&&!u.notice.arrivals.length&&u.notice.apps.length){ try{ L.acceptApplicant(S,i,u.notice.apps[0].id,12,{}); }catch(x){} } });
const g=L.geom(S).cells.filter(c=>c.f===0).map(c=>c.i).filter(i=>i!==0&&i!==2);
if(g.length){ const oi=g[0]; const uo=S.building.units[oi]; if(uo.notice) L.cancelNotice(S,oi); if(uo.tenant) L.moveOut(S,oi,'moved away'); uo.cleanUntil=-1; S.cash+=40000;
  const e=L.startConvert(S,oi); if(e) throw new Error('convert own: '+e);
  for(let d=0; d<60 && !(uo.biz&&!uo.bizConv); d++){ fill(); L.tick(S); answer(); if(S.building.units[0].notice) L.cancelNotice(S,0); }
  const e2=L.ownStart(S,oi,{v:'cafe',name:'Bean There',logo:{icon:'cup',shape:'round',c1:'#ff7a59',c2:'#ffffff'}}); if(e2) throw new Error('own: '+e2);
  L.ownHire(S,oi,L.ownCands(S,oi)[0].id);
  for(let d=0; d<45; d++){ fill(); L.tick(S); answer(); if(S.building.units[0].notice) L.cancelNotice(S,0); }
  uo.biz.mine.fame=Math.max(uo.biz.mine.fame,170); uo.biz.mine.rushDay=-1; for(let d=0; d<40 && S.building.units.some((u,i)=>i&&!u.biz&&!u.bizConv&&!u.tenant&&S.livesIn!==i); d++){ fill(); L.tick(S); answer(); if(S.building.units[0].notice) L.cancelNotice(S,0); } uo.biz.mine.rushDay=-1; }
const u0=S.building.units[0]; u0.cleanUntil=-1; u0.notice=null;
const b=S.building.units[2].biz; if(!b||!b.owner) throw new Error('bakery not open');
S.cash=180000; S.events=[]; S.waiting=[]; S.toasts=[]; S.achPop=[]; S.xpPop=[]; S.storyQ=[]; S.bizQ=[];
// every tip and tour seen, except the business ones
const ui=fs.readFileSync(path.join(__dirname,'../../game/ui.js'),'utf8');
const tours=ui.slice(ui.indexOf('const TOURS = {')); const keys=new Set([...tours.matchAll(/^  ([a-z_]+): \[/gm)].map(m=>m[1]));
S.hints={}; keys.forEach(k=>{ if(!k.startsWith('biz')) S.hints['t_'+k]=1; }); [...ui.matchAll(/hint\('([a-z_]+)'/g)].forEach(m=>S.hints[m[1]]=1); ['start','problem','complaint','rentday','notice','apps'].forEach(k=>S.hints[k]=1);
S.guide=0; S.savedAt=Date.now(); S.slot=3;
fs.writeFileSync(path.join(__dirname,'../../game/v5test.json'),JSON.stringify(S));
console.log('day',S.day,'tenants',L.tenantsList(S).length,'units',S.building.units.map((u,i)=>i+':'+(u.biz?L.bizName(u.biz):u.tenant?'T':'empty')).join(' '),'cash',S.cash,'lvl',P.lvl,'bakery h',Math.round(b.h));
