'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');

function loadDB() {
  const c = {};
  vm.runInNewContext(fs.readFileSync(path.join(root, 'assets/data.js'), 'utf8'), c);
  return c.TARGET_ATLAS_DATA;
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

const STAR_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.8 5.7 6.3.9-4.6 4.5 1.1 6.3-5.6-3-5.6 3 1.1-6.3L3 9.6l6.2-.9z"/></svg>';
const BACK_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H5m5-5-5 5 5 5"/></svg>';
const LINK_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m10 13 4-4M8 15l-2 2a3.5 3.5 0 005 5l5-5a3.5 3.5 0 000-5M16 9l2-2a3.5 3.5 0 00-5-5L8 7a3.5 3.5 0 000 5"/></svg>';

function buildPlaybookPage(targetId, { description, mainInnerHtml, assayGuide }) {
  const file = path.join(root, 'targets', targetId, 'index.html');
  const orig = fs.readFileSync(file, 'utf8');
  const db = loadDB();
  const t = db.targets.find(x => x.id === targetId);
  if (!t) throw new Error('Unknown target: ' + targetId);
  // Legacy imports still pass the older six-section IL-10 and IL-13 templates.
  if (!assayGuide && ['il10', 'il13', 'il15'].includes(targetId)) {
    ({ description, mainInnerHtml, assayGuide } = require('./render-interleukin-playbooks.cjs').prepare(t));
  }

  // 1. Preserve <head> through </header>, adding playbook.css and data-playbook="v2" on <body>
  const mainStart = orig.indexOf('<main id="main"');
  if (mainStart < 0) throw new Error('Missing <main> in ' + file);
  let prefix = orig.slice(0, mainStart);

  // Ensure playbook.css is linked right after style.css
  if (!prefix.includes('assets/playbook.css')) {
    prefix = prefix.replace(
      /(<link rel="stylesheet" href="\.\.\/\.\.\/assets\/style\.css[^"]*">)/,
      '$1<link rel="stylesheet" href="../../assets/playbook.css">'
    );
  }
  // Update meta description if supplied
  if (description) {
    const d = esc(description);
    prefix = prefix
      .replace(/(<meta name="description" content=")[^"]*/, '$1' + d)
      .replace(/(<meta property="og:description" content=")[^"]*/, '$1' + d);
  }
  // Mark body as playbook v2 so render-site.cjs preserves it
  if (!prefix.includes('data-playbook="v2"')) {
    prefix = prefix.replace(/<body([^>]*)>/, '<body$1 data-playbook="v2">');
  }

  // 2. Preserve related links (.detail-bottom) and .detail-footer from existing page
  const bottomStart = orig.indexOf('<div class="detail-bottom">');
  const mainEnd = orig.indexOf('</main>');
  if (bottomStart < 0 || mainEnd < 0) throw new Error('Missing .detail-bottom or </main> in ' + file);
  const footerEnd = orig.indexOf('</footer>', bottomStart);
  if (footerEnd < 0 || footerEnd > mainEnd) throw new Error('Missing detail footer in ' + file);
  const relatedAndFooter = orig.slice(bottomStart, footerEnd + '</footer>'.length);

  // 3. Preserve tail from </main> onward, swapping app.js -> playbook.js
  let tail = orig.slice(mainEnd);
  tail = tail.replace(
    /<script defer src="\.\.\/\.\.\/assets\/(?:app|playbook)\.js[^"]*"><\/script>/,
    '<script defer src="../../assets/playbook.js"></script>'
  );

  const topRow = `<div class="pb-top-row">
  <a class="back" href="../../">${BACK_SVG}返回靶点索引</a>
  <div class="pb-actions">
    <button class="pb-btn" data-action="save" data-id="${esc(targetId)}" aria-pressed="false">${STAR_SVG}<span>收藏靶点</span></button>
    <button class="pb-btn" data-action="expand-assays" data-value="open">展开全部实验</button>
    <button class="pb-btn" data-action="print-page">打印 / 导出 PDF</button>
    <button class="pb-btn primary" data-action="copy-link">${LINK_SVG}复制页面链接</button>
  </div>
</div>`;

  const tocNav = `<nav class="pb-toc" id="pbToc" aria-label="页面目录">
  <a href="#snapshot" class="active"><span class="pb-toc-num">00</span>首屏速览</a>
  <a href="#biology"><span class="pb-toc-num">01</span>生物学与成药机制</a>
  <a href="#drugs"><span class="pb-toc-num">02</span>药物与分子设计</a>
  <a href="#funnel"><span class="pb-toc-num">03</span>研发筛选漏斗</a>
  <a href="#assays"><span class="pb-toc-num">04</span>关键实验与配置</a>
  <a href="#references"><span class="pb-toc-num">05</span>一手资料与文献</a>
</nav>`;

  const html = `${prefix}<main id="main" class="main detail-main pb-main">
${topRow}
${tocNav}
${mainInnerHtml}
${relatedAndFooter}
${tail}`;
  const page = ['pd1','vegf'].includes(targetId)
    ? require('./render-pd1-vegf.cjs').render(html, targetId)
    : assayGuide || ['glp1', 'gipr'].includes(targetId)
    ? require('./assay-guide.cjs').update(html, targetId, assayGuide)
    : html;
  fs.writeFileSync(file, page, 'utf8');
  return { targetId, file, bytes: Buffer.byteLength(page, 'utf8') };
}

module.exports = { buildPlaybookPage, loadDB, esc };
