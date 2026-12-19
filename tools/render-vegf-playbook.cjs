'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { buildPlaybookPage, loadDB, esc } = require('./playbook-shell.cjs');
const root = path.resolve(__dirname, '..');
const db = loadDB();
const t = db.targets.find(t => t.id === 'vegf');
const source = new Map(t.sources.map((s, i) => [s.id, { ...s, n: i + 1 }]));
const b = key => `vegf-biology-20261030-${key}`;
const cite = (...ids) => [...new Set(ids)].map(id => {
  const s = source.get(id);
  if (!s) throw Error(`Unknown VEGF reference: ${id}`);
  return `<a class="pb-cite" href="#ref-${id}" aria-label="来源 ${s.n}：${esc(s.title)}">[${s.n}]</a>`;
}).join('');
const alias = (...ids) => ids.map(id => `<span class="bio-anchor-alias" id="${id}" aria-hidden="true"></span>`).join('');
const section = (id,n,title,note,body) => `<section id="${id}" class="pb-block"><div class="pb-sec-head"><div class="pb-sec-title-wrap"><span class="pb-sec-no">${n}</span><h2>${title}</h2></div><span class="pb-sec-sub">${note}</span></div>${body}</section>`;
const snapshots = [
  ['先区分配体与受体', 'VEGF-A 是配体，KDR 编码 VEGFR2。抗 VEGF-A 并不等于阻断整个 VEGF 家族；抗 VEGFR2 也不等于同时阻断 VEGFR1/3。', 'v-label','v-ramu',b('c')],
  ['异构体改变局部暴露', 'VEGF-A121、165、189 对细胞表面及基质的滞留不同。VEGF-A165 竞争实验不能直接代表全部异构体或基质结合配体。',b('iso'),b('nrp1')],
  ['分开测信号、成管与渗漏', 'pVEGFR2 Tyr1175 是近端读数，KDR–NFAT 是工程报告；成管是网络形态，通透性则是屏障读数。四者不能互相替代。',b('plc'),'v-manual',b('barrier')],
  ['双抗两端独立归因', '先确认 VEGF-A 端和 PD-1 或 Ang-2 端各自功能，再问另一抗原是否改变响应。体外增强不能证明临床协同。','ivo-study','v-fari','v-crossmab'],
];
const snapshot = `<section id="snapshot" class="pb-block"><div class="pb-hero"><div class="pb-kicker"><span class="pb-pill pb-pill-brand">血管生物学 · Target Playbook</span><span class="pb-pill pb-pill-scope">本页聚焦 VEGF-A／VEGFR2，不等同于整个 VEGF 家族</span></div><div class="pb-title-row"><h1>VEGF</h1><span class="pb-gene">VEGFA / KDR</span></div><p class="pb-sub">血管内皮生长因子 A 及其受体轴 · 从配体可及性到内皮功能和双抗评价</p><div class="pb-thesis"><strong>一句话研发核心：</strong>先确认药物打的是配体还是受体，再依次检验近端信号、组织相关功能及另一作用端的独立贡献。</div><div class="pb-snapshot-grid">${snapshots.map(([title,text,...refs])=>`<div class="pb-snap-card"><div class="pb-snap-label">${title}</div><p>${text}${cite(...refs)}</p></div>`).join('')}</div><div class="pb-hero-meta"><span>配体 <strong>VEGF-A</strong></span><span>受体 <strong>VEGFR2 / KDR</strong></span><span>实验任务 <strong>${t.assays.length} 项</strong></span><span>关联产品 <strong>${t.products.length} 项</strong></span><span>来源记录 <strong>${t.sources.length} 条</strong></span></div></div></section>`;

