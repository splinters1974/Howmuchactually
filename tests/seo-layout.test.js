// The short answer, next steps and bill alerts on every calculator page, and search titles set only once
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..');
const pages = fs.readdirSync(path.join(root, 'uk'), { recursive: true }).filter((f) => f.endsWith('index.html')).map((f) => [f, fs.readFileSync(path.join(root, 'uk', f), 'utf8')]);
const calcs = pages.filter(([, h]) => h.includes('class="after-result'));
test('every calculator page has a short answer and two or three next steps', () => {
  assert.ok(calcs.length >= 51);
  for (const [f, h] of calcs) {
    const a = h.match(/class="answer-box">([\s\S]*?)<\/div>/)[1].replace(/<[^>]+>/g, '').split(/\s+/).length;
    assert.ok(a <= 62, `${f} answer is ${a} words`);
    const n = (h.match(/data-ga-link="after_result"/g) || []).length;
    assert.ok(n === 2 || n === 3, `${f} has ${n} next steps`);
  }
});
test('no page has more than one bill alerts form, and each keeps its consent and spam fields', () => {
  for (const [f, h] of pages) {
    const n = (h.match(/name="bill-alerts"/g) || []).length;
    assert.ok(n <= 1, f);
    if (n) for (const x of ['name="consent"', 'name="website"', 'name="form-name"']) assert.ok(h.includes(x), `${f} ${x}`);
  }
});
test('each page has one entry in seo.mjs and no two pages share a title', () => {
  const keys = [...fs.readFileSync(path.join(root, 'src/data/seo.mjs'), 'utf8').matchAll(/^ {2}['"](uk\/[^'"]*)['"]:/gm)].map((m) => m[1]);
  assert.strictEqual(new Set(keys).size, keys.length);
  const t = pages.map(([, h]) => h.match(/<title>(.*?)<\/title>/)[1]);
  assert.strictEqual(new Set(t).size, t.length);
});
