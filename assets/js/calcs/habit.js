/* Giving up a habit: what stopping or cutting down saves over 1, 3, 6 and 12 months */
(function () {
  const { kit, habitSaving } = window.HMA; const { num, bind, out, m, T } = kit;
  const root = document.querySelector('[data-calc]');
  const blocks = [...root.querySelectorAll('[data-habit]')];
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const whole = (x) => m(x, { whole: true });
  const ticked = (b) => b.querySelector('input[type=checkbox]').checked;
  const nameOf = (b) => (b.dataset.habit === 'other' && root.querySelector('#other-name').value.trim()) || b.querySelector('.check strong').textContent;

  // PDF report: only the habits that are ticked
  root.reportInputs = () => blocks.filter(ticked).map((b) => {
    const v = (k) => root.querySelector(`#${b.dataset.habit}-${k}`).value;
    return [nameOf(b), `£${v('p')} each, ${v('n')} a week now, ${v('a')} from now on${Number(v('s')) > 0 ? `, £${v('s')} for what you'd have instead` : ''}`];
  });

  bind(root, () => {
    blocks.forEach((b) => { const on = ticked(b); b.classList.toggle('on', on); b.querySelector('[data-habit-body]').hidden = !on; });
    const on = blocks.filter(ticked);
    const items = on.map((b) => { const id = b.dataset.habit; return { price: num(root, id + '-p'), now: num(root, id + '-n'), after: num(root, id + '-a'), swap: num(root, id + '-s') }; });
    if (items.some((i) => Object.values(i).some((x) => x === null))) return false;
    const r = habitSaving(items);
    out(root, 'm1', whole(r.month)); out(root, 'm3', whole(r.quarter)); out(root, 'm6', whole(r.half)); out(root, 'm12', whole(r.year));

    const stopping = items.every((i) => i.after === 0);
    out(root, 'verdict', !on.length ? 'Tick a habit and we\'ll work out what it costs you.'
      : r.year >= 0.5 ? `${stopping ? (on.length > 1 ? 'Giving those up' : 'Giving that up') : 'Cutting down'} would save you about <span class="save">${whole(r.year)} a year</span>.`
      : r.year <= -0.5 ? `That would cost you about <span class="warn">${whole(-r.year)} a year more</span>. Check the number from now on, and the cost of what you'd have instead.`
      : 'That wouldn\'t change what you spend.');

    // Put the saving into something real: a typical home's energy at January to March prices
    const bill = T.next.typicalAnnual, months = r.year / (bill / 12);
    const n = Math.floor(months);
    out(root, 'covers', r.year < 0.5 ? 'Your saving will show here once there is one.'
      : months >= 12 ? `That's enough to cover a typical home's energy for a whole year (${whole(bill)}).`
      : n >= 1 ? `A year's saving would cover about <strong>${n === 1 ? 'a month' : n + ' months'}</strong> of a typical home's energy bills.`
      : `A year's saving would take about <strong>${whole(r.year)}</strong> off a typical home's ${whole(bill)} energy bill.`);

    const rows = on.map((b, i) => [nameOf(b), r.rows[i].year]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]);
    const max = rows[0] ? rows[0][1] : 1;
    out(root, 'bars', rows.length > 1 ? rows.map(([l, c], i) => `<li><span>${esc(l)}</span><span class="track" aria-hidden="true"><span class="fill${i === 0 ? ' top' : ''}" style="width:${c / max * 100}%"></span></span><span class="v">${whole(c)}/yr</span></li>`).join('') : '');

    const has = (id) => on.some((b) => b.dataset.habit === id);
    const care = [];
    if (has('drink')) care.push('If you drink heavily or every day, speak to your GP before you stop. Stopping suddenly can be harmful. <a href="https://www.nhs.uk/live-well/alcohol-advice/alcohol-support/" rel="noopener">NHS alcohol support</a>.');
    if (has('smoke')) care.push('The NHS has free help to quit, including an app. <a href="https://www.nhs.uk/better-health/quit-smoking/" rel="noopener">Get help to stop smoking</a>.');
    out(root, 'care', care.join('<br>'));
  });
})();
