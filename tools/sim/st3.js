['data','logic','events','social','rules','upgrades','households','seasons','loans','stories','achievements','progression','lots','v3x'].forEach(f=>require(require('path').join(__dirname,'../../game/',f+'.js'))); const L=LL;
const map={lift_stuck:'tower',tailgater:'tower',tailgater_again:'tower',intercom:'tower',fire_drill:'tower',house_party:'student',exam_week:'student',chore_war:'student',gossip_chain:'courtyard',flea_market:'courtyard',fireplace:'victorian',heritage:'victorian',bingo:'seniors',loud_tv:'seniors',photoshoot:'loft',groceries:'walkup',hedge:'duplex',garden_party:'villa'};
let bad=0;
for(const [k,t] of Object.entries(map)){ for(let c=0;c<3;c++){ try{
 const S=L.newGame({slot:1,country:'usa',name:'P',avatar:L.randomAvatar(30),traits:['handy','charming']}); S.cash=5e6; L.buy(S,{type:t,area:'suburbs',cond:80,price:L.BUILDINGS[t].price});
 S.building.units.forEach((u,i)=>{ const q=S.pool.find(p=>p.status==='free'&&p.age>(k==='bingo'||k==='loud_tv'||k==='groceries'?64:0)&&(k!=='photoshoot'||p.job==='influencer'||true)); u.notice={apps:[],arrivals:[]}; L.acceptApplicant(S,i,q.id,12); });
 const ps=L.tenantsList(S); let p=ps.find(q=>{try{return !L.storyKit||true}catch(e){}}); p=ps[ps.length-1];
 L.STORIES[k].start(S,p); const e=S.events[S.events.length-1]; if(!e||e.kind!==k){ console.log('no event',k); bad++; break; }
 const ch=L.EV_EXTRA[k](S,e.data); if(!ch||!ch[c]) { if(c===0){console.log('no choices',k); bad++;} break; }
 const r=L.resolveEvent(S,e,c); if(c===0) console.log(k, '->', JSON.stringify(r).slice(0,90));
 }catch(x){ bad++; console.log('ERR',k,c,x.stack.split('\n').slice(0,3).join(' | ')); } } }
console.log('bad',bad);
