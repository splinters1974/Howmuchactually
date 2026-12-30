/* Council tax band check: today's value back to 1991 (2003 in Wales) by regional house prices */
(function () {
  const { kit, councilTaxBand, CT_BANDS } = window.HMA; const { num, bind, out, m } = kit;
  const root = document.querySelector('[data-calc]');
  const $ = (id) => root.querySelector('#' + id);
  bind(root, () => {
    const value = num(root, 'value');
    if (value === null) return false;
    const r = councilTaxBand({ value, region: $('region').value });
    const mine = $('band').value, order = r.bands.map(([, b]) => b);
    if (!order.includes(mine)) return 'Band I only exists in Wales. Pick your band from A to H.';
    const ext = $('ext').checked;
    const w = (x) => m(x, { whole: true });
    const iMine = order.indexOf(mine), iEst = order.indexOf(r.band), iLow = order.indexOf(r.low);
    let v;
    if (iMine > iEst && iMine > order.indexOf(r.high)) v = `Your home looks like a band ${r.band}, but you're in band ${mine}. <span class="save">It could be worth checking</span>: look at the bands of similar homes nearby first.`;
    else if (iMine > iEst) v = `Our estimate is band ${r.band}, lower than yours, but it's close to the edge. Compare with identical homes nearby before you do anything.`;
    else if (iMine < iLow) v = `Your band (${mine}) looks low for a home like yours. Don't challenge it: a review could put it up.`;
    else v = `Band ${mine} looks about right for a home worth that today. A challenge is unlikely to bring it down.`;
    out(root, 'verdict', v);
    out(root, 'past', w(r.past));
    out(root, 'likely', r.low === r.high ? r.band : `${r.low} to ${r.high}`);
    let lo = 0;
    out(root, 'table', r.bands.map(([lim, b]) => { const range = lim === Infinity ? `Over ${w(lo)}` : lo === 0 ? `Up to ${w(lim)}` : `${w(lo + 1)} to ${w(lim)}`; lo = lim; const tag = [b === mine ? 'yours' : '', b === r.band ? 'our estimate' : ''].filter(Boolean).join(', '); return `<tr${b === r.band ? ' class="total-row"' : ''}><td>${b}${tag ? ` (${tag})` : ''}</td><td>${range}</td></tr>`; }).join(''));
    const notes = [`Prices in your region have changed by about ${Math.round(1 / r.ratio * 10) / 10} times since ${r.year}.`];
    if (ext) notes.push("As your home has been extended or improved since then, its value on the valuation date was probably lower than this, so your band may be fairer than it looks. Value it as it was before the work.");
    out(root, 'note', notes.join(' '));
    out(root, 'rate-label', `${r.nation === 'wales' ? 'Wales, 2003 values' : r.nation === 'scotland' ? 'Scotland, 1991 values' : 'England, 1991 values'}`);
  });
})();
