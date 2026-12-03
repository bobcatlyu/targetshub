'use strict';
const fs = require('fs');
const path = require('path');
const { buildPlaybookPage, loadDB, esc } = require('./playbook-shell.cjs');
const { versionAssets } = require('./version-assets.cjs');

const srcDir = 'D:/Bob/OneDrive/Reports/Output/2026-12-02';

const CLASS_MAP = {
  'block': 'pb-block',
  'hero': 'pb-hero',
  'hero-kicker': 'pb-kicker',
  'pill': 'pb-pill',
  'brand': 'pb-pill-brand',
  'scope': 'pb-pill-scope',
  'hero-title-row': 'pb-title-row',
  'hero-gene': 'pb-gene',
  'hero-sub': 'pb-sub',
  'thesis-box': 'pb-thesis',
  'snapshot-grid': 'pb-snapshot-grid',
  'snap-card': 'pb-snap-card',
  'snap-label': 'pb-snap-label',
  'sec-head': 'pb-sec-head',
  'sec-title-wrap': 'pb-sec-title-wrap',
  'sec-no': 'pb-sec-no',
  'sec-sub': 'pb-sec-sub',
  'diagram-card': 'pb-diagram-card',
  'diagram-head': 'pb-diagram-head',
  'svg-wrap': 'pb-svg-wrap',
  'diagram-note': 'pb-diagram-note',
  'bio-grid': 'pb-bio-grid',
  'bio-card': 'pb-bio-card',
  'bio-card-top': 'pb-bio-card-top',
  'bio-idx': 'pb-bio-idx',
  'pitfall-box': 'pb-pitfall-box',
  'pitfall-title': 'pb-pitfall-title',
  'pitfall-grid': 'pb-pitfall-grid',
  'table-wrap': 'pb-table-wrap',
  'drug-name': 'pb-drug-name',
  'drug-en': 'pb-drug-en',
  'status-chip': 'pb-status-chip',
  'status-approved': 'pb-status-approved',
  'status-contrast': 'pb-status-contrast',
  'fc-tag': 'pb-fc-tag',
  'funnel-strip': 'pb-funnel-strip',
  'funnel-step': 'pb-funnel-step',
  'toolbar': 'pb-toolbar',
  'filter-chips': 'pb-filter-chips',
  'chip': 'pb-chip',
  'btn': 'pb-btn',
  'assay-list': 'pb-assay-list',
  'assay-card': 'pb-assay-card',
  'assay-sum-left': 'pb-assay-sum-left',
  'assay-num': 'pb-assay-num',
  'assay-title': 'pb-assay-title',
  'assay-sum-right': 'pb-assay-sum-right',
  'stage-badge': 'pb-stage-badge',
  'res-badge': 'pb-res-badge',
  'chev': 'pb-chev',
  'assay-body': 'pb-assay-body',
  'assay-q': 'pb-assay-q',
  'assay-kv': 'pb-assay-kv',
  'kv-box': 'pb-kv-box',
  'kv-label': 'pb-kv-label',
  'prod-list': 'pb-prod-list',
  'prod-card': 'pb-prod-card',
  'prod-top': 'pb-prod-top',
  'fit-tag': 'pb-fit-tag',
  'fit-direct': 'pb-fit-direct',
  'fit-partial': 'pb-fit-partial',
  'prod-vendor': 'pb-prod-vendor',
  'prod-foot': 'pb-prod-foot',
  'assay-pitfall': 'pb-assay-pitfall',
  'assay-meta-foot': 'pb-assay-meta-foot',
  'cite': 'pb-cite',
  'ref-list': 'pb-ref-list',
  'ref-item': 'pb-ref-item',
  'ref-n': 'pb-ref-n',
  'ref-title': 'pb-ref-title',
  'ref-meta': 'pb-ref-meta',
  'ref-cat': 'pb-ref-cat',
};

const DRUG_ROW_ENHANCEMENTS = {
  pd1: [
    { match: '帕博利珠单抗', id: 'drug-pembrolizumab' },
    { match: '纳武利尤单抗', id: 'drug-nivolumab' },
    { match: '依沃西单抗', id: 'drug-ivonescimab', cross: [{ target: 'vegf', name: 'VEGF', drugId: 'ivonescimab' }] },
    { match: 'Opdualag', id: 'drug-nivolumab-relatlimab', cross: [{ target: 'lag3', name: 'LAG-3', drugId: 'nivolumab-relatlimab' }] },
  ],
  glp1: [
    { match: '司美格鲁肽', id: 'drug-semaglutide' },
    { match: '替尔泊肽', id: 'drug-tirzepatide', cross: [{ target: 'gipr', name: 'GIPR', drugId: 'tirzepatide' }] },
  ],
  il13: [
    { match: 'Lebrikizumab', id: 'drug-lebrikizumab' },
    { match: 'Dupilumab', id: 'drug-dupilumab', cross: [{ target: 'il4ra', name: 'IL-4Rα', drugId: 'dupilumab' }] },
  ],
};

