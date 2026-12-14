// V5 businesses: convert ground-floor apartments, run several years, check money, health, closures and events
['data','logic','events','social','rules','upgrades','households','seasons','loans','stories','achievements','progression','lots','v3x','v4','biz','bizown','bizplay','reshape','basement'].forEach(f=>require(require('path').join(__dirname,'../../game/',f+'.js'))); const L=LL; const R=Math.random;
const C={}; let errs=0; const per={}; const st={closed:0,opened:0,helps:0,months:0};
const types=Object.keys(L.BIZD); const areas=['centre','suburbs','outskirts'];
for(let run=0;run<48;run++){ try{
 const t=types[run%16], area=areas[Math.floor(run/16)%3];
 const S=L.newGame({slot:1,country:run%2?'sweden':'usa',name:'P',avatar:L.randomAvatar(30),traits:['handy','charming']}); S.cash=3e6; L.buy(S,{type:['block','town'][run%2],area,cond:75,price:1}); L.prog(S).lvl=20;
 const g=L.geom(S); const gi=g.cells.filter(c=>c.f===0).map(c=>c.i)[0];
 const e0=L.startConvert(S,gi); if(e0){ console.log('convert failed',e0); errs++; continue; }
 const key=t+'/'+area; const P=per[key]=per[key]||{inc:0,months:0,h:0,hn:0,closed:0,mood:0,mn:0,apt:0};
 for(let d=0; d<360*4; d++){
  S.building.units.forEach((u,i)=>{ if(u.biz||u.bizConv) return; if(!u.tenant&&!u.notice) L.postNotice(S,i,'standard'); if(u.notice&&u.notice.apps.length&&!u.notice.arrivals.length){const a=u.notice.apps[0]; L.acceptApplicant(S,i,a.id,12,{});} if(u.problems.length && R()<.08) u.problems.forEach((p,pi)=>{ if(!p.fix) try{ L.repair(S,i,pi,'fast'); }catch(x){} }); });
  const u=S.building.units[gi]; const b=u.biz;
  if(b && !b.owner && !b.ad){ L.advertiseSpace(S,gi); }
  if(b && !b.owner && b.ad && b.ad.pitches.length){ let x=b.ad.pitches.find(z=>z.v===t); if(!x && !b.ad.arrivals.length){ x=L.makePitch(S,gi,null,t); b.ad.pitches.push(x); } if(x){ if(R()<.5) L.askPitch(S,gi,x.id,'why'); if(R()<.4){ const r=L.counterPitch(S,gi,x.id,'rent10'); if(r&&r.gone) x=null; } if(x){ const e=L.acceptPitch(S,gi,x.id); if(e){errs++; console.log('accept',e);} st.opened++; } } }
  if(b && b.owner && R()<.01){ const k=L.BIZ_UPS[b.t].find(k=>L.bizUpState(S,gi,k).ok); if(k) L.startBizUp(S,gi,k); }
  const own=b&&b.owner; const sum=L.tick(S); if(b && own && !u.biz.owner) { st.closed++; P.closed++; }
  if(sum){ st.months++; if(u.biz&&u.biz.owner){ P.inc+=u.biz.paid; P.months++; P.apt+=u.rent; } }
  if(u.biz&&u.biz.owner){ P.h+=u.biz.h; P.hn++; }
  if(d%30===0){ L.tenantsList(S).forEach(q=>{ P.mood+=L.bizMood(S,q.unit,q); P.mn++; }); }
  let k=0; while(S.events.length && k++<20){ const e=S.events.shift(); C[e.kind]=(C[e.kind]||0)+1; if(e.kind==='bizhelp') st.helps++;
    try{ if(L.eventStale(S,e)) continue; const pv=L.choicePreview(S,e); const n=pv?pv.length:3; L.resolveEvent(S,e, R()*n|0); }catch(x){ errs++; if(errs<6) console.log('EV',e.kind,x.stack.split('\n').slice(0,3).join(' | ')); } }
  // invariants
  S.building.units.forEach((u2,i)=>{ if(u2.biz&&u2.tenant){ errs++; if(errs<6) console.log('tenant in a business', i); } if(u2.biz&&u2.notice){ errs++; if(errs<6) console.log('advert on a business', i); } if(u2.biz&&u2.biz.ad&&u2.biz.ad.pitches.some(x=>{const q=L.person(S,x.id); return !q||q.status!=='pitch';})){ errs++; if(errs<6) console.log('pitch person missing',i); } if(u2.biz&&u2.biz.owner){ const o=L.person(S,u2.biz.owner); if(!o||o.status!=='owner'){ errs++; if(errs<6) console.log('owner missing',i); } } });
  if(S.over){ console.log('game over',key,S.over.reason); break; }
 }
 }catch(x){ errs++; console.log('ERR',x.stack.split('\n').slice(0,4).join(' | ')); } }
console.log('errs',errs, JSON.stringify(st));
Object.keys(per).sort().forEach(k=>{ const P=per[k]; console.log(k.padEnd(18),'income/mo',Math.round(P.inc/Math.max(1,P.months)),'vs apt',Math.round(P.apt/Math.max(1,P.months)),'health',Math.round(P.h/Math.max(1,P.hn)),'closed',P.closed,'tenant mood',(P.mood/Math.max(1,P.mn)).toFixed(1)); });
console.log(Object.keys(C).filter(k=>k.startsWith('biz')).map(k=>k+':'+C[k]).join(' '));
