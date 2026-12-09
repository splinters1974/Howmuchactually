/* Economy 7 vs single rate */
(function () {
  const { kit, economy7 } = window.HMA; const { num, rate, bind, out, m } = kit;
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
  bind(root, () => {
    const single = rate(root, 'rate');
    const v = { kwh: num(root, 'kwh'), night: num(root, 'night'), ss: num(root, 'ss') };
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
    out(root, 'be', be === null ? 'Check your prices: the night rate should be lower than the day rate.' : be <= 0 ? 'With these prices, Economy 7 comes out cheaper however little you use at night.' : be >= 1 ? "With these prices, Economy 7 can't beat a normal tariff, even if you used everything at night." : `Economy 7 pays once more than ${Math.ceil(be * 100)}% of your electricity is used at night. You're using ${v.night}% at night now.`);
  });
})();
