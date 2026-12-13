['data','logic','events','social','rules','upgrades','households','seasons','loans','stories'].forEach(f=>require(require('path').join(__dirname,'../../game/',f+'.js'))); const L=globalThis.LL;
let errs=0, bad=0, maxCo=0, coDays=0, rm=0, mv=0, sp=0;
for(let run=0;run<12;run++){
 const S=L.newGame({slot:1,country:'usa',name:'B',avatar:L.randomAvatar(30),traits:['handy'],customs:[]}); L.takeLoan(S,2); L.buy(S,{type:'block',area:'suburbs',cond:75,price:700000});
 for(let d=0;d<1080&&!S.over;d++){
  S.building.units.forEach((u,i)=>{ if(!u.tenant && !u.notice && u.cleanUntil<=S.day) L.postNotice(S,i,'standard'); if(u.notice && !u.notice.arrivals.length){ if(u.notice.apps.length){ const a=u.notice.apps.find(x=>x.co)||u.notice.apps[0]; if(a.co) rm++; L.acceptApplicant(S,i,a.id,12);} else u.notice=null; } });
  try{ L.tick(S); }catch(x){ errs++; if(errs<4) console.log('tick',x.stack.split('\n').slice(0,4).join(' | ')); }
  while(S.events.length){ const e=S.events.shift(); if(e.kind==='movein') mv++; if(e.kind==='split') sp++; try{ if(e.kind==='problem'){const u=S.building.units[e.data.u]; const pi=u.problems.findIndex(p=>p.type===e.data.type&&!p.fix); if(pi>=0) L.repair(S,e.data.u,pi,'slow');} else { const pv=L.choicePreview(S,e); L.resolveEvent(S,e,Math.floor(Math.random()*(pv?pv.length:1))); } }catch(x){ errs++; if(errs<4) console.log(e.kind,x.stack.split('\n').slice(0,4).join(' | ')); } }
  // integrity
  const seen={}; S.building.units.forEach((u,i)=>{ const occ=[u.tenant].concat(u.co||[]).filter(Boolean); if((u.co||[]).length && !u.tenant) bad++; occ.forEach(id=>{ const p=L.person(S,id); if(seen[id]!=null||p.status!=='tenant'||p.unit!==i){ bad++; if(bad<4) console.log('bad',d,id,p.status,p.unit,i,seen[id]); } seen[id]=i; }); if((u.co||[]).length){coDays++; maxCo=Math.max(maxCo,u.co.length);} });
  S.pool.forEach(p=>{ if(p.status==='tenant' && seen[p.id]==null){ bad++; if(bad<6) console.log('orphan',d,p.id,p.unit); } });
 }
}
console.log({errs,bad,maxCo,coDays,rm,mv,sp});
