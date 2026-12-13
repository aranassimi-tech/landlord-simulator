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
  L.newLoan = function (S, k) {
    const o = L.NEW_LOANS[k]; const lo = { id: 'l' + Date.now().toString(36) + k, label: o.label, amount: o.amount, rate: o.rate, years: o.years, payment: L.loanPayment(o.amount, o.rate, o.years), balance: o.amount, paid: 0, start: S.day };
    L.xloans(S).push(lo); S.cash += o.amount;
    L.mail(S, { cat: 'bank', from: 'The bank', subject: `${o.label} approved`, body: `${L.fmt(S, o.amount)} has been paid into your account. ${o.rate}% fixed over ${o.years} years: ${L.fmt(S, lo.payment)} a month.` });
    return lo;
  };
  L.findLoan = (S, id) => id === 'main' ? S.loan : L.xloans(S).find(lo => lo.id === id);
  // pay extra on any loan; the monthly payment is recalculated over the time that is left
  L.payLoan = function (S, id, amt) {
    const lo = L.findLoan(S, id); if (!lo) return 0; amt = Math.min(amt, lo.balance, S.cash); if (amt <= 0) return 0;
    S.cash -= amt; lo.balance = Math.round((lo.balance - amt) * 100) / 100;
    if (lo.balance <= 0.5) { lo.balance = 0; lo.payment = 0; L.note(S, `You paid off the ${id === 'main' ? 'main loan' : lo.label.toLowerCase()}!`, 'good'); if (id !== 'main') S.xloans = L.xloans(S).filter(x => x !== lo); return amt; }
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
      if (S.cash >= pay) { S.cash -= pay; S.ledger.loan += pay; const interest = lo.balance * lo.rate / 1200; lo.balance = Math.max(0, lo.balance - (pay - interest)); lo.paid = (lo.paid || 0) + 1; if (lo.balance <= 0) { L.note(S, `${lo.label} paid off!`, 'good'); } }
      else { missed++; S.cash -= 250; S.ledger.fees += 250; }
    });
    S.xloans = L.xloans(S).filter(lo => lo.balance > 0);
    if (missed && S.loan) { S.loan.missed = (S.loan.missed || 0) + missed; S.loan.good = 0; L.mail(S, { cat: 'bank', from: 'The bank', subject: 'Missed loan payment', body: `You couldn't pay one of your loans this month. A ${L.fmt(S, 250)} fee was added. Three missed payments and the bank takes the building.` }); }
    const r = oldEnd.apply(this, arguments);
    if (S.loan && S.loan.missed >= 3 && !S.over) S.over = { reason: 'The bank seized your building after three missed loan payments.', day: S.day };
    return r;
  };
  L.netWorth = S => S.cash + (S.building ? L.buildingValue(S) : 0) - L.loanTotal(S);
})();
