/* Is a new boiler worth it? */
(function () {
  const { kit, boilerSaving } = window.HMA; const { num, rate, bind, out, m, anyNull } = kit;
  const root = document.querySelector('[data-calc]');
  const money = (x) => m(x, { whole: true });
  const fmt = (n) => Math.round(n).toLocaleString('en-GB');
  const hp = document.querySelector('a[href*="is-a-heat-pump-worth-it"]');
  const hpLink = hp ? hp.getAttribute('href') : '../is-a-heat-pump-worth-it/';
  bind(root, () => {
    const v = { p: rate(root, 'rate'), g: num(root, 'g'), neweff: num(root, 'neweff'), cost: num(root, 'cost'), repairs: num(root, 'repairs') };
    if (anyNull(v)) return false;
    if (v.neweff < 50 || v.neweff > 100) return 'Put the new boiler\'s efficiency in as a percentage, for example 92.';
    const old = Number(root.querySelector('#old').value);
    const broken = root.querySelector('#broken').checked;
    const r = boilerSaving({ gasKwh: v.g, oldEffPct: old, newEffPct: v.neweff, gasPence: v.p });
    const yearly = r.saving + v.repairs;
    out(root, 'rate-label', `Gas at ${v.p}p/kWh`);
    out(root, 'save', money(r.saving));
    const years = yearly > 0 ? v.cost / yearly : null;
    out(root, 'payback', broken ? '–' : years == null ? 'Never' : years > 40 ? 'Over 40 years' : `${Math.round(years * 10) / 10} years`);
    out(root, 'table', [['Gas used a year', `${fmt(v.g)} kWh`, `${fmt(r.newKwh)} kWh`], ['Gas cost a year', money(v.g * v.p / 100), money(r.newKwh * v.p / 100)], ['Repairs a year', money(v.repairs), money(0)]].map(([l, a, b]) => `<tr><td>${l}</td><td>${a}</td><td>${b}</td></tr>`).join(''));
    let verdict;
    if (broken) verdict = `A new boiler would cost about ${money(r.newKwh * v.p / 100)} a year in gas. As you're replacing it anyway, the real question is <a href="${hpLink}">whether a heat pump would be better</a>.`;
    else if (r.saving <= 0 && v.repairs <= 0) verdict = 'Your boiler is already as efficient as a new one, so replacing it wouldn\'t save anything.';
    else if (years <= 7) verdict = `Worth considering. A new boiler would save about <span class="save">${money(yearly)} a year</span> and pay for itself in about ${Math.round(years)} years.`;
    else verdict = `On savings alone, a new boiler would take about ${years > 40 ? 'over 40' : Math.round(years)} years to pay for itself. It's usually better to replace it when it fails.`;
    out(root, 'verdict', verdict);
    out(root, 'note', r.kwhSaved > 0 ? `That's ${Math.round(r.kwhSaved / v.g * 100)}% less gas for the same warmth.` : '');
  });
})();
