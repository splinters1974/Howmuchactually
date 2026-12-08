/* Air fryer vs oven comparison */
(function () {
  'use strict';
  const { cookingEnergyKwh, formatMoney, isValidNumber, penceToPounds } = window.HMA;
  const T = window.HMA_TARIFFS;
  const root = document.querySelector('[data-calc]');
  if (!root) return;
  const $ = (s) => root.querySelector(s);
  const DUTY = 0.6; // estimated, labelled on the page

  function num(id) {
    const el = $('#' + id);
    const v = el.value === '' ? NaN : Number(el.value);
    const ok = isValidNumber(v);
    el.setAttribute('aria-invalid', String(!ok));
    return ok ? v : null;
  }

  function run() {
    const pence = window.HMA.kit.rate(root, 'rate');
    const v = { afW: num('af-w'), afP: num('af-p'), afC: num('af-c'), afB: num('af-b'), ovW: num('ov-w'), ovP: num('ov-p'), ovC: num('ov-c'), week: num('per-week') };
    const bad = pence === null || Object.values(v).some((x) => x === null);
    $('[data-err]').textContent = bad ? 'Check the highlighted boxes: numbers of zero or more only.' : '';
    if (bad) return;

    const afKwh = cookingEnergyKwh({ kw: v.afW / 1000, preheatMins: v.afP, cookMins: v.afC, duty: DUTY }) * v.afB;
    const ovKwh = cookingEnergyKwh({ kw: v.ovW / 1000, preheatMins: v.ovP, cookMins: v.ovC, duty: DUTY });
    const rate = penceToPounds(pence);
    const af = afKwh * rate, ov = ovKwh * rate;

    $('[data-out="rate-label"]').textContent = `At ${pence}p/kWh`;
    $('[data-out="af"]').textContent = formatMoney(af);
    $('[data-out="ov"]').textContent = formatMoney(ov);
    $('[data-box="af"]').classList.toggle('winner', af < ov);
    $('[data-box="ov"]').classList.toggle('winner', ov < af);

    const yearDiff = Math.abs(ov - af) * v.week * 52;
    let verdict;
    if (Math.abs(ov - af) < 0.005) verdict = 'They cost about the same for this meal.';
    else if (af < ov) verdict = `The air fryer is cheaper. Cooking ${v.week} meals a week, it saves you about <span class="save">${formatMoney(yearDiff, { whole: yearDiff >= 10 })} a year</span>.`;
    else verdict = `Here, the oven works out cheaper, by about <span class="save">${formatMoney(yearDiff, { whole: yearDiff >= 10 })} a year</span>, because of the extra air fryer batches.`;
    $('[data-out="verdict"]').innerHTML = verdict;

    const rows = [['Per meal', 1], ['Per week', v.week], ['Per month', v.week * 52 / 12], ['Per year', v.week * 52]];
    $('[data-out="table"]').innerHTML = rows.map(([l, m]) =>
      `<tr><td>${l}</td><td>${formatMoney(af * m)}</td><td>${formatMoney(ov * m)}</td><td>${formatMoney(Math.abs(ov - af) * m)}</td></tr>`).join('');

    // Optional gas oven, shown only when ticked
    const gasOn = $('#gas-on').checked; $('[data-gas]').hidden = !gasOn;
    const gOut = $('[data-out="gas"]'); gOut.hidden = !gasOn;
    if (gasOn) {
      const g = { w: num('go-w'), p: num('go-p'), c: num('go-c') };
      if (Object.values(g).some((x) => x === null)) { gOut.textContent = ''; return; }
      const per = window.HMA.kit.period(root, 'rate');
      const gp = T[per === 'own' ? 'current' : per].gas.unit;
      const go = cookingEnergyKwh({ kw: g.w / 1000, preheatMins: g.p, cookMins: g.c, duty: DUTY }) * penceToPounds(gp);
      const d = (go - af) * v.week * 52;
      gOut.innerHTML = `A gas oven would cost about <strong>${formatMoney(go)}</strong> a meal, at ${gp}p per kWh for gas. ${Math.abs(go - af) < 0.005 ? "That's about the same as the air fryer." : d > 0 ? `The air fryer still saves about ${formatMoney(d, { whole: d >= 10 })} a year.` : `That's cheaper than the air fryer, by about ${formatMoney(-d, { whole: -d >= 10 })} a year.`}`;
    }
  }
  root.addEventListener('input', run);
  root.addEventListener('change', run);
  run();
})();
