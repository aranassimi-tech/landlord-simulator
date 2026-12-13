// compare with/without social: choice random
const mode=process.argv[2]; require(require('path').join(__dirname,'../../game/data.js')); require(require('path').join(__dirname,'../../game/logic.js')); require(require('path').join(__dirname,'../../game/events.js')); if(mode==='soc') require(require('path').join(__dirname,'../../game/social.js'));
const L=globalThis.LL;
function run(type,area,loan){ const S=L.newGame({slot:1,country:'usa',name:'B',avatar:L.randomAvatar(30),traits:['handy'],customs:[]}); L.takeLoan(S,loan); const lst={type,area,cond:75}; lst.price=Math.round(L.BUILDINGS[type].price*L.AREAS[area].mult/1000)*1000; L.buy(S,lst); S.livesIn=-1;
 const pr=[]; let mood=0,mn=0; const oth={}; for(let d=0;d<1080&&!S.over;d++){ S.building.units.forEach((u,i)=>{ if(!u.tenant && !u.notice && u.cleanUntil<=S.day) L.postNotice(S,i,'standard'); if(u.notice && !u.notice.arrivals.length){ if(u.notice.apps.length){ L.acceptApplicant(S,i,u.notice.apps[0].id,12);} else u.notice=null; } });
 const sum=L.tick(S); if(sum) pr.push(sum.profit); while(S.events.length){ const e=S.events.shift(); if(e.kind==='problem'){const u=S.building.units[e.data.u]; const pi=u.problems.findIndex(p=>p.type===e.data.type&&!p.fix); if(pi>=0) L.repair(S,e.data.u,pi,'slow');} else { const pv=L.choicePreview(S,e); L.resolveEvent(S,e,Math.floor(Math.random()*(pv?pv.length:1))); } }
 L.tenantsList(S).forEach(p=>{mood+=p.happy;mn++;}); }
 return [pr.reduce((a,b)=>a+b,0)/pr.length, mood/mn]; }
for(const [t,a,l] of [['town','suburbs',1],['town','centre',2],['block','suburbs',2]]){ let P=0,M=0,n=10; for(let i=0;i<n;i++){const [p,m]=run(t,a,l);P+=p;M+=m;} console.log(mode, t,a,'profit',(P/n).toFixed(0),'mood',(M/n).toFixed(0)); }