const biologyGroups = [
  ['配体与组织分布','缺氧提高转录，剪接与基质决定信号到哪里','家族成员不是 VEGF-A 异构体。VEGF-B／PlGF 主要指向 FLT1；VEGF-C/D 的 VEGFR2／3 作用要注明配体成熟形式及物种。对 VEGF-A 而言，121 更易扩散，189 更易滞留，165 介于两者之间。HIF–VHL 解释缺氧如何提高表达，但高 VEGF 并不是缺氧的独立证据。',['bio-group-foundation','bio-topic-1','bio-topic-2','bio-topic-4'],[b('b'),b('pgf'),b('c'),b('d'),b('iso'),b('hif'),b('vhl')]],
  ['受体与信号分支','VEGFR2 激活后，不只有增殖','VEGF-A 可结合 FLT1 和 KDR；内皮经典促血管反应以 KDR 为核心。NRP 共受体会改变特定配体和细胞背景下的反应。Y1175–PLCγ 与 DNA 合成相关，AKT/eNOS 与存活和 NO 生成相关，Src 与 VE-cadherin 变化则提示屏障分支。不要把这些读数串成一条必经路径。',['bio-topic-3','bio-group-function','bio-topic-5'],[b('nrp1'),b('nrp2'),b('r3'),b('plc'),b('akt'),b('enos'),b('src'),b('barrier')]],
  ['肿瘤与眼底','肿瘤看灌注，眼底另看渗漏','肿瘤模型中的血管正常化是有时间窗的现象，血管减少不自动意味着灌注改善。眼底异常新生血管与液体渗漏相关但并不等价，应分别衡量。在肿瘤中，VEGF 对免疫细胞的影响也不能等同于直接杀伤癌细胞。',['bio-group-context','bio-topic-7','bio-topic-8'],[b('normalization'),b('immune'),b('eye'),b('amd'),b('barrier')]],
  ['转化与耐受','靶点受抑制后，病灶仍可能获得供血','VEGF 也参与正常发育和成年血管稳态，遗传缺失不等同于药物中和。治疗后出现供血可来自替代促血管信号，也可来自血管劫持；区分靶点是否受抑制与病灶如何维持灌注。',['bio-topic-6','bio-topic-9'],[b('development'),b('homeostasis'),b('escape'),b('cooption')]],
];
const diagram = `<figure id="bio-mechanism" class="pb-diagram-card" style="margin-inline:0" aria-labelledby="bio-map-title"><div class="pb-diagram-head"><h3 id="bio-map-title">VEGF-A／VEGFR2：从局部配体到两类功能终点</h3></div><div class="pb-svg-wrap" tabindex="0" role="region" aria-label="机制图，可横向滚动"><svg viewBox="0 0 840 210" role="img" aria-label="缺氧与基质调节 VEGF-A，VEGFR2 连接促血管生成与内皮通透性读数"><defs><marker id="vegf-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0 L10 5 L0 10Z" fill="#386c60"/></marker></defs><g fill="#edf5f1" stroke="#a7c5b6"><rect x="16" y="69" width="218" height="74" rx="8"/><rect x="303" y="69" width="193" height="74" rx="8"/><rect x="574" y="18" width="250" height="74" rx="8"/><rect x="574" y="120" width="250" height="74" rx="8" fill="#eef2fa" stroke="#b9cae6"/></g><g stroke="#386c60" stroke-width="2" fill="none" marker-end="url(#vegf-arrow)"><path d="M234 106H299"/><path d="M496 94L569 56"/><path d="M496 118L569 155"/></g><g text-anchor="middle" fill="#203332" font-size="16" font-weight="600"><text x="125" y="100">局部 VEGF-A</text><text x="400" y="100">VEGFR2 / KDR</text><text x="699" y="49">促血管生成相关功能</text><text x="699" y="151">屏障与通透性</text></g><g text-anchor="middle" fill="#475e54" font-size="13"><text x="125" y="123">缺氧转录 · 剪接 · 基质滞留</text><text x="400" y="123">近端磷酸化 · 分支信号</text><text x="699" y="72">PLCγ 等信号 · 增殖与迁移</text><text x="699" y="174">连接重排 · 示踪物通量</text></g></svg></div><figcaption class="pb-diagram-note">概念示意，不代表信号强弱或完整分支。${cite(b('hif'),b('iso'),b('plc'),b('barrier'))}</figcaption></figure>`;
const biology = section('biology','01','靶点生物学与成药机制','四个视角：组织分布、受体信号、疾病情境与耐受',`${diagram}<div class="pb-bio-grid">${biologyGroups.map(([tag,title,text,ids,refs],i)=>`<article class="pb-bio-card">${alias(...ids)}<div class="pb-bio-card-top"><span class="pb-bio-idx">BIO ${i+1}</span><span class="pb-pill">${tag}</span></div><h3>${title}</h3><p>${text}${cite(...refs)}</p></article>`).join('')}</div><div class="pb-pitfall-box"><h3 class="pb-pitfall-title">最容易误判的四件事</h3><ul class="pb-pitfall-grid"><li>不要用单一异构体的结果推断整个家族。</li><li>不要把 pY1175 或 NFAT 下降等同于所有内皮功能受抑。</li><li>不要把成管减少当成屏障恢复，或忽略基质与细胞活性。</li><li>不要把抗原依赖的体外增强写成临床协同。</li></ul></div>`);

