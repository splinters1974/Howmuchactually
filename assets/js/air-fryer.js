/* Air fryer vs oven comparison */
(function () {
  'use strict';
  const { cookingEnergyKwh, formatMoney, isValidNumber, penceToPounds } = window.HMA;
  const T = window.HMA_TARIFFS;
  const root = document.querySelector('[data-cook]');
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
    const sel = root.querySelector('input[name="rate"]:checked').value;
    $('#own-wrap').hidden = sel !== 'own';
    const pence = sel === 'own' ? num('own-rate') : T[sel].electricity.unit;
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
    else if (af < ov) verdict = `The air fryer is cheaper, saving about <span class="save">${formatMoney(yearDiff, { whole: yearDiff >= 10 })} a year</span> at ${v.week} meals a week.`;
    else verdict = `The oven is cheaper here, by about <span class="save">${formatMoney(yearDiff, { whole: yearDiff >= 10 })} a year</span>. Batches make the difference.`;
    $('[data-out="verdict"]').innerHTML = verdict;

    const rows = [['Per meal', 1], ['Per week', v.week], ['Per month', v.week * 52 / 12], ['Per year', v.week * 52]];
    $('[data-out="table"]').innerHTML = rows.map(([l, m]) =>
      `<tr><td>${l}</td><td>${formatMoney(af * m)}</td><td>${formatMoney(ov * m)}</td><td>${formatMoney(Math.abs(ov - af) * m)}</td></tr>`).join('');
  }
  root.addEventListener('input', run);
  root.addEventListener('change', run);
  run();
})();
