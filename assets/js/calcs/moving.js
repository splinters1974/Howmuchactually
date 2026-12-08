/* Cost of moving house: property tax by nation plus the user's own costs */
(function () {
  const { kit, propertyTax } = window.HMA; const { num, bind, out, m, anyNull } = kit;
  const root = document.querySelector('[data-calc]');
  const chk = (id) => root.querySelector('#' + id).checked;
  const money = (x) => m(x, { whole: true });
  bind(root, () => {
    const where = root.querySelector('#nation').value;
    const nation = where === 'ni' ? 'eng' : where;
    const selling = chk('selling');
    root.querySelector('[data-sell]').hidden = !selling;
    root.querySelector('[data-only="eng"]').hidden = nation !== 'eng';
    const v = { price: num(root, 'price'), solbuy: num(root, 'solbuy'), survey: num(root, 'survey'), mfees: num(root, 'mfees'), removals: num(root, 'removals'), other: num(root, 'other') };
    const s = selling ? { sale: num(root, 'sale'), agent: num(root, 'agent'), solsell: num(root, 'solsell'), epc: num(root, 'epc') } : {};
    if (anyNull(v) || anyNull(s)) return false;
    if (selling && s.agent > 10) return 'The estate agent fee is a percentage. Most are between 1% and 3%.';
    const ftb = chk('ftb'), extra = chk('extra');
    if (ftb && extra) return "You can't be a first-time buyer if you'll own another home. Untick one of them.";
    const t = propertyTax({ nation, price: v.price, firstTime: ftb, additional: extra, nonResident: nation === 'eng' && chk('nonres') });
    const agentFee = selling ? s.sale * s.agent / 100 : 0;
    const rows = [[t.short, t.tax], ['Solicitor for the purchase', v.solbuy], ['Survey', v.survey], ['Mortgage fees', v.mfees]];
    if (selling) rows.push(['Estate agent', agentFee], ['Solicitor for the sale', s.solsell], [nation === 'sco' ? 'Home Report or EPC' : 'EPC', s.epc]);
    rows.push(['Removals', v.removals], ['Anything else', v.other]);
    const total = rows.reduce((a, r) => a + r[1], 0);
    out(root, 'verdict', `Moving will cost you about <strong>${money(total)}</strong> on top of your deposit.`);
    out(root, 'tax-label', t.short);
    out(root, 'tax', money(t.tax));
    out(root, 'rest', money(total - t.tax));
    out(root, 'table', rows.filter((r) => r[1] > 0 || r[0] === t.short).map(([l, x]) => `<tr><td>${l}</td><td>${money(x)}</td></tr>`).join('') + `<tr class="total-row"><td>Total</td><td>${money(total)}</td></tr>`);
    const notes = [];
    if (t.ftbUsed && t.ftbSaving > 0) notes.push(`First-time buyer relief saves you ${money(t.ftbSaving)}.`);
    if (ftb && !t.ftbUsed && nation === 'eng') notes.push('First-time buyer relief only applies up to £500,000, so you pay the normal rates.');
    if (ftb && nation === 'wal') notes.push("Wales doesn't have first-time buyer relief, so you pay the normal rates.");
    if (t.extraName && t.tax > 0) notes.push(`This includes the ${t.extraName}. If you're replacing your main home, you can usually claim that part back once your old home is sold, normally within three years.`);
    if (t.tax > 0) notes.push(`That's ${(Math.round(t.effective * 1000) / 10).toLocaleString('en-GB')}% of the price in tax.`);
    out(root, 'note', notes.join(' '));
    out(root, 'rate-label', { eng: where === 'ni' ? 'Northern Ireland' : 'England', sco: 'Scotland', wal: 'Wales' }[nation]);
  });
})();
