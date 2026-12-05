/* TV and broadband: two-year cost of staying, switching at the end of the contract, or switching now */
(function () {
  const { kit, contractCost, ics } = window.HMA; const { num, bind, out, m, anyNull } = kit;
  const root = document.querySelector('[data-calc]');
  const H = 24;
  let endDate = null;
  function addMonths(n) { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + n); return d; }
  const monthName = (d) => d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  root.querySelector('[data-end-reminder]').addEventListener('click', () => {
    if (!endDate) return;
    const d = new Date(endDate); d.setMonth(d.getMonth() - 1);
    const iso = d < new Date() ? new Date(Date.now() + 864e5).toISOString().slice(0, 10) : d.toISOString().slice(0, 10);
    ics({ date: iso, title: 'TV and broadband contract ends next month', desc: 'Your TV and broadband contract ends next month. Ring your provider to haggle, or compare other deals, before the price goes up.', url: location.href.split('#')[0] });
  });
  bind(root, () => {
    const v = { now: num(root, 'now'), left: num(root, 'left'), rise: num(root, 'rise'), torise: num(root, 'torise'), after: num(root, 'after'), exit: num(root, 'exit'), bb: num(root, 'bb'), setup: num(root, 'setup'), s1: num(root, 's1'), s2: num(root, 's2'), s3: num(root, 's3') };
    if (anyNull(v)) return false;
    const left = Math.min(Math.round(v.left), H);
    const alt = v.bb + v.s1 + v.s2 + v.s3;
    const inContract = contractCost({ monthly: v.now, months: left, rise: v.rise, monthsToRise: v.torise }).total;
    const stay = inContract + v.after * (H - left);
    const atEnd = inContract + (left < H ? v.setup + alt * (H - left) : 0);
    const now = v.exit + v.setup + alt * H;
    endDate = addMonths(Math.round(v.left));
    const opts = [['Keep your package', stay], ...(left > 0 && left < H ? [[`Switch when it ends (${monthName(endDate)})`, atEnd]] : []), [left > 0 ? 'Switch now' : 'Switch now (your contract has ended)', now]];
    const best = opts.reduce((a, b) => (b[1] < a[1] ? b : a));
    const max = Math.max(...opts.map((o) => o[1])) || 1;
    out(root, 'bars', opts.map(([n, c]) => `<li><span>${n}</span><span class="track" aria-hidden="true"><span class="fill${n === best[0] ? ' best' : ''}" style="width:${c / max * 100}%"></span></span><span class="v">${m(c, { whole: true })}</span></li>`).join(''));
    const save = stay - best[1];
    out(root, 'verdict', best[0] === 'Keep your package' ? `On these figures, keeping your package is the cheapest option over the next two years.`
      : best[0] === 'Switch now' || best[0].startsWith('Switch now') ? `Switching now${v.exit ? `, even after the ${m(v.exit, { whole: true })} fee for leaving early,` : ''} would save you about <span class="save">${m(save, { whole: true })}</span> over the next two years. That's ${m(save / 24, { whole: true })} a month.`
      : `Switching when your contract ends in ${monthName(endDate)} would save you about <span class="save">${m(save, { whole: true })}</span> over the next two years. Set a reminder so you don't miss it.`);
    const endPrice = contractCost({ monthly: v.now, months: left, rise: v.rise, monthsToRise: v.torise }).endPrice;
    out(root, 'table', [['A month now', v.now, alt], [left > 0 ? 'A month just before your contract ends' : 'A month after a rise', left > 0 ? endPrice : v.now, alt], ['A month once your contract ends', v.after, alt]].map(([l, a, b]) => `<tr><td>${l}</td><td>${m(a)}</td><td>${m(b)}</td></tr>`).join(''));
    root.querySelector('[data-end-reminder]').hidden = !(v.left > 0);
  });
})();
