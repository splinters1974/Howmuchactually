"""Reads the starting answer off every calculator and saves it in src/data/default-results.json, so the build can write it
into the page itself. Run after changing a calculator, its starting figures or the price cap rates:
  node build.mjs && python3 tools/default-results.py && node build.mjs
Each calculator is read twice: at prices up to 31 December 2026 ("now") and from 1 January 2027 ("jan")."""
import json, re, os, sys, threading, functools, http.server, datetime
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{srv.server_port}/'
pages = {}
for d, _, fs in os.walk('uk'):
    if 'index.html' in fs:
        m = re.search(r'class="calc-layout" data-calc="([\w-]+)"', open(f'{d}/index.html', encoding='utf8').read())
        if m: pages[m[1]] = d + '/'
JS = """() => Object.fromEntries([...document.querySelectorAll('.result-card [data-out]')].filter(e => !e.hidden && !e.closest('[hidden]') && e.innerHTML.trim() && e.innerHTML.length < 6000).map(e => [e.dataset.out, e.innerHTML.trim()]))"""
out = {}
with sync_playwright() as p:
    b = p.chromium.launch()
    for period, day in (('now', '2026-12-31T12:00:00'), ('jan', '2027-01-02T12:00:00')):
        c = b.new_context(viewport={'width': 1280, 'height': 900}, timezone_id='Europe/London'); c.route('**/*googletagmanager*', lambda r: r.abort())
        for cid, path in sorted(pages.items()):
            pg = c.new_page(); pg.clock.set_fixed_time(datetime.datetime.fromisoformat(day)); pg.goto(base + path); pg.wait_for_timeout(150)
            out.setdefault(cid, {})[period] = pg.evaluate(JS); pg.close()
json.dump(out, open('src/data/default-results.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1, sort_keys=True)
print(len(out), 'calculators read')
