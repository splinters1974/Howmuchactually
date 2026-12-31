/* Economy 7 vs single rate */
(function () {
  const { kit, economy7, overnightUse } = window.HMA; const { num, rate, bind, out, m } = kit;
  const root = document.querySelector('[data-calc]');
  // Starting prices follow the area and the period chosen, until the person types their own
  const T = window.HMA_TARIFFS;
  const boxes = { day: root.querySelector('#day'), night: root.querySelector('#nt'), standing: root.querySelector('#e7s'), single: root.querySelector('#ss') };
  const autoFor = () => { const per = (root.querySelector('input[name="rate"]:checked') || {}).value === 'next' ? 'next' : 'current'; return { ...T.e7For(per), single: T[per].electricity.standing }; };
  let auto = { day: boxes.day.defaultValue, night: boxes.night.defaultValue, standing: boxes.standing.defaultValue, single: boxes.single.defaultValue };
  const follow = () => {
    const next = autoFor();
    Object.keys(boxes).forEach((k) => { if (boxes[k].value === '' || Number(boxes[k].value) === Number(auto[k])) boxes[k].value = next[k]; });
    auto = next;
  };
  follow();
  root.addEventListener('change', (e) => { if (e.target.name === 'rate') { follow(); root.dispatchEvent(new Event('input')); } });
  root.addEventListener('input', (e) => { if (!e.target.closest || !e.target.closest('form')) follow(); });
  // Three ways to say how much is used at night: a percentage, the units on a bill, or ticking what runs overnight
  const nightUse = () => {
    const how = root.querySelector('input[name="how"]:checked').value;
    root.querySelectorAll('[data-how]').forEach((el) => { el.hidden = el.dataset.how !== how; });
    const line = (kwh, pct, end) => out(root, 'night-is', `That's about ${Math.round(kwh).toLocaleString('en-GB')} kWh a year, with ${Math.round(pct)}% of it at night.${end || ''}`);
    if (how === 'bill') {
      const d = num(root, 'u-day'), n = num(root, 'u-night'), times = Number(root.querySelector('#u-for').value);
      if (d === null || n === null || d + n === 0) { out(root, 'night-is', ''); return d === null || n === null ? null : 'Put in the day and night units from your bill.'; }
      line((d + n) * times, n / (d + n) * 100); return { kwh: (d + n) * times, night: n / (d + n) * 100 };
    }
    if (how === 'est') {
      const on = (id) => root.querySelector('#' + id).checked, g = overnightUse({ storage: on('o-storage'), water: on('o-water'), car: on('o-car') });
      line(g.kwh, g.share * 100, ' This is a rough guess, so check it against a bill before you change tariff.'); return { kwh: g.kwh, night: g.share * 100 };
    }
    out(root, 'night-is', '');
    const kwh = num(root, 'kwh'), night = num(root, 'night');
    return kwh === null || night === null ? null : { kwh, night };
  };
  bind(root, () => {
    const single = rate(root, 'rate'), use = nightUse();
    if (typeof use === 'string') return use;
    if (use === null) return false;
    const v = { ...use, ss: num(root, 'ss') };
    if (single === null || Object.values(v).some((x) => x === null)) return false;
    const filled = ['day', 'nt', 'e7s'].every((id) => root.querySelector('#' + id).value !== '');
    if (!filled) { out(root, 'verdict', 'Enter the day rate, night rate and standing charge from your Economy 7 bill.'); out(root, 'single', m(((v.kwh * single) + 365 * v.ss) / 100, { whole: true })); out(root, 'e7', '–'); out(root, 'be', '–'); return true; }
    const day = num(root, 'day'), nt = num(root, 'nt'), e7s = num(root, 'e7s');
    if ([day, nt, e7s].includes(null)) return false;
    const r = economy7({ kwh: v.kwh, nightShare: Math.min(v.night, 100) / 100, single, singleStanding: v.ss, day, night: nt, e7Standing: e7s });
    out(root, 'single', m(r.single, { whole: true })); out(root, 'e7', m(r.e7, { whole: true }));
    root.querySelector('[data-box="a"]').classList.toggle('winner', r.single < r.e7);
    root.querySelector('[data-box="b"]').classList.toggle('winner', r.e7 < r.single);
    const d = Math.abs(r.single - r.e7);
    out(root, 'verdict', r.e7 < r.single ? `Economy 7 saves you about <span class="save">${m(d, { whole: true })} a year</span>.` : `A normal single-rate tariff would save you about <span class="save">${m(d, { whole: true })} a year</span>.`);
    const be = r.breakEven;
    out(root, 'be', be === null ? 'Check your prices: the night rate should be lower than the day rate.' : be <= 0 ? 'With these prices, Economy 7 comes out cheaper however little you use at night.' : be >= 1 ? "With these prices, Economy 7 can't beat a normal tariff, even if you used everything at night." : `Economy 7 pays once more than ${Math.ceil(be * 100)}% of your electricity is used at night. You're using ${Math.round(v.night)}% at night now.`);
  });
})();
