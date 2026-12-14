['data','logic','events','social','rules','upgrades','households','seasons','loans','stories','achievements','progression','lots','v3x','v4','biz','bizown','bizplay','reshape','basement'].forEach(f=>require(require('path').join(__dirname,'../../game/',f+'.js'))); const L=LL; const R=Math.random;
const C={}; let errs=0; const stat={babies:0,dreams:0,meet:0,awards:0,fines:0,warn:0,kidsMax:0,needspace:0,grown:0,fam:0, dreamFail:0};
for(let run=0;run<16;run++){ try{
 const S=L.newGame({slot:1,country:run%2?'sweden':'usa',name:'P',avatar:L.randomAvatar(30),traits:['handy','charming']}); S.cash=3e6; L.buy(S,{type:['block','town','tower','courtyard'][run%4],area:'suburbs',cond:70,price:1}); L.prog(S).lvl=10;
 for(let d=0; d<360*6; d++){
  S.building.units.forEach((u,i)=>{ if(!u.tenant&&!u.notice) L.postNotice(S,i,'standard'); if(u.notice&&u.notice.apps.length&&!u.notice.arrivals.length){const a=u.notice.apps[0]; L.acceptApplicant(S,i,a.id,12,{});} if(u.problems.length && R()<.08) { u.problems.forEach((p,pi)=>{ if(!p.fix) try{ L.repair(S,i,pi,'fast'); }catch(e){} }); } });
  if(d%90===45){ const ts=L.tenantsList(S); for(let k=0;k+1<ts.length;k+=3){ if(ts[k].unit!==ts[k+1].unit){ S.rel[L.relKey(ts[k].id,ts[k+1].id)]=40; } } }
  L.tick(S);
  let g=0; while(S.events.length && g++<20){ const e=S.events.shift(); C[e.kind]=(C[e.kind]||0)+1; if(e.kind==='insp'){ stat[e.data.kind==='award'?'awards':e.data.kind==='fine'?'fines':e.data.kind==='warn'?'warn':'pass']=(stat[e.data.kind==='award'?'awards':e.data.kind==='fine'?'fines':e.data.kind==='warn'?'warn':'pass']||0)+1; }
    try{ if(L.eventStale(S,e)) continue; const pv=L.choicePreview(S,e); const n=pv?pv.length:3; L.resolveEvent(S,e, e.kind==='dream'? (R()<.7?0:1) : R()*n|0); }catch(x){ errs++; if(errs<6) console.log('EV',e.kind,x.stack.split('\n').slice(0,3).join(' | ')); } }
  const kids=S.building.units.reduce((a,u)=>a+L.kidsOf(u).length,0); stat.kidsMax=Math.max(stat.kidsMax,kids);
  // invariants
  S.building.units.forEach((u,i)=>{ if(L.kidsOf(u).length && !u.tenant) { errs++; if(errs<6) console.log('kids without parents', i); } });
 }
 stat.babies+=(S.stats.babies||0); stat.dreams+=(S.stats.dreams||0); stat.meet+=(S.stats.meetings||0);
 }catch(x){ errs++; console.log('ERR',x.stack.split('\n').slice(0,4).join(' | ')); } }
console.log('errs',errs, JSON.stringify(stat)); console.log(['baby_news','baby_born','needspace','dream','meeting','insp','baby_cry','school_concert','football','kid_party','teen_music','teen_job'].map(k=>k+':'+(C[k]||0)).join(' '));