function convertPlaybook(targetId, srcFile, db) {
  const raw = fs.readFileSync(path.join(srcDir, srcFile), 'utf8');
  const t = db.targets.find(x => x.id === targetId);

  // Extract meta description
  const descMatch = raw.match(/<meta name="description" content="([^"]+)">/);
  const description = descMatch ? descMatch[1] : t.summary;

  // Extract toc-meta items from standalone left toc -> inject into .pb-hero-meta
  const metaBlockMatch = raw.match(/<div class="toc-meta">([\s\S]*?)<\/div>\s*<\/aside>/);
  let heroMetaHtml = '';
  if (metaBlockMatch) {
    const items = [...metaBlockMatch[1].matchAll(/<div><span>([^<]+)<\/span><strong>([^<]+)<\/strong><\/div>/g)];
    if (items.length) {
      heroMetaHtml = '\n          <div class="pb-hero-meta">' +
        items.map(([, k, v]) => `<span>${k}：<strong>${v}</strong></span>`).join('') +
        '</div>';
    }
  }

  // Extract <main>...</main> inner HTML
  const mainMatch = raw.match(/<main>([\s\S]*?)<\/main>/);
  if (!mainMatch) throw new Error('No <main> found in ' + srcFile);
  let html = mainMatch[1];

  // Remove standalone footer (site preserves .detail-bottom and .detail-footer)
  html = html.replace(/\s*<footer class="page-footer">[\s\S]*?<\/footer>\s*/g, '\n');

  // Append hero meta bar before closing .hero div
  if (heroMetaHtml) {
    html = html.replace(
      /(<div class="snapshot-grid">[\s\S]*?<\/div>\s*<\/div>\s*<\/section>)/,
      m => m.replace(/(<\/div>\s*<\/section>)$/, heroMetaHtml + '\n        $1')
    );
  }

  // Add pb-table class to bare <table>
  html = html.replace(/<table>/g, '<table class="pb-table">');

  // Remap class names
  html = html.replace(/class="([^"]+)"/g, (_m, clsStr) => {
    const mapped = clsStr.trim().split(/\s+/).map(c => CLASS_MAP[c] || c);
    return `class="${mapped.join(' ')}"`;
  });

  // Convert inline contrast row style to class
  html = html.replace(/<tr style="background:#f9fafd">/g, '<tr class="pb-contrast-row">');

  // Convert inline stage-badge invivo style to class
  html = html.replace(/<span class="pb-stage-badge" style="[^"]+">/g, '<span class="pb-stage-badge invivo">');

  // Convert inline onclick handlers to data-* attributes handled by playbook.js
  html = html.replace(/onclick="jumpToAssay\('([^']+)'\);?\s*(?:return false;)?"/g, 'data-jump-assay="$1"');
  html = html.replace(/onclick="expandAllAssays\(true\)"/g, 'data-action="expand-assays" data-value="open"');
  html = html.replace(/onclick="expandAllAssays\(false\)"/g, 'data-action="expand-assays" data-value="close"');

  // Add drug row IDs and cross-target links
  const drugRules = DRUG_ROW_ENHANCEMENTS[targetId] || [];
  html = html.replace(/(<section id="drugs"[\s\S]*?<\/section>)/, sec => {
    const seen = new Set();
    const updated = sec.replace(/<tr>([\s\S]*?)<\/tr>/g, (row, inner) => {
      const name = inner.match(/<span class="pb-drug-name">([^<]+)<\/span>/)?.[1];
      const rule = drugRules.find(r => r.match === name);
      if (!rule) return row;
      if (seen.has(rule.id)) throw new Error('Duplicate drug row: ' + rule.id);
      seen.add(rule.id);
      const links = (rule.cross || []).map(c => `<br><a class="pb-drug-link" href="../../targets/${c.target}/#drug-${c.drugId}">另见 ${c.name} 页中的同一药物 →</a>`).join('');
      const cells = inner.split('</td>');
      cells[1] += links;
      return `<tr id="${rule.id}">${cells.join('</td>')}</tr>`;
    });
    if (seen.size !== drugRules.length) throw new Error('Missing drug row in ' + targetId);
    return updated;
  });

  // Append original gaps boundary note at bottom of #references if present
  if (t && t.gaps) {
    html = html.replace(
      /(<\/ol>\s*<\/section>\s*$)/,
      `</ol>\n        <p class="pb-gaps"><strong>本页收录边界</strong>　${esc(t.gaps)}</p>\n      </section>`
    );
  }

  return buildPlaybookPage(targetId, { description, mainInnerHtml: html.trim() });
}

const db = loadDB();
const results = [
  convertPlaybook('pd1', 'pd1-target-playbook.html', db),
  convertPlaybook('glp1', 'glp1-target-playbook.html', db),
  convertPlaybook('il13', 'il13-target-playbook.html', db),
];
const ver = versionAssets();
console.log(JSON.stringify({ results, versionAssets: ver }, null, 2));
