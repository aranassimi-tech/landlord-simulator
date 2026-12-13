require(require('path').join(__dirname,'../../game/data.js')); require(require('path').join(__dirname,'../../game/logic.js')); require(require('path').join(__dirname,'../../game/events.js'));
const L=globalThis.LL; const counts={}; let errs=0;
for(let run=0;run<15;run++){
  const S=L.newGame({slot:1,country:'usa',name:'B',avatar:L.randomAvatar(30),traits:['handy','charming'],customs:[]});
  L.takeLoan(S,2); L.buy(S,{type:'block',area:'suburbs',cond:70,price:780000});
  for(let d=0; d<720 && !S.over; d++){
    S.building.units.forEach((u,i)=>{ if(!u.tenant && !u.notice && u.cleanUntil<=S.day) L.postNotice(S,i,'standard'); if(u.notice && !u.notice.arrivals.length){ if(u.notice.apps.length) L.acceptApplicant(S,i,u.notice.apps[0].id,12); else u.notice=null; } });
    L.tick(S);
    while(S.events.length){ const e=S.events.shift(); counts[e.kind]=(counts[e.kind]||0)+1;
      try{
        if(e.kind==='problem'){ const u=S.building.units[e.data.u]; const pi=u.problems.findIndex(p=>p.type===e.data.type&&!p.fix); if(pi>=0) L.repair(S,e.data.u,pi,Math.random()<.3?'ignore':'slow'); }
        else if(e.kind==='renew'){ const p=L.person(S,e.data.p); if(!p||p.status!=='tenant') continue; let st=L.renewStart(S,p); for(let k=0;k<3&&!st.done;k++) L.renewOffer(S,st,[10,5,0][k],12); if(!st.done) st.done={ok:false}; L.renewFinish(S,st); }
        else { const pv=L.choicePreview(S,e); const n=pv?pv.length:(e.choices||[1]).length; L.resolveEvent(S,e,Math.floor(Math.random()*n)); }
      }catch(x){ errs++; if(errs<4) console.log('ERR',e.kind,x.stack.split('\n').slice(0,3).join(' | ')); }
    }
    L.tenantsList(S).forEach(p=>{ if(Math.random()<.01 && L.actionReady(S,p,'chat')) L.doAction(S,p,'chat'); if(Math.random()<.003 && L.actionReady(S,p,'discount')) L.doAction(S,p,'discount',5); });
  }
}
console.log(counts,'errors',errs);
