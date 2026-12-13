['data','logic','events','social','rules','upgrades','households','seasons','loans','stories','achievements','progression','lots','v3x','v4'].forEach(f=>require(require('path').join(__dirname,'../../game/',f+'.js'))); const L=LL;
const R=Math.random; const TY=Object.keys(L.BUILDINGS); const issues={}; let errs=0;
const note=(k,m)=>{ issues[k]=(issues[k]||0)+1; if(issues[k]<=2) console.log('ISSUE',k,m); };
function check(S,tag){
  const U=S.building.units;
  if(!isFinite(S.cash)) note('cash NaN',tag);
  try{ if(!isFinite(L.netWorth(S))) note('networth NaN',tag);}catch(e){note('networth err',e.message)}
  if(S.livesIn>=U.length) note('livesIn out of range',tag);
  U.forEach((u,i)=>{ if(!isFinite(u.rent)||u.rent<=0) note('bad rent',tag+' '+u.size); if(u.tenant){ const p=L.person(S,u.tenant); if(!p||p.status!=='tenant'||p.unit!==i) note('unit tenant mismatch',tag+' u'+i+' '+(p&&p.status)+' '+(p&&p.unit)); } (u.co||[]).forEach(id=>{const q=L.person(S,id); if(!q||q.status!=='tenant'||q.unit!==i) note('co mismatch',tag); if(!u.tenant) note('co without head',tag);}); if(u.size==='room'&&(u.co||[]).length) note('couple in a room',tag); });
  S.pool.filter(p=>p.status==='tenant').forEach(p=>{ const u=U[p.unit]; if(!u||(u.tenant!==p.id&&!(u.co||[]).includes(p.id))) note('orphan tenant',tag+' unit '+p.unit); if(!isFinite(p.happy)) note('happy NaN',tag); });
  (S.building.works||[]).forEach(w=>{ if(w.u!=null&&w.u>=U.length) note('work out of range',tag); });
  S.events.forEach(e=>{ if(e.data&&e.data.u!=null&&e.data.u>=U.length) note('event unit out of range',tag+' '+e.kind); });
  try{ const g=L.geom(S); if(g.cells.length!==U.length||g.cells.some(c=>!c)) note('geom mismatch',tag); }catch(e){ note('geom err',e.message); }
  try{ const rc=L.runningCosts(S); for(const k in rc) if(typeof rc[k]==='number'&&!isFinite(rc[k])) note('cost NaN',k); }catch(e){note('costs err',e.message)}
}
function play(S,d){
  S.building.units.forEach((u,i)=>{ if(!u.tenant && !u.notice && u.cleanUntil<=S.day && S.livesIn!==i && !(L.unitWork(S,i)&&L.UNIT_UP[L.unitWork(S,i).k].empty)) L.postNotice(S,i,'standard');
    if(u.notice && !u.notice.arrivals.length && u.notice.apps.length){ const a=u.notice.apps[R()*u.notice.apps.length|0]; const q=L.person(S,a.id); L.acceptApplicant(S,i,a.id,L.leaseWish(q),{}); } });
  if(d%30===7){ const ts=L.tenantsList(S); if(ts.length){ const p=ts[R()*ts.length|0]; const k=['chat','gift','remind','discount'][R()*4|0]; if(L.actionReady(S,p,k)) L.doAction(S,p,k,5);} }
  if(d%40===11 && S.cash>20000){ const i=R()*S.building.units.length|0; const ks=Object.keys(L.UNIT_UP); const k=ks[R()*ks.length|0]; if(L.unitUpState(S,k,i).ok) L.startUnitUp(S,k,i); }
  if(d%70===13 && S.cash>30000){ const ks=Object.keys(L.OUT_UP); const k=ks[R()*ks.length|0]; if(L.outUpState(S,k).ok) L.startOutUp(S,k); }
  if(d%90===17 && L.BUILD_UP && S.cash>30000){ const ks=Object.keys(L.BUILD_UP); const k=ks[R()*ks.length|0]; if(L.buildUpState && L.buildUpState(S,k).ok) L.startBuildUp(S,k); }
  if(d%200===50 && L.floorState(S).ok) L.startFloor(S,['discount','notice','stay'][R()*3|0]);
  if(d%45===5){ const ps=L.pairs(S).filter(x=>x.st==='feud'); if(ps.length && !(S.medCd||{})[ps[0].k]) L.mediate(S,ps[0].a,ps[0].b); }
  if(d%60===9 && L.partyReady && L.partyReady(S,'party') && S.cash>5000) L.hostParty(S,'party');
  const h=L.holiday(S); if(h && h.left===3) { if(!L.gestureDone(S,'cards')) L.doGesture(S,'cards'); if(!L.gestureDone(S,'decorate')) L.doGesture(S,'decorate',h.styles[0]); }
  L.PROV_KEYS.forEach(k=>{ if(L.pcontract(S,k).end - S.day === 10){ const o=L.offers(S,k)[R()*3|0]; L.signProvider(S,k,o.t,o.price,1+(R()*3|0)); } });
  // force romance sometimes so households happen
  if(d%120===60){ const ts=L.tenantsList(S); if(ts.length>=2){ const a=ts[0],b=ts[1]; S.rel[L.relKey(a.id,b.id)]=40; } }
  L.tick(S);
  let g=0; while(S.events.length && g++<20){ const e=S.events.shift(); try{ let ch=L.EV_EXTRA&&L.EV_EXTRA[e.kind]?L.EV_EXTRA[e.kind](S,e.data||{}):null; const n=ch?ch.length:3; if(L.eventStale&&L.eventStale(S,e)) continue; L.resolveEvent(S,e,R()*n|0); }catch(x){ errs++; if(errs<8) console.log('EV',e.kind,x.stack.split('\n').slice(0,3).join(' | ')); } }
}

const S=L.newGame({slot:2,country:'usa',name:'Alex Doe',avatar:L.randomAvatar(30),traits:['handy','charming']}); L.takeLoan(S,2); L.buy(S,{type:'block',area:'suburbs',cond:70,price:700000}); S.livesIn=0;
for(let d=0; d<640; d++){ play(S,d); if(d%60===0) check(S,'d'+d); }
S.events=[]; S.achPop=[]; S.xpPop=[]; S.toasts=[]; S.hints={start:1,problem:1,complaint:1,rentday:1,notice:1,apps:1}; S.savedAt=Date.now();
require('fs').writeFileSync('/tmp/save.json', JSON.stringify(S)); console.log('saved day',S.day,'cash',Math.round(S.cash),'lvl',S.prog.lvl,'tenants',L.tenantsList(S).length,'inbox',S.inbox.length, JSON.stringify(issues), 'errs', errs);
