/* Low standing charge tariff against a normal one */
(function () {
  const { kit, standingChargeTradeOff } = window.HMA; const { num, bind, out, m } = kit;
  const root = document.querySelector('[data-calc]');
  const T = window.HMA_TARIFFS;
  const TYP = { electricity: 2500, gas: 9500 };
  const $ = (id) => root.querySelector('#' + id);
  const boxes = { kwh: $('kwh'), ss: $('ss'), su: $('su'), lu: $('lu') };
  // Starting figures follow the fuel, period and area until the person types their own
  const autoFor = () => {
    const fuel = $('fuel').value, per = $('per').value;
    const r = T.rateFor(per, T.area.region, T.area.pay)[fuel];
    const r2 = (n) => Math.round(n * 100) / 100;
    return { kwh: TYP[fuel], ss: r2(r.standing), su: r2(r.unit), lu: r2(r.unit + r.standing * 365 / TYP[fuel]) };
  };
  let auto = { kwh: boxes.kwh.defaultValue, ss: boxes.ss.defaultValue, su: boxes.su.defaultValue, lu: boxes.lu.defaultValue };
  const follow = () => {
    const next = autoFor();
    Object.keys(boxes).forEach((k) => { if (boxes[k].value === '' || Number(boxes[k].value) === Number(auto[k])) boxes[k].value = next[k]; });
    auto = next;
  };
  follow();
  root.addEventListener('change', (e) => { if (e.target.id === 'fuel' || e.target.id === 'per') { follow(); root.dispatchEvent(new Event('input')); } });
  root.addEventListener('input', (e) => { if (!e.target.closest || !e.target.closest('form')) follow(); });
  const fmt = (n) => Math.round(n).toLocaleString('en-GB');
  bind(root, () => {
    const v = { kwh: num(root, 'kwh'), ss: num(root, 'ss'), su: num(root, 'su'), ls: num(root, 'ls'), lu: num(root, 'lu') };
    if (Object.values(v).some((x) => x === null)) return false;
    const r = standingChargeTradeOff({ kwh: v.kwh, stdStanding: v.ss, stdUnit: v.su, lowStanding: v.ls, lowUnit: v.lu });
    const fuel = $('fuel').value === 'gas' ? 'gas' : 'electricity';
    out(root, 'rate-label', `${fuel === 'gas' ? 'Gas' : 'Electricity'}, ${fmt(v.kwh)} kWh a year`);
    out(root, 'std', m(r.std, { whole: true })); out(root, 'low', m(r.low, { whole: true }));
    root.querySelector('[data-box="a"]').classList.toggle('winner', r.std < r.low - 0.5);
    root.querySelector('[data-box="b"]').classList.toggle('winner', r.low < r.std - 0.5);
    const d = Math.abs(r.saving);
    out(root, 'verdict', d < 1 ? 'Both tariffs cost about the same for your use.'
      : r.saving > 0 ? `The low standing charge tariff would save you about <span class="save">${m(d, { whole: true })} a year</span>.`
      : `The low standing charge tariff would cost you about ${m(d, { whole: true })} a year more.`);
    let be;
    if (r.breakEven == null) be = v.lu <= v.su && v.ls <= v.ss ? 'The low standing charge tariff is cheaper on both counts, so it costs less whatever you use.' : 'The low standing charge tariff costs more on both counts, so it never works out cheaper.';
    else be = `<strong>They cost the same at about ${fmt(r.breakEven)} kWh a year.</strong> Use less than that and the low standing charge tariff is cheaper. Use more and your normal tariff is.`;
    out(root, 'be', be);
    out(root, 'note', `Standing charges alone: ${m(v.ss * 3.65, { whole: true })} a year on your normal tariff, ${m(v.ls * 3.65, { whole: true })} on the low one.`);
  });
})();
