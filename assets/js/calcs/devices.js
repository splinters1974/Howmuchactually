/* Device charging costs */
(function () {
  const { kit } = window.HMA; const { num, rate, bind, out, m } = kit;
  const root = document.querySelector('[data-calc]');
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // [name, battery Wh (typical example), charges per week, % refilled each time, on]
  const items = [['Phone', 15, 7, 100, 1], ['Tablet or iPad', 30, 3, 100, 1], ['Laptop', 60, 5, 100, 1], ['Smartwatch', 1.5, 7, 100, 1], ['Wireless earbuds', 2, 3, 100, 0], ['Games controller', 4, 3, 100, 0], ['E-bike', 500, 2, 100, 0], ['E-scooter', 400, 3, 100, 0]];
  const list = root.querySelector('[data-rows]');
  const row = ([n, wh, per, pct, on, own], i) => `<div class="row-item${on ? '' : ' off'}" data-i="${i}">
    ${own ? `<div class="check own-name"><input type="checkbox" ${on ? 'checked' : ''} data-on aria-label="Include ${esc(n)}"><input type="text" class="name-input" aria-label="Device name" value="${esc(n)}" data-name></div>` : `<label class="check"><input type="checkbox" ${on ? 'checked' : ''} data-on><span>${esc(n)}</span></label>`}
    <div class="row-fields">
      <div class="input-unit"><label class="sr-only" for="wh${i}">${esc(n)} battery</label><input id="wh${i}" type="number" inputmode="decimal" min="0" step="0.5" value="${wh}" data-wh><span>Wh</span></div>
      <div class="input-unit"><label class="sr-only" for="pw${i}">${esc(n)} charges a week</label><input id="pw${i}" type="number" inputmode="decimal" min="0" step="1" value="${per}" data-per><span>/wk</span></div>
      <div class="input-unit"><label class="sr-only" for="pc${i}">${esc(n)} percent refilled</label><input id="pc${i}" type="number" inputmode="decimal" min="0" max="100" step="5" value="${pct}" data-pct><span>%</span></div>
    </div></div>`;
  const render = () => { list.innerHTML = items.map(row).join(''); };
  render();
  root.querySelector('[data-add]').addEventListener('click', () => { sync(); items.push(['My device', 20, 3, 100, 1, 1]); render(); const nm = list.lastElementChild.querySelector('[data-name]'); nm.focus(); nm.select(); root.dispatchEvent(new Event('input')); });
  function sync() { list.querySelectorAll('.row-item').forEach((r) => { const i = +r.dataset.i; const nm = r.querySelector('[data-name]'); items[i] = [nm ? nm.value || 'My device' : items[i][0], +r.querySelector('[data-wh]').value, +r.querySelector('[data-per]').value, +r.querySelector('[data-pct]').value, r.querySelector('[data-on]').checked ? 1 : 0, nm ? 1 : 0]; r.classList.toggle('off', !items[i][4]); }); }
  // Picking a phone, iPad or MacBook fills in its battery size. Typing a different size puts the menu back to the start.
  [['#phone-model', 'wh0', 15], ['#tablet-model', 'wh1', 30], ['#laptop-model', 'wh2', 60]].forEach(([id, box, usual]) => {
    const model = root.querySelector(id);
    model.addEventListener('change', () => { root.querySelector('#' + box).value = model.value || usual; });
    list.addEventListener('input', (e) => { if (e.target.id === box && e.target.value !== model.value) model.value = ''; });
  });
  const each = (x) => (x > 0 && x < 0.1 ? (x * 100).toFixed(2) + 'p' : m(x));
  bind(root, () => {
    sync();
    const p = rate(root, 'rate'), eff = num(root, 'eff');
    if (p === null || eff === null || eff === 0) return false;
    const rows = items.filter((r) => r[4]).map(([n, wh, per, pct]) => { const kwh = wh * (pct / 100) / (eff / 100) / 1000; return [n, kwh * p / 100, kwh * p / 100 * per * 52, kwh]; }).sort((a, b) => b[2] - a[2]);
    const yr = rows.reduce((s, r) => s + r[2], 0);
    out(root, 'rate-label', `At ${p}p/kWh`);
    out(root, 'year', m(yr)); out(root, 'month', m(yr / 12));
    const phone = rows.find((r) => r[0] === 'Phone');
    out(root, 'verdict', phone ? `Your phone costs ${each(phone[1])} to charge, which is ${m(phone[2] / 12)} a month or ${m(phone[2])} over a whole year.` : `Everything you've ticked comes to about ${m(yr / 52)} a week.`);
    const max = rows[0] ? rows[0][2] : 1;
    out(root, 'bars', rows.map(([n, c, y]) => `<li><span>${esc(n)}<em class="per-charge">${each(c)} a charge</em></span><span class="track" aria-hidden="true"><span class="fill" style="width:${max ? y / max * 100 : 0}%"></span></span><span class="v">${m(y)}/yr</span></li>`).join(''));
  });
})();
