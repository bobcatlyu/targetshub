'use strict';
(function () {
  const DB = globalThis.TARGET_ATLAS_DATA || { targets: [], drugCatalog: [], version: '1.30', reviewDate: '2026-11-06' };
  const SITE = JSON.parse(document.getElementById('site-config')?.textContent || '{}');
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Sync favorites with homepage localStorage
  let saved = [];
  try {
    const raw = JSON.parse(localStorage.getItem('target-atlas-favorites') || '[]');
    if (Array.isArray(raw)) saved = DB.targets.length ? raw.filter(id => DB.targets.some(t => t.id === id)) : raw;
  } catch {}

  let toastTimer = null;
  function toast(text) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  function syncSavedUI() {
    const cnt = $('#saved-count');
    if (cnt) cnt.textContent = saved.length;
    const tid = SITE.target;
    if (!tid) return;
    const isSaved = saved.includes(tid);
    document.querySelectorAll(`[data-action="save"][data-id="${tid}"]`).forEach(btn => {
      btn.setAttribute('aria-pressed', String(isSaved));
      btn.classList.toggle('saved', isSaved);
      const label = btn.querySelector('span');
      if (label) label.textContent = isSaved ? '已收藏' : '收藏靶点';
    });
  }

  function toggleSaved(id) {
    const on = saved.includes(id);
    saved = on ? saved.filter(x => x !== id) : [...saved, id];
    let persisted = true;
    try { localStorage.setItem('target-atlas-favorites', JSON.stringify(saved)); } catch { persisted = false; }
    syncSavedUI();
    toast(persisted ? (on ? '已取消收藏' : '已加入收藏') : '已更新本次收藏；浏览器未允许持久保存');
  }

  function renderAbout() {
    const d = $('#about');
    const c = $('#about-content');
    if (!d || !c) return;
    const tCount = DB.targets.length;
    const dCount = DB.drugCatalog.length;
    const dlCount = DB.targets.reduce((n, t) => n + (t.drugLinks?.length || 0), 0);
    const aCount = DB.targets.reduce((n, t) => n + (t.assays?.length || 0), 0);
    const pCount = DB.targets.reduce((n, t) => n + (t.products?.length || 0), 0);
    c.innerHTML = `<div class="dialog-head"><h2 id="about-title">关于 Targets Hub</h2><button class="icon-btn" data-action="about-close" aria-label="关闭说明"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg></button></div><div class="dialog-body"><p class="about-subtitle">Target Biology &amp; Functional Assays</p><p>以靶点为入口，连接生物学、药物机制、功能实验与技术资源，帮助读者从机制问题找到可用于评价的模型、读数和依据。</p><h3>收录范围</h3><p>${tCount} 个靶点／通路主题，包含 ${dCount} 个独立药物、${dlCount} 条靶点—药物关联、${aCount} 项实验任务和 ${pCount} 项技术资源。数字指本库收录量，并非市场总量。同一双抗或多靶点药物可关联多个页面。</p><h3>来源与编写原则</h3><p>内容依据监管标签、原始研究及厂商公开技术资料整理；事实、实验设计建议与适用边界分别标注。机制图为原创概念示意，不是实验结果；未补造实验曲线。每项来源保留链接、核对日期或未重访状态，便于核实具体论述。</p><p>实验方法不以上市药物使用过为收录门槛；核心评价与机制拓展用于组织阅读。产品条目分别说明模型、读数及配套要求，收录不代表性能保证或厂商推荐。产品名称及商标归相应权利人。</p><h3>时效与使用边界</h3><p>全库内容整理日期为 ${esc(DB.reviewDate)}，不代表所有条目在该日重新核验。药物状态按所列地区与来源日期理解；完整适应症、最新批准状态和供货配置应查阅监管或厂商原始资料。本库供科研学习与方法比较，不替代临床诊疗建议，也不构成已验证的实验操作方案。</p><h3>收藏与浏览数据</h3><p>无需注册账号。收藏存储在当前浏览器的本地存储中，不会发送至服务器，也不会跨浏览器自动同步。</p><div class="note">Targets Hub · v${esc(DB.version)}<br>Target Biology &amp; Functional Assays</div></div>`;
    if (!d.open) d.showModal();
  }

  // Playbook interactive helpers
  function expandAllAssays(open) {
    document.querySelectorAll('#assayList details.pb-assay-card').forEach(el => { el.open = open; });
  }

  function jumpToAssay(id) {
    const allBtn = document.querySelector('#assayFilters .pb-chip[data-filter="all"]');
    if (allBtn) allBtn.click();
    const el = document.getElementById(id);
    if (el) {
      el.open = true;
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function flashTarget(el) {
    if (!el) return;
    el.classList.remove('flash', 'pb-flash');
    void el.offsetWidth;
    el.classList.add(el.matches('.pb-ref-item') ? 'flash' : 'pb-flash');
    setTimeout(() => el.classList.remove('flash', 'pb-flash'), 1800);
  }

  // Click delegation
  document.addEventListener('click', async ev => {
    const skip = ev.target.closest('.skip');
    if (skip) {
      ev.preventDefault();
      const m = $('#main');
      if (m) { m.tabIndex = -1; m.focus(); }
      return;
    }

    const cite = ev.target.closest('a.pb-cite');
    if (cite) {
      const allRef = document.querySelector('#refFilters .pb-chip[data-rcat="all"]');
      if (allRef) allRef.click();
      const target = document.querySelector(cite.getAttribute('href'));
      if (target) flashTarget(target);
      return;
    }

    const jumpBtn = ev.target.closest('[data-jump-assay]');
    if (jumpBtn) {
      ev.preventDefault();
      jumpToAssay(jumpBtn.dataset.jumpAssay);
      return;
    }

    const filterBtn = ev.target.closest('#assayFilters .pb-chip');
    if (filterBtn) {
      document.querySelectorAll('#assayFilters .pb-chip').forEach(b => b.classList.remove('active'));
      filterBtn.classList.add('active');
      const f = filterBtn.dataset.filter;
      document.querySelectorAll('#assayList .pb-assay-card').forEach(card => {
        let show = true;
        if (f === 'core' || f === 'ext' || f === 'invivo') show = card.dataset.group === f;
        else if (f === 'has-sku') show = card.dataset.sku === 'yes';
        card.classList.toggle('hidden', !show);
      });
      return;
    }

    const refBtn = ev.target.closest('#refFilters .pb-chip');
    if (refBtn) {
      document.querySelectorAll('#refFilters .pb-chip').forEach(b => b.classList.remove('active'));
      refBtn.classList.add('active');
      const c = refBtn.dataset.rcat;
      document.querySelectorAll('#refList .pb-ref-item').forEach(item => {
        item.classList.toggle('hidden', c !== 'all' && item.dataset.rcat !== c);
      });
      return;
    }

    const actBtn = ev.target.closest('[data-action]');
    if (!actBtn) return;
    const action = actBtn.dataset.action;
    if (action === 'save') toggleSaved(actBtn.dataset.id || SITE.target);
    if (action === 'about') renderAbout();
    if (action === 'about-close') $('#about')?.close();
    if (action === 'menu') {
      document.body.classList.toggle('menu-open');
      actBtn.setAttribute('aria-expanded', String(document.body.classList.contains('menu-open')));
    }
    if (action === 'menu-close') {
      document.body.classList.remove('menu-open');
      $('.mobile-menu')?.setAttribute('aria-expanded', 'false');
    }
    if (action === 'expand-assays') expandAllAssays(actBtn.dataset.value !== 'close');
    if (action === 'print-page') window.print();
    if (action === 'copy-link') {
      try {
        await navigator.clipboard.writeText(location.href);
        toast('页面链接已复制');
      } catch {
        toast('请从浏览器地址栏复制当前链接');
      }
    }
  });

  // Close dialogs/menus on Escape or backdrop click
  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') {
      document.body.classList.remove('menu-open');
      $('.mobile-menu')?.setAttribute('aria-expanded', 'false');
    }
  });
  $('#about')?.addEventListener('click', ev => {
    if (ev.target === $('#about')) {
      const r = ev.target.getBoundingClientRect();
      if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) ev.target.close();
    }
  });

  // Sticky 00-05 TOC scroll-spy
  const sections = [...document.querySelectorAll('#main section.pb-block')];
  const tocLinks = [...document.querySelectorAll('#pbToc a')];
  let scrollFrame = 0;
  function updateToc() {
    scrollFrame = 0;
    if (!sections.length) return;
    let active = sections[0].id;
    for (const s of sections) {
      if (s.getBoundingClientRect().top <= 115) active = s.id;
    }
    tocLinks.forEach(a => {
      const on = a.getAttribute('href') === '#' + active;
      a.classList.toggle('active', on);
      if (on) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    });
  }
  const onScroll = () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(updateToc); };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);

  // Support legacy cross-page anchors (#resources, #drug-*, #method-*)
  function handleHash() {
    const raw = location.hash.slice(1);
    if (!raw) return;
    let target = document.getElementById(raw);
    if (!target && raw === 'resources') target = document.getElementById('references');
    if (!target && raw.startsWith('drug-')) target = document.getElementById('drugs');
    if (!target && raw.startsWith('method-')) target = document.getElementById('assays');
    if (!target && raw.startsWith('bio-')) target = document.getElementById('biology');
    if (target) {
      if (target.matches('details')) target.open = true;
      const parent = target.closest('details');
      if (parent) parent.open = true;
      target.scrollIntoView({ block: 'start' });
      if (target.matches('.pb-ref-item, tr')) flashTarget(target);
    }
  }
  window.addEventListener('hashchange', handleHash);

  // Print auto-expand
  window.addEventListener('beforeprint', () => {
    document.querySelectorAll('#assayList details.pb-assay-card').forEach(d => {
      d.dataset.printOpen = String(d.open);
      d.open = true;
    });
  });
  window.addEventListener('afterprint', () => {
    document.querySelectorAll('#assayList details.pb-assay-card').forEach(d => {
      if (d.dataset.printOpen !== undefined) {
        d.open = d.dataset.printOpen === 'true';
        delete d.dataset.printOpen;
      }
    });
  });

  // Init
  syncSavedUI();
  updateToc();
  handleHash();
  const selectedNav = document.querySelector('.target-nav .selected');
  if (selectedNav) selectedNav.scrollIntoView({ block: 'nearest' });
})();
