['data','logic','events','social','rules','upgrades','households','seasons','loans','stories'].forEach(f=>require(require('path').join(__dirname,'../../game/',f+'.js'))); const L=globalThis.LL;
const cnt={}, st={}; let errs=0, moves=0, couples=0, follow=0;
for(let run=0;run<10;run++){
const S=L.newGame({slot:1,country:'usa',name:'B',avatar:L.randomAvatar(30),traits:['handy'],customs:[]}); L.takeLoan(S,2); L.buy(S,{type:'block',area:'suburbs',cond:75,price:700000});
const om=L.mail; L.mail=(S2,x)=>{ if(/Following/.test(x.subject)) follow++; if(/Love/.test(x.subject)) couples++; return om(S2,x); };
for(let d=0;d<720 && !S.over;d++){
  S.building.units.forEach((u,i)=>{ if(!u.tenant && !u.notice && u.cleanUntil<=S.day) L.postNotice(S,i,'standard'); if(u.notice && !u.notice.arrivals.length){ if(u.notice.apps.length){ const a=u.notice.apps[0]; L.acceptApplicant(S,i,a.id,12);} else u.notice=null; } });
  L.tick(S);
  while(S.events.length){ const e=S.events.shift(); cnt[e.kind]=(cnt[e.kind]||0)+1; try{ if(e.kind==='problem'){const u=S.building.units[e.data.u]; const pi=u.problems.findIndex(p=>p.type===e.data.type&&!p.fix); if(pi>=0) L.repair(S,e.data.u,pi,'slow');} else { const pv=L.choicePreview(S,e); const n=pv?pv.length:1; L.resolveEvent(S,e,Math.floor(Math.random()*n)); } }catch(x){ errs++; if(errs<4) console.log(e.kind, x.stack.split('\n').slice(0,3).join(' | ')); } }
  if(d%90===89) L.pairs(S).forEach(p=>st[p.st]=(st[p.st]||0)+1);
}
L.mail=om;
}
console.log('events', JSON.stringify(cnt)); console.log('status samples (per 10 runs, 8 snapshots)', JSON.stringify(st)); console.log('errs',errs,'couples',couples,'follow',follow);
