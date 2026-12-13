['data','logic','events','social','rules','upgrades','households','seasons','loans','stories','achievements','progression','lots','v3x','v4'].forEach(f=>require(require('path').join(__dirname,'../../game/',f+'.js'))); const L=LL;
function run(strategy, traits, sk){ let tot=0, gone=0; for(let i=0;i<4000;i++){ const S=L.newGame({slot:1,country:'usa',name:'P',avatar:L.randomAvatar(30),traits}); S.day=i*30; if(sk) L.prog(S).sk={haggler:sk}; const t=i%3; const st=L.haggleState(S,'power',t,1);
  for(let r=0;r<3&&!st.gone;r++){ const pct=strategy==='greedy'?10:strategy==='mixed'?(r?5:10):5; const res=L.haggle(S,st,pct); if(strategy==='careful'&&!res.ok) break; }
  if(st.gone){gone++; continue;} tot+=1-st.price; } return 'avg discount '+(tot/4000*100).toFixed(1)+'%  walked away '+(gone/40).toFixed(0)+'%'; }
for(const s of ['careful','mixed','greedy']) console.log(s.padEnd(8), run(s,['handy','charming'],0), '| negotiator+haggler2:', run(s,['negotiator','charming'],2));
