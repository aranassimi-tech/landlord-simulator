['data','logic','events'].forEach(f=>require(require('path').join(__dirname,'../../game/',f+'.js'))); const L=globalThis.LL;
const S=L.newGame({slot:1,country:'usa',name:'B',avatar:L.randomAvatar(30),traits:['handy'],customs:[]}); L.takeLoan(S,1); L.buy(S,{type:'block',area:'suburbs',cond:75,price:700000});
S.building.units.forEach((u,i)=>{u.notice={apps:[],arrivals:[]}; const p=S.pool.filter(x=>x.status!=='tenant')[i]; L.acceptApplicant(S,i,p.id,12);});
let n=0, auto=0; const o=L.react; L.react=(S2,id,v,a)=>{ n++; if(a) auto++; return o(S2,id,v,a); };
for(let d=0;d<360;d++){ L.tick(S); while(S.events.length){ const e=S.events.shift(); try{L.resolveEvent(S,e,Math.floor(Math.random()*3));}catch(x){} } }
console.log('reacts/month', (n/12).toFixed(1), 'auto/month', (auto/12).toFixed(1));
let ch=0; const last={}; for(let d=0;d<120;d++){ L.tick(S); S.events.length=0; L.tenantsList(S).forEach(p=>{ if(last[p.id]!=null && Math.abs(p.happy-last[p.id])>=1) ch++; last[p.id]=p.happy; }); }
console.log('daily >=1 changes /month', (ch/4).toFixed(1), L.tenantsList(S).map(p=>Math.round(p.happy)).join(','));
