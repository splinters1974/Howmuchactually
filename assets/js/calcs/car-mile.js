/* What does my car cost a mile? */
(function () {
  const { kit, carCostPerMile } = window.HMA; const { num, bind, out, m, anyNull } = kit;
  const root = document.querySelector('[data-calc]');
  const ppk = root.querySelector('#ppk');
  if (!kit.shared && ppk.value === ppk.defaultValue) ppk.value = kit.T[kit.T.active].electricity.unit;
  const pence = (x) => (x * 100 < 99.5 ? Math.round(x * 100) + 'p' : m(x));
  bind(root, () => {
    const ftype = root.querySelector('#ftype').value, electric = ftype === 'e';
    root.querySelectorAll('[data-show]').forEach((el) => { el.hidden = !el.dataset.show.split(' ').includes(ftype); });
    const v = { miles: num(root, 'miles'), ins: num(root, 'ins'), tax: num(root, 'tax'), serv: num(root, 'serv'), rep: num(root, 'rep'), fin: num(root, 'fin'), oth: num(root, 'oth'), price: num(root, 'price'), worth: num(root, 'worth'), years: num(root, 'years') };
    const f = electric ? { mpk: num(root, 'mpk'), ppk: num(root, 'ppk') } : { mpg: num(root, 'mpg'), ppl: num(root, 'ppl') };
    if (anyNull(v) || anyNull(f)) return false;
    if (v.miles <= 0) return 'Put in how many miles you drive a year.';
    if (v.years <= 0) return 'Put in how many years you\'ll keep the car.';
    const r = carCostPerMile({ miles: v.miles, electric, mpg: f.mpg, pencePerLitre: f.ppl, milesPerKwh: f.mpk, pencePerKwh: f.ppk,
      insurance: v.ins, tax: v.tax, servicing: v.serv, repairs: v.rep, other: v.oth, price: v.price, valueLater: v.worth, years: v.years, finance: v.fin });
    out(root, 'mile', pence(r.perMile));
    out(root, 'month', m(r.perMonth, { whole: true }));
    out(root, 'verdict', `Your car costs you about <strong>${pence(r.perMile)} a mile</strong>, or ${m(r.total, { whole: true })} a year. ${electric ? "Charging" : "Fuel"} is only ${pence(r.running)} of that.`);
    const rows = r.parts.filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]);
    const max = rows.length ? rows[0][1] : 1;
    out(root, 'bars', rows.map(([n, c], i) => `<li><span>${n}</span><span class="track" aria-hidden="true"><span class="fill${i === 0 ? ' best' : ''}" style="width:${c / max * 100}%"></span></span><span class="v">${m(c, { whole: true })}</span></li>`).join(''));
    const amap = 0.55;
    out(root, 'note', r.perMile <= amap
      ? `If you use it for work, HMRC's 55p a mile rate would more than cover the full cost of those miles.`
      : `If you use it for work, HMRC's 55p a mile rate covers about ${Math.round(amap / r.perMile * 100)}% of the full cost of each mile.`);
    out(root, 'rate-label', { petrol: 'Petrol car', diesel: 'Diesel car', e: 'Electric car' }[ftype]);
  });
})();
