require(require('path').join(__dirname,'../../game/data.js')); require(require('path').join(__dirname,'../../game/logic.js')); require(require('path').join(__dirname,'../../game/events.js')); require(require('path').join(__dirname,'../../game/social.js')); ['rules','upgrades','households','seasons','loans','stories'].forEach(f=>require(require('path').join(__dirname,'../../game/',f+'.js')));
const L=globalThis.LL;
function run(type, area, loanIdx, years, home){
  const S=L.newGame({slot:1,country:'usa',name:'B',avatar:L.randomAvatar(30),traits:['handy','charming'],customs:[]});
  L.takeLoan(S,loanIdx);
  const lst={type,area,cond:75}; lst.price=Math.round(L.BUILDINGS[type].price*L.AREAS[area].mult*(0.85+.75*.2)/1000)*1000;
  if(lst.price> S.cash) return null;
  L.buy(S,lst); S.livesIn=home?0:-1; if(process.env.PAY) L.payExtra(S, Math.max(0,S.cash-30000));
  const m={popups:0,quiet:0,breaks:0,late:0,paid:0,moveouts:0,vol:0,occDays:0,unitDays:0,mood:0,moodN:0,profits:[],stays:[]};
  const origMail=L.mail; L.mail=(S2,x)=>{ if(x.cat==='tenants'&&!x.ref) m.quiet++; return origMail(S2,x);} ;
  for(let d=0; d<360*years && !S.over; d++){
    S.building.units.forEach((u,i)=>{ if(S.livesIn===i) return; if(!u.tenant && !u.notice && u.cleanUntil<=S.day) L.postNotice(S,i,'standard'); if(u.notice && !u.notice.arrivals.length){ if(u.notice.apps.length){ const a=u.notice.apps[Math.floor(Math.random()*u.notice.apps.length)]; const p=L.person(S,a.id); L.acceptApplicant(S,i,a.id,L.leaseWish(p)); } else u.notice=null; } });
    const before=S.building.units.map(u=>u.tenant);
    if(L.PROV_KEYS) L.PROV_KEYS.forEach(k=>{ if(L.pcontract(S,k).end<=S.day+1){ const o=L.offers(S,k)[1]; L.signProvider(S,k,1,o.price,2);} });
    const sum=L.tick(S);
    S.building.units.forEach((u,i)=>{ if(before[i] && u.tenant!==before[i]){ m.moveouts++; const p=L.person(S,before[i]); m.stays.push(S.day-p.moveIn); if(!/evict|kick/.test(p.hist[p.hist.length-1].t)) m.vol++; } if(S.livesIn!==i){ m.unitDays++; if(u.tenant) m.occDays++; } u.problems.forEach(pr=>{ if(pr.day===S.day) m.breaks++; }); });
    L.tenantsList(S).forEach(p=>{m.mood+=p.happy;m.moodN++;});
    if(sum){ m.profits.push(sum.profit); m.late+=sum.late.length; m.paid+=sum.moods.length; }
    while(S.events.length){ const e=S.events.shift(); m.popups++; if(e.kind==='problem'){ const u=S.building.units[e.data.u]; const pi=u.problems.findIndex(p=>p.type===e.data.type&&!p.fix); if(pi>=0) L.repair(S,e.data.u,pi,'slow'); } else L.resolveEvent(S,e,0); }
  }
  L.mail=origMail;
  const months=m.profits.length;
  return {over:!!S.over, cash:S.cash, nw:L.netWorth(S), months, profit:m.profits.reduce((a,b)=>a+b,0)/Math.max(1,months), popupsPerMonth:m.popups/months, quietPerMonth:m.quiet/months, breaksPerUnitYear:m.breaks/(S.building.units.length*years), lateRate:m.late/Math.max(1,m.paid), occ:m.occDays/m.unitDays, mood:m.mood/m.moodN, stay:m.stays.length? m.stays.reduce((a,b)=>a+b,0)/m.stays.length/30:0, volPerUnitYear:m.vol/(S.building.units.length*years), rep:S.rep};
}
function agg(type,area,loan,n,years,home){
  const rs=[];for(let i=0;i<n;i++){const r=run(type,area,loan,years,home); if(r) rs.push(r);} if(!rs.length) return console.log(type,area,loan,'unaffordable');
  const avg=k=>rs.reduce((a,r)=>a+r[k],0)/rs.length;
  console.log(`${type.padEnd(6)} ${area.padEnd(9)} L${loan}${home?' home':'     '} bankrupt ${(rs.filter(r=>r.over).length/rs.length*100).toFixed(0).padStart(3)}%  profit/mo ${avg('profit').toFixed(0).padStart(6)}  cash ${(avg('cash')/1000).toFixed(0).padStart(5)}k  nw ${(avg('nw')/1000).toFixed(0).padStart(5)}k  occ ${(avg('occ')*100).toFixed(0)}%  mood ${avg('mood').toFixed(0)}  popups/mo ${avg('popupsPerMonth').toFixed(1)}  quiet/mo ${avg('quietPerMonth').toFixed(1)}  breaks/unit/yr ${avg('breaksPerUnitYear').toFixed(1)}  late ${(avg('lateRate')*100).toFixed(0)}%  stay ${avg('stay').toFixed(1)}mo  volLeave/unit/yr ${avg('volPerUnitYear').toFixed(2)} rep ${avg('rep').toFixed(1)}`);
}
const N=+process.argv[2]||20, Y=+process.argv[3]||5;
for(const [t,a,l,h] of [['small','suburbs',0],['small','outskirts',0],['small','suburbs',0,1],['small','centre',1],['fixer','outskirts',0],['fixer','suburbs',1],['town','suburbs',1],['town','outskirts',0],['town','centre',2],['block','outskirts',1],['block','suburbs',2],['block','outskirts',2]]) agg(t,a,l,N,Y,h);
