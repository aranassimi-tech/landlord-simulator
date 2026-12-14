['data','logic','events','social','rules','upgrades','households','seasons','loans','stories','achievements','progression','lots','v3x','v4','biz','bizown','bizplay','reshape','basement'].forEach(f=>require(require('path').join(__dirname,'../../game/',f+'.js'))); const L=LL; const R=Math.random;
const seen={}, prob=[];
const note=(k,m)=>{ const key=k+'|'+m; if(seen[key]) return; seen[key]=1; prob.push(key); };
const counts={};
for(let run=0;run<24;run++){
 const t=['small','town','block','student','tower','victorian','seniors','loft'][run%8];
 const S=L.newGame({slot:1,country:run%2?'sweden':'usa',name:'P',avatar:L.randomAvatar(30),traits:['handy','charming']}); S.cash=5e6; L.buy(S,{type:t,area:'suburbs',cond:60,price:1}); L.prog(S).lvl=20;
 for(let d=0; d<900; d++){
  S.building.units.forEach((u,i)=>{ if(!u.tenant&&!u.notice) L.postNotice(S,i,'standard'); if(u.notice&&u.notice.apps.length&&!u.notice.arrivals.length){const a=u.notice.apps[0]; L.acceptApplicant(S,i,a.id,12,{});} });
  if(d%120===60){ const ts=L.tenantsList(S); if(ts.length>=2) S.rel[L.relKey(ts[0].id,ts[1].id)]=40; }
  L.tick(S);
  let g=0; while(S.events.length && g++<20){ const e=S.events.shift(); counts[e.kind]=(counts[e.kind]||0)+1;
    try{ if(L.eventStale(S,e)) continue; const pv=L.choicePreview(S,e); const n=pv?pv.length:3;
      if(pv){ const labels=pv.map(c=>c.label); if(new Set(labels).size<labels.length) note(e.kind,'duplicate labels '+labels.join(' / ')); labels.forEach(l=>{ if(/undefined|NaN|null/.test(l)) note(e.kind,'bad label '+l); if(l.length>44) note(e.kind,'long label: '+l); });
        if(/undefined|NaN|null/.test(e.title+e.text)) note(e.kind,'bad text '+e.title+' :: '+e.text);
        const same=pv.filter(c=>!c.people.some(x=>x.r)&&!c.cost&&!c.gain&&!c.risk&&!c.rep); if(same.length>1) note(e.kind,'several choices with no visible effect: '+same.map(c=>c.label).join(' / '));
        if(n===1) note(e.kind,'only one choice');
      }
      const r=L.resolveEvent(S,e,R()*n|0); const txt=typeof r==='string'?r:(r&&r.text)||''; if(/undefined|NaN|\[object/.test(txt)) note(e.kind,'bad result '+txt);
    }catch(x){ note(e.kind,'ERROR '+x.message); } }
 }
}
console.log(prob.join('\n')); console.log(Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(x=>x.join(':')).join(' '));
