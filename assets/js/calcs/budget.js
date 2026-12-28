/* Budget planner: in, out and what's left each month */
(function () {
  const { kit, budget, PER_MONTH, directDebitCheck } = window.HMA; const { num, bind, out, m, home, shared, T } = kit;
  const root = document.querySelector('[data-calc]');
  const rows = [...root.querySelectorAll('[data-bud]')];
  const energy = root.querySelector('#bd-energy');
  // Gas and electricity: from the saved home if there is one (and no shared link), at its own prices or the price cap for its area
  if (home && !shared && energy && energy.value === energy.defaultValue) {
    const kw = home.kwh || {};
    if (kw.e) {
      const cap = T.rateFor('next', home.region || 'gb', home.pay || 'dd');
      const own = home.tariff === 'fixed' && home.own ? home.own : null;
      const prices = { electricity: { unit: (own && own.eUnit) || cap.electricity.unit, standing: (own && own.eSc) || cap.electricity.standing }, gas: { unit: (own && own.gUnit) || cap.gas.unit, standing: (own && own.gSc) || cap.gas.standing } };
      const hasGas = home.gas !== false && !!kw.g;
      energy.value = Math.round(directDebitCheck({ elecKwh: kw.e, gasKwh: hasGas ? kw.g : 0, hasGas, prices, monthly: 0 }).fair);
    }
  }
  const NAMES = {}; root.querySelectorAll('fieldset[data-group]').forEach((fs) => { NAMES[fs.dataset.group] = fs.querySelector('legend').textContent; });
  bind(root, () => {
    const income = [], spend = []; let bad = false;
    rows.forEach((r) => {
      const id = r.dataset.bud, v = num(root, id), per = root.querySelector('#' + id + '-per').value;
      if (v === null) { bad = true; return; }
      const fs = r.closest('fieldset'); const label = r.querySelector('label').textContent;
      if (id.startsWith('in-')) income.push({ amount: v, per }); else spend.push({ id, label, group: fs.dataset.group, amount: v, per });
    });
    if (bad) return false;
    const b = budget({ income, spend });
    const w = (x) => m(x, { whole: true });
    out(root, 'in', w(b.income)); out(root, 'out', w(b.spend));
    let verdict;
    if (b.income === 0 && b.spend < 1) verdict = 'Put in what comes in and what goes out to see your budget.';
    else if (b.income === 0) verdict = `You spend about <span class="warn">${w(b.spend)} a month</span>. Add what comes in to see what's left.`;
    else if (b.left >= 0.5) verdict = `You have about <span class="save">${w(b.left)} a month</span> left over, or ${w(b.left * 12)} a year.`;
    else if (b.left > -0.5) verdict = 'What comes in and what goes out are about the same, with nothing to spare.';
    else verdict = `You spend about <span class="warn">${w(-b.left)} a month more</span> than comes in, or ${w(-b.left * 12)} a year.`;
    out(root, 'verdict', verdict);
    const pct = (x) => b.spend > 0 ? Math.round(x / b.spend * 100) + '%' : '–';
    const tr = Object.entries(NAMES).map(([g, n]) => [n, b.groups[g] || 0]).filter(([, v]) => v > 0).sort((a, c) => c[1] - a[1]);
    out(root, 'table', tr.map(([n, v]) => `<tr><td>${n}</td><td>${w(v)}</td><td>${pct(v)}</td></tr>`).join('') + (b.spend > 0 ? `<tr class="total-row"><td>Total out</td><td>${w(b.spend)}</td><td>100%</td></tr>` : ''));
    const notes = [];
    if (b.top.length) notes.push(`Your biggest costs: ${b.top.map((x) => `${x.label.toLowerCase()} (${w(x.monthly)} a month)`).join(', ')}.`);
    const yearly = spend.filter((x) => x.amount > 0 && (x.per === 'year' || x.per === 'quarter'));
    if (yearly.length) notes.push(`Set aside about ${w(yearly.reduce((s, x) => s + x.amount * PER_MONTH[x.per], 0))} a month for the bills you pay yearly or quarterly.`);
    if (b.income > 0 && b.left < -0.5) notes.push('If you\'re borrowing to get by, free debt advice can help: see the links below.');
    out(root, 'note', notes.join(' '));
  });
})();
