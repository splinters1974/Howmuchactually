/* Nursery costs after the free hours and Tax-Free Childcare, against take-home pay (England) */
(function () {
  const { kit, nurseryCost, TAX, CHILDCARE } = window.HMA; const { num, bind, out, m, anyNull } = kit;
  const root = document.querySelector('[data-calc]');
  const chk = (id) => root.querySelector('#' + id).checked;
  const partner = root.querySelector('[data-partner]');
  const showPartner = () => { partner.hidden = chk('single'); };
  root.querySelector('#single').addEventListener('change', showPartner); showPartner();
  bind(root, () => {
    const single = chk('single');
    const v = { dayRate: num(root, 'rate'), hoursDay: num(root, 'hours'), daysWeek: num(root, 'days'), weeks: num(root, 'weeks'), extrasWeek: num(root, 'extras'), aSal: num(root, 'a-sal'), aPen: num(root, 'a-pen') };
    const p = single ? {} : { bSal: num(root, 'b-sal'), bPen: num(root, 'b-pen') };
    if (anyNull(v) || anyNull(p)) return false;
    if (v.daysWeek > 7) return 'Days a week needs to be 7 or less.';
    if (v.hoursDay > 24) return 'Hours in a nursery day needs to be 24 or less.';
    if (v.weeks > 52) return 'Weeks a year needs to be 52 or less.';
    if (v.aPen > 100 || (p.bPen || 0) > 100) return 'Pension contributions need to be 100% or less.';
    const sac = chk('sac');
    const parents = [{ gross: v.aSal, pensionPct: v.aPen, sacrifice: sac }];
    if (!single) parents.push({ gross: p.bSal, pensionPct: p.bPen, sacrifice: sac });
    const age = root.querySelector('#age').value;
    const r = nurseryCost({ age, dayRate: v.dayRate, hoursDay: v.hoursDay, daysWeek: v.daysWeek, weeks: v.weeks, extrasWeek: v.extrasWeek, stretched: chk('stretch'), disabled: chk('disabled'), parents });
    const yr = (x) => m(x, { whole: true });
    const hrs = (h) => Math.round(h).toLocaleString('en-GB');

    let verdict = `Nursery will cost you about <span class="warn">${yr(r.net)} a year</span>, or ${yr(r.month)} a month`;
    const helps = [];
    if (r.freeHours > 0) helps.push(`${hrs(r.freeHours)} free hours`);
    if (r.tfc > 0) helps.push(`${yr(r.tfc)} of Tax-Free Childcare`);
    verdict += helps.length ? `, after ${helps.join(' and ')}.` : '.';
    if (v.aSal > 0) verdict += r.left >= 0
      ? ` That leaves <span class="save">${yr(r.left)}</span> of your take-home pay, about ${yr(r.left / 12)} a month.`
      : ` That's <span class="warn">${yr(-r.left)} more</span> than your take-home pay.`;
    out(root, 'verdict', verdict);
    out(root, 'year', yr(r.net)); out(root, 'month', yr(r.month));

    const rows = [
      ['Nursery fees', yr(r.fee)],
      ['Extra charges (meals, nappies)', yr(r.extras)],
      [`Free hours (${hrs(r.freeHours)} hours)`, r.freeValue ? '−' + yr(r.freeValue) : yr(0)],
      ['Tax-Free Childcare', r.tfc ? '−' + yr(r.tfc) : yr(0)],
      ['You pay', yr(r.net), true],
      ['Your take-home pay', yr(r.worker.th.net)],
      ['Left after nursery', (r.left < 0 ? '−' : '') + yr(Math.abs(r.left)), true]
    ];
    out(root, 'table', rows.map(([l, x, t]) => `<tr${t ? ' class="total-row"' : ''}><td>${l}</td><td>${x}</td></tr>`).join(''));

    const notes = [];
    if (r.anyOver && r.allEarn) {
      const who = single ? 'Your' : r.people.length > 1 && r.people[0].overLimit && r.people[1].overLimit ? 'Both your' : r.people[0].overLimit ? 'Your' : "Your partner's";
      notes.push(`${who} adjusted net income is over ${m(CHILDCARE.aniLimit, { whole: true })}, so you lose ${r.lost >= 1 ? `about ${yr(r.lost)} a year of help` : 'Tax-Free Childcare'}. Paying ${r.pensionToFix.map((x) => yr(x)).join(' and ')} more a year into a pension would bring ${r.pensionToFix.length > 1 ? 'you both' : 'that'} back under the limit.`);
    } else if (!r.allEarn) {
      notes.push(`To get the 30 hours and Tax-Free Childcare, ${single ? 'you need' : 'you both need'} to expect to earn at least ${m(CHILDCARE.minEarnYear, { whole: true })} a year. Parental leave and some benefits count, see the gov.uk eligibility check.`);
    }
    if (age === 'baby') notes.push('Free hours start the term after your child turns 9 months. Tax-Free Childcare can help before then.');
    if (age === 'preschool' && !r.working) notes.push(`${r.anyOver ? 'You still get' : 'You get'} the 15 free hours a week for 38 weeks (${CHILDCARE.universalHours} a year) that every 3 and 4-year-old gets, whatever their parents earn.`);
    if (r.freeHours > 0 && r.freeHours < r.entitledHours - 1) notes.push(`Your child is entitled to ${hrs(r.entitledHours)} free hours a year but only attends enough to use ${hrs(r.freeHours)}.`);
    out(root, 'note', notes.join(' '));
    out(root, 'rate-label', `England, tax year ${TAX.year}`);
  });
})();
