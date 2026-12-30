/* What does my home cost to run? Full version with gas, standing charges, custom items and a shareable link */
(function () {
  const { kit, applianceCost } = window.HMA; const { num, rate, period, bind, out, m, T } = kit;
  const root = document.querySelector('[data-calc]');
  // Rated power, then how long it's on in everyday units: md = minutes a day, hd = hours a day, hw = hours a week.
  // Illustrative defaults, every one editable. The first six show; the rest sit under "More appliances".
  const UNITS = { md: ['mins a day', 30.4 / 60], hd: ['hrs a day', 30.4], hw: ['hrs a week', 52 / 12] };
  const SHORT = { md: 'mins/day', hd: 'hrs/day', hw: 'hrs/week' };
  const SHOWN = 6;
  let items = [
    ['Electric heater', 2000, 2.5, 1, 0, 'hd'], ['Electric shower', 9000, 10, 1, 0, 'md'], ['Tumble dryer', 2500, 3, 1, 0, 'hw'],
    ['Electric oven', 2000, 4, 1, 0, 'hw'], ['Kettle', 3000, 10, 1, 0, 'md'], ['Washing machine', 2000, 3, 1, 0, 'hw'],
    ['Dishwasher', 1800, 4, 0, 0, 'hw'], ['TV', 100, 4, 0, 0, 'hd'], ['Desktop PC', 250, 3, 0, 0, 'hd'],
    ['Dehumidifier', 220, 3, 0, 0, 'hd'], ['Air fryer', 1500, 20, 0, 0, 'md'], ['Electric blanket', 100, 3, 0, 0, 'hd']
  ];
  const hoursMonth = (amt, unit) => amt * (UNITS[unit] || UNITS.hd)[1];
  // Older links stored hours a month with no unit: turn them into hours a day
  const upgrade = (arr) => arr.map((x) => (UNITS[x[5]] ? x : [x[0], x[1], Math.round(x[2] / 30.4 * 10) / 10, x[3], x[4] || 0, 'hd']));
  // The appliance list travels in a hidden field so the site-wide share link and PDF can carry it.
  // Older ?s= links still work.
  const state = document.createElement('div'); state.hidden = true;
  state.innerHTML = '<input type="text" id="items" aria-hidden="true" tabindex="-1">';
  root.querySelector('form').appendChild(state);
  const stateInput = state.firstChild;
  try {
    const shared = kit.shared && kit.shared.get('items');
    const old = new URLSearchParams(location.search).get('s');
    if (shared) items = upgrade(JSON.parse(shared)); else if (old) items = upgrade(JSON.parse(decodeURIComponent(atob(old))));
  } catch (e) { /* ignore bad links */ }
  const defaults = JSON.stringify(items);
  stateInput.defaultValue = kit.shared && kit.shared.get('items') ? '' : defaults;

  const list = root.querySelector('[data-appliances]'); list.setAttribute('data-no-share', '');
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const row = ([n, w, h, on, own, u], i) => `
      <div class="appliance appliance-3${on ? '' : ' off'}" data-i="${i}">
        ${own ? `<div class="check own-name"><input type="checkbox" ${on ? 'checked' : ''} data-on aria-label="Include ${esc(n)}"><input type="text" class="name-input" aria-label="Appliance name" value="${esc(n)}" data-name></div>` : `<label class="check"><input type="checkbox" ${on ? 'checked' : ''} data-on><span>${esc(n)}</span></label>`}
        <div class="input-unit"><label class="sr-only" for="w${i}">${esc(n)} watts</label><input id="w${i}" type="number" inputmode="decimal" min="0" step="10" value="${w}" data-w><span>W</span></div>
        <div class="input-unit with-select"><label class="sr-only" for="h${i}">How long ${esc(n)} is on</label><input id="h${i}" type="number" inputmode="decimal" min="0" step="0.5" value="${h}" data-h>
          <label class="sr-only" for="u${i}">Per</label><select id="u${i}" data-u>${Object.entries(UNITS).map(([k, [t]]) => `<option value="${k}"${k === u ? ' selected' : ''}>${SHORT[k]}</option>`).join('')}</select></div>
        <p class="app-cost num" data-cost></p>
      </div>`;
  // What each one costs, right under the boxes, so nobody has to work out whether a figure is for an hour or a month
  function showCosts(p) {
    list.querySelectorAll('.appliance').forEach((el) => {
      const [, w, h, , , u] = items[+el.dataset.i], ok = w > 0 && h > 0;
      const cost = (hours) => m(applianceCost({ watts: w, hours, pencePerKwh: p }).pounds);
      el.querySelector('[data-cost]').textContent = !ok ? '' : `${u === 'md' ? `${cost(h / 60)} a day` : `${cost(1)} an hour`}, ${cost(hoursMonth(h, u))} a month`;
    });
  }
  function render() {
    const main = [], more = [];
    items.forEach((it, i) => (i < SHOWN || it[4] ? main : more).push(row(it, i)));
    const moreOn = items.filter((it, i) => i >= SHOWN && !it[4] && it[3]).length;
    list.innerHTML = main.join('') + (more.length ? `<details class="more-appliances"${moreOn ? ' open' : ''}><summary>More appliances (${more.length})</summary><div class="appliance-list">${more.join('')}</div></details>` : '');
  }
  render();
  root.querySelector('[data-add]').addEventListener('click', () => {
    sync(); items.push(['My appliance', 1000, 1, 1, 1, 'hd']); render();
    const nm = list.lastElementChild.querySelector('[data-name]'); nm.focus(); nm.select(); root.dispatchEvent(new Event('input'));
  });
  function sync() {
    list.querySelectorAll('.appliance').forEach((row) => {
      const i = +row.dataset.i; const nm = row.querySelector('[data-name]');
      items[i] = [nm ? nm.value || 'My appliance' : items[i][0], Number(row.querySelector('[data-w]').value), Number(row.querySelector('[data-h]').value), row.querySelector('[data-on]').checked ? 1 : 0, nm ? 1 : 0, row.querySelector('[data-u]').value];
      row.classList.toggle('off', !items[i][3]);
    });
  }

  // Tidy rows for the PDF report
  root.reportInputs = () => {
    sync();
    const r = [];
    const fs = root.querySelector('[data-rate="rate"]'); const sel = fs.querySelector('input:checked');
    r.push(['Your electricity rate', sel.value === 'own' ? root.querySelector('#rate-own-val').value + 'p per kWh (your own)' : fs.querySelector(`label[for="${sel.id}"]`).textContent.replace(/\s+/g, ' ').trim()]);
    items.filter((x) => x[3]).forEach(([n, w, h, , , u]) => r.push([n, `${w} W, ${h} ${UNITS[u][0]}`]));
    const noGas = root.querySelector('#nogas').checked;
    r.push(['Gas used this month', noGas ? 'No gas' : root.querySelector('#gas').value + ' kWh']);
    r.push(['Standing charges included', root.querySelector('#standing').checked ? 'Yes' : 'No']);
    const b = root.querySelector('#billkwh').value; if (b !== '') r.push(['Electricity on your bill a year', b + ' kWh']);
    return r;
  };

  bind(root, () => {
    sync(); stateInput.value = JSON.stringify(items);
    const p = rate(root, 'rate');
    const sel = period(root, 'rate');
    const tariff = T[sel === 'own' ? T.active : sel];
    const noGas = root.querySelector('#nogas').checked;
    root.querySelector('#gas').disabled = noGas;
    const gas = noGas ? 0 : num(root, 'gas');
    if (p === null || gas === null) return false;
    showCosts(p);
    const rows = items.filter((r) => r[3] && r[1] >= 0 && r[2] >= 0).map(([n, w, h, , , u]) => [n, applianceCost({ watts: w, hours: hoursMonth(h, u), pencePerKwh: p }).pounds]);
    // Reconcile listed appliances with the bill, if given (avoids double counting)
    const recon = root.querySelector('[data-out="recon"]');
    const billEl = root.querySelector('#billkwh');
    const listedKwhMonth = items.filter((r) => r[3]).reduce((s, [, w, h, , , u]) => s + (w >= 0 && h >= 0 ? w / 1000 * hoursMonth(h, u) : 0), 0);
    if (billEl.value !== '' && Number(billEl.value) >= 0) {
      const billMonth = Number(billEl.value) / 12;
      const gap = billMonth - listedKwhMonth;
      recon.hidden = false;
      if (gap >= 0) {
        rows.push(['Everything else (from your bill)', gap * p / 100]);
        recon.innerHTML = `Your list covers <strong>${Math.round(listedKwhMonth)} kWh</strong> of the <strong>${Math.round(billMonth)} kWh</strong> a month on your bill. We've added the other ${Math.round(gap)} kWh as "Everything else". That's things like the fridge, lights and anything on standby.`;
      } else {
        recon.innerHTML = `Your list adds up to <strong>${Math.round(listedKwhMonth)} kWh</strong> a month, which is more than the ${Math.round(billMonth)} kWh on your bill. Some of the hours are probably a bit high, or something's been counted twice. Don't worry too much: things with thermostats rarely run at full power, so lists like this usually come out high.`;
      }
    } else { recon.hidden = true; }
    if (!noGas && gas > 0) rows.push(['Gas (heating, hot water, hob)', gas * tariff.gas.unit / 100]);
    if (root.querySelector('#standing').checked) rows.push(['Standing charges', 30.4 * (tariff.electricity.standing + (noGas ? 0 : tariff.gas.standing)) / 100]);
    rows.sort((a, b) => b[1] - a[1]);
    const total = rows.reduce((s, r) => s + r[1], 0); const max = rows[0] ? rows[0][1] : 1;
    out(root, 'rate-label', `Electricity ${p}p · gas ${tariff.gas.unit}p`);
    out(root, 'month', m(total)); out(root, 'year', m(total * 12, { whole: true }));
    out(root, 'bars', rows.map(([n, c], i) => `<li><span>${esc(n)}</span><span class="track" aria-hidden="true"><span class="fill${i === 0 ? ' top' : ''}" style="width:${c / max * 100}%"></span></span><span class="v">${m(c)}</span></li>`).join(''));
  });
})();
