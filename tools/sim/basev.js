// basement perks and room events: play games with every basement room at each level and count room events and perk effects
['data','logic','events','social','rules','upgrades','households','seasons','loans','stories','achievements','progression','lots','v3x','v4','biz','bizown','bizplay','reshape','basement'].forEach(f=>require(require('path').join(__dirname,'../../game/',f+'.js'))); const L=LL;
const ROOMEV=/^(laundry_|bike_|storage_|sauna_|gym_|party_|workshop_)/;
let errs=0;
for (const lv of [0,1,2,3]) {
  const cnt={}; const st={leave:0,months:0,noise:0,rel:0,free:0,trash:0,good:0,bad:0};
  for (let g=0; g<10; g++) {
    const S=L.newGame({slot:1,country:'sweden',name:'T',avatar:L.randomAvatar(1),traits:['handy'],customs:[]}); L.buy(S,{type:'block',area:'suburbs',cond:80,price:300000}); S.cash=3e6;
    S.building.units.forEach((u,i)=>{ u.notice={apps:[],arrivals:[]}; L.acceptApplicant(S,i,S.pool[i+5].id,12); });
    const bs=L.baseOf(S); if (lv) { const ks=g%2?['workshop','storage','bikes','party']:['laundry','sauna','gym','party']; bs.rooms=[]; bs.at={}; ks.forEach((k,j)=>{ if(j<L.baseSlots(S)) { bs.rooms.push(k); bs.at[k]={s:j,n:1,lv}; } }); ks.filter(k=>k==='laundry'||k==='bikes').forEach(k=>(S.building.up=S.building.up||{})[k]=1); } else { bs.rooms=[]; bs.at={}; }
    for (let d=0; d<720; d++) { try { L.tick(S); } catch(e){ errs++; console.log('ERR',e.stack.split('\n').slice(0,3).join(' | ')); break; }
      // answer events: pick a random choice
      while (S.events.length) { const e=S.events.shift(); cnt[e.kind]=(cnt[e.kind]||0)+1; try { if (e.kind==='renew'||e.kind==='problem') continue; const pv=L.choicePreview?L.choicePreview(S,e):null; const n=pv?pv.length:(e.choices||[1]).length; L.resolveEvent(S,e,Math.floor(Math.random()*Math.max(1,n))); } catch(err){ errs++; console.log('ERR',e.kind,err.message); } }
      if (S.day%30===0) S.cash=Math.max(S.cash,1e6); }
    const ts=L.tenantsList(S); ts.forEach((a,i)=>ts.slice(i+1).forEach(b=>{st.rel+=L.rel(S,a,b);}));
    st.leave+=S.stats.housed||0; st.free+=S.stats.freeFix||0;
  }
  const re=Object.keys(cnt).filter(k=>ROOMEV.test(k)).sort();
  console.log('lv',lv,'housed',st.leave,'noise',cnt.noise||0,'trash',(cnt.trash||0)+(cnt.smell||0)+(cnt.pests||0),'rel',Math.round(st.rel),'freefix',st.free,'| room events',re.map(k=>k+':'+cnt[k]).join(' '));
}
console.log('errs',errs);
