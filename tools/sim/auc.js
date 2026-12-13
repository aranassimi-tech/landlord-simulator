['data','logic','events','social','rules','upgrades','households','seasons','loans','stories','achievements','progression','lots','v3x'].forEach(f=>require(require('path').join(__dirname,'../../game/',f+'.js'))); const L=LL;
let wins=0, n=0, ratio=[], riv=[], errs=0, over=0;
for(let r=0;r<400;r++){ try{
 const S=L.newGame({slot:1,country:'usa',name:'P',avatar:L.randomAvatar(30),traits:['handy','charming']}); S.cash=2e6; S.prog=L.prog(S); S.prog.lvl=12; L.buy(S,{type:'block',area:'suburbs',cond:70,price:500000}); S.listings=L.makeListings(S);
 const li=S.listings[1+r%(S.listings.length-1)];
 const a=L.auctionStart(S,li); const myMax=li.price*(.75+Math.random()*.35); let g=0;
 while(!a.done && g++<2000){ if(L.auctionWho(a)==='you'){ if(a.bid+a.step<=myMax) L.auctionBid(S,a,1); else L.auctionQuit(S,a);} else L.auctionStep(S,a); }
 if(!a.done) throw 'stuck'; n++; const v=a.bid/a.value; if(a.won){wins++; ratio.push(v);} else {riv.push(v); if(v>1) over++;}
 }catch(x){errs++; if(errs<3) console.log(x.stack||x);} }
const med=x=>{x.sort();return x[x.length>>1].toFixed(2)}; console.log('auctions',n,'won',wins,'errs',errs,'you paid/value',med(ratio),'rivals paid/value',med(riv),'rivals over value',over,'/',riv.length,'max',Math.max(...riv).toFixed(2));