const drugNotes = {
  bevacizumab: ['中和配体', '以实际配体形式与 VEGFR1/2 竞争条件定义覆盖，不将结果扩展到 VEGF-C/D。'],
  ramucirumab: ['占据受体', '在明确的 VEGFR2 模型内检验配体覆盖；不将其称为泛 VEGFR 抑制剂。'],
  ivonescimab: ['PD-1 × VEGF-A', '先独立确认两端，再比较同时结合与抗原依赖的功能变化；公开研发结果属于临床前证据。' + cite('ivo-study','ivo-method')],
  faricimab: ['VEGF-A × Ang-2', '用独立 Ang-2/Tie2 与组织屏障读数补足 VEGF-A 端；美国标签未确立 Ang-2 抑制的独立临床贡献。' + cite('v-fari','v-crossmab')],
};
const table = (headers, body) => `<div class="pb-table-wrap" tabindex="0" role="region" aria-label="${headers[0]}表格"><table class="pb-table"><thead><tr>${headers.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`;
const drugs = section('drugs','02','代表药物与分子设计逻辑','按直接作用对象比较，不作现行适应症汇总',table(['药物 / 品牌','作用对象与模态','阻断节点','研发评价重点','地区与来源'],t.drugLinks.map(l=>{
  const d = db.drugCatalog.find(d=>d.id===l.drugId);
  const [node,note]=drugNotes[d.id];
  const cross = d.relatedTargets.filter(id=>id!==t.id).map(id=>`<a class="pb-drug-link" href="../${id}/#drug-${d.id}">另见 ${esc(db.targets.find(x=>x.id===id).name)} →</a>`).join('');
  return `<tr id="drug-${d.id}" style="scroll-margin-top:72px"><td><span class="pb-drug-name">${esc(d.name)}</span><small class="pb-drug-en">${esc(d.en)} · ${esc(d.brand)}<br>${esc(d.company)}</small></td><td>${esc(d.target)}<br>${esc(d.modality)}<br>${cross}</td><td><span class="pb-fc-tag">${node}</span><br>${esc(d.action)}</td><td>${note}</td><td><span class="pb-status-chip pb-status-approved">${esc(d.region)} · 有批准记录</span> ${cite(l.ref)}${d.approvalNote?`<br><small>${esc(d.approvalNote)}</small>`:''}</td></tr>`;
}).join('')));

