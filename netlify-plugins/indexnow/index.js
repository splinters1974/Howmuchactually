// After each successful production deploy, tells Bing (and other IndexNow search engines) which pages changed,
// so they're re-crawled within hours rather than weeks. Does nothing while robots.txt blocks crawling (the mockup).
// Changed = pages whose <lastmod> in sitemap.xml is on or after the last ping. The build sets lastmod only when a page's content changes.
const fs = require('fs');
const path = require('path');
const HOST = 'howmuchactually.com';
const KEY = 'ab40052de14eebbec93e9ff588347af8';
const STATE_DIR = '.indexnow-state';

module.exports = {
  async onSuccess({ constants, utils }) {
    if (process.env.CONTEXT !== 'production') return console.log('IndexNow: not a production deploy, skipping');
    const pub = constants.PUBLISH_DIR;
    const robots = fs.readFileSync(path.join(pub, 'robots.txt'), 'utf8');
    if (/^Disallow:\s*\/\s*$/m.test(robots)) return console.log('IndexNow: site is still blocked from search engines, skipping');
    if (!fs.existsSync(path.join(pub, KEY + '.txt'))) return console.log('IndexNow: key file missing, skipping');

    await utils.cache.restore(STATE_DIR);
    const stateFile = path.join(STATE_DIR, 'last.json');
    const last = fs.existsSync(stateFile) ? JSON.parse(fs.readFileSync(stateFile, 'utf8')).date : '0000-00-00';
    const sitemap = fs.readFileSync(path.join(pub, 'sitemap.xml'), 'utf8');
    const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc><lastmod>([^<]+)<\/lastmod>/g)].filter((m) => m[2] >= last).map((m) => m[1]);
    if (!urls.length) return console.log('IndexNow: no changed pages since ' + last);

    try {
      const res = await fetch('https://api.indexnow.org/indexnow', {
        method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({ host: HOST, key: KEY, keyLocation: 'https://' + HOST + '/' + KEY + '.txt', urlList: urls.slice(0, 10000) })
      });
      console.log('IndexNow: sent ' + urls.length + ' URL(s), response ' + res.status);
      if (res.status === 200 || res.status === 202) {
        fs.mkdirSync(STATE_DIR, { recursive: true });
        fs.writeFileSync(stateFile, JSON.stringify({ date: new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' }) }));
        await utils.cache.save(STATE_DIR);
      }
    } catch (e) {
      console.log('IndexNow: ping failed (the deploy is fine): ' + e.message);
    }
  }
};
