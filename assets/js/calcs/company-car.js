/* Company car, salary sacrifice or car allowance */
(function () {
  const { kit, carCostPerMile, companyCarCost, carAllowanceCost, companyCarRules } = window.HMA;
  const rules = companyCarRules(new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' }));
  const { num, bind, out, m, anyNull, T } = kit;
  const root = document.querySelector('[data-calc]');
  const $ = (id) => root.querySelector('#' + id), val = (id) => $(id).value;
  const w = (x) => m(x, { whole: true });

  // Boxes we fill in follow the menus until the person types their own figure
  const table = {
    'c-rate': () => (val('c-type') === 'e' ? T.companyMileage.e : T.companyMileage[val('c-type') === 'diesel' ? 'diesel' : 'petrol'][+val('c-size')]),
    'c-mpg': () => T.mpgBySize[val('c-type') === 'diesel' ? 'diesel' : 'petrol'][+val('c-size')],
    'o-mpg': () => T.mpgBySize[val('o-type') === 'diesel' ? 'diesel' : 'petrol'][+val('o-size')],
    co2: () => (val('c-type') === 'phev' ? 30 : 130),
    'p-e': () => T[T.active].electricity.unit
  };
  const auto = {};
  Object.keys(table).forEach((id) => { auto[id] = Number($(id).defaultValue); });
  const follow = () => Object.keys(table).forEach((id) => {
    const next = table[id]();
    if (Number(val(id)) === auto[id] && val(id) !== '') $(id).value = next;
    auto[id] = next;
  });
  if (kit.shared) Object.keys(table).forEach((id) => { auto[id] = table[id](); }); else follow();
  ['c-type', 'c-size', 'o-type', 'o-size'].forEach((id) => $(id).addEventListener('change', follow));

  const getOwn = () => root.querySelector('input[name="o-own"]:checked').value;
  const show = () => {
    const mode = root.querySelector('input[name="mode"]:checked').value, ct = val('c-type'), ot = val('o-type');
    root.querySelectorAll('[data-side]').forEach((el) => { el.hidden = mode !== 'both' && el.dataset.side !== mode; });
    root.querySelectorAll('[data-box]').forEach((el) => { el.hidden = mode !== 'both' && el.dataset.box !== mode; });
    root.querySelectorAll('[data-ctype]').forEach((el) => { el.hidden = !el.dataset.ctype.split(' ').includes(ct); });
    root.querySelectorAll('[data-otype]').forEach((el) => { el.hidden = !el.dataset.otype.split(' ').includes(ot); });
    root.querySelectorAll('[data-own]').forEach((el) => { el.hidden = el.dataset.own !== getOwn(); });
    const lease = getOwn() === 'lease';
    root.querySelector('[data-pack]').hidden = val('l-serv') !== 'pack';
    root.querySelector('[data-upkeep]').hidden = lease && val('l-serv') !== 'own';
    root.querySelector('[data-ss]').hidden = val('how') !== 'ss';
    return mode;
  };
  const rows = (id, list, total) => out(root, id, list.filter((r) => Math.abs(r[1]) >= 0.5).map(([l, v]) => `<tr><td>${l}</td><td>${v < 0 ? '−' + w(-v) : w(v)}</td></tr>`).join('') + `<tr class="total-row"><td>${total >= 0 ? 'Left for you to pay' : 'Left over for you'}</td><td>${w(Math.abs(total))}</td></tr>`);
  const energy = (miles, type, pre, p) => (type === 'e' ? { electric: true, milesPerKwh: num(root, pre + '-mpk'), pencePerKwh: p.e } : { mpg: num(root, pre + '-mpg'), pencePerLitre: type === 'diesel' ? p.diesel : p.petrol });

  bind(root, () => {
    const mode = show(), scotland = val('nation') === 'scot', useCar = mode !== 'allow', useAllow = mode !== 'car';
    const base = { salary: num(root, 'salary'), personal: num(root, 'personal'), business: num(root, 'business') };
    const p = { petrol: num(root, 'p-petrol'), diesel: num(root, 'p-diesel'), e: num(root, 'p-e') };
    if (anyNull(base) || anyNull(p)) return false;
    out(root, 'rate-label', `Company car rates for ${rules.year}`);
    const miles = base.personal + base.business, notes = [];
    const allowMonth = useAllow ? num(root, 'allow') : 0;
    if (allowMonth === null) return false;
    let car = null, own = null;

    if (useCar) {
      const type = val('c-type'), ss = val('how') === 'ss';
      const v = { list: num(root, 'list'), rate: num(root, 'c-rate'), contrib: num(root, 'contrib'), co2: type === 'e' ? 0 : num(root, 'co2'), range: type === 'phev' ? num(root, 'range') : 0, ss: ss ? num(root, 'ss') : 0 };
      const en = energy(miles, type, 'c', p);
      if (anyNull(v) || anyNull(en)) return false;
      if (type !== 'e' && v.co2 === 0) return 'Put in the CO2 figure for the company car. Only electric cars are 0.';
      if (v.ss * 12 > base.salary) return "That's more pay than you earn. Check the pay you'd give up each month.";
      const fuelCost = carCostPerMile({ miles, ...en }).total, free = $('free').checked;
      car = companyCarCost({ rules, salary: base.salary, scotland, listPrice: v.list, type, co2: v.co2, range: v.range, rde2: $('rde2').checked, freeFuel: free, contributionMonth: v.contrib, sacrificeMonth: v.ss,
        foregoneYear: mode === 'both' ? allowMonth * 12 : 0, fuelCost, businessMiles: base.business, mileagePence: v.rate });
      const word = type === 'e' ? 'Charging' : 'Fuel';
      rows('car-rows', [['Pay you give up, after tax', car.swapCost], [`Company car tax (${car.pct}%)`, car.carTax], ['Tax on free fuel', car.fuelTax], ['What you pay for private use', car.paidIn], [`${word} for ${miles.toLocaleString('en-GB')} miles`, car.fuel], ['Mileage payments', -car.mileage]], car.total);
      out(root, 'car', w(car.total)); out(root, 'car-label', ss ? 'Salary sacrifice car' : 'Company car');
      out(root, 'car-h', `What the ${ss ? 'salary sacrifice' : 'company'} car costs you a year`);
      if (car.opra) notes.push(`As this car is over ${rules.opraOver}g/km of CO2, you'd be taxed on the ${w(car.taxable + car.paidIn)} of cash you give up, because that's more than the car's taxable value of ${w(car.carValue)}.`);
      if (type === 'phev' && !free) notes.push('A plug-in hybrid can use far less fuel if you charge it often, so check the miles per gallon under "Fuel use".');
      const years = Object.keys(rules.electricNext), next = years[years.indexOf(rules.year) + 1];
      if (type === 'e' && next) notes.push(`The electric car rate goes up to ${rules.electricNext[next]}% in April ${next.slice(0, 4)}.`);
      if (free && type !== 'e') {
        const pay = fuelCost - base.business * v.rate / 100;
        notes.push(car.fuelTax > pay ? `Free fuel costs you ${w(car.fuelTax)} in tax. Paying for it yourself would cost about ${w(Math.max(0, pay))} after mileage payments, so you'd be better off without it.` : `Free fuel costs you ${w(car.fuelTax)} in tax, and saves you about ${w(pay)} in fuel.`);
      }
      const max = table['c-rate']();
      if (!free && v.rate > max && base.business > 0) notes.push(`HMRC's rate for this company car is ${max}p a mile. If you're paid more than your fuel really costs, the extra can be taxed, and we haven't counted that.`);
    }

    if (useAllow) {
      const buy = getOwn() === 'buy', serv = buy ? 'own' : val('l-serv');
      const r = { rate: num(root, 'a-rate'), insurance: num(root, 'ins'), tax: buy ? num(root, 'vtax') : 0, servicing: serv === 'own' ? num(root, 'serv') : 0, repairs: serv === 'own' ? num(root, 'rep') : 0, other: num(root, 'oth') };
      const g = buy ? { price: num(root, 'o-price'), valueLater: num(root, 'o-worth'), years: num(root, 'o-years') } : { up: num(root, 'l-up'), mon: num(root, 'l-mon'), term: num(root, 'l-term'), pack: serv === 'pack' ? num(root, 'l-pack') : 0 };
      const en = energy(miles, val('o-type'), 'o', p);
      if (anyNull(r) || anyNull(g) || anyNull(en)) return false;
      if (buy ? g.years <= 0 : g.term < 1) return buy ? "Put in how many years you'd keep the car." : 'Put in how many months the lease runs.';
      const { rate: aRate, ...costs } = r;
      const cost = carCostPerMile({ miles, ...en, ...costs, ...(buy ? g : { leaseYear: (g.up + g.mon * Math.max(0, g.term - 1)) / (g.term / 12) }) });
      const part = (...names) => cost.parts.filter((x) => names.includes(x[0])).reduce((s, x) => s + x[1], 0), pack = buy ? 0 : g.pack * 12;
      const energyCost = part('Fuel', 'Charging'), carItself = part('Lost value', 'Lease payments');
      own = carAllowanceCost({ rules, salary: base.salary, scotland, allowanceMonth: allowMonth, businessMiles: base.business, mileagePence: aRate, runningCost: cost.total + pack });
      rows('allow-rows', [[buy ? 'Value your car loses' : 'Lease, with the deposit spread', carItself], ['Maintenance package', pack], [`${val('o-type') === 'e' ? 'Charging' : 'Fuel'} for ${miles.toLocaleString('en-GB')} miles`, energyCost], [buy ? 'Insurance, tax and upkeep' : serv === 'own' ? 'Insurance and upkeep' : 'Insurance and other costs', cost.total - energyCost - carItself], ['Allowance, after tax', -own.allowance], ['Mileage payments', -own.paid], ['Tax on mileage payments', own.overTax], ['Tax relief you can claim', -own.relief]], own.total);
      out(root, 'allow', own.total < 0 ? w(-own.total) + ' spare' : w(own.total));
      if (own.relief > 0) notes.push(`You're paid ${w(own.under)} less than HMRC's approved amount for your business miles. You have to <a href="../../guides/claim-tax-back-on-work-mileage/">claim the ${w(own.relief)} of tax relief yourself</a>.`);
      if (own.overTax > 0) notes.push(`You're paid ${w(own.over)} more than HMRC's approved amount, so part of your mileage money is taxed.`);
    }

    const name = val('how') === 'ss' ? 'salary sacrifice car' : 'company car';
    if (mode === 'both') {
      const d = own.total - car.total;
      root.querySelector('[data-box="car"]').classList.toggle('winner', d > 0); root.querySelector('[data-box="allow"]').classList.toggle('winner', d < 0);
      out(root, 'verdict', Math.abs(d) < 250 ? `There's little in it. The ${d > 0 ? name : 'allowance'} is only about <span class="save">${w(Math.abs(d))} a year</span> better.`
        : d > 0 ? `The ${name} leaves you about <span class="save">${w(d)} a year</span> better off than the allowance.` : `The allowance leaves you about <span class="save">${w(-d)} a year</span> better off than the ${name}.`);
      if (!notes.length || Math.abs(d) < 1500) notes.unshift("Small changes can tip this, so check the mileage rate and what your own car would really cost.");
    } else if (mode === 'car') {
      out(root, 'verdict', `Your ${name} costs you about <strong>${w(car.total / 12)} a month</strong>, or ${w(car.total)} a year. ${w(car.carTax)} of that is company car tax.`);
    } else {
      out(root, 'verdict', own.total > 0 ? `Your allowance and mileage payments leave you about <strong>${w(own.total)} a year short</strong> of what the car costs, or ${w(own.total / 12)} a month.`
        : `Your allowance and mileage payments cover the whole cost of the car, with about <span class="save">${w(-own.total)} a year</span> to spare.`);
    }
    out(root, 'note', notes.join(' '));
  });
})();
