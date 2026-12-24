/* Moving in together: splits a home's bills by take-home pay, 50/50 or a chosen percentage */
(function () {
  const { kit, takeHome, splitBills, TAX } = window.HMA; const { num, bind, out, m } = kit;
  const root = document.querySelector('[data-calc]');
  const $ = (s) => root.querySelector(s);
  const mo = (x) => m(x, { whole: true });
  const radio = (n) => $(`input[name=${n}]:checked`).value;
  const BILLS = [['home', ''], ['ct', 'Council Tax'], ['energy', 'Gas and electricity'], ['water', 'Water'], ['net', 'Broadband and TV'], ['ins', 'Home insurance'], ['food', 'Food shopping'], ['other', 'Anything else']];

  // Take-home pay is worked out from the salary until someone types their own.
  // Keeping defaultValue in step means only a figure they typed travels in a shared link.
  const own = { a: false, b: false };
  const auto = (k, scotland) => {
    const gross = num(root, k + '-sal'), pen = num(root, k + '-pen');
    return gross === null || pen === null || pen > 100 ? null : Math.round(takeHome({ gross, pensionPct: pen, scotland }).net / 12);
  };
  ['a', 'b'].forEach((k) => {
    const el = $(`#${k}-net`);
    own[k] = el.value !== el.defaultValue;
    el.addEventListener('input', () => { own[k] = true; });
    $(`[data-auto=${k}]`).addEventListener('click', () => { own[k] = false; root.dispatchEvent(new Event('input')); el.focus(); });
  });
  $('form').addEventListener('reset', () => { own.a = own.b = false; });

  bind(root, () => {
    const scot = $('#scot').checked, compare = $('#compare').checked, mode = radio('split'), mortgage = radio('tenure') === 'mortgage';
    $('[data-own-split]').hidden = mode !== 'own'; $('[data-compare]').hidden = !compare;
    $('[data-home-label]').textContent = mortgage ? 'Mortgage' : 'Rent';
    for (const k of ['a', 'b']) {
      const est = auto(k, scot);
      if (est === null) return Number($(`#${k}-pen`).value) > 100 ? 'Your pension needs to be 100% or less.' : false;
      const el = $(`#${k}-net`);
      if (!own[k]) { el.value = est; el.defaultValue = String(est); }
      $(`[data-auto=${k}]`).hidden = !own[k];
    }
    const netA = num(root, 'a-net'), netB = num(root, 'b-net');
    const vals = BILLS.map(([id]) => num(root, 'bill-' + id));
    const pctA = mode === 'own' ? num(root, 'pct') : 50;
    if (netA === null || netB === null || pctA === null || vals.some((v) => v === null)) return false;
    if (pctA > 100) return 'Your share needs to be 100% or less.';
    if (mode === 'pay' && netA + netB === 0) return 'Put in at least one salary to split by take-home pay.';
    const total = vals.reduce((s, v) => s + v, 0);
    const r = splitBills({ netA, netB, total, mode, pctA });
    const pct = Math.round(r.shareA * 100);
    out(root, 'mode', `${mode === 'half' ? 'Split 50/50' : `${mode === 'pay' ? 'Split by take-home pay' : 'Your own split'}: ${pct}/${100 - pct}`}`);
    out(root, 'verdict', `Your bills come to ${mo(total)} a month. You'd pay <span class="save">${mo(r.a)}</span> and your partner would pay <span class="save">${mo(r.b)}</span>.`);
    out(root, 'a', mo(r.a)); out(root, 'b', mo(r.b)); out(root, 'left-a', mo(r.leftA)); out(root, 'left-b', mo(r.leftB));

    const notes = [];
    if (r.leftA < 0 || r.leftB < 0) notes.push(`This split costs ${r.leftA < 0 && r.leftB < 0 ? 'both of you more than you take' : r.leftA < 0 ? 'you more than you take' : 'your partner more than they take'} home. Try another way to split it, or look at which bills could come down.`);
    if (own.a || own.b) notes.push(`We're using the take-home pay you typed in for ${own.a && own.b ? 'both of you' : own.a ? 'you' : 'your partner'}.`);
    out(root, 'check', notes.join(' '));

    const box = $('[data-out="saving"]'); box.hidden = !compare;
    if (compare) {
      const nowA = num(root, 'now-a'), nowB = num(root, 'now-b');
      if (nowA === null || nowB === null) return false;
      const save = nowA + nowB - total;
      const each = (x, who) => Math.abs(x) < 0.5 ? `${who} would pay about the same` : `${who} would pay ${mo(Math.abs(x))} ${x > 0 ? 'less' : 'more'} a month`;
      box.innerHTML = (Math.abs(save) < 0.5 ? 'Moving in together would cost about the same as you pay now.' : save > 0 ? `Moving in together would save you <strong>${mo(save)} a month</strong> between you, or about ${mo(save * 12)} a year.` : `Moving in together would cost <strong>${mo(-save)} a month more</strong> between you.`) + ` ${each(nowA - r.a, 'You')}, and ${each(nowB - r.b, 'your partner')}.`;
    }

    // Round each line so the two shares always add up to the total shown
    const line = (label, v, cls) => { const t = Math.round(v), a = Math.round(v * r.shareA); return `<tr${cls ? ` class="${cls}"` : ''}><td>${label}</td><td>${mo(t)}</td><td>${mo(a)}</td><td>${mo(t - a)}</td></tr>`; };
    out(root, 'table', BILLS.map(([, l], i) => vals[i] > 0 ? line(l || (mortgage ? 'Mortgage' : 'Rent'), vals[i]) : '').join('') + `<tr class="total-row"><td>Total</td><td>${mo(total)}</td><td>${mo(r.a)}</td><td>${mo(r.b)}</td></tr>`);
    const ways = [['pay', 'By take-home pay'], ['half', '50/50']].filter(([k]) => k !== mode && !(k === 'pay' && netA + netB === 0));
    out(root, 'ways', ways.map(([k, l]) => { const w = splitBills({ netA, netB, total, mode: k }); return `<tr><td>${l}</td><td>${mo(w.a)}</td><td>${mo(w.b)}</td></tr>`; }).join(''));
  });
})();
