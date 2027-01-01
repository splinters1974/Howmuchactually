const test = require('node:test');
const assert = require('node:assert');
const { pick } = require('../assets/js/start.js');
const load = () => Promise.all([import('../src/data/start.mjs'), import('../src/data/calculators.mjs')]);
const subsets = (a) => a.reduce((s, x) => s.concat(s.map((y) => [...y, x])), [[]]);

test('home page questions: every calculator can come up, and every answer gives three that suit it', async () => {
  const [{ START, GOALS }, { CALCS }] = await load();
  const seen = new Set(), listed = new Set();
  for (const day of ['2027-01-15', '2027-12-05']) for (const t of START.topics) {
    t.picks.forEach((p) => { listed.add(p.path); p.on.forEach((o) => assert.ok(t.options.some(([id]) => id === o), `${t.id}: ${o}`)); });
    for (const like of subsets(t.options.map(([id]) => id)).filter((s) => s.length <= 2)) for (const goal of [undefined, ...GOALS.map(([id]) => id)]) {
      const r = pick(START, { topic: t.id, like, goal }, day);
      assert.equal(new Set(r.map((p) => p.path)).size, 3);
      if (like.length) assert.ok(r[0].on.some((o) => like.includes(o)), `${t.id} ${like} ${goal}: ${r[0].path}`);
      r.forEach((p) => seen.add(p.path));
      if (like.length) r.filter((p) => p.asked).forEach((p) => assert.ok(p.on.some((o) => like.includes(o)), `${p.path} shown to someone who didn't ask`));
    }
  }
  assert.deepEqual(CALCS.map((c) => c.path).filter((p) => !seen.has(p)), [], 'calculators that never come up: add them to src/data/start.mjs');
  assert.deepEqual([...listed].filter((p) => !seen.has(p)), [], 'listed but never shown');
});

test('home page questions: dated suggestions stop by themselves', async () => {
  const [{ START }] = await load(), first = (day) => pick(START, {}, day).map((p) => p.path.split('/')[2]);
  assert.deepEqual(first('2027-01-31'), ['energy-bill-increase', 'side-income-tax-checker', 'budget-planner']);
  assert.deepEqual(first('2027-02-01'), ['energy-bill-increase', 'budget-planner', 'take-home-pay-calculator']);
  assert.equal(first('2027-06-01').length, 3);
  const up = (day) => pick(START, { topic: 'energy', like: ['up'], goal: 'claim' }, day).map((p) => p.path);
  assert.ok(up('2027-02-28').some((p) => p.includes('100-energy'))); assert.ok(!up('2027-03-01').some((p) => p.includes('100-energy')));
});
