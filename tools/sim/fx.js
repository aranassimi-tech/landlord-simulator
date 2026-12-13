require(require('path').join(__dirname,'../../game/data.js')); require(require('path').join(__dirname,'../../game/logic.js')); require(require('path').join(__dirname,'../../game/events.js'));
const L=globalThis.LL; const B=L.BUILDINGS.fixer; if(process.env.P) B.price=+process.env.P; if(process.env.W) B.wear=+process.env.W;
function run(area, loan, neglect, years){
  const S=L.newGame({slot:1,country:'usa',name:'B',avatar:L.randomAvatar(30),traits:['handy','charming'],customs:[]}); L.takeLoan(S,loan);
  const lst={type:'fixer',area,cond:75}; lst.price=Math.round(B.price*L.AREAS[area].mult*(0.85+.75*.2)/1000)*1000; if(lst.price>S.cash) return null; L.buy(S,lst); S.livesIn=-1;
  const pr=[]; for(let d=0; d<360*years && !S.over; d++){
    S.building.units.forEach((u,i)=>{ if(!u.tenant && !u.notice && u.cleanUntil<=S.day) L.postNotice(S,i,'standard'); if(u.notice && !u.notice.arrivals.length){ if(u.notice.apps.length){ const a=u.notice.apps[0]; L.acceptApplicant(S,i,a.id,12);} else u.notice=null; } });
    const sum=L.tick(S); if(sum) pr.push(sum.profit);
    while(S.events.length){ const e=S.events.shift(); if(e.kind==='problem'){ if(!neglect){ const u=S.building.units[e.data.u]; const pi=u.problems.findIndex(p=>p.type===e.data.type&&!p.fix); if(pi>=0) L.repair(S,e.data.u,pi,'slow'); } } else L.resolveEvent(S,e,neglect?2:0); }
  }
  return {over:!!S.over, profit:pr.reduce((a,b)=>a+b,0)/Math.max(1,pr.length), mood:L.tenantsList(S).reduce((a,p)=>a+p.happy,0)/Math.max(1,L.tenantsList(S).length)};
}
for(const [a,l] of [['outskirts',0],['suburbs',0],['suburbs',1],['centre',1],['centre',2]]) for(const ng of [0,1]){ const rs=[]; for(let i=0;i<12;i++){const r=run(a,l,ng,3); if(r) rs.push(r);} if(!rs.length){console.log(a,l,'unaffordable'); break;} const av=k=>rs.reduce((s,r)=>s+r[k],0)/rs.length; console.log(a.padEnd(9),'L'+l, ng?'neglect':'good   ', 'profit', av('profit').toFixed(0).padStart(6), 'bankrupt', (rs.filter(r=>r.over).length/rs.length*100).toFixed(0)+'%', 'mood', av('mood').toFixed(0)); }