const design = [
  ['结合与对象','竞争 · SPR/BLI','确认候选物直接作用于配体或受体，而非只观察竞争信号消失。','设置配体和受体各自的结合参照、无候选物背景及读数干扰对照。比较异构体时记录蛋白构建、价态和物种。','定义明确的 VEGF-A 异构体、VEGFR2 胞外段、阻断参照、竞争读板或动力学平台。'],
  ['近端确认','pVEGFR2 Tyr1175','确认结合阻断能否作用于细胞内的受体激活。','设未刺激、配体刺激、阻断参照和细胞活性对照；同时记录总 VEGFR2，避免把受体量或细胞数变化判成磷酸化抑制。','人内皮细胞、刺激配体、候选物和参照、总受体与 pY1175 检测、兼容读板仪。'],
  ['功能筛选','KDR–NFAT','用工程报告体系比较候选物的相对功能活性。','设置配体响应、已知阻断剂、细胞活性与发光干扰对照；相对效价需验证参考品与样品的曲线可比性。','KDR/NFAT-RE 报告细胞、VEGF 刺激物、参照、发光底物和读板仪。'],
  ['功能确认','增殖 · 迁移 · 成管','验证近端信号能否转化为内皮表型变化。','分开记录细胞数量、活性与网络形态；以基质批次、无外加 VEGF 条件和阻断参照确认 VEGF 依赖。','匹配的内皮细胞及培养体系、适合终点的增殖／迁移／成像组件、活性检测。'],
  ['屏障验证','电阻 · 通量 · 细胞连接','单独判断屏障完整性，尤其是眼底项目。','确认单层基线与活性；分别报告通量、电阻和连接定位，不把这些结果换算成同一个效价。','组织匹配的内皮模型、通透性小室或电阻平台、示踪物或连接蛋白检测。'],
  ['双抗拆端','两端功能 · 同时结合','区分各端是否有效与完整分子能否同时结合。','设置单端参照、无关对照、结合顺序与抗原价态对照；对 PD-1 或 Ang-2 选用独立功能模型。','两端抗原与参照、顺序结合平台、独立 VEGF-A 和另一端功能系统。'],
  ['条件归因','抗原条件 · 联用对照','区分另一抗原引起的条件增强与真正的通路相互作用。','比较单药、匹配结合位点的单抗混合物、双抗及适当单端失活对照；事先定义剂量匹配和分析标准。','双端功能体系、单端与混合参照、定义清楚的抗原条件及相互作用分析方案。'],
];
const num=i=>String(i+1).padStart(2,'0');
const jump = id=>`href="#${id}" data-jump-assay="${id}"`;
const funnel = section('funnel','03','研发筛选漏斗与实验选型矩阵','同一读数只回答一个层级的问题',
  `<div class="pb-funnel-strip">${[0,1,2,3,4,5].map((i)=>`<a class="pb-funnel-step" ${jump(`method-${t.assays[i].id}`)}><span class="step-n">STAGE ${num(i)}</span><span class="step-t">${i===5?'双抗表征':design[i][0]}</span><span class="step-s">${i===5?'独立作用端 · 条件归因':design[i][1]}</span></a>`).join('')}</div>`+
  table(['研发阶段','实验任务','支持的决策','不能替代'],t.assays.map((a,i)=>`<tr><td>${design[i][0]}</td><td><a ${jump(`method-${a.id}`)}>${num(i)} ${esc(a.title)}</a></td><td>${design[i][2]}</td><td>${esc(a.limit)}</td></tr>`).join('')));

