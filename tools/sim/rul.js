['data','logic','events','social','rules','upgrades','households','seasons','loans','stories'].forEach(f=>require(require('path').join(__dirname,'../../game/',f+'.js'))); const L=globalThis.LL;
const cnt={}; let errs=0; const res=[];
for(const cfg of [{},{pets:'no',smoking:'no',parties:'no',quiet:'22'},{parties:'allowed',smoking:'outside'}]) for (const prov of [0,1,2]) {
 let P=0,M=0,N=6;
 for(let run=0;run<N;run++){
 const S=L.newGame({slot:1,country:run%2?'sweden':'usa',name:'B',avatar:L.randomAvatar(30),traits:['handy'],customs:[]}); L.takeLoan(S,1); L.buy(S,{type:'town',area:'suburbs',cond:75,price:560000});
 
 const pr=[]; let m=0,mn=0;
 for(let d=0;d<720 && !S.over;d++){
  S.building.units.forEach((u,i)=>{ if(!u.tenant && !u.notice && u.cleanUntil<=S.day) L.postNotice(S,i,'standard'); if(u.notice && !u.notice.arrivals.length){ if(u.notice.apps.length){ const a=u.notice.apps[0]; L.acceptApplicant(S,i,a.id,[6,12,24][d%3],{notice:run%2?3:1, clauses:Object.assign({},L.CLAUSE_DEF,cfg)});} else u.notice=null; } });
  const sum=L.tick(S); if(sum) pr.push(sum.profit);
  while(S.events.length){ const e=S.events.shift(); cnt[e.kind]=(cnt[e.kind]||0)+1; try{ if(e.kind==='problem'){const u=S.building.units[e.data.u]; const pi=u.problems.findIndex(p=>p.type===e.data.type&&!p.fix); if(pi>=0) L.repair(S,e.data.u,pi,'slow');} else { const pv=L.choicePreview(S,e); L.resolveEvent(S,e,Math.floor(Math.random()*(pv?pv.length:1))); } }catch(x){ errs++; if(errs<4) console.log(e.kind, x.stack.split('\n').slice(0,3).join(' | ')); } }
  if (d%45===0) { const k=L.PROV_KEYS[d/45%5|0]; const o=L.offers(S,k)[prov]; const st={price:o.price}; L.haggle(S,st,10); L.signProvider(S,k,o.t,st.price,1+(d%3)); }
  L.tenantsList(S).forEach(p=>{m+=p.happy;mn++;});
 }
 P+=pr.reduce((a,b)=>a+b,0)/pr.length; M+=m/mn; }
 res.push(`${JSON.stringify(cfg).padEnd(60)} prov ${prov} profit ${(P/N).toFixed(0)} mood ${(M/N).toFixed(0)}`);
}
console.log(res.join('\n')); console.log(JSON.stringify(cnt)); console.log('errs',errs);
