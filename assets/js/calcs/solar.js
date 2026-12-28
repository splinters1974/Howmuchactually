/* Are solar panels worth it, and is a battery? */
(function () {
  const { kit, SOLAR, solarPlan, paybackYears } = window.HMA; const { num, rate, bind, out, m } = kit;
  const root = document.querySelector('[data-calc]');
  const $ = (id) => root.querySelector('#' + id);
  const show = (q, on) => root.querySelectorAll(q).forEach((el) => { el.hidden = !on; });
  const w = (x) => m(x, { whole: true });
  // Start from the region saved in My home: [NW, NE, Yorks, N Scot, Southern, S Scot, Merseyside & N Wales, London, SE, Eastern, E Mids, W Mids, SW, S Wales]
  const ZONE = [800, 800, 800, 750, 950, 750, 850, 950, 950, 950, 850, 850, 950, 850];
  if (!kit.shared) { const r = kit.T.area.region, z = r === 'ni' ? 800 : ZONE[Number(r)]; if (r !== 'gb' && z) { $('region').value = String(z); $('yield').value = z; } }
  else if ($('use').value !== $('use').defaultValue) $('level').value = 'own'; // links shared before the form was simplified
  // Until someone types their own price, the cost follows the size
  const follow = (size, cost, per, step) => $(size).addEventListener('change', (e) => { const k = Number(e.target.value); if (k > 0 && !$(cost).dataset.own) $(cost).value = Math.round(per * k / step) * step; });
  ['cost', 'bcost'].forEach((id) => $(id).addEventListener('input', () => { $(id).dataset.own = '1'; }));
  follow('kwp', 'cost', SOLAR.cost / SOLAR.kwp, 50); follow('bkwh', 'bcost', SOLAR.batteryCost / SOLAR.batteryKwh, 100);
  $('region').addEventListener('change', (e) => { $('yield').value = e.target.value; });
  $('level').addEventListener('change', (e) => { if (e.target.value !== 'own') $('use').value = $('use').defaultValue; });
  const yrs = (x) => (x === null || x > 99 ? 'Never' : `${Math.round(x)} years`);
  const about = (x) => (x === null || x > 99 ? 'never' : `about ${Math.round(x)} years`);
  bind(root, () => {
    const plan = $('plan').value, own = $('level').value === 'own', add = plan === 'add', batt = plan !== 'panels';
    show('[data-own]', own); show('[data-add]', add); show('[data-panels]', !add); show('[data-batt]', batt);
    const v = { p: rate(root, 'rate'), use: own ? num(root, 'use') : Number($('level').value), kwp: num(root, 'kwp'), y: num(root, 'yield'), exp: num(root, 'exp') };
    if (!add) v.cost = num(root, 'cost');
    if (batt) { v.kwh = num(root, 'bkwh'); v.bcost = num(root, 'bcost'); v.night = num(root, 'night'); }
    if (Object.values(v).some((x) => x === null)) { if (v.use !== null) $('kwp').closest('details').open = true; return false; }
    const r = solarPlan({ kwp: v.kwp, yieldPerKwp: v.y, useKwh: v.use, home: $('home').value, importPence: v.p, exportPence: v.exp, batteryKwh: batt ? v.kwh : 0, nightPence: batt ? v.night : null });
    const pp = add ? null : paybackYears({ upfront: v.cost, annualSaving: r.panels.total });
    const pb = batt ? paybackYears({ upfront: v.bcost, annualSaving: r.extra }) : null;
    const pn = batt ? paybackYears({ upfront: v.bcost, annualSaving: r.extra + r.nightSaving }) : null;
    const [lo, hi] = SOLAR.batteryLife;
    // Is a battery worth it on savings alone?
    const judge = (x) => (x !== null && x <= lo ? 'yes' : x !== null && x <= hi ? 'maybe' : 'no');
    const verdictB = { yes: `<span class="save">The battery should pay for itself</span> in ${about(pb)}. Most last ${lo} to ${hi}.`, maybe: `The battery is borderline. It would take ${about(pb)} to pay for itself, and most last ${lo} to ${hi}.`, no: `${pb === null || pb > 99 ? 'The battery wouldn\'t pay for itself.' : `The battery would take ${about(pb)} to pay for itself, and most only last ${lo} to ${hi}. So it's not worth it on savings alone.`}` }[judge(pb)];
    const verdictP = pp === null || pp > 99 ? 'The panels wouldn\'t pay for themselves at that price.' : pp > SOLAR.panelLife ? `The panels would take ${about(pp)} to pay for themselves, which is longer than you can count on them lasting.` : `<span class="save">The panels should pay for themselves</span> in ${about(pp)}, and last 25 or more.`;
    out(root, 'verdict', plan === 'panels' ? verdictP : add ? verdictB : `${verdictP} ${verdictB}`);
    out(root, 'rate-label', `Buying at ${v.p}p, selling at ${v.exp}p`);
    const kwh = (x) => Math.round(x).toLocaleString('en-GB') + ' kWh', P = r.panels, B = r.battery;
    const label = { panels: ['Saved and earned a year', 'Panels pay back in'], both: ['Panels pay back in', 'Battery pays back in'], add: ['Battery adds a year', 'Battery pays back in'] }[plan];
    const vals = { panels: [w(P.total), yrs(pp)], both: [yrs(pp), yrs(pb)], add: [w(r.extra), yrs(pb)] }[plan];
    out(root, 'la', label[0]); out(root, 'lb', label[1]); out(root, 'a', vals[0]); out(root, 'b', vals[1]);
    const heads = { panels: ['Panels', ''], both: ['Panels', '+ Battery'], add: ['Now', '+ Battery'] }[plan];
    out(root, 'ha', heads[0]); out(root, 'hb', heads[1]);
    root.querySelector('[data-out="hb"]').hidden = !batt;
    const rows = [['Power you make', kwh(r.gen), kwh(r.gen)], ['Power you use yourself', kwh(P.self), kwh(B.self)], ['Off your bill', w(P.saving), w(B.saving)], ['Earned from spare power', w(P.income), w(B.income)], ['Better off a year', w(P.total), w(B.total)]];
    if (plan === 'both') rows.push(['Cost', w(v.cost), w(v.cost + v.bcost)]); else rows.push(['Cost', add ? '–' : w(v.cost), batt ? w(v.bcost) : '']);
    out(root, 'table', rows.map(([l, a, b]) => `<tr${l === 'Better off a year' ? ' class="total-row"' : ''}><td>${l}</td><td>${a}</td>${batt ? `<td>${b}</td>` : ''}</tr>`).join(''));
    const note = [];
    if (batt) {
      note.push(r.extra >= 0.5 ? `The battery adds about ${w(r.extra)} a year, for ${w(v.bcost)}.` : 'At these prices you\'d do better selling your spare power than storing it.');
      if (r.nightSaving >= 1 && r.extra + r.nightSaving >= 1) {
        const jn = judge(pn);
        note.push(`If you could also fill it overnight at ${v.night}p, that would be about ${w(r.extra + r.nightSaving)} a year and ${pn > 99 ? 'it still wouldn\'t pay for itself' : `it would take ${about(pn)} to pay for itself`}${jn === 'yes' && judge(pb) !== 'yes' ? ', which would make it worth it' : ''}.`);
      }
      if (judge(pb) === 'no' && r.extra * lo >= 50) note.push(`To pay back within ${lo} years without that, the battery would need to cost about ${w(Math.floor(r.extra * lo / 50) * 50)} or less.`);
    }
    if (!add) note.push('These are typical prices unless you\'ve put in your own quote.');
    if (r.gen > 6000 || v.use > 6000) note.push('Your figures are bigger than the published ones we work from, so treat this as rough.');
    out(root, 'note', note.join(' '));
    return true;
  });
})();
