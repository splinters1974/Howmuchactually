/* What does my car cost a mile? */
(function () {
  const { kit, carCostPerMile } = window.HMA; const { num, bind, out, m, anyNull } = kit;
  const root = document.querySelector('[data-calc]');
  const ppk = root.querySelector('#ppk');
  if (!kit.shared && ppk.value === ppk.defaultValue) ppk.value = kit.T[kit.T.active].electricity.unit;
  // Owned or leased: a lease zeroes the costs it usually covers, and switching back restores what was there
  const ownSel = root.querySelector('#own');
  const LEASE_ZERO = ['tax', 'serv', 'rep', 'fin'];
  let kept = {};
  const applyOwn = () => {
    const lease = ownSel.value === 'lease';
    root.querySelector('[data-lease]').hidden = !lease;
    root.querySelector('[data-owned]').hidden = lease;
  };
  ownSel.addEventListener('change', () => {
    const lease = ownSel.value === 'lease';
    LEASE_ZERO.forEach((id) => { const el = root.querySelector('#' + id);
      if (lease) { kept[id] = el.value; el.value = 0; } else { el.value = kept[id] != null ? kept[id] : el.defaultValue; } });
    applyOwn();
  });
  applyOwn();
  const pence = (x) => (x * 100 < 99.5 ? Math.round(x * 100) + 'p' : m(x));
  bind(root, () => {
    const ftype = root.querySelector('#ftype').value, electric = ftype === 'e';
    root.querySelectorAll('[data-show]').forEach((el) => { el.hidden = !el.dataset.show.split(' ').includes(ftype); });
    const v = { miles: num(root, 'miles'), ins: num(root, 'ins'), tax: num(root, 'tax'), serv: num(root, 'serv'), rep: num(root, 'rep'), fin: num(root, 'fin'), oth: num(root, 'oth'), price: num(root, 'price'), worth: num(root, 'worth'), years: num(root, 'years') };
    const f = electric ? { mpk: num(root, 'mpk'), ppk: num(root, 'ppk') } : { mpg: num(root, 'mpg'), ppl: num(root, 'ppl') };
    if (anyNull(v) || anyNull(f)) return false;
    if (v.miles <= 0) return 'Put in how many miles you drive a year.';
    const lease = ownSel.value === 'lease';
    const L = lease ? { up: num(root, 'l-up'), mon: num(root, 'l-mon'), term: num(root, 'l-term') } : {};
    if (anyNull(L)) return false;
    if (lease && L.term < 1) return 'Put in how many months the lease runs.';
    if (!lease && v.years <= 0) return 'Put in how many years you\'ll keep the car.';
    const leaseYear = lease ? (L.up + L.mon * Math.max(0, L.term - 1)) / (L.term / 12) : 0;
    const r = carCostPerMile({ miles: v.miles, electric, mpg: f.mpg, pencePerLitre: f.ppl, milesPerKwh: f.mpk, pencePerKwh: f.ppk,
      insurance: v.ins, tax: v.tax, servicing: v.serv, repairs: v.rep, other: v.oth, price: v.price, valueLater: v.worth, years: v.years, finance: v.fin, leaseYear });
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
    // Car allowance, after tax and National Insurance at the person's top rate
    const allow = num(root, 'allow'), band = Number(root.querySelector('#band').value);
    const aBox = root.querySelector('[data-out="allow"]');
    if (allow > 0) {
      const netYear = allow * 12 * (1 - band / 100), left = r.total - netYear;
      aBox.hidden = false;
      aBox.innerHTML = `Your car allowance of ${m(allow, { whole: true })} a month is worth about <strong>${m(netYear / 12, { whole: true })} a month</strong> after tax and NI. ` + (left > 0
        ? `That covers ${Math.round(netYear / r.total * 100)}% of the car, leaving <strong>${m(left, { whole: true })} a year</strong> (${pence(left / v.miles)} a mile) for you to pay yourself.`
        : `That covers the whole cost of the car, with about ${m(-left, { whole: true })} a year to spare.`);
    } else aBox.hidden = true;
    out(root, 'rate-label', ({ petrol: 'Petrol', diesel: 'Diesel', e: 'Electric' }[ftype]) + (lease ? ' lease car' : ' car'));
  });
})();
