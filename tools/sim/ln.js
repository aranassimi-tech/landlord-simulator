['data','logic','events','social','rules','upgrades','households','seasons','loans'].forEach(f=>require(require('path').join(__dirname,'../../game/',f+'.js'))); const L=globalThis.LL;
const S=L.newGame({slot:1,country:'usa',name:'B',avatar:L.randomAvatar(30),traits:['handy'],customs:[]}); L.takeLoan(S,1); L.buy(S,{type:'town',area:'suburbs',cond:75,price:500000});
const c0=S.cash; L.newLoan(S,1); L.newLoan(S,0); console.log('cash +', S.cash-c0, 'loans', L.allLoans(S).length, 'pay/mo', L.loanPayments(S).toFixed(0), 'nw', L.netWorth(S));
for(let d=0;d<65;d++){ L.tick(S); S.events.length=0; }
console.log('after 2 months', L.xloans(S).map(l=>l.balance.toFixed(0)+'/'+l.payment.toFixed(0)).join(' '), 'ledger loan', S.ledger.loan);
L.payLoan(S, L.xloans(S)[1].id, 1e9); console.log('paid off quick: loans', L.xloans(S).length);
L.payLoan(S, L.xloans(S)[0].id, 5000); console.log('after extra', L.xloans(S)[0].balance.toFixed(0), L.xloans(S)[0].payment.toFixed(0));
S.cash=-1e6; for(let d=0;d<100 && !S.over;d++){ L.tick(S); S.events.length=0; } console.log('over?', S.over && S.over.reason, S.loan.missed);
