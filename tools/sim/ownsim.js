// V5 own businesses: start one of each type in each area, play it with random settings, staff and event choices; check money and errors
['data','logic','events','social','rules','upgrades','households','seasons','loans','stories','achievements','progression','lots','v3x','v4','biz','bizown'].forEach(f=>require(require('path').join(__dirname,'../../game/',f+'.js'))); const L=LL; const R=Math.random;
const C={}; let errs=0; const per={};
const types=Object.keys(L.BIZ); const areas=['centre','suburbs','outskirts'];
for(let run=0;run<48;run++){ try{
 const area=areas[Math.floor(run/16)%3]; const staff=run%3!==0;
 const S=L.newGame({slot:1,country:run%2?'sweden':'usa',name:'P',avatar:L.randomAvatar(30),traits:['handy','charming']}); S.cash=3e6; L.buy(S,{type:['block','town'][run%2],area,cond:75,price:1}); L.prog(S).lvl=12;
 const g=L.geom(S); const gi=g.cells.filter(c=>c.f===0).map(c=>c.i)[0];
 L.startConvert(S,gi); for(let d=0;d<20;d++){ L.tick(S); S.events=[]; }
 const u=S.building.units[gi]; const ks=Object.keys(L.BIZD); const v=ks[run%ks.length]; const e=L.ownStart(S,gi,{v,name:'Test '+run}); const t=v; if(e){ console.log('start failed',e); errs++; continue; }
 if(staff){ const c=L.ownCands(S,gi); L.ownHire(S,gi,c[0].id); }
 const key=t+'/'+area+(staff?'/staff':'/self'); const P=per[key]=per[key]||{p:0,n:0,h:0,hn:0,closed:0};
 for(let d=0; d<360*3; d++){
  S.building.units.forEach((u2,i)=>{ if(u2.biz||u2.bizConv) return; if(!u2.tenant&&!u2.notice) L.postNotice(S,i,'standard'); if(u2.notice&&u2.notice.apps.length&&!u2.notice.arrivals.length){const a=u2.notice.apps[0]; L.acceptApplicant(S,i,a.id,12,{});} });
  const b=u.biz; if(b&&b.mine){ if(R()<.01) L.ownSet(S,gi,['price','hours','stock'][Math.floor(R()*3)],Math.floor(R()*3)); if(R()<.005) L.ownSpecial(S,gi,['ads','loyalty','event'][Math.floor(R()*3)]); if(staff&&!b.mine.staff&&R()<.05){ const c=L.ownCands(S,gi); if(c.length) L.ownHire(S,gi,c[0].id); } }
  const sum=L.tick(S);
  if(b && b.mine===null && !b.owner && !b.ad){ P.closed++; }
  (S.events||[]).slice().forEach(ev=>{ C[ev.kind]=(C[ev.kind]||0)+1; const ch=(L.EV_EXTRA[ev.kind]?L.EV_EXTRA[ev.kind](S,ev.data):null); const n=ch?ch.length:(ev.choices||[]).length; try{ L.resolveEvent(S,ev,Math.floor(R()*Math.max(1,n))); }catch(x){ errs++; if(errs<8) console.log('resolve',ev.kind,x.message); } S.events=S.events.filter(z=>z!==ev); });
  S.achPop=[]; S.toasts=[];
  if(u.biz&&u.biz.mine){ P.h+=u.biz.h; P.hn++; if(sum&&u.biz.mine.last){ P.p+=u.biz.mine.last.p; P.n++; } }
  if(!isFinite(S.cash)){ errs++; console.log('cash NaN',key); break; }
  if(u.biz&&u.biz.mine&&u.biz.mine.staff&&!L.person(S,u.biz.mine.staff)){ errs++; console.log('staff missing'); }
 }
 // sell at the end
 if(u.biz&&u.biz.mine){ const amt=L.ownOffer(S,gi); const e2=L.ownSell(S,gi); if(e2||!u.biz.owner){ errs++; console.log('sell failed',e2); } else { P.sold=(P.sold||0)+amt; } for(let d=0;d<60;d++){ L.tick(S); S.events=[]; S.achPop=[]; } }
}catch(x){ errs++; console.log('ERR',x.stack.split('\n').slice(0,3).join(' | ')); } }
Object.keys(per).sort().forEach(k=>{ const P=per[k]; console.log(k.padEnd(26),'profit/mo',P.n?Math.round(P.p/P.n):'-','health',P.hn?Math.round(P.h/P.hn):'-','sold',P.sold||0); });
console.log(Object.keys(C).filter(k=>k.startsWith('own')||k.startsWith('biz')).map(k=>k+':'+C[k]).join(' '));
console.log('errs',errs);
