// long "play-test": many full games with random but sensible choices, every system on
['data','logic','events','social','rules','upgrades','households','seasons','loans','stories','achievements','progression','lots','v3x','v4','biz','bizown','bizplay','reshape','basement'].forEach(f=>require(require('path').join(__dirname,'../../game/',f+'.js'))); const L=globalThis.LL;
const R=Math.random; let errs=0; const xps=[]; const stats={over:0, nw:[], mood:[], ev:{}, maxPending:0};
const types=['small','fixer','town','block','walkup','student','loft','tower','duplex','villa','courtyard','victorian']; const rs={c:0,s:0,bad:0,sizes:{}};
for(let run=0;run<24;run++){
 const type=types[run%types.length]; const S=L.newGame({slot:1,country:run%2?'sweden':'usa',name:'P'+run,avatar:L.randomAvatar(30),traits:[['handy','charming'],['negotiator','strict'],['easygoing','charming']][run%3],customs:[]});
 L.takeLoan(S, type==='block'?2:type==='town'?1:0); const lst=S.listings.find(x=>x.type===type)||{type,area:'suburbs',cond:75,price:L.BUILDINGS[type].price}; if(lst.price>S.cash) lst.price=Math.floor(S.cash*.9); L.buy(S,lst);
 for(let d=0; d<360*4 && !S.over; d++){
  try{
   S.building.units.forEach((u,i)=>{ if(!u.tenant && !u.notice && u.cleanUntil<=S.day && S.livesIn!==i && !(L.unitWork(S,i)&&(L.UNIT_UP[L.unitWork(S,i).k]||L.RESHAPE[L.unitWork(S,i).k]).empty)) L.postNotice(S,i,['basic','standard'][R()*2|0]);
     if(u.notice && !u.notice.arrivals.length){ if(u.notice.apps.length){ const a=u.notice.apps[R()*u.notice.apps.length|0]; const q=L.person(S,a.id); L.acceptApplicant(S,i,a.id,L.leaseWish(q),{notice:R()<.5?1:3,clauses:{pets:R()<.3?'no':'allowed',smoking:['allowed','outside','no'][R()*3|0],parties:['ask','allowed','no'][R()*3|0],quiet:R()<.5?'22':'none'}}); } else u.notice=null; } });
   if(d%30===7){ const ts=L.tenantsList(S); if(ts.length){ const p=ts[R()*ts.length|0]; const k=['chat','gift','remind','discount'][R()*4|0]; if(L.actionReady(S,p,k)) L.doAction(S,p,k,5);} }
   if(d%60===11 && S.cash>40000){ const i=R()*S.building.units.length|0; const k=Object.keys(L.UNIT_UP)[R()*5|0]; if(L.unitUpState(S,k,i).ok) L.startUnitUp(S,k,i); }
   if(d%120===13 && S.cash>80000){ const k=Object.keys(L.OUT_UP)[R()*4|0]; if(L.outUpState(S,k).ok) L.startOutUp(S,k); }
   if(d===400 && S.cash>200000 && L.floorState(S).ok) L.startFloor(S,['discount','notice','stay'][R()*3|0]);
   if(d===200 && R()<.5) L.newLoan(S,1);
   if(d%90===0 && S.cash>60000 && L.xloans(S).length) L.payLoan(S,L.xloans(S)[0].id,10000);
   L.PROV_KEYS.forEach(k=>{ if(L.pcontract(S,k).end - S.day === 10){ const o=L.offers(S,k)[R()*3|0]; const st={price:o.price}; L.haggle(S,st,5); L.signProvider(S,k,o.t,st.price,1+(R()*3|0)); } });
   const h=L.holiday(S); if(h && h.left===3) { if(!L.gestureDone(S,'cards')) L.doGesture(S,'cards'); if(R()<.5 && !L.gestureDone(S,'decorate')) L.doGesture(S,'decorate',h.styles[0]); }
   if(d%45===5){ const ps=L.pairs(S).filter(x=>x.st==='feud'); if(ps.length && !(S.medCd||{})[ps[0].k]) L.mediate(S,ps[0].a,ps[0].b); }
   if(d%15===3 && S.cash>25000){ const us=S.building.units; const i=R()*us.length|0; const cl=k=>{ if(us[k] && !us[k].tenant && us[k].notice) L.cancelNotice(S,k); }; cl(i); cl(i-1); cl(i+1); if(R()<.5){ const n=L.reNeighbours(S,i); if(n.length){ const j=n[R()*n.length|0]; if(!L.startCombine(S,i,j)) rs.c++; } } else { const o=L.splitOptions(S,i); if(o.length && !L.startSplit(S,i,R()*o.length|0)) rs.s++; } }
   if(d%10===0){ const us=S.building.units; us.forEach(u=>{ rs.sizes[u.size]=(rs.sizes[u.size]||0)+1; });
     const bad=[]; const rows=S.building.rows||L.BUILDINGS[S.building.type].rows; if(rows.reduce((a,b)=>a+b,0)!==us.length) bad.push('rows');
     L.tenantsList(S).forEach(p=>{ const u=us[p.unit]; if(!u || (u.tenant!==p.id && !(u.co||[]).includes(p.id))) bad.push('ten '+p.unit); });
     if(S.livesIn>=0 && !us[S.livesIn]) bad.push('home'); L.works(S).forEach(w=>{ if((w.u!=null&&!us[w.u])||(w.u2!=null&&!us[w.u2])) bad.push('work'); });
     L.balconyList(S).forEach(b=>{ if(!us[b]) bad.push('balc'); }); us.forEach((u,k)=>{ if(u.i!=null && u.i!==k) bad.push('idx'); if(!L.SIZES[u.size]) bad.push('size'); });
     const g=L.geom(S); if(g.cells.length!==us.length || g.cells.some(c=>!c||!(c.w>0))) bad.push('geom');
     if(bad.length){ rs.bad++; if(rs.bad<6) console.log('BAD',type,d,bad.slice(0,4)); } }
   L.tick(S);
   stats.maxPending=Math.max(stats.maxPending,S.events.length);
   while(S.events.length){ const e=S.events.shift(); stats.ev[e.kind]=(stats.ev[e.kind]||0)+1; if(e.kind==='problem'){const u=S.building.units[e.data.u]; const pi=u.problems.findIndex(p=>p.type===e.data.type&&!p.fix); if(pi>=0) L.repair(S,e.data.u,pi,R()<.8?'slow':'fast');} else if(e.kind==='renew'){ const p=L.person(S,e.data.p); if(p&&p.status==='tenant'){ const st=L.renewStart(S,p); L.renewOffer && L.renewOffer(S,st,{pct:[0,3,5][R()*3|0],lease:12}); L.renewFinish && L.renewFinish(S,st);} } else { const pv=L.choicePreview(S,e); L.resolveEvent(S,e,R()*(pv?pv.length:1)|0); } }
  }catch(x){ errs++; if(errs<6) console.log(type,d,x.stack.split('\n').slice(0,4).join(' | ')); }
 }
 if(S.over) stats.over++; xps.push(S.prog?S.prog.total+':'+S.prog.lvl:0); stats.nw.push(Math.round(L.netWorth(S)/1000)); const ts=L.tenantsList(S); stats.mood.push(Math.round(ts.reduce((a,p)=>a+p.happy,0)/Math.max(1,ts.length)));
 // save/load round trip
 try{ const S2=JSON.parse(JSON.stringify(S)); for(let d=0;d<40;d++){ L.tick(S2); S2.events.length=0; } }catch(x){ errs++; console.log('reload',x.stack.split('\n').slice(0,3).join(' | ')); }
}
console.log('xp total', xps.join(' ')); console.log('errs',errs,'bankrupt',stats.over,'/24'); console.log('net worth k',stats.nw.join(' ')); console.log('avg mood',stats.mood.join(' ')); console.log('reshape',JSON.stringify(rs)); console.log('max pending',stats.maxPending); console.log(JSON.stringify(stats.ev));
