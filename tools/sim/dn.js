['data','logic','events'].forEach(f=>require(require('path').join(__dirname,'../../game/',f+'.js'))); const L=globalThis.LL;
for(let k=0;k<5;k++){
const S=L.newGame({slot:1,country:'usa',name:'B',avatar:L.randomAvatar(30),traits:['handy'],customs:[]}); L.takeLoan(S,1); L.buy(S,{type:'town',area:'suburbs',cond:75,price:500000});
S.building.units.forEach((u,i)=>{u.notice={apps:[],arrivals:[]}; const p=S.pool.filter(x=>x.status!=='tenant')[i]; L.acceptApplicant(S,i,p.id,12);});
for(let d=0;d<20;d++){L.tick(S); S.events.length=0;}
S.reacts=[]; const ts=L.tenantsList(S); const b=ts.map(p=>[p.first,Math.round(p.happy),Math.round(p.landMood)]);
L._ev(S,'dinner','Dinner','x',['Nice!'],{p:ts[0].id}); const mid=ts.map(p=>Math.round(p.landMood));
L.tick(S);
console.log(JSON.stringify(b), mid, ts.map(p=>Math.round(p.happy)), JSON.stringify(S.reacts));
}
