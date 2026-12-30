// Plain HTML tables for worked examples, so search engines and AI answers can read them without running a calculator.
// Each row's first cell is its heading. A string in `total` marks the row to stand out.
export const exTable = (caption, heads, rows, { total = null, width = 720 } = {}) => `<div class="table-scroll" tabindex="0" role="region" aria-label="${caption.replace(/"/g, '&quot;')}"><table class="period-table ex-table num" style="max-width:${width}px"><caption class="sr-only">${caption}</caption>
  <thead><tr>${heads.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead>
  <tbody>${rows.map(([h, ...cells]) => `<tr${h === total ? ' class="total-row"' : ''}><th scope="row">${h}</th>${cells.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
