/* Household Energy Payment: who gets the £100, and how */
(function () {
  const { kit, energyPayment, ENERGY_PAYMENT: P } = window.HMA; const { bind, out } = kit;
  const root = document.querySelector('[data-calc]');
  const $ = (id) => root.querySelector('#' + id);
  bind(root, () => {
    const pay = $('pay').value;
    const r = energyPayment({ nation: $('nation').value, band: $('band').value, home: $('home').value, hmo: $('hmo').checked, dd: pay === 'dd' });
    let verdict, amount = '£0', how = '–', rows = [], note = '';
    if (r.result === 'yes') {
      amount = '£100';
      if (r.how === 'auto') { how = 'Automatic'; verdict = `<span class="save">Yes, you should get £100.</span> As you pay by Direct Debit, your council should pay it straight into your bank account. You don't need to do anything.`; }
      else { how = pay === 'none' ? 'Council will write' : 'Send bank details'; verdict = `<span class="save">Yes, you should get £100.</span> Your council will write to you asking for your bank details. Send them by ${P.bankBy} to be paid into your account.`; }
      rows = [[P.date, 'Payments start. Your home must be your main home on this date'], ['January 2027', 'Your council writes to tell you how you\u2019ll be paid'], r.how === 'auto' ? ['31 March 2027', 'Most payments should be made by now'] : [P.bankBy, 'Send your bank details by now, or it goes on your council tax account as a credit'], [P.closes, 'The scheme closes']];
      note = 'It shows on your bank statement as GOV ENERGY PAYMENT. It isn\u2019t taxable and doesn\u2019t affect benefits.';
    } else if (r.result === 'fund') {
      how = 'Ask your council';
      verdict = r.reason === 'hmo'
        ? "Not automatically. When your landlord pays the council tax on a shared house, nobody there gets the main payment. Your council's hardship fund may be able to help."
        : `Not automatically, because only bands A to D get the main payment. If you're struggling with energy bills, your council's share of a £100 million hardship fund may help.`;
      rows = [[P.fundBy, 'Councils publish who their hardship fund is for'], [P.closes, 'Last date councils can pay from the fund']];
      note = 'Getting your band lowered now won\u2019t make you eligible: it\u2019s your band on 4 January 2027 that counts.';
    } else if (r.result === 'devolved') {
      how = 'Not yet known';
      verdict = `The £100 payment is for England. The ${r.reason === 'wales' ? 'Welsh' : 'Scottish'} Government has said it will provide something similar, with details to come in its budget.`;
    } else {
      verdict = r.reason === 'ni' ? 'The £100 payment is for England. It doesn\u2019t cover Northern Ireland.' : 'No. Only your main home counts. If you live in another home in bands A to D in England, you get it there instead.';
    }
    out(root, 'verdict', verdict); out(root, 'amount', amount); out(root, 'how', how);
    out(root, 'table', rows.map(([d, t]) => `<tr><td>${d}</td><td style="text-align:left">${t}</td></tr>`).join(''));
    out(root, 'note', note);
    return true;
  });
})();
