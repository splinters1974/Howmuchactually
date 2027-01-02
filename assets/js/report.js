/*
 * Branded PDF report for any calculator page. Loaded only when someone presses "Download PDF".
 * Reads what is on the page (inputs, result, method, sources) so no calculator needs its own code.
 * Built entirely in the browser with jsPDF (MIT). Nothing is sent to a server.
 */
(function () {
  'use strict';
  // Brand v1.0: navy #10243C, action red #C9252D, orange dot #F59A23 (decoration only), paper #F6F2EA, slate #475569
  const NAVY = [16, 36, 60], RED = [201, 37, 45], ORANGE = [245, 154, 35], CREAM = [246, 242, 234], INK = [16, 36, 60], MUTED = [71, 85, 105], LINE = [211, 216, 223], SOFT = [169, 184, 204];
  const W = 210, H = 297, M = 16, CW = W - M * 2;

  // Helvetica in PDFs only covers Western European characters, so tidy anything else
  const clean = (s) => String(s || '').replace(/ /g, ' ').replace(/[−‐‑]/g, '-').replace(/≈/g, '~').replace(/[→]/g, 'to').replace(/×/g, 'x')
    .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim()
    .replace(/[^\x20-\x7e£°·é–—•…€]/g, '');
  const text = (el) => clean(el ? el.textContent : '');

  function loadImage(src) {
    return new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  }

  // ---- Read the page ----
  function readInputs(root) {
    if (typeof root.reportInputs === 'function') return root.reportInputs().map(([a, b]) => [clean(a), clean(b)]);
    const form = root.querySelector('form') || root;
    const rows = [];
    let section = '';
    form.querySelectorAll('legend, input, select').forEach((el) => {
      if (el.closest('[hidden]') || el.closest('[data-no-share]')) return;
      if (el.tagName === 'LEGEND') { section = text(el); return; }
      if (el.type === 'radio') {
        if (!el.checked) return;
        const fs = el.closest('fieldset');
        const lab = form.querySelector(`label[for="${el.id}"]`);
        rows.push([fs ? text(fs.querySelector('legend')) : section, text(lab)]);
        return;
      }
      if (el.type === 'checkbox') {
        const lab = el.closest('label') || form.querySelector(`label[for="${el.id}"]`);
        if (el.checked) rows.push([text(lab), 'Yes']);
        return;
      }
      if (el.type === 'hidden' || el.type === 'button') return;
      const lab = form.querySelector(`label[for="${el.id}"]`);
      if (!lab) return;
      let v = el.tagName === 'SELECT' ? text(el.options[el.selectedIndex]) : clean(el.value);
      if (v === '') return;
      const unit = el.parentElement.querySelector('span');
      if (unit && el.parentElement.classList.contains('input-unit')) v = unit.textContent.trim() === '£' ? '£' + v : v + ' ' + clean(unit.textContent);
      let name = text(lab);
      if (section && !name.toLowerCase().includes(section.toLowerCase()) && section !== name) name = section + ': ' + name;
      rows.push([name, v]);
    });
    // De-duplicate identical rows (rate legends repeat)
    return rows.filter((r, i) => r[0] && rows.findIndex((x) => x[0] === r[0] && x[1] === r[1]) === i);
  }

  function readResult(root) {
    const card = root.querySelector('.result-card');
    const blocks = [];
    const walk = (node) => {
      [...node.children].forEach((el) => {
        if (el.tagName === 'NOSCRIPT') return; // its text is for people without JavaScript, never for the PDF
        if (el.matches('.result-actions, .reminders, button, [hidden], script, .sr-only')) return;
        if (getComputedStyle(el).display === 'none') return;
        if (el.matches('.tag')) blocks.push({ t: 'tag', v: text(el) });
        else if (el.matches('.verdict')) blocks.push({ t: 'verdict', v: text(el) });
        else if (el.matches('.total-box')) blocks.push({ t: 'stats', v: [...el.children].map((c) => [text(c.querySelector('small')), text(c.querySelector('[data-out]'))]).filter((x) => x[1]) });
        else if (el.matches('.cost-split')) blocks.push({ t: 'stats', v: [...el.children].filter((c) => getComputedStyle(c).display !== 'none').map((c) => [text(c.querySelector('.label')), text(c.querySelector('.val'))]).filter((x) => x[1]) });
        else if (el.matches('ul.bars')) blocks.push({ t: 'bars', v: [...el.children].map((li) => { const sp = li.querySelectorAll(':scope > span'); const fill = li.querySelector('.fill'); return [text(sp[0]), text(li.querySelector('.v') || sp[sp.length - 1]), fill ? parseFloat(fill.style.width) || 0 : 0, !!(fill && fill.classList.contains('best'))]; }) });
        else if (el.matches('table')) {
          const head = [...el.querySelectorAll('thead th')].map(text);
          const body = [...el.querySelectorAll('tbody tr')].map((tr) => [...tr.children].map(text));
          if (body.length) blocks.push({ t: 'table', head, body });
        } else if (el.children.length && !el.matches('p, h3, h4') && [...el.children].some((c) => getComputedStyle(c).display !== 'inline')) walk(el);
        else { const v = text(el); if (v && v !== '–' && v !== '-') blocks.push({ t: 'p', v }); }
      });
    };
    if (card) walk(card);
    return blocks;
  }

  function readMethod() {
    const h = document.getElementById('method');
    const out = [];
    for (let el = h && h.nextElementSibling; el && el.tagName !== 'H2'; el = el.nextElementSibling) { const v = text(el); if (v) out.push(v); }
    return out.join(' ');
  }
  function readSources() {
    const h = document.getElementById('sources');
    const ul = h && h.nextElementSibling;
    return ul ? [...ul.querySelectorAll('li')].map((li) => ({ v: text(li), href: li.querySelector('a') ? li.querySelector('a').href : '' })) : [];
  }

  // ---- Draw ----
  window.HMA.report = async function (root, shareUrl) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const rootPath = document.documentElement.dataset.root || '';
    const logo = await loadImage(rootPath + 'assets/img/brand/hma-stacked-dark.png');
    const T = window.HMA_TARIFFS;
    const title = text(document.querySelector('h1'));
    const today = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London' });
    let y = 0;

    const setText = (size, style, color) => { doc.setFont('helvetica', style); doc.setFontSize(size); doc.setTextColor(...color); };
    const lh = (size) => size * 0.3528 * 1.35;
    function ensure(h) { if (y + h > H - 22) { doc.addPage(); y = M + 4; } }
    function para(str, size = 10, style = 'normal', color = INK, x = M, width = CW, gap = 2) {
      setText(size, style, color);
      const lines = doc.splitTextToSize(clean(str), width);
      lines.forEach((ln) => { ensure(lh(size)); doc.text(ln, x, y + lh(size) * 0.75); y += lh(size); });
      y += gap;
    }
    function heading(str) {
      ensure(26); y += 3;
      setText(12.5, 'bold', NAVY); doc.text(clean(str), M, y + 4.5); y += 7;
      doc.setDrawColor(...LINE); doc.setLineWidth(0.3); doc.line(M, y, W - M, y); y += 4;
    }
    function table(head, body, widths) {
      const cols = (head.length || body[0].length);
      widths = widths || (cols === 2 ? [CW * 0.62, CW * 0.38] : Array(cols).fill(CW / cols).map((w, i) => i === 0 ? CW / cols * 1.4 : CW / cols * (1 - 0.4 / (cols - 1))));
      const rowH = 7;
      const drawRow = (cells, bold, fill) => {
        const wrapped = cells.map((c, i) => doc.splitTextToSize(clean(c), widths[i] - 4));
        const h = Math.max(rowH, Math.max(...wrapped.map((w) => w.length)) * 4.2 + 2.8);
        ensure(h);
        if (fill) { doc.setFillColor(...fill); doc.rect(M, y, CW, h, 'F'); }
        let x = M;
        wrapped.forEach((w, i) => {
          setText(bold ? 8.5 : 9.5, bold ? 'bold' : 'normal', bold ? MUTED : INK);
          const right = i > 0;
          w.forEach((ln, k) => doc.text(ln, right ? x + widths[i] - 2 : x + 2, y + 4.8 + k * 4.2, right ? { align: 'right' } : undefined));
          x += widths[i];
        });
        y += h;
        doc.setDrawColor(...LINE); doc.setLineWidth(0.2); doc.line(M, y, W - M, y);
      };
      if (head.length) drawRow(head.map((h) => h.toUpperCase()), true, null);
      body.forEach((r, i) => drawRow(r, false, i % 2 ? [250, 248, 244] : null));
      y += 4;
    }

    // Header band
    doc.setFillColor(...NAVY); doc.rect(0, 0, W, 30, 'F');
    doc.setFillColor(...RED); doc.rect(0, 30, W, 1.2, 'F');
    if (logo) { const lw = 34, lhh = lw * logo.naturalHeight / logo.naturalWidth; doc.addImage(logo, 'PNG', M - 1, 3, lw, lhh); }
    setText(8.5, 'normal', [220, 226, 234]);
    doc.text('Find out what things really cost.', M + 0.3, 25.5);
    setText(9, 'normal', [210, 216, 230]);
    doc.text('Your results', W - M, 12.5, { align: 'right' });
    setText(10.5, 'bold', [255, 255, 255]);
    doc.text(today, W - M, 18.5, { align: 'right' });
    y = 41;

    para(title, 19, 'bold', NAVY, M, CW, 1);
    setText(9, 'normal', MUTED);
    const metaFirst = text(document.querySelector('.page-meta span'));
    const areaPart = document.querySelector('[data-area]') && T ? `Prices for: ${T.areaLabel()}.  ` : '';
    para(`${areaPart}${metaFirst}${metaFirst ? '.' : ''}`, 9, 'normal', MUTED, M, CW, 5);

    // Result
    const blocks = readResult(root);
    const verdict = blocks.find((b) => b.t === 'verdict');
    const tag = blocks.find((b) => b.t === 'tag');
    if (verdict) {
      setText(12, 'bold', INK);
      const lines = doc.splitTextToSize(verdict.v, CW - 14);
      const boxH = lines.length * lh(12) + (tag ? 13 : 9);
      ensure(boxH);
      doc.setFillColor(...CREAM); doc.roundedRect(M, y, CW, boxH, 2.5, 2.5, 'F');
      doc.setFillColor(...ORANGE); doc.rect(M, y, 1.6, boxH, 'F');
      let yy = y + 6.5;
      if (tag) { setText(8, 'bold', MUTED); doc.text(tag.v, M + 7, yy); yy += 5.5; }
      setText(12, 'bold', INK); lines.forEach((ln) => { doc.text(ln, M + 7, yy + 1); yy += lh(12); });
      y += boxH + 6;
    }
    blocks.forEach((b) => {
      if (b.t === 'stats' && b.v.length) {
        const n = b.v.length, gap = 4, bw = (CW - gap * (n - 1)) / n;
        ensure(22);
        b.v.forEach(([label, val], i) => {
          const x = M + i * (bw + gap);
          doc.setDrawColor(...LINE); doc.setFillColor(255, 255, 255); doc.setLineWidth(0.3); doc.roundedRect(x, y, bw, 19, 2, 2, 'FD');
          setText(8.5, 'normal', MUTED); doc.text(doc.splitTextToSize(label, bw - 8)[0] || '', x + 4, y + 6);
          setText(15, 'bold', NAVY); doc.text(val, x + 4, y + 14.5);
        });
        y += 25;
      } else if (b.t === 'bars' && b.v.length) {
        b.v.forEach(([label, val, pct, best]) => {
          ensure(8);
          setText(9.5, 'normal', INK); doc.text(doc.splitTextToSize(label, 62)[0], M, y + 4);
          doc.setFillColor(236, 239, 243); doc.roundedRect(M + 66, y + 1.2, 86, 3.6, 1.6, 1.6, 'F');
          if (pct > 0) { doc.setFillColor(...(best ? NAVY : SOFT)); doc.roundedRect(M + 66, y + 1.2, Math.max(2, 86 * Math.min(pct, 100) / 100), 3.6, 1.6, 1.6, 'F'); }
          setText(9.5, 'bold', INK); doc.text(val, W - M, y + 4, { align: 'right' });
          y += 7.5;
        });
        y += 3;
      } else if (b.t === 'table') {
        table(b.head, b.body);
      } else if (b.t === 'p') {
        para(b.v, 9.5, 'normal', INK, M, CW, 2);
      }
    });

    // Inputs
    const inputs = readInputs(root);
    if (inputs.length) { heading('What you told us'); table([], inputs); }

    const method = readMethod();
    if (method) { heading('How we worked it out'); para(method, 9.5, 'normal', INK); }

    const sources = readSources();
    if (sources.length) {
      heading('Where our figures come from');
      sources.forEach((s) => {
        setText(9, 'normal', INK);
        const lines = doc.splitTextToSize('• ' + s.v, CW);
        lines.forEach((ln, i) => {
          ensure(lh(9));
          if (i === 0 && s.href) doc.textWithLink(ln, M, y + lh(9) * 0.75, { url: s.href }); else doc.text(ln, M + (i ? 2.5 : 0), y + lh(9) * 0.75);
          y += lh(9);
        });
        y += 1;
      });
    }

    // Link back to the live result
    ensure(20); y += 4;
    doc.setFillColor(...CREAM); doc.roundedRect(M, y, CW, 15, 2, 2, 'F');
    setText(9.5, 'bold', NAVY); doc.text('Want to change the numbers or check for new prices?', M + 5, y + 6);
    setText(8.5, 'normal', RED);
    const shortUrl = shareUrl.length > 95 ? shareUrl.split('#')[0] : shareUrl;
    doc.textWithLink(doc.splitTextToSize(clean(shortUrl), CW - 10)[0], M + 5, y + 11, { url: shareUrl });
    y += 18;

    // Footer on every page
    const pages = doc.getNumberOfPages();
    for (let i = 1; i <= pages; i++) {
      doc.setPage(i);
      doc.setDrawColor(...LINE); doc.setLineWidth(0.3); doc.line(M, H - 16, W - M, H - 16);
      setText(7.5, 'normal', MUTED);
      doc.text(doc.splitTextToSize('These are estimates to help you think things through, not financial or professional advice. Please check your own bill and supplier before you decide. Price cap data © Crown copyright, Ofgem, under the Open Government Licence v3.0.', CW - 48), M, H - 11.5);
      setText(8, 'bold', NAVY);
      doc.text('HowMuchActually.com', W - M, H - 11.5, { align: 'right' });
      setText(7.5, 'normal', MUTED);
      doc.text(`Page ${i} of ${pages}`, W - M, H - 7.5, { align: 'right' });
    }

    const slug = location.pathname.split('/').filter((p) => p && p !== 'index.html').pop() || 'report';
    const date = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' });
    doc.setProperties({ title: `${title} | How Much Actually?`, subject: 'Your cost report', creator: 'HowMuchActually.com' });
    doc.save(`how-much-actually-${slug}-${date}.pdf`);
    window.HMA.say('Your PDF has downloaded.');
  };
})();
