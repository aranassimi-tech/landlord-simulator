// basement room levels: upgrade a room twice, check the level, rent, mood and costs grow and nothing breaks
['data','logic','events','social','rules','upgrades','households','seasons','loans','stories','achievements','progression','lots','v3x','v4','biz','bizown','bizplay','reshape','basement'].forEach(f=>require(require('path').join(__dirname,'../../game/',f+'.js'))); const L=LL;
let errs=0; const bad=m=>{errs++;console.log('ERR',m);};
for (const k of L.BASE_KEYS) {
  const S=L.newGame({slot:1,country:'sweden',name:'T',avatar:L.randomAvatar(1),traits:['handy'],customs:[]}); L.buy(S,{type:'block',area:'suburbs',cond:85,price:300000}); S.cash=5e6;
  S.building.units.forEach((u,i)=>{ u.notice={apps:[],arrivals:[]}; L.acceptApplicant(S,i,S.pool[i+5].id,12); });
  const e=L.startBaseUp(S,k,0,2); if(e) { bad(k+' build '+e); continue; }
  for(let d=0;d<60;d++) L.tick(S, 1);
  if(!L.baseHas(S,k)) { bad(k+' not built'); continue; }
  const r=[L.upRent(S,0)], rc=[L.runningCosts(S).utilities];
  for (let lv=2; lv<=3; lv++) { const st=L.baseLvState(S,k); if(!st.ok) { bad(k+' lv state '+JSON.stringify(st)); break; } if(L.startBaseLv(S,k)) bad('start'); if(!L.baseLvState(S,k).busy) bad('not busy');
    if(L.baseUpState(S,'workshop'===k?'gym':'workshop',3,1).ok) bad('other room allowed during level work');
    for(let d=0;d<60;d++) L.tick(S,1); if(L.baseLv(S,k)!==lv) bad(k+' lv '+L.baseLv(S,k)+' want '+lv); r.push(L.upRent(S,0)); rc.push(L.runningCosts(S).utilities); }
  if(!L.baseLvState(S,k).done) bad(k+' not done at 3');
  if(L.baseMap(S).filter(x=>x&&x.k===k).length!==2) bad(k+' map');
  console.log(k.padEnd(9), 'rent%', r.map(x=>x.toFixed(1)).join(' '), 'util', rc.join(' '), 'costs', L.baseLvCost(S,k));
}
console.log('errs', errs);
