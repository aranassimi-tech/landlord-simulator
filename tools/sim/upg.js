['data','logic','events','social','rules','upgrades','households','seasons','loans','stories'].forEach(f=>require(require('path').join(__dirname,'../../game/',f+'.js'))); const L=globalThis.LL;
let errs=0; const out=[];
for (const strat of ['none','all']) { let P=0,M=0,NW=0,N=6;
for(let run=0;run<N;run++){
 const S=L.newGame({slot:1,country:'usa',name:'B',avatar:L.randomAvatar(30),traits:['handy'],customs:[]}); L.takeLoan(S,2); L.buy(S,{type:'block',area:'suburbs',cond:75,price:800000});
 const pr=[]; let m=0,mn=0;
 for(let d=0;d<1080 && !S.over;d++){
  S.building.units.forEach((u,i)=>{
    if(strat==='all' && !u.tenant && !u.notice){ for(const k of ['kitchen','bathroom','floors','dishwasher','balcony']) if(L.unitUpState(S,k,i).ok && S.cash>30000) { L.startUnitUp(S,k,i); } }
    if(!u.tenant && !u.notice && u.cleanUntil<=S.day) L.postNotice(S,i,'standard'); if(u.notice && !u.notice.arrivals.length){ if(u.notice.apps.length){ L.acceptApplicant(S,i,u.notice.apps[0].id,12);} else u.notice=null; } });
  if(strat==='all') for(const k of ['laundry','bikes','secdoor','solar','elevator']) if(L.buildUpState(S,k).ok && S.cash>60000) L.startBuildUp(S,k);
  try { const sum=L.tick(S); if(sum) pr.push(sum.profit); } catch(x){ errs++; if(errs<3) console.log(x.stack.split('\n').slice(0,4).join(' | ')); }
  while(S.events.length){ const e=S.events.shift(); try{ if(e.kind==='problem'){const u=S.building.units[e.data.u]; const pi=u.problems.findIndex(p=>p.type===e.data.type&&!p.fix); if(pi>=0) L.repair(S,e.data.u,pi,'slow');} else { const pv=L.choicePreview(S,e); L.resolveEvent(S,e,Math.floor(Math.random()*(pv?pv.length:1))); } }catch(x){ errs++; if(errs<3) console.log(e.kind,x.stack.split('\n').slice(0,3).join(' | ')); } }
  L.tenantsList(S).forEach(p=>{m+=p.happy;mn++;});
 }
 P+=pr.slice(12).reduce((a,b)=>a+b,0)/Math.max(1,pr.length-12); M+=m/mn; NW+=L.netWorth(S);
 if(run===0) out.push(strat+' ups: '+JSON.stringify(S.building.up)+' units: '+S.building.units.map(u=>Object.keys(u.up||{}).length).join(',')+' rents: '+S.building.units.map(u=>u.rent).join(','));
}
out.push(`${strat} profit(yr2-3) ${(P/N).toFixed(0)} mood ${(M/N).toFixed(0)} networth ${(NW/N/1000).toFixed(0)}k`); }
console.log(out.join('\n')); console.log('errs',errs);