const renderedProducts = new Set();
const products = a => a.resourceLinks.map(l=>{
  const p = t.products.find(p=>p.id===l.productId), s=source.get(p.ref);
  const id=renderedProducts.has(p.id)?'':` id="product-${p.id}" style="scroll-margin-top:72px"`;
  renderedProducts.add(p.id);
  return `<article class="pb-prod-card"${id}><div class="pb-prod-top"><span class="pb-fit-tag pb-fit-${l.fit}">${l.fit==='direct'?'对应读数':'需配套验证'}</span><span class="pb-prod-vendor">${esc(p.vendor)} · ${esc(p.sku)}</span></div><h4>${esc(p.name)}</h4><p><strong>模型：</strong>${esc(p.model)}</p><p><strong>对应用途：</strong>${esc(l.use)}</p><p><strong>另需准备：</strong>${esc(l.needs)}</p><p><strong>证据边界：</strong>${esc(l.evidence)} ${esc(l.limit)} ${cite(...l.evidenceRefs)}</p><div class="pb-prod-foot"><span>原站来源记录 ${esc(s.checkedOn||'未注明日期')}</span><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">厂商资料</a></div></article>`;
}).join('');
const chips = (items,attr) => items.map(([id,name],i)=>`<button class="pb-chip${i===0?' active':''}" ${attr}="${id}">${name}</button>`).join('');
const assays = section('assays','04','关键实验与配置清单（BOM）',`${t.assays.length} 项实验 · ${t.products.length} 项关联产品 · 配置为设计建议，非已验证 SOP`,
  `<div class="pb-toolbar"><div class="pb-filter-chips" id="assayFilters">${chips([['all','全部 7'],['core','常用核心 4'],['ext','机制拓展 3']],'data-filter')}</div><div><button class="pb-btn" data-action="expand-assays" data-value="open">展开全部</button> <button class="pb-btn" data-action="expand-assays" data-value="close">收起全部</button></div></div><div class="pb-assay-list" id="assayList">${t.assays.map((a,i)=>{
    const [stage,, ,control,bom]=design[i];
    return `${i===0?alias('assay-core'):i===4?alias('assay-mechanism'):''}<details class="pb-assay-card" id="method-${a.id}" data-group="${a.group==='core'?'core':'ext'}" data-sku="yes"${i<2?' open':''}><summary><span class="pb-assay-sum-left"><span class="pb-assay-num">${num(i)}</span><span class="pb-assay-title">${esc(a.title)}</span></span><span class="pb-assay-sum-right"><span class="pb-stage-badge">${stage}</span><svg class="pb-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></span></summary><div class="pb-assay-body"><p class="pb-assay-q">${esc(a.question)}</p><div class="pb-assay-kv"><div class="pb-kv-box"><div class="pb-kv-label">实验体系与读数</div><p>${esc(a.model)}<br><strong>读数：</strong>${esc(a.readout)}</p></div><div class="pb-kv-box"><div class="pb-kv-label">对照与判定</div><p>${control}</p></div><div class="pb-kv-box full"><div class="pb-kv-label">最小配置清单</div><p>${bom}</p></div></div><div class="pb-prod-list">${products(a)}</div><p class="pb-assay-pitfall"><strong>解读边界：</strong>${esc(a.limit)}</p><div class="pb-assay-meta-foot"><span>实验设计建议 · 原始研究或厂商资料见对应来源</span><span>依据 ${cite(...a.refs,...a.methodRefs)}</span></div></div></details>`;
  }).join('')}</div>`);

const cats = { reg:'标签与公示', bio:'原始研究与数据库', drug:'研发与方法研究', vendor:'厂商资料' };
const category = id => ['v-label','v-ramu','v-fari','ivo-approval'].includes(id)?'reg': ['ivo-study','ivo-method','v-crossmab','v-barrier'].includes(id)?'drug': id.startsWith('vegf-method-')||['v-assay','v-manual','v-phospho','v-phospho-manual'].includes(id)?'vendor':'bio';
const refs = section('references','05','一手资料与文献',`${t.sources.length} 条原站记录，保留来源日期与验证范围`,
  `${alias('resources')}<div class="pb-toolbar"><div class="pb-filter-chips" id="refFilters">${chips([['all',`全部 ${t.sources.length}`],...Object.entries(cats).map(([k,v])=>[k,`${v} ${t.sources.filter(s=>category(s.id)===k).length}`])],'data-rcat')}</div></div><ol class="pb-ref-list" id="refList">${t.sources.map((s,i)=>`<li class="pb-ref-item" id="ref-${s.id}" data-rcat="${category(s.id)}"><span class="pb-ref-n">${num(i)}</span><div><a class="pb-ref-title" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a><div class="pb-ref-meta"><span class="pb-ref-cat">${cats[category(s.id)]}</span>${esc(s.org)} · ${s.checkedOn?`原站核对 ${esc(s.checkedOn)}`:esc(s.reviewState||'原有引用')}<br>${esc(s.supports)}</div></div></li>`).join('')}</ol><p class="pb-gaps"><strong>本页收录边界：</strong>${esc(t.gaps)}</p>`);

const result = buildPlaybookPage('vegf', { mainInnerHtml: [snapshot,biology,drugs,funnel,assays,refs].join('\n') });
// Version only this output. Other HTML pages must remain byte-for-byte unchanged.
const html = fs.readFileSync(result.file,'utf8').replace(/(assets\/)(playbook\.(?:css|js))(?:\?v=[a-f0-9]+)?"/g,(_m,prefix,name)=>{
  const text = fs.readFileSync(path.join(root,'assets',name),'utf8').replace(/\r\n/g,'\n');
  return `${prefix}${name}?v=${crypto.createHash('sha256').update(text).digest('hex').slice(0,12)}"`;
});
fs.writeFileSync(result.file,html,'utf8');
console.log(`Rendered ${result.file}: ${t.assays.length} assays, ${renderedProducts.size} products, ${source.size} source records.`);
