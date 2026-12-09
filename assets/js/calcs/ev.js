/* Electric vs petrol: fuel against charging, split by where you charge */
(function () {
  const { kit, carRunningCost } = window.HMA; const { num, rate, bind, out, m, anyNull } = kit;
  const root = document.querySelector('[data-calc]');
  bind(root, () => {
    const ft = root.querySelector('#ftype'); const fname = ft ? ft.value : 'petrol'; const Fname = fname.charAt(0).toUpperCase() + fname.slice(1);
    out(root, 'fuel-h', Fname); out(root, 'fuel-l', Fname + ', a year');
    const v = { miles: num(root, 'miles'), mpg: num(root, 'mpg'), ppl: num(root, 'ppl'), mpk: num(root, 'mpk'), loss: num(root, 'loss'), p: rate(root, 'rate'), home: num(root, 'home'), pub: num(root, 'pub'), rap: num(root, 'rap'), pubp: num(root, 'pubp'), rapp: num(root, 'rapp') };
    if (anyNull(v)) return false;
    if (v.mpg === 0 || v.mpk === 0) return false;
    const share = v.home + v.pub + v.rap;
    const base = { miles: v.miles, mpg: v.mpg, pencePerLitre: v.ppl, milesPerKwh: v.mpk, homePence: v.p, publicPence: v.pubp, rapidPence: v.rapp, chargeLoss: v.loss / 100 };
    if (Math.abs(share - 100) > 0.01) {
      out(root, 'verdict', `Where you charge adds up to ${Math.round(share)}% at the moment. Change the three boxes so they add up to 100%.`);
      return 'Where you charge must add up to 100%.';
    }
    const r = carRunningCost({ ...base, homeShare: v.home / 100, publicShare: v.pub / 100, rapidShare: v.rap / 100 });
    out(root, 'fuel', m(r.fuel, { whole: true })); out(root, 'ev', m(r.ev, { whole: true }));
    root.querySelector('[data-box="f"]').classList.toggle('winner', r.fuel < r.ev);
    root.querySelector('[data-box="e"]').classList.toggle('winner', r.ev <= r.fuel);
    out(root, 'verdict', r.saving >= 0
      ? `The electric car is cheaper to run, by about <span class="save">${m(r.saving, { whole: true })} a year</span>. That's ${m(r.saving / 12, { whole: true })} a month.`
      : `With this much public charging, ${fname} works out about ${m(-r.saving, { whole: true })} a year cheaper.`);
    out(root, 'table', [['Per mile', r.fuelPerMile, r.evPerMile], ['Per month', r.fuel / 12, r.ev / 12], ['Per year', r.fuel, r.ev]].map(([l, a, b]) => `<tr><td>${l}</td><td>${m(a, { whole: l === 'Per year' })}</td><td>${m(b, { whole: l === 'Per year' })}</td></tr>`).join(''));
    const only = [[fname.charAt(0).toUpperCase() + fname.slice(1), r.fuel], ['Home only', carRunningCost({ ...base, homeShare: 1, publicShare: 0, rapidShare: 0 }).ev], ['Public slow or fast only', carRunningCost({ ...base, homeShare: 0, publicShare: 1, rapidShare: 0 }).ev], ['Rapid only', carRunningCost({ ...base, homeShare: 0, publicShare: 0, rapidShare: 1 }).ev]].sort((a, b) => a[1] - b[1]);
    const max = only[only.length - 1][1] || 1;
    out(root, 'bars', only.map(([n, c], i) => `<li><span>${n}</span><span class="track" aria-hidden="true"><span class="fill${i === 0 ? ' best' : ''}" style="width:${c / max * 100}%"></span></span><span class="v">${m(c, { whole: true })}</span></li>`).join(''));
    out(root, 'rate-label', `Per year · ${v.miles.toLocaleString('en-GB')} miles`);
  });
})();
