['data','logic','events','social','rules','upgrades','households','seasons','loans','stories','achievements','progression','lots'].forEach(f=>require(require('path').join(__dirname,'../../game/',f+'.js'))); const L=LL;
const S=L.newGame({slot:1,country:'usa',name:'P',avatar:L.randomAvatar(30),traits:['handy','charming']}); L.takeLoan(S,2); L.buy(S,{type:'block',area:'suburbs',cond:70,price:500000});
for(let d=0;d<500;d++){ S.building.units.forEach((u,i)=>{ if(!u.tenant&&!u.notice) L.postNotice(S,i,'basic'); if(u.notice&&u.notice.apps.length&&!u.notice.arrivals.length){const a=u.notice.apps[0]; L.acceptApplicant(S,i,a.id,L.leaseWish(L.person(S,a.id)),{});} }); L.tick(S); S.events.length=0; }
for(const k in S){ const v=JSON.stringify(S[k]); console.log(k, v ? v.slice(0,110):v); }
