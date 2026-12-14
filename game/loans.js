// Landlord Simulator — loans: take new loans any time, several at once, pay extra or pay off
(function () {
  const L = LL;
  // the bank always says yes, on the same fixed terms
  L.NEW_LOANS = [
    { amount: 25000, rate: 7.0, years: 5, label: 'Quick loan' },
    { amount: 75000, rate: 6.5, years: 10, label: 'Renovation loan' },
    { amount: 150000, rate: 6.0, years: 20, label: 'Big loan' },
    { amount: 300000, rate: 5.8, years: 30, label: 'Property loan' }
  ];
  L.xloans = S => S.xloans || (S.xloans = []);
  L.allLoans = S => [S.loan].filter(lo => lo && lo.balance > 0).concat(L.xloans(S).filter(lo => lo.balance > 0));
  L.loanTotal = S => L.allLoans(S).reduce((a, lo) => a + lo.balance, 0);
  L.loanPayments = S => L.allLoans(S).reduce((a, lo) => a + lo.payment, 0);
  // ---------- bank trust: on-time payments build it, missed payments break it (0-100, shown as 1-5 stars) ----------
  L.trust = S => S.trust == null ? (S.trust = 50) : S.trust;
  L.trustStars = S => Math.max(1, Math.min(5, 1 + Math.round(L.trust(S) / 25)));
  L.addTrust = (S, v) => { S.trust = Math.max(0, Math.min(100, L.trust(S) + v)); };
  // ---------- offers: three new ones every 6 months, shaped by your building's worth, debt and trust, plus some luck ----------
  const R = Math.random, rr = (a, b) => a + R() * (b - a);
  const SIZES = [{ label: 'Quick loan', v: [.04, .1], y: [3, 7] }, { label: 'Renovation loan', v: [.12, .25], y: [8, 15] }, { label: 'Big loan', v: [.3, .5], y: [15, 30] }];
  L.loanOffers = function (S) {
    if (S.loanOff && S.day < S.loanOff.until) return S.loanOff;
    const worth = S.building && L.buildingValue ? L.buildingValue(S) : 300000; const ltv = L.loanTotal(S) / Math.max(1, worth);
    const t = L.trust(S); const base = 6.4 - (t - 50) / 50 * 1.2 + (ltv > .8 ? 1.2 : ltv > .6 ? .5 : 0);
    const spec = R() < .25 ? Math.floor(R() * 3) : -1;
    const list = SIZES.map((z, k) => {
      const amount = Math.max(10000, Math.round(worth * rr(z.v[0], z.v[1]) / 5000) * 5000);
      let rate = base + (2 - k) * .3 + rr(-.4, .4); if (k === spec) rate -= 1.1;
      return { amount, rate: Math.max(1.5, Math.round(rate * 10) / 10), years: Math.round(rr(z.y[0], z.y[1])), label: z.label, special: k === spec };
    });
    S.loanOff = { from: S.day, until: S.day + 180, list };
    return S.loanOff;
  };
  L.newLoan = function (S, k) {
    const off = L.loanOffers(S); const perk = typeof k === 'string' ? L.NEW_LOANS.find(o => o.skill === k) : null; const o = perk || off.list[k]; if (!o || o.taken) return null;
    if (!perk) o.taken = true;
    const lo = { id: 'l' + Date.now().toString(36) + R().toString(36).slice(2, 5), label: o.label, amount: o.amount, rate: o.rate, years: o.years, payment: L.loanPayment(o.amount, o.rate, o.years), balance: o.amount, paid: 0, start: S.day };
    L.xloans(S).push(lo); S.cash += o.amount;
    L.mail(S, { cat: 'bank', from: 'The bank', subject: `${o.label} approved`, body: `${L.fmt(S, o.amount)} has been paid into your account. ${o.rate}% fixed over ${o.years} years: ${L.fmt(S, lo.payment)} a month.` });
    return lo;
  };
  // what an extra payment would do: new balance and new monthly payment over the time that is left
  L.payPreview = function (S, id, amt) {
    const lo = L.findLoan(S, id); if (!lo) return null; amt = Math.max(0, Math.min(amt, lo.balance)); const bal = lo.balance - amt;
    if (bal <= .5) return { balance: 0, payment: 0 };
    const left = Math.max(1, lo.years * 12 - (lo.paid || 0)); return { balance: bal, payment: L.loanPayment(bal, lo.rate, left / 12) };
  };
  L.findLoan = (S, id) => id === 'main' ? S.loan : L.xloans(S).find(lo => lo.id === id);
  // pay extra on any loan; the monthly payment is recalculated over the time that is left
  L.payLoan = function (S, id, amt) {
    const lo = L.findLoan(S, id); if (!lo) return 0; amt = Math.min(amt, lo.balance, S.cash); if (amt <= 0) return 0;
    S.cash -= amt; lo.balance = Math.round((lo.balance - amt) * 100) / 100;
    if (lo.balance <= 0.5) { lo.balance = 0; lo.payment = 0; L.addTrust(S, 6); L.note(S, `You paid off the ${id === 'main' ? 'main loan' : lo.label.toLowerCase()}!`, 'good'); if (id !== 'main') S.xloans = L.xloans(S).filter(x => x !== lo); return amt; }
    const left = Math.max(1, lo.years * 12 - (lo.paid || 0)); lo.payment = L.loanPayment(lo.balance, lo.rate, left / 12);
    L.note(S, `You paid ${L.fmt(S, amt)} extra. New monthly payment: ${L.fmt(S, lo.payment)}.`, 'good');
    return amt;
  };
  // monthly payments on the extra loans happen just before the main month-end
  const oldEnd = L.endMonth;
  L.endMonth = function (S) {
    let missed = 0;
    L.xloans(S).forEach(lo => {
      if (lo.balance <= 0) return; const pay = Math.min(lo.payment, lo.balance * (1 + lo.rate / 1200));
      if (S.cash >= pay) { S.cash -= pay; S.ledger.loan += pay; const interest = lo.balance * lo.rate / 1200; lo.balance = Math.max(0, lo.balance - (pay - interest)); lo.paid = (lo.paid || 0) + 1; if (lo.balance <= 0) { L.addTrust(S, 6); L.note(S, `${lo.label} paid off!`, 'good'); } }
      else { missed++; S.cash -= 250; S.ledger.fees += 250; }
    });
    S.xloans = L.xloans(S).filter(lo => lo.balance > 0);
    if (missed && S.loan) { S.loan.missed = (S.loan.missed || 0) + missed; S.loan.good = 0; L.mail(S, { cat: 'bank', from: 'The bank', subject: 'Missed loan payment', body: `You couldn't pay one of your loans this month. A ${L.fmt(S, 250)} fee was added. Three missed payments and the bank takes the building.` }); }
    const m0 = S.loan ? S.loan.missed || 0 : 0; const had = L.allLoans(S).length;
    const r = oldEnd.apply(this, arguments);
    if (missed || (S.loan && (S.loan.missed || 0) > m0)) L.addTrust(S, -20); else if (had) L.addTrust(S, 2);
    if (S.loan && S.loan.missed >= 3 && !S.over) S.over = { reason: 'The bank seized your building after three missed loan payments.', day: S.day };
    return r;
  };
  L.netWorth = S => S.cash + (S.building ? L.buildingValue(S) : 0) - L.loanTotal(S);
})();
