/* Are solar panels worth it, and is a battery? */
(function () {
  const { kit, SOLAR, solarPlan, solarYield, batteryPrice, paybackYears } = window.HMA; const { num, rate, bind, out, m } = kit;
  const root = document.querySelector('[data-calc]');
  const $ = (id) => root.querySelector('#' + id);
  const show = (q, on) => root.querySelectorAll(q).forEach((el) => { el.hidden = !on; });
  const w = (x) => m(x, { whole: true });
  // Start from the region saved in My home: [NW, NE, Yorks, N Scot, Southern, S Scot, Merseyside & N Wales, London, SE, Eastern, E Mids, W Mids, SW, S Wales]
  const ZONE = [800, 800, 800, 750, 950, 750, 850, 950, 950, 950, 850, 850, 950, 850];
  if (!kit.shared) { const r = kit.T.area.region, z = r === 'ni' ? 800 : ZONE[Number(r)]; if (r !== 'gb' && z) $('region').value = String(z); }
  else { if ($('use').value !== $('use').defaultValue) $('level').value = 'own'; if (Number($('kwp').value) !== SOLAR.kwp && $('panels').value === '10') $('panels').value = 'own'; } // links shared before the form changed
  // Until someone types their own price, the cost follows the size
  const follow = (size, cost, price) => $(size).addEventListener('change', (e) => { const k = Number(e.target.value); if (k > 0 && !$(cost).dataset.own) $(cost).value = price(k); });
  ['cost', 'bcost'].forEach((id) => $(id).addEventListener('input', () => { $(id).dataset.own = '1'; }));
  follow('kwp', 'cost', (k) => Math.round(SOLAR.cost / SOLAR.kwp * k / 50) * 50); follow('bkwh', 'bcost', batteryPrice);
  // The roof questions set the yield until someone types the figure from their quote
  const roof = () => ({ region: $('region').value, facing: $('facing').value || 'se', shade: $('shade').value });
  const setYield = () => { if (!$('yield').dataset.own) $('yield').value = solarYield(roof()); };
  $('yield').addEventListener('input', () => { $('yield').dataset.own = '1'; });
  ['region', 'facing', 'shade'].forEach((id) => $(id).addEventListener('change', () => { delete $('yield').dataset.own; setYield(); }));
  if (!kit.shared) setYield();
  $('panels').addEventListener('change', (e) => { if (e.target.value === 'own') { $('kwp').closest('details').open = true; return; } $('kwp').value = Math.round(Number(e.target.value) * SOLAR.panelWatts / 100) / 10; $('kwp').dispatchEvent(new Event('change', { bubbles: true })); });
  $('kwp').addEventListener('input', () => { $('panels').value = 'own'; });
  $('level').addEventListener('change', (e) => { if (e.target.value !== 'own') $('use').value = $('use').defaultValue; });
  const yrs = (x) => (x === null || x > 99 ? 'Never' : `${Math.round(x)} years`);
  const about = (x) => (x === null || x > 99 ? 'never' : `about ${Math.round(x)} years`);
  bind(root, () => {
    const plan = $('plan').value, own = $('level').value === 'own', add = plan === 'add', batt = plan !== 'panels';
    show('[data-own]', own); show('[data-add]', add); show('[data-panels]', !add); show('[data-batt]', batt);
    const v = { p: rate(root, 'rate'), use: own ? num(root, 'use') : Number($('level').value), kwp: num(root, 'kwp'), y: num(root, 'yield'), exp: num(root, 'exp') };
    if (!add) v.cost = num(root, 'cost');
    if (batt) { v.kwh = num(root, 'bkwh'); v.bcost = num(root, 'bcost'); v.pexp = num(root, 'pexp'); }
    if (Object.values(v).some((x) => x === null)) { if (v.use !== null) $('kwp').closest('details').open = true; return false; }
    const sums = (batteryKwh) => solarPlan({ kwp: v.kwp, yieldPerKwp: v.y, useKwh: v.use, home: $('home').value, importPence: v.p, exportPence: v.exp, batteryKwh, peakExportPence: batt ? v.pexp : 0 });
    const r = sums(batt ? v.kwh : 0);
    const pp = add ? null : paybackYears({ upfront: v.cost, annualSaving: r.panels.total });
    const pb = batt ? paybackYears({ upfront: v.bcost, annualSaving: r.extra }) : null;
    const ps = batt ? paybackYears({ upfront: v.bcost, annualSaving: r.smartExtra }) : null;
    const [lo, hi] = SOLAR.batteryLife, never = (x) => x === null || x > 99;
    const n = (x) => Math.round(x), best = never(pb) ? ps : never(ps) ? pb : Math.min(pb, ps);
    const [y, where] = never(best) ? [] : never(pb) ? [ps, 'on a solar tariff, and never would on a normal one'] : never(ps) ? [pb, 'on a normal tariff, and never would on a solar one'] : n(pb) === n(ps) ? [pb, 'on either kind of tariff'] : [ps, `on a solar tariff, or ${n(pb)} on a normal one`];
    const verdictB = !batt ? '' : never(best) ? 'The battery wouldn\'t pay for itself.'
      : n(best) <= lo ? `<span class="save">The battery should pay for itself</span>, taking about ${n(y)} years ${where}. Most last ${lo} to ${hi}.`
      : `The battery would take about ${n(y)} years to pay for itself ${where}. Most only last ${lo} to ${hi}, so it's ${n(best) <= hi ? 'borderline' : n(best) <= 15 ? 'close, but not quite worth it on savings alone' : 'not worth it on savings alone'}.`;
    const verdictP = pp === null || pp > 99 ? 'The panels wouldn\'t pay for themselves at that price.' : pp > SOLAR.panelLife ? `The panels would take ${about(pp)} to pay for themselves, which is longer than you can count on them lasting.` : `<span class="save">The panels should pay for themselves</span> in ${about(pp)}, and last 25 or more.`;
    out(root, 'verdict', plan === 'panels' ? verdictP : add ? verdictB : `${verdictP} ${verdictB}`);
    out(root, 'rate-label', `Buying at ${v.p}p, selling at ${v.exp}p`);
    const kwh = (x) => Math.round(x).toLocaleString('en-GB') + ' kWh', P = r.panels, B = r.battery;
    out(root, 'la', { panels: 'Panels pay back in', both: 'Panels pay back in', add: 'Battery adds a year' }[plan]);
    out(root, 'a', add ? (w(r.extra) === w(r.smartExtra) ? w(r.extra) : `${w(Math.min(r.extra, r.smartExtra))} to ${w(Math.max(r.extra, r.smartExtra))}`) : yrs(pp)); out(root, 'b', yrs(pb)); out(root, 'c', yrs(ps));
    const heads = { panels: ['Panels', ''], both: ['Panels', '+ Battery'], add: ['Now', '+ Battery'] }[plan];
    out(root, 'ha', heads[0]); out(root, 'hb', heads[1]);
    root.querySelector('[data-out="hb"]').hidden = !batt;
    const rows = [['Power you make', kwh(r.gen), kwh(r.gen)], ['Power you use yourself', kwh(P.self), kwh(B.self)], ['Off your bill', w(P.saving), w(B.saving)], ['Earned from spare power', w(P.income), w(B.income)], ['Better off a year', w(P.total), w(B.total)]];
    if (plan === 'both') rows.push(['Cost', w(v.cost), w(v.cost + v.bcost)]); else rows.push(['Cost', add ? '–' : w(v.cost), batt ? w(v.bcost) : '']);
    out(root, 'table', rows.map(([l, a, b]) => `<tr${l === 'Better off a year' ? ' class="total-row"' : ''}><td>${l}</td><td>${a}</td>${batt ? `<td>${b}</td>` : ''}</tr>`).join(''));
    const note = [], roofNote = [], price = [];
    if (batt) {
      note.push(r.extra >= 0.5 ? `The table shows a normal tariff, where the battery adds about ${w(r.extra)} a year.` : 'On a normal tariff at these prices, you\'d do better selling your spare power than storing it.');
      if (r.smartExtra >= 0.5) note.push(`On a solar and battery tariff, where you charge cheaply overnight and sell in the evening, it would add about ${w(r.smartExtra)}.`);
      if (n(best) > hi && v.kwh <= 6) { const big = paybackYears({ upfront: batteryPrice(10), annualSaving: sums(10).smartExtra }); if (!never(big) && n(big) < n(best)) note.push(`A 10kWh battery at about ${w(batteryPrice(10))} would do better there, taking about ${n(big)} years.`); }
      const top = Math.max(r.extra, r.smartExtra) * lo;
      if (best > lo && top >= 50) note.push(`To pay back within ${lo} years, your battery would need to cost about ${w(Math.floor(top / 50) * 50)} or less.`);
    }
    const best100 = solarYield({ region: $('region').value, facing: 's', shade: 'none' }), lost = Math.round((1 - v.y / best100) * 100);
    if (lost >= 10 && !$('yield').dataset.own) roofNote.push(`Your roof makes about ${lost}% less than one facing south with no shade.`);
    if (!add && pp !== null && pp <= 99) {
      const at = (f) => Math.round(pp * f);
      price.push(`The price matters most: a quote 20% lower would pay back in about ${at(0.8)} years, and one 20% higher in about ${at(1.2)}.`);
      const after = P.total * SOLAR.panelLife - v.cost;
      if (after > 0) price.push(`Over ${SOLAR.panelLife} years the panels could leave you about ${w(Math.round(after / 100) * 100)} better off at today's prices, before repairs and the new inverter you'd probably need along the way.`);
    }
    if (!add) price.push('These are typical prices unless you\'ve put in your own quote.');
    if (r.gen > 6000 || v.use > 6000) price.push('Your figures are bigger than the published ones we work from, so treat this as rough.');
    out(root, 'note', [roofNote, price, note].filter((x) => x.length).map((x) => `<p class="result-note">${x.join(' ')}</p>`).join(''));
    return true;
  });
})();
