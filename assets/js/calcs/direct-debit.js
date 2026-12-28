/* Energy Direct Debit check: a fair monthly payment from yearly use, prices and the account balance */
(function () {
  const { kit, directDebitCheck } = window.HMA; const { num, bind, out, m } = kit;
  const root = document.querySelector('[data-calc]');
  const T = window.HMA_TARIFFS;
  const $ = (id) => root.querySelector('#' + id);
  // Price boxes follow the area and payment method until someone types their own (a fixed deal)
  const MAP = { eu: ['electricity', 'unit'], es: ['electricity', 'standing'], gu: ['gas', 'unit'], gs: ['gas', 'standing'] };
  const own = new Set();
  Object.keys(MAP).forEach((k) => { const el = $(k); if (el.value !== el.defaultValue) own.add(k); el.addEventListener('input', () => own.add(k)); });
  const capBtn = root.querySelector('[data-cap-reset]');
  capBtn.addEventListener('click', () => { own.clear(); root.dispatchEvent(new Event('input')); window.HMA.say && window.HMA.say('Back to the price cap prices for your area.'); });
  (root.querySelector('form') || root).addEventListener('reset', () => own.clear());
  bind(root, () => {
    const noGas = $('nogas').checked;
    ['g', 'gu', 'gs'].forEach((id) => { $(id).disabled = noGas; });
    Object.keys(MAP).forEach((k) => { if (!own.has(k)) { const [f, p] = MAP[k]; $(k).value = T.next[f][p]; } });
    capBtn.hidden = own.size === 0;
    const v = { e: num(root, 'e'), dd: num(root, 'dd'), bal: num(root, 'bal'), eu: num(root, 'eu'), es: num(root, 'es') };
    const gv = noGas ? { g: 0, gu: 0, gs: 0 } : { g: num(root, 'g'), gu: num(root, 'gu'), gs: num(root, 'gs') };
    if (Object.values(v).some((x) => x === null) || Object.values(gv).some((x) => x === null)) return false;
    const balance = $('baltype').value === 'debit' ? -v.bal : v.bal;
    const r = directDebitCheck({ elecKwh: v.e, gasKwh: gv.g, hasGas: !noGas, monthly: v.dd, balance, prices: { electricity: { unit: v.eu, standing: v.es }, gas: { unit: gv.gu, standing: gv.gs } } });
    const w = (x) => m(x, { whole: true });
    const gap = Math.abs(r.diff);
    let verdict;
    if (gap < Math.max(5, r.fair * 0.05)) verdict = `Your Direct Debit looks about right. A fair payment is about <span class="save">${w(r.fair)} a month</span>, and you pay ${w(r.monthly)}.`;
    else if (r.diff > 0) verdict = `You're paying about <span class="save">${w(gap)} a month more</span> than you need to. A fair payment is about ${w(r.fair)} a month.`;
    else verdict = `You're paying about <span class="warn">${w(gap)} a month too little</span>. A fair payment is about ${w(r.fair)} a month, so you'd build up debt.`;
    out(root, 'verdict', verdict);
    out(root, 'now', w(r.monthly)); out(root, 'fair', w(r.fair));
    const end = r.yearEnd;
    const rows = [
      ['Your energy for a year', w(r.annual)],
      [balance >= 0 ? 'Less your credit' : 'Plus what you owe', (balance >= 0 ? '−' : '') + w(Math.abs(balance))],
      ['Fair payment a month', w(r.fair), true],
      ['After 12 more months at what you pay now', Math.abs(end) < 1 ? 'about £0' : end > 0 ? w(end) + ' in credit' : w(-end) + ' in debt']
    ];
    out(root, 'table', rows.map(([l, x, t]) => `<tr${t ? ' class="total-row"' : ''}><td>${l}</td><td>${x}</td></tr>`).join(''));
    const notes = [];
    if (r.diff > 0 && end > 100) notes.push(`If you're well into credit, you can ask your supplier to lower your payment or refund some of it. Keeping a small buffer for the winter months can still make sense.`);
    if (r.diff < 0 && gap >= 5) notes.push('Raising your payment now spreads the cost and avoids a bigger catch-up later.');
    if (own.size) notes.push('Using your own prices.');
    out(root, 'note', notes.join(' '));
    out(root, 'rate-label', own.size ? 'Your prices' : `Price cap ${T.next.shortLabel}, ${T.areaLabel()}`);
  });
})();
