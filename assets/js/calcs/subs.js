/* Subscription audit: user's own list, optional save on this device, share and PDF via a hidden state field */
(function () {
  const { kit, subscriptionTotals, say, ics } = window.HMA; const { bind, out, m } = kit;
  const root = document.querySelector('[data-calc]');
  const form = root.querySelector('form');
  const listEl = root.querySelector('[data-subs]'); listEl.setAttribute('data-no-share', '');
  const saveBox = root.querySelector('#subs-save');
  const KEY = 'hma-subs';
  const EVERY = [['week', 'a week'], ['month', 'a month'], ['quarter', 'a quarter'], ['year', 'a year']];
  const USE = [['yes', 'Use it'], ['rarely', 'Rarely'], ['no', 'Not used']];
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  let items = [
    { name: 'Video streaming', price: 10.99, every: 'month', use: 'yes' },
    { name: 'Music', price: 11.99, every: 'month', use: 'yes' },
    { name: 'Gym', price: 30, every: 'month', use: 'rarely' },
    { name: 'Cloud storage', price: 2.99, every: 'month', use: 'yes' },
    { name: 'Magazine', price: 5, every: 'month', use: 'no' }
  ];
  // Hidden state field carries the list in share links and PDFs
  const holder = document.createElement('div'); holder.hidden = true;
  holder.innerHTML = '<input type="text" id="items" aria-hidden="true" tabindex="-1">';
  form.appendChild(holder); const state = holder.firstChild;
  const examples = JSON.stringify(items);
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { /* ignore */ }
  try {
    if (kit.shared && kit.shared.get('items')) items = JSON.parse(kit.shared.get('items'));
    else if (Array.isArray(saved)) { items = saved; saveBox.checked = true; }
  } catch (e) { /* bad link: keep examples */ }
  state.defaultValue = examples;

  function row(x, i) {
    return `<div class="sub-row" data-i="${i}">
      <div class="sub-name"><label class="sr-only" for="sn${i}">Name</label><input id="sn${i}" type="text" value="${esc(x.name)}" placeholder="Name" data-f="name"></div>
      <div class="sub-price input-unit"><label class="sr-only" for="sp${i}">Price</label><span class="pre">£</span><input id="sp${i}" type="number" inputmode="decimal" min="0" step="0.01" value="${Number.isFinite(x.price) ? x.price : ''}" data-f="price"></div>
      <div class="sub-every"><label class="sr-only" for="se${i}">How often</label><select id="se${i}" data-f="every">${EVERY.map(([v, t]) => `<option value="${v}"${v === x.every ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
      <div class="sub-use"><label class="sr-only" for="su${i}">Do you use it?</label><select id="su${i}" data-f="use" class="use-${x.use}">${USE.map(([v, t]) => `<option value="${v}"${v === x.use ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
      <button type="button" class="sub-del" data-del aria-label="Remove ${esc(x.name || 'this subscription')}">×</button>
    </div>`;
  }
  function render() {
    listEl.innerHTML = items.length ? items.map(row).join('') : '<p class="hint">No subscriptions yet. Add one, or use the quick-add buttons.</p>';
  }
  function read() {
    items = [...listEl.querySelectorAll('.sub-row')].map((r) => {
      const g = (f) => r.querySelector(`[data-f="${f}"]`);
      g('use').className = 'use-' + g('use').value;
      const p = g('price').value === '' ? NaN : Number(g('price').value);
      g('price').setAttribute('aria-invalid', String(g('price').value !== '' && !(p >= 0)));
      return { name: g('name').value.trim().slice(0, 60), price: p >= 0 ? p : NaN, every: g('every').value, use: g('use').value };
    });
  }
  function persist() {
    try { if (saveBox.checked) localStorage.setItem(KEY, JSON.stringify(items)); else localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
  }
  const add = (name) => { read(); items.push({ name, price: NaN, every: 'month', use: 'yes' }); render(); const r = listEl.lastElementChild; (name ? r.querySelector('[data-f="price"]') : r.querySelector('[data-f="name"]')).focus(); root.dispatchEvent(new Event('input')); };
  root.querySelector('[data-add]').addEventListener('click', () => add(''));
  root.querySelector('[data-chips]').addEventListener('click', (e) => { const c = e.target.closest('[data-chip]'); if (c) add(c.dataset.chip); });
  root.querySelector('[data-clear]').addEventListener('click', () => { items = []; render(); root.dispatchEvent(new Event('input')); });
  listEl.addEventListener('click', (e) => { const d = e.target.closest('[data-del]'); if (!d) return; read(); items.splice(+d.closest('.sub-row').dataset.i, 1); render(); root.dispatchEvent(new Event('input')); });
  saveBox.addEventListener('change', () => { persist(); say(saveBox.checked ? "We'll remember your list on this device." : "Done. Your list has been deleted from this device."); });
  root.querySelector('[data-review]').addEventListener('click', () => {
    const d = new Date(); d.setMonth(d.getMonth() + 3);
    ics({ date: d.toISOString().slice(0, 10), title: 'Review my subscriptions', desc: 'Go through your subscriptions and cancel anything you no longer use.', url: location.href.split('#')[0] });
  });

  root.reportInputs = () => { read(); return items.map((x) => [x.name || 'Unnamed', `${Number.isFinite(x.price) ? m(x.price) : '–'} ${EVERY.find((e) => e[0] === x.every)[1]} · ${USE.find((u) => u[0] === x.use)[1]}`]); };

  render();
  bind(root, () => {
    read(); state.value = JSON.stringify(items); persist();
    const t = subscriptionTotals(items);
    out(root, 'month', m(t.month)); out(root, 'year', m(t.year, { whole: true }));
    const n = items.filter((x) => x.use !== 'yes' && Number.isFinite(x.price)).length;
    out(root, 'verdict', !t.rows.length ? 'Add your subscriptions and we\'ll add them up.'
      : t.cancelYear > 0 ? `If you cancelled the ${n === 1 ? 'one' : n} you rarely or never use, you'd save <span class="save">${m(t.cancelYear, { whole: true })} a year</span>.`
      : `You use everything on your list, which is great. It comes to ${m(t.year, { whole: true })} a year, so it's still worth checking you're on the best price for each.`);
    const max = t.rows[0] ? t.rows[0].yearly : 1;
    out(root, 'bars', t.rows.map((x) => `<li class="${x.use !== 'yes' ? 'cut' : ''}"><span>${esc(x.name || 'Unnamed')}${x.use !== 'yes' ? ' <em>' + (x.use === 'no' ? 'not used' : 'rarely') + '</em>' : ''}</span><span class="track" aria-hidden="true"><span class="fill" style="width:${x.yearly / max * 100}%"></span></span><span class="v">${m(x.yearly, { whole: x.yearly >= 100 })}/yr</span></li>`).join(''));
    const bad = items.some((x) => !Number.isFinite(x.price) && x.name);
    return bad ? 'Add a price for each one, or remove it.' : true;
  });
})();
