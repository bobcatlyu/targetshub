'use strict';
// Page-specific content; the shared shell retains site navigation and legacy links.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { buildPlaybookPage, loadDB, esc } = require('./playbook-shell.cjs');
const root = path.resolve(__dirname, '..');
const t = loadDB().targets.find(t => t.id === 'il10');
const b = key => `il10-bio-20261104-${key}`;
const num = i => String(i + 1).padStart(2, '0');

const sourceNotes = {
  dimer: 'Hoover 等，1999 · IL-10 二聚体与受体复合物的生化研究。',
  structure: 'Saxton 等，Science 2021 · 受体组装结构、不同细胞的响应阈值及髓系偏向变体。',
  msk: 'Ananieva 等，Nature Immunology 2008 · 小鼠巨噬细胞 TLR 刺激与 IL-10 负反馈。',
  treg: 'Rubtsov 等，Immunity 2008 · Treg 来源 IL-10 对结肠、肺等屏障部位的保护。',
  alpha: 'Liu 等，Journal of Immunology 1994 · 人 IL-10Rα 的克隆、结合与表达。',
  beta: 'Kotenko 等，EMBO Journal 1997 · IL-10Rβ 是信号复合物必需的第二条受体链。',
  sharing: '原始小鼠研究 · IL-10Rα、肠道微生物稳态与感染控制；共享 β 链背景见引言。',
  jak: 'Finbloom 等，Journal of Immunology 1995 · 人 T 细胞与单核细胞的 JAK1、TYK2 和 STAT 激活。',
  socs3: 'Yasukawa 等，Nature Immunology 2003 · SOCS3 使巨噬细胞中的 IL-6 与 IL-10 功能分化。',
  humanstat3: 'Williams 等，Journal of Immunology 2004 · STAT3 介导人巨噬细胞的主要 IL-10 抑炎效应。',
  metabolism: 'Ip 等，Science 2017 · 巨噬细胞代谢、线粒体清除与 IL-10 抑炎作用。',
  dc: '原始人树突细胞研究 · LPS 与 CD40 刺激背景下，IL-10 的功能并不完全相同。',
  bcell: '原始人 B 细胞研究 · CD40 活化后的浆细胞分化及抗体分泌。',
  humanreceptor: 'Glocker 等，NEJM 2009 · 早发肠炎患者的 IL10RA/IL10RB 缺陷及功能恢复实验。',
  humanligand: 'GenCC 基因—疾病关联记录 · IL10 隐性缺陷与早发炎症性肠病。',
  infection: 'Brooks 等，Nature Medicine 2006 · 持续性 LCMV 小鼠感染中的 IL-10 与病毒控制。',
  tumor: 'Emmerich 等，Cancer Research 2012 · 小鼠肿瘤驻留 CD8 T 细胞的直接激活与扩增。',
  clinical: 'Naing 等，Cancer Cell 2018 · Pegilodecakin 治疗患者的免疫药效学与 T 细胞克隆扩增。',
};
const sources = t.sources.map(s => ({ ...s, cat: s.id === 'il10-bio' ? 'vendor' : s.id === b('clinical') ? 'drug' : 'bio', note: sourceNotes[s.id.replace('il10-bio-20261104-', '')] }));
// Retain the old source anchor, but point it to the currently documented clone.
Object.assign(sources.find(s => s.id === 'il10-bio'), {
  title: 'HEK-Blue™ IL-10 Cells 技术手册 · hkb-il10v2',
  url: 'https://www.invivogen.com/sites/default/files/products/files/hek-blue-il-10_tds_0.pdf',
  checkedOn: '2026-12-03', note: 'InvivoGen · Version 25F09-AK · 人受体 / HEK293、STAT3–SEAP 构建及配套检测。',
});
sources.push(
  { id: 'il10-dimer-stable', title: 'PathHunter U2OS IL10RA/IL10RB Dimerization Cell Line · 93-0985C3', url: 'documents/93-0985C3_datasheet.pdf', checkedOn: '2026-12-03', cat: 'vendor', note: 'Eurofins DiscoverX · 2023-12-14 数据表，第 1–2 页 · 人受体、U2OS、PK1/EA 构建及配套试剂。' },
  { id: 'il10-dimer-express', title: 'PathHunter eXpress IL10RA/IL10RB Dimerization Assay · 93-0985E3', url: 'documents/93-0985E3x_datasheet.pdf', checkedOn: '2026-12-03', cat: 'vendor', note: 'Eurofins DiscoverX · 2020-10-02 数据表，第 1 页 · 人受体 / U2OS，即用细胞不用于长期扩增。' },
  { id: 'il10-dimer-catalog', title: 'Cell-Based Assays for Biologics · IL-10 产品形式清单', url: 'https://pub-mediabox-storage.rxweb-prd.com/exhibitor/document/exh-1085aaaf-4159-49a1-a59e-fc14eb999a3a/0789d7e6-e3fb-4034-b02e-9912f92f4c90.pdf', checkedOn: '2026-12-03', cat: 'vendor', note: 'Eurofins DiscoverX 公开产品册，第 16 页 · 稳定系、eXpress 与 Bioassay 包装货号；包装组成需按现行数据表确认。' },
  { id: 'il10-reporter-page', title: 'HEK-Blue™ IL-10 Cells 官方产品页', url: 'https://www.invivogen.com/hek-blue-il10', checkedOn: '2026-12-03', cat: 'vendor', note: 'InvivoGen · 现列 hkb-il10v2；人 IL-10 响应强于小鼠 IL-10，按对应物种建立参考曲线。' },
  { id: 'il10-sequoia', title: 'Pegilodecakin + FOLFOX：SEQUOIA 随机 III 期试验', url: 'https://pubmed.ncbi.nlm.nih.gov/33555926/', checkedOn: '2026-12-03', cat: 'drug', note: 'Hecht 等，JCO 2021 · 吉西他滨治疗后进展的转移性胰腺癌中，未改善总生存期。' },
);
const source = new Map(sources.map((s, i) => [s.id, { ...s, n: i + 1 }]));
const cite = (...ids) => [...new Set(ids)].map(id => {
  const s = source.get(id);
  if (!s) throw Error(`Unknown IL-10 source: ${id}`);
  return `<a class="pb-cite" href="#ref-${id}" aria-label="来源 ${s.n}：${esc(s.title)}">[${s.n}]</a>`;
}).join('');
const alias = (...ids) => ids.map(id => `<span class="bio-anchor-alias" id="${id}" aria-hidden="true"></span>`).join('');
const section = (id, n, title, note, html) => `<section id="${id}" class="pb-block"><div class="pb-sec-head"><div class="pb-sec-title-wrap"><span class="pb-sec-no">${n}</span><h2>${title}</h2></div><span class="pb-sec-sub">${note}</span></div>${html}</section>`;
const table = (label, heads, rows) => `<div class="pb-table-wrap" tabindex="0" role="region" aria-label="${label}"><table class="pb-table"><thead><tr>${heads.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
const chips = (items, attr) => items.map(([value, label], i) => `<button class="pb-chip${i ? '' : ' active'}" ${attr}="${value}">${label}</button>`).join('');

const products = [
  { id: 'il10-dimer-cell', vendor: 'Eurofins DiscoverX', sku: '93-0985C3', title: 'PathHunter IL10RA/IL10RB Dimerization 稳定细胞系', model: '人 IL10RA–PK1 / IL10RB–EA；U2OS 宿主，EFC 化学发光检测受体链靠近。', use: '需要持续培养、建立自有受体组装筛选方法的项目。', needs: '培养与铺板试剂、IL-10 参照、PathHunter Flash Detection Kit（资料列 93-0247）及发光读板仪。', note: '稳定细胞系与检测组分分别配置；受体靠近读数不等于 STAT3 激活。', refs: ['il10-dimer-stable'] },
  { id: 'il10-dimer-express', vendor: 'Eurofins DiscoverX', sku: '93-0985E3CP0M / 93-0985E3CP0L', title: 'PathHunter eXpress IL10RA/IL10RB Dimerization Assay', model: '人受体 / U2OS；即用型 EFC 受体组装检测。', use: '不建立长期细胞培养时，用于快速筛选激动或阻断活性。', needs: '候选物、IL-10 参照、阴性与活率对照及发光读板仪；随包组分以所购规格为准。', note: 'E3 数据表支持基础构建；M/L 包装货号由产品清单支持。即用细胞不可按稳定系长期扩增。', refs: ['il10-dimer-express', 'il10-dimer-catalog'] },
  { id: 'il10-dimer-bioassay', vendor: 'Eurofins DiscoverX', sku: '93-0985Y3-00135 / 93-0985Y3-00136', title: 'PathHunter IL10RA/IL10RB Dimerization Bioassay Kit', model: 'IL10RA/IL10RB 受体组装检测；2 板 / 10 板包装为公开清单记录。', use: '相对效价或可比性项目的产品候选，进入方法开发前确认现行规格。', needs: '当期数据表、匹配检测化学、参考品、系统适用性和曲线可比性方案。', note: '包装货号已核对清单；当期配置与性能待数据表确认。历史批次 CoA 不作为通用产品性能。', refs: ['il10-dimer-catalog'] },
  { id: 'il10-resource-01', vendor: 'InvivoGen', sku: 'hkb-il10v2', title: 'HEK-Blue™ IL-10 STAT3–SEAP 报告细胞', model: '人 IL-10Rα/β 与 STAT3；人 HEK293 宿主，分泌型 SEAP 比色读数。', use: '比较 IL-10 激动或中和作用；用于下游转录报告检测。', needs: 'QUANTI-Blue 检测、培养与选择试剂、IL-10 参照和兼容比色读板仪；用量按现行包装确认。', note: '当前克隆 hkb-il10v2。可响应人和小鼠 IL-10，但灵敏度不同；不能据此判断髓系抑炎或 CD8 功能。', refs: ['il10-bio', 'il10-reporter-page'] },
];

const assays = [
  { id: 'evaluation-01', group: 'core', stage: '结合初筛', title: '配体、受体与结合对象确认', short: '结合对象', readout: 'SPR / BLI · 竞争结合', question: '候选物结合 IL-10、IL10RA，还是复合物界面？', model: '用构建明确的人 IL-10、IL10RA 胞外段及必要的复合物分别做直接结合与竞争实验；记录物种、标签和价态。', control: '加入野生型 IL-10 或已知结合参照、无关蛋白、无受体背景及样品干扰对照。', bom: '定义清楚的配体 / 受体蛋白、候选物与参照、适配固定化或标记试剂、SPR/BLI 或竞争检测平台。', decision: '确认直接作用对象，为后续激动或阻断模式选型。', limit: '游离 IL10RB 亲和力很弱；未检出单链结合，不足以否定其对组装界面的作用。', refs: [b('dimer'), b('structure')], productIds: [] },
  { id: 'il10-dimerization', group: 'core', stage: '受体组装', title: 'IL10RA/IL10RB 组装与阻断（EFC）', short: '受体组装', readout: '受体链靠近 · 化学发光', question: '候选物能否促进或阻止 IL-10 诱导的两条受体链靠近？', model: '采用人 IL10RA–PK1 / IL10RB–EA 的 U2OS 模型。激动模式测浓度响应；阻断模式在预定 IL-10 刺激水平下比较抑制曲线。', control: '未刺激、IL-10 阳性、阻断参照、活率与发光干扰对照；固定加样顺序、刺激量和孵育时间。', bom: '一种匹配的稳定系、eXpress 或 Bioassay 形式 + 对应检测组分 + IL-10 参照 + 候选物 + 发光读板仪。', decision: '把受体复合物组装与下游转录变化分开评价。', limit: '该 EFC 格式检测受体靠近，不能直接测 JAK 活性、pSTAT3 或抗炎功能。', refs: ['il10-dimer-stable', 'il10-dimer-express', 'il10-dimer-catalog'], productIds: ['il10-dimer-cell', 'il10-dimer-express', 'il10-dimer-bioassay'] },
  { id: 'evaluation-02', group: 'core', stage: '信号确认', title: 'STAT3 磷酸化与转录报告', short: '近端信号', readout: 'pSTAT3 · STAT3–SEAP', question: '受体组装能否传到细胞内，效价与最大响应如何？', model: '以人原代单核细胞的短时 pSTAT3 作为近端确认，配合 HEK-Blue IL-10 的较长时程 STAT3–SEAP 报告。两种读数分别拟合浓度响应。', control: 'IL-10 阳性、IL10RA 阻断、未刺激及活率对照；报告法另设 SEAP / 比色干扰对照。', bom: '原代细胞与 pSTAT3/总 STAT3 检测，或报告细胞与 SEAP 检测；匹配参考品、培养试剂及相应仪器。', decision: '判断信号方向及相对活性，并识别只影响报告读数的样品。', limit: 'pSTAT3 是多通路共享事件；跨原代与工程体系的 EC50 不能直接换算成细胞选择性。', refs: [b('jak'), b('socs3'), 'il10-bio'], productIds: ['il10-resource-01'] },
  { id: 'evaluation-03', group: 'core', stage: '髓系功能', title: '人单核 / 巨噬细胞的抑炎功能', short: '原代抑炎', readout: 'LPS → TNF / IL-6 · 活率', question: '信号激活后，炎症细胞是否减少促炎因子的释放？', model: '在人 PBMC、分选单核细胞或单核来源巨噬细胞中，以 LPS 等项目相关刺激诱导炎症，比较候选物对 TNF、IL-6 的影响。', control: '未刺激、仅 LPS、LPS + 野生型 IL-10、候选物单独处理、IL10RA 阻断和活率；用多个供者检验一致性。', bom: '人来源细胞与培养体系、炎症刺激物、IL-10 及阻断参照、TNF/IL-6 检测、活率检测；必要时补 pSTAT3。', decision: '将受体信号连接到实际抑炎功能，筛除细胞毒性造成的假阳性。', limit: '应记录细胞分化、刺激顺序与供者差异；巨噬细胞结果不代表所有免疫细胞。', refs: [b('humanstat3'), b('humanreceptor'), b('metabolism')], productIds: [] },
  { id: 'evaluation-04', group: 'ext', stage: '机制归因', title: '受体依赖、共享链与通路选择性', short: '机制归因', readout: 'IL10RA / RB · IL-6 / IL-22 / IFN-λ', question: '作用来自 IL-10 本轴，还是共享受体链或更下游的干预？', model: '用 IL10RA 阻断或缺失验证本轴依赖。若候选物作用于 IL10RB，再在具备各自识别链的模型中补测 IL-22、IFN-λ；疑似下游抑制则比较 IL-6–STAT3。', control: '每条对照通路均设独立阳性刺激与功能正常性对照；不能在本来无响应的细胞中判断选择性。', bom: 'IL-10 阳性体系、受体阻断 / 缺失工具、与作用位点匹配的对照细胞因子及响应模型、信号与活率检测。', decision: '区分 IL-10 特异作用、共享链覆盖与泛下游抑制。', limit: 'IL10RB 表达本身不足以构成完整受体；HEK-Blue IL-10 不用于建立 IL-6 阳性对照。', refs: [b('alpha'), b('beta'), b('sharing'), b('socs3'), 'il10-bio'], productIds: [] },
  { id: 'evaluation-05', group: 'ext', stage: '细胞与暴露', title: '细胞偏向、CD8 功能与持续暴露', short: '细胞与暴露', readout: '髓系抑炎 / CD8 IFN-γ · 时间响应', question: '候选物保留髓系抑炎时，是否也刺激活化 CD8 T 细胞？', model: '在同供者或可比条件下，分别测髓系抑炎与预活化 CD8 T 细胞的 IFN-γ、增殖及颗粒酶 B。对长效分子增加脉冲、持续暴露及洗脱后再刺激条件。', control: '匹配野生型 IL-10、受体表达、细胞活率及 T 细胞活化背景；注明摩尔浓度、活性单位与累计暴露的匹配方式。', bom: '人髓系及活化 CD8 T 细胞、野生型 / 候选蛋白、受体表达与 pSTAT3 检测、细胞因子 / 增殖检测和分时采样方案。', decision: '评价细胞类型偏向和暴露方式是否改变功能窗口。', limit: '该组合属于设计建议；体外洗脱不等于人体药代，免疫药效学增强也不等于临床获益。', refs: [b('structure'), b('tumor'), b('clinical'), 'il10-sequoia'], productIds: [] },
];

const snapshotCards = [
  ['两条受体链共同工作', 'IL-10 是二聚体细胞因子。它先结合识别链 IL10RA，再招募 IL10RB，启动以 STAT3 为主的信号。', [b('dimer'), b('beta'), b('jak')]],
  ['抑炎主要看髓系功能', '在被激活的单核 / 巨噬细胞中，IL-10 可降低 TNF、IL-6 等产物；这也是把信号读数接到功能的关键一层。', [b('humanstat3'), b('humanreceptor')]],
  ['不同细胞，反应不同', 'IL-10 还能支持活化 B 细胞分化，并在特定条件下增强 CD8 T 细胞功能。药物设计需要明确希望影响哪类细胞。', [b('bcell'), b('tumor')]],
  ['组装、信号、功能分开测', '受体靠近、pSTAT3、转录报告和炎症因子下降各回答不同问题；先确认机制，再比较细胞类型及暴露方式。', ['il10-dimer-stable', 'il10-bio', b('clinical')]],
];
const snapshot = `<section id="snapshot" class="pb-block">${alias('il10')}<div class="pb-hero"><div class="pb-kicker"><span class="pb-pill pb-pill-brand">免疫调节细胞因子 · Target Playbook</span><span class="pb-pill pb-pill-scope">配体 IL-10 · 受体 IL10RA / IL10RB</span></div><div class="pb-title-row"><h1>IL-10</h1><span class="pb-gene">IL10</span></div><p class="pb-sub">白细胞介素 10（Interleukin-10）· 从炎症负反馈到细胞选择性与功能评价</p><div class="pb-thesis"><strong>一句话研发核心：</strong>先确认作用对象与受体信号，再看髓系抑炎；对工程化或长效 IL-10，还要比较 CD8 响应与暴露方式。</div><div class="pb-snapshot-grid">${snapshotCards.map(([title, text, refs]) => `<div class="pb-snap-card"><div class="pb-snap-label">${title}</div><p>${text}${cite(...refs)}</p></div>`).join('')}</div><div class="pb-hero-meta"><span>受体 <strong>IL10RA / IL10RB</strong></span><span>主信号 <strong>JAK–STAT3</strong></span><span>实验任务 <strong>${assays.length} 项</strong></span><span>产品配置 <strong>${products.length} 类</strong></span><span>来源记录 <strong>${sources.length} 条</strong></span></div></div></section>`;

const biologyCards = [
  ['来源与反馈', '炎症启动后，IL-10 帮助反应收尾', '单核 / 巨噬细胞、Treg 等免疫细胞都能产生 IL-10。炎症刺激一边启动防御，一边诱导 IL-10 反馈，限制后续反应。Treg 来源的 IL-10 尤其有助于维持肠道、肺等持续接触外界环境部位的稳态。', ['bio-group-foundation', 'bio-topic-2'], [b('msk'), b('treg')]],
  ['受体与信号', '先识别 IL10RA，再由 IL10RB 完成组装', 'IL-10 以同源二聚体工作，结合 IL10RA 后招募 IL10RB，使受体相关 JAK1 / TYK2 激活，继而驱动以 STAT3 为主的转录反应。IL10RA 负责识别 IL-10；IL10RB 是共享链，因此只看到 β 链表达，还不足以判断细胞是否响应 IL-10。', ['bio-topic-1', 'bio-topic-3', 'bio-group-function', 'bio-topic-4'], [b('dimer'), b('alpha'), b('beta'), b('jak'), b('sharing')]],
  ['髓系与肠道', '降低炎症产物，帮助守住组织稳态', '在受刺激的单核 / 巨噬细胞中，IL-10 通过 STAT3 降低 TNF、IL-6 等促炎产物，并调节抗原呈递。人类 IL10RA / IL10RB 功能缺陷可引起严重早发肠炎，说明这条反馈轴对肠道免疫制衡十分重要。', ['bio-topic-5', 'bio-group-context', 'bio-topic-7'], [b('humanstat3'), b('dc'), b('humanreceptor')]],
  ['细胞与药理情境', '同一个 IL-10，也能支持部分免疫反应', 'IL-10 可促进 CD40 活化 B 细胞向浆细胞分化，也能在特定肿瘤模型中增强活化 CD8 T 细胞。药理给药又会改变浓度与持续时间。因此，研发时要同时看目标细胞、活化状态和暴露；工程变体可进一步调整不同细胞的响应。', ['bio-topic-6', 'bio-topic-8', 'bio-topic-9'], [b('bcell'), b('tumor'), b('clinical'), b('structure')]],
];
const diagram = `<figure class="pb-diagram-card" id="bio-mechanism"><div class="pb-diagram-head"><h3 id="bio-map-title">同一受体入口，连接不同细胞功能</h3><span>机制示意 · 不代表效应强弱</span></div><div class="pb-svg-wrap"><svg viewBox="0 0 920 240" role="img" aria-labelledby="il10-diagram-title il10-diagram-desc" xmlns="http://www.w3.org/2000/svg"><title id="il10-diagram-title">IL-10 受体与细胞功能示意</title><desc id="il10-diagram-desc">IL-10 结合 IL10RA 并招募 IL10RB，经 JAK1、TYK2 和 STAT3，在髓系细胞中抑制炎症，也可在特定活化背景下支持淋巴细胞功能。</desc><defs><marker id="il10-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#4b827e"/></marker></defs><rect x="18" y="70" width="180" height="100" rx="12" fill="#edf5f1" stroke="#b8d4c8"/><rect x="247" y="70" width="270" height="100" rx="12" fill="#edf5f1" stroke="#b8d4c8"/><rect x="583" y="18" width="319" height="88" rx="12" fill="#edf5f1" stroke="#b8d4c8"/><rect x="583" y="135" width="319" height="88" rx="12" fill="#faf4e9" stroke="#e4d3b7"/><g stroke="#4b827e" stroke-width="2" fill="none" marker-end="url(#il10-arrow)"><path d="M198 120H246"/><path d="M517 104L581 62"/><path d="M517 136L581 179"/></g><g fill="#203b33" text-anchor="middle" font-size="17" font-weight="600"><text x="108" y="108">IL-10 二聚体</text><text x="382" y="105">IL10RA + IL10RB</text><text x="742" y="52">单核 / 巨噬细胞</text><text x="742" y="169">活化 B / CD8 T 细胞</text></g><g fill="#52655c" text-anchor="middle" font-size="14"><text x="108" y="136">局部释放或药理给药</text><text x="382" y="135">JAK1 / TYK2 → STAT3</text><text x="742" y="80">降低促炎因子 · 调节抗原呈递</text><text x="742" y="197">特定背景下支持分化或效应功能</text></g></svg></div><figcaption class="pb-diagram-note">原创概念图；不同细胞的响应取决于受体、活化背景与暴露。${cite(b('jak'), b('humanstat3'), b('bcell'), b('tumor'))}</figcaption></figure>`;
const biology = section('biology', '01', '靶点生物学与成药机制', '四个视角：来源、受体、抑炎功能与细胞情境', diagram + `<div class="pb-bio-grid">${biologyCards.map(([tag, title, text, ids, refs], i) => `<article class="pb-bio-card">${alias(...ids)}<div class="pb-bio-card-top"><span class="pb-bio-idx">BIO ${num(i)}</span><span class="pb-pill">${tag}</span></div><h3>${title}</h3><p>${text}${cite(...refs)}</p></article>`).join('')}</div><div class="pb-pitfall-box"><h3 class="pb-pitfall-title">实验解读时，记住四个区别</h3><ul class="pb-pitfall-grid"><li><strong>受体组装与信号：</strong>EFC 受体靠近不等于 pSTAT3 或转录激活。</li><li><strong>信号与功能：</strong>pSTAT3 阳性后，仍需确认髓系抑炎或 CD8 功能。</li><li><strong>缺陷与给药：</strong>罕见受体缺陷的遗传证据，不能直接推导普通 IBD 补充 IL-10 的效果。</li><li><strong>药效学与获益：</strong>免疫活化指标需要与疾病终点分别评价。</li></ul></div>`);

const drugRows = [
  ['recombinant-il10', '重组人 IL-10', '野生型蛋白 / 研究参照', '提供天然受体作用的比较基准。', '同时比较受体组装、STAT3 和髓系功能，注明活性、纯度与物种。', '研究参照', [b('humanstat3'), 'il10-bio']],
  ['pegilodecakin', 'Pegilodecakin', 'AM0010 / PEG 化人 IL-10', '延长暴露，既往肿瘤研究观察到 CD8 相关免疫药效学。', '把持续暴露、髓系反应与 CD8 功能放在同一评价框架。SEQUOIA 中，与 FOLFOX 联用未改善该人群总生存期。', '既往临床研究 · 2018 / 2021', [b('clinical'), 'il10-sequoia']],
  ['il10-partial-agonist', '结构指导的 IL-10 部分激动剂', 'IL10RB 界面工程变体', '调整受体组装能力，利用不同细胞的响应阈值形成偏向。', '在匹配条件下，比较保留髓系抑炎与降低 CD8 刺激的程度；仅靠工程报告效价不足以判定。', '机制研究 · Science 2021', [b('structure')]],
  ['il10-blockade', 'IL-10 / IL10RA 阻断', '研究策略与机制对照', '中和配体或阻断识别链；与 IL10RB 共享链阻断分别定义。', '确认内源 IL-10 及受体依赖性。持续感染模型中的结论需保留物种与病原背景。', '研究策略 · 非现行药物清单', [b('infection'), b('beta')]],
];
const drugs = section('drugs', '02', '代表药物与分子设计逻辑', '以已发表案例说明设计逻辑，研发阶段注明文献年份', table('IL-10 代表分子与设计', ['分子 / 策略', '形式与作用对象', '设计逻辑', '研发评价重点', '证据与来源'], drugRows.map(([id, name, form, design, focus, status, refs]) => `<tr id="drug-${id}"><td><span class="pb-drug-name">${name}</span></td><td>${form}</td><td>${design}</td><td>${focus}</td><td><span class="pb-status-chip pb-status-contrast">${status}</span>${cite(...refs)}</td></tr>`).join('')));

const jump = a => `href="#method-${a.id}" data-jump-assay="method-${a.id}"`;
const funnel = section('funnel', '03', '研发筛选漏斗与实验选型矩阵', '点击阶段卡片，直接展开对应实验', `<div class="pb-funnel-strip">${assays.map((a, i) => `<a class="pb-funnel-step" ${jump(a)}><span class="step-n">STAGE ${num(i)}</span><span class="step-t">${a.short}</span><span class="step-s">${a.readout}</span></a>`).join('')}</div>` + table('IL-10 实验选型', ['研发阶段', '对应实验', '支持的决策', '解读重点'], assays.map((a, i) => `<tr><td>${num(i)} ${a.stage}</td><td><a ${jump(a)}>${a.title}</a></td><td>${a.decision}</td><td>${a.limit}</td></tr>`).join('')));

const renderProduct = id => {
  const p = products.find(p => p.id === id);
  if (!p) throw Error('Unknown IL-10 product: ' + id);
  const s = source.get(p.refs[0]);
  return `<article class="pb-prod-card" id="product-${p.id}"><div class="pb-prod-top"><span class="pb-fit-tag pb-fit-${id === 'il10-dimer-bioassay' ? 'partial' : 'direct'}">${id === 'il10-dimer-bioassay' ? '清单支持 · 当期配置待确认' : '对应读数 · 数据表支持'}</span><span class="pb-prod-vendor">${p.vendor} · ${p.sku}</span></div><h4>${p.title}</h4><p><strong>模型与形式：</strong>${p.model}</p><p><strong>适合用途：</strong>${p.use}</p><p><strong>配套配置：</strong>${p.needs}</p><p>${p.note}${cite(...p.refs)}</p><div class="pb-prod-foot"><span>资料核对 ${s.checkedOn}</span><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${s.url.startsWith('documents/') ? '数据表 PDF ↗' : '厂商资料 ↗'}</a></div></article>`;
};
const assaySection = section('assays', '04', '关键实验方案与配置清单（BOM）', `${assays.length} 项实验 · ${products.length} 类产品配置 · 配套要求随检测形式区分`, `<div class="pb-toolbar"><div class="pb-filter-chips" id="assayFilters">${chips([['all', `全部 ${assays.length}`], ['core', '常用核心 4'], ['ext', '机制拓展 2'], ['has-sku', '含产品配置 2']], 'data-filter')}</div><div><button class="pb-btn" data-action="expand-assays" data-value="open">展开全部</button> <button class="pb-btn" data-action="expand-assays" data-value="close">收起全部</button></div></div><div class="pb-assay-list" id="assayList">${assays.map((a, i) => `${i === 0 ? alias('assay-core') : i === 4 ? alias('assay-mechanism') : ''}<details class="pb-assay-card" id="method-${a.id}" data-group="${a.group}" data-sku="${a.productIds.length ? 'yes' : 'no'}"${i === 1 || i === 2 ? ' open' : ''}><summary><span class="pb-assay-sum-left"><span class="pb-assay-num">${num(i)}</span><span class="pb-assay-title">${a.title}</span></span><span class="pb-assay-sum-right"><span class="pb-stage-badge">${a.stage}</span><svg class="pb-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></span></summary><div class="pb-assay-body"><p class="pb-assay-q"><strong>核心问题：</strong>${a.question}</p><div class="pb-assay-kv"><div class="pb-kv-box"><div class="pb-kv-label">实验体系与读数</div><p>${a.model}<br><strong>读数：</strong>${a.readout}</p></div><div class="pb-kv-box"><div class="pb-kv-label">必设对照与判定</div><p>${a.control}</p></div><div class="pb-kv-box full"><div class="pb-kv-label">最小配置清单（BOM）</div><p>${a.bom}</p></div></div>${a.productIds.length ? `<div class="pb-prod-list">${a.productIds.map(renderProduct).join('')}</div>` : ''}<p class="pb-assay-pitfall"><strong>解读重点：</strong>${a.limit}</p><div class="pb-assay-meta-foot"><span>实验设计建议 · 具体条件按项目及匹配资料建立</span><span>依据 ${cite(...a.refs)}</span></div></div></details>`).join('')}</div>`);

const cats = { bio: '机制与生理原文', drug: '药物研发案例', vendor: '厂商产品与手册' };
const refs = section('references', '05', '一手资料与文献', '保留原有来源，补充受体组装配置与临床结果', `${alias('resources')}<div class="pb-toolbar"><div class="pb-filter-chips" id="refFilters">${chips([['all', `全部 ${sources.length}`], ...Object.entries(cats).map(([k, label]) => [k, `${label} ${sources.filter(s => s.cat === k).length}`])], 'data-rcat')}</div></div><ol class="pb-ref-list" id="refList">${sources.map((s, i) => `<li class="pb-ref-item" id="ref-${s.id}" data-rcat="${s.cat}"><span class="pb-ref-n">${num(i)}</span><div><a class="pb-ref-title" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)} ↗</a><div class="pb-ref-meta"><span class="pb-ref-cat">${cats[s.cat]}</span>${esc(s.note || '')}<br>${s.checkedOn === '2026-12-03' ? '本次核对' : '原站来源记录'} ${esc(s.checkedOn || '')}</div></div></li>`).join('')}</ol><p class="pb-gaps"><strong>收录说明：</strong>生物学保留原始文献背景；实验条件为设计建议。PathHunter EFC 测受体靠近，HEK-Blue 测 STAT3 转录报告。当前未将原代髓系或 CD8 功能检测标记为现成完整试剂盒；未展示的产品性能不由其他形式推算。</p>`);

const result = buildPlaybookPage('il10', {
  description: 'IL-10 靶点研发手册：用简洁机制图与四个生物学主题，连接受体组装、STAT3、髓系抑炎、细胞偏向及六项实验配置。',
  mainInnerHtml: [snapshot, biology, drugs, funnel, assaySection, refs].join('\n'),
});
// Hash only this page's playbook assets; do not regenerate other target pages.
let html = fs.readFileSync(result.file, 'utf8').replace(/(assets\/)(playbook\.(?:css|js))(?:\?v=[a-f0-9]+)?"/g, (_m, prefix, name) => {
  const data = fs.readFileSync(path.join(root, 'assets', name), 'utf8').replace(/\r\n/g, '\n');
  return `${prefix}${name}?v=${crypto.createHash('sha256').update(data).digest('hex').slice(0, 12)}"`;
});
fs.writeFileSync(result.file, html, 'utf8');
console.log(`Rendered IL-10 Playbook: ${assays.length} assays, ${products.length} product configurations, ${sources.length} sources.`);
