['data','logic','events','social','rules','upgrades','households','seasons','loans','stories'].forEach(f=>require(require('path').join(__dirname,'../../game/',f+'.js'))); const L=globalThis.LL;
let errs=0;
for (const type of ['small','fixer','town','block']) {
 const S=L.newGame({slot:1,country:'usa',name:'B',avatar:L.randomAvatar(30),traits:['handy'],customs:[]}); L.takeLoan(S,2); L.buy(S,{type,area:'suburbs',cond:75,price:300000}); S.cash=2e6;
 for(let d=0;d<900;d++){
  S.building.units.forEach((u,i)=>{ if(!u.tenant && !u.notice && u.cleanUntil<=S.day && !(L.unitWork(S,i))) L.postNotice(S,i,'standard'); if(u.notice && !u.notice.arrivals.length){ if(u.notice.apps.length){ L.acceptApplicant(S,i,u.notice.apps[0].id,12);} else u.notice=null; } });
  if(d===20) L.startFloor(S,'discount'); if(d===230) L.startFloor(S,'notice');
  if(d===30) for(const k of Object.keys(L.OUT_UP)) L.startOutUp(S,k);
  try{ L.tick(S);}catch(x){errs++; if(errs<4) console.log(type,d,x.stack.split('\n').slice(0,4).join(' | '));}
  while(S.events.length){ const e=S.events.shift(); try{ if(e.kind==='problem'){const u=S.building.units[e.data.u]; const pi=u.problems.findIndex(p=>p.type===e.data.type&&!p.fix); if(pi>=0) L.repair(S,e.data.u,pi,'slow');} else { const pv=L.choicePreview(S,e); L.resolveEvent(S,e,Math.floor(Math.random()*(pv?pv.length:1))); } }catch(x){ errs++; if(errs<4) console.log(e.kind,x.stack.split('\n').slice(0,3).join(' | ')); } }
 }
 console.log(type, 'rows', JSON.stringify(S.building.rows), 'units', S.building.units.length, 'tenants', L.tenantsList(S).length, 'out', JSON.stringify(S.building.out), 'floors', L.geom(S).floors);
}
console.log('errs',errs);
