'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { buildPlaybookPage, loadDB, esc } = require('./playbook-shell.cjs');
const root = path.resolve(__dirname, '..');
const target = loadDB().targets.find(t => t.id === 'gcgr');
const num = i => String(i + 1).padStart(2, '0');
const anchors = ids => ids.map(id => `<span class="bio-anchor-alias" aria-hidden="true" id="${id}"></span>`).join('');
const section = (id, n, title, note, body) => `<section id="${id}" class="pb-block">
  <div class="pb-sec-head"><div class="pb-sec-title-wrap"><span class="pb-sec-no">${n}</span><h2>${title}</h2></div><span class="pb-sec-sub">${note}</span></div>
  ${body.trim()}
</section>`;
const table = (label, headers, rows) => `<div class="pb-table-wrap" tabindex="0" role="region" aria-label="${label}"><table class="pb-table"><thead><tr>${headers.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.join('\n')}</tbody></table></div>`;
const chips = (attr, list) => list.map(([value,label],i)=>`<button class="pb-chip${i?'':' active'}" data-${attr}="${value}">${label}</button>`).join('');
const external = (url,label,cl='') => `<a class="${cl}" href="${esc(url)}" rel="noopener noreferrer" target="_blank">${esc(label)} ↗</a>`;

// Keep both historical anchors when two records describe one publication.
const records = new Map(target.sources.map(s=>[s.id,s]));
const refs = new Map();
function add(key, cat, id, title, url, note, aliases=[]) {
  if (refs.has(key) || !url) throw Error(key);
  refs.set(key,{cat,id,title,url,note,aliases,n:refs.size+1});
}
function original(key,cat,note,aliases=[]) {
  const id = key.startsWith('gcgr-') ? key : 'gcgr-bio-20261104-'+key;
  const s = records.get(id);
  add(key,cat,id,s.title,s.url,`${s.org} · ${note}`,aliases);
}
original('gcgr-phys','reg','胰高血糖素注射剂的适应证与药理作用');
add('label','reg','gcgr-fda','Glucagon for Injection · 美国处方说明书','https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/201849Orig1s024lbl.pdf','FDA · 2025 年版，严重低血糖和肝糖原储备');
add('survo','drug','gcgr-survodutide','A Phase 2 Randomized Trial of Survodutide in MASH and Fibrosis','https://pubmed.ncbi.nlm.nih.gov/38847460/','NEJM 2024 · 双受体激动剂的肝脏组织学终点');
add('reta','drug','gcgr-retatrutide','Triple-Hormone-Receptor Agonist Retatrutide for Obesity — A Phase 2 Trial','https://pubmed.ncbi.nlm.nih.gov/37366315/','NEJM 2023 · 三受体激动剂的体重终点');
original('antagonist','drug','LY2409021 在 2 型糖尿病患者中的血糖与肝脂肪变化');
original('triagonist','drug','三受体激动肽的啮齿类概念验证');
original('multiplex','bio','多受体激动肽与三种受体的结构比较',['gcgr-bio']);
original('trafficking','bio','GCGR 尾部与 arrestin 结合的结构和功能证据',['gcgr-traffic']);
for(const [key,note] of Object.entries({
 gene:'人 GCGR 基因及受体家族',processing:'小鼠 α 细胞如何加工胰高血糖素前体',structure:'人 GCGR 与 G 蛋白的结合',
 physiology:'肝脏糖代谢信号通路',glycogen:'人体急性升糖反应中肝糖原分解的贡献',creb:'小鼠禁食时糖异生相关基因的调节',
 urea:'原代人肝细胞及动物模型中的尿素生成',liverko:'小鼠肝脏受体缺失与胰岛反馈',slc38a5:'小鼠氨基酸转运与 α 细胞增生',
 humanloss:'人 GCGR 功能缺失病例',fgf21:'小鼠中 FGF21 参与的部分代谢作用',humanenergy:'人体短期能量消耗',
 coinfusion:'人群短时联合输注 GLP-1 与胰高血糖素',calcium:'工程细胞中的钙信号'
})) original(key,'bio',note);
original('gcgr-platform','vendor','62AM4PEC · cAMP 通用检测，受体细胞另配');
const products={
  '95-0042C2':['人 GCGR · 稳定系','cAMP Hunter CHO-K1 GCGR Gs','用于持续开展受体功能评价。按数据表另配 cAMP 检测试剂。'],
  '95-0042E2':['人 GCGR · 即用型','cAMP Hunter eXpress GCGR','CHO-K1 即用型细胞，适合分批开展 cAMP 测定。'],
  'gcgr-platform':['通用 cAMP 检测','HTRF cAMP Gs Dynamic Detection Kit','竞争型荧光检测。细胞另配，原始比值需经标准曲线换算。','62AM4PEC'],
  '93-0241C2':['人 GCGR · 稳定系','PathHunter GCGR β-arrestin 2','CHO-K1 细胞表达带 PK1 标签的受体，以酶片段互补报告招募。'],
  '93-0241E2':['人 GCGR · 即用型','PathHunter eXpress GCGR β-arrestin 2','CHO-K1 即用型细胞，读数反映受体与 β-arrestin 2 的接近。'],
  '93-0820C1':['人 GCGR · 稳定系','PathHunter GCGR Total Internalization','HEK 293 稳定细胞，追踪受体与内体标记的接近。'],
  '93-0820E1':['人 GCGR · 即用型','PathHunter eXpress GCGR Total Internalization','HEK 293 即用型细胞，检测总内吞。后续回收需另行观察。']
};
for(const [sku,[label,title,copy]] of Object.entries(products)){
  if(sku==='gcgr-platform') continue;
  const url='documents/'+sku+'.pdf';
  if(!fs.existsSync(path.join(root,'targets/gcgr',url))) throw Error(url);
  add(sku,'vendor','gcgr-'+sku,title+' · '+sku,url,'Eurofins DiscoverX · '+label+' · 第 1 页，'+copy);
}
const cite = (...keys) => keys.map(key=>{
  const s=refs.get(key);
  if(!s) throw Error(`Missing reference ${key}`);
  return `<a class="pb-cite" href="#ref-${s.id}" aria-label="来源 ${s.n}，${esc(s.title)}">[${s.n}]</a>`;
}).join('');
const bio=[
  ['配体与受体','血糖下降时，谁通知肝脏供糖？','血糖下降时，胰岛 α 细胞释放胰高血糖素。它随血液到达肝脏，结合肝细胞表面的 GCGR。'+cite('label','gene'),[
    'α 细胞把前胰高血糖素加工成活性肽，PC2 是其中的关键酶。'+cite('processing'),
    'GCGR 是七次跨膜受体。它被激活后，主要通过 Gs 蛋白提高细胞内 cAMP 水平。'+cite('structure','physiology')
  ],['bio-group-foundation','bio-topic-1','bio-topic-2']],
  ['肝脏供糖','肝脏释放的葡萄糖从哪里来？','肝脏可以分解储存的糖原，也可以用乳酸等原料合成葡萄糖。两条途径都能支持空腹供糖。'+cite('physiology'),[
    '<strong>先动用储备。</strong>人体研究发现，胰高血糖素短时升高后，肝糖原分解是葡萄糖输出增加的重要来源。'+cite('glycogen'),
    '<strong>继续合成。</strong>禁食期间，cAMP 和蛋白激酶 A（PKA）还会调节参与糖异生的基因。'+cite('creb')
  ],['bio-topic-3']],
  ['肝脏与胰岛','吃完富含蛋白质的一餐，为什么也会分泌胰高血糖素？','血液中的氨基酸也会刺激 α 细胞。肝脏收到信号后加快处理氨基酸，并把其中的氮转化为尿素。'+cite('urea'),[
    '小鼠肝脏缺少 GCGR 时，血中氨基酸积累，胰岛 α 细胞也会增多。'+cite('liverko','slc38a5'),
    '罕见的人类 GCGR 功能缺失病例也出现过高氨基酸血症和 α 细胞增生。'+cite('humanloss')
  ],['bio-group-function','bio-topic-4','bio-topic-5','bio-topic-6']],
  ['药物设计','胰高血糖素会升糖，减重药为什么还要激活 GCGR？','人体短时输注研究发现，胰高血糖素也能增加能量消耗。研究者希望保留这一作用，同时控制血糖升幅。'+cite('humanenergy'),[
    '一项短时人体研究中，联合输注 GLP-1 减小了血糖升幅，能量消耗仍然增加。'+cite('coinfusion'),
    '双靶点或三靶点药物的临床试验测量整个分子的作用。GCGR 单独贡献了多少，仍需其他证据。'+cite('survo','reta')
  ],['bio-group-context','bio-topic-7','bio-topic-9']]
];
const diagram = `<div class="pb-diagram-card" id="bio-mechanism">
<div class="pb-diagram-head"><h3 id="bio-map-title">胰高血糖素怎样调节肝脏代谢</h3><span>同一个受体参与供糖和氨基酸代谢</span></div>
<div class="pb-svg-wrap" role="region" aria-label="GCGR 机制图，窄屏可横向滚动" tabindex="0">
<svg viewBox="0 0 880 274" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="gcgr-title gcgr-desc">
<title id="gcgr-title">胰岛 α 细胞与肝细胞之间的信号</title>
<desc id="gcgr-desc">胰高血糖素激活肝细胞 GCGR，促进葡萄糖输出和尿素生成。</desc>
<defs><marker id="gcgr-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#387361"/></marker></defs>
<rect x="2" y="3" width="424" height="267" rx="14" fill="#f4f8f5"/><rect x="440" y="3" width="438" height="267" rx="14" fill="#f8f7f2"/>
<g font-size="13" fill="#22594c" font-weight="700"><text x="20" y="28">01　从胰岛到肝脏</text><text x="460" y="28">02　肝脏的两项任务</text></g>
<g fill="#fff" stroke="#b4d0c4"><rect x="22" y="49" width="125" height="42" rx="9"/><rect x="109" y="209" width="209" height="41" rx="8"/></g>
<g stroke="#387361" stroke-width="1.8" fill="none" marker-end="url(#gcgr-arr)"><path d="M148 70H188"/><path d="M211 86V120"/><path d="M211 177V207"/></g>
<g fill="#c0d9ce"><rect x="25" y="133" width="375" height="7" rx="3"/><rect x="25" y="154" width="375" height="7" rx="3"/></g>
<g fill="none" stroke="#296856" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M165 115Q184 107 184 130V169Q190 181 195 169V127Q200 116 206 127V169Q211 180 216 169V127Q221 116 226 127V169Q231 180 236 169V127Q242 116 247 127V174"/></g>
<g fill="#bf7a32" stroke="#fff" stroke-width="1.5"><circle cx="198" cy="67" r="7"/><circle cx="207" cy="73" r="7"/><circle cx="216" cy="66" r="7"/><circle cx="224" cy="73" r="7"/></g>
<g font-size="14" fill="#203b34" text-anchor="middle" font-weight="600"><text x="84" y="75">胰岛 α 细胞</text><text x="211" y="53">胰高血糖素</text><text x="302" y="127">GCGR</text><text x="213" y="235">Gs → cAMP ↑ → PKA</text></g>
<g fill="#64736e" font-size="12"><text x="29" y="182">肝细胞膜</text><text x="228" y="196">胞内信号</text></g>
<rect x="458" y="46" width="401" height="93" rx="10" fill="#e5f1ea"/><rect x="458" y="151" width="401" height="99" rx="10" fill="#f9ebd8"/>
<g font-weight="700" font-size="16"><text x="476" y="73" fill="#235648">维持血糖</text><text x="476" y="178" fill="#93541d">处理氨基酸</text></g>
<g font-size="15" fill="#243d37"><text x="476" y="100">糖原分解与糖异生 → 葡萄糖进入血液</text><text x="476" y="205">氨基酸分解 → 含氮产物转化为尿素</text></g>
<g font-size="13" fill="#51635b"><text x="476" y="122">急性升糖反应受肝糖原储备影响</text><text x="476" y="229">血中氨基酸水平又会影响胰岛 α 细胞分泌</text></g>
</svg></div>
<p class="pb-diagram-note">图中概括肝细胞的主要反应。两项任务可以同时发生，箭头表示作用方向。${cite('physiology','glycogen','urea')}</p></div>`;
const biology=section('biology','01','靶点生物学与成药机制','从空腹供糖到多受体药物设计',diagram+`
<div class="pb-bio-grid">${bio.map(([tag,title,intro,points,ids],i)=>`<article class="pb-bio-card"><div class="pb-bio-card-top"><span class="pb-bio-idx">${anchors(ids)}BIO ${num(i)}</span><span class="pb-pill">${tag}</span></div><h3>${title}</h3><p>${intro}</p><ul>${points.map(p=>`<li>${p}</li>`).join('')}</ul></article>`).join('\n')}</div>
<div class="pb-pitfall-box"><div class="pb-pitfall-title">解读 GCGR 实验时容易混淆的四件事</div><ul class="pb-pitfall-grid">
<li><strong>信号与功能</strong>　cAMP 反映受体激活。判断肝细胞释放了多少葡萄糖，还要直接测量葡萄糖输出。</li>
<li>${anchors(['bio-topic-8'])}<strong>招募与内吞</strong>　β-arrestin 与受体结合、受体进入内体、受体回到膜面是三个不同过程。${cite('trafficking')}</li>
<li><strong>细胞与组织</strong>　工程细胞中也可观察到钙信号。具体反应取决于受体和细胞背景。${cite('calcium')}</li>
<li><strong>动物与人体</strong>　小鼠研究发现 FGF21 参与部分代谢作用。人体短时能耗变化需要单独解读。${cite('fgf21','humanenergy')}</li>
</ul></div>`);
const molecules=[
  ['glucagon','胰高血糖素','Glucagon for Injection','GCGR 激动','补充外源激素，促使肝脏动用糖原储备。','结合肝糖原储备理解急性升糖作用。','美国说明书 · 严重低血糖',['label','gcgr-phys']],
  ['survodutide','Survodutide','BI 456906','GCGR 与 GLP-1R 双重激动','一条肽同时激活两种受体。','分开测两种受体活性。肝脏组织学变化来自整分子的临床研究。','MASH Ⅱ 期论文',['survo']],
  ['retatrutide','Retatrutide','LY3437943','GCGR、GLP-1R 与 GIPR 三重激动','同一分子将胰高血糖素作用与两条肠促胰素通路结合。','逐一比较三个受体上的响应，再看肝细胞输出与整体代谢结果。','肥胖 Ⅱ 期论文',['reta','triagonist','multiplex']],
  ['ly2409021','LY2409021','小分子拮抗剂','GCGR 拮抗','阻断胰高血糖素信号，减少肝脏供糖。','一项 2 型糖尿病研究中，糖化血红蛋白下降的同时肝脂肪增加。两者要分别看。','临床研究',['antagonist']]
];
const drugs=section('drugs','02','代表药物与分子设计逻辑','比较单受体激动、多受体激动和受体阻断',table('代表分子比较',['代表分子','受体与作用方向','分子设计','评价重点','证据与来源'],molecules.map(([id,name,en,action,design,focus,status,keys])=>`<tr id="drug-${id}" style="scroll-margin-top:75px"><td><span class="pb-drug-name">${name}</span><small class="pb-drug-en">${en}</small>${id==='retatrutide'?'<a class="pb-drug-link" href="../gipr/#drug-retatrutide">另见 GIPR 页 →</a>':''}</td><td>${action}</td><td>${design}</td><td>${focus}</td><td><span class="pb-status-chip pb-status-${id==='glucagon'?'approved':'contrast'}">${status}</span> ${cite(...keys)}</td></tr>`)));
function product(key){
  const [label,title,copy,sku=key]=products[key], s=refs.get(key), generic=key==='gcgr-platform';
  return `<article class="pb-prod-card" id="product-${generic?'gcgr-resource-01':key}" style="scroll-margin-top:75px"><div class="pb-prod-top"><span class="pb-fit-tag pb-fit-${generic?'partial':'direct'}">${label}</span><span class="pb-prod-vendor">${generic?'Revvity':'Eurofins DiscoverX'} · ${sku}</span></div><h4>${title}</h4><p>${copy}${cite(key)}</p><div class="pb-prod-foot"><span>${generic?'检测平台':'原始曲线见第 1 页'}</span>${external(s.url,generic?'厂商资料':'数据表 PDF')}</div></article>`;
}
const rows=[], methods=new Map();
function method(anchor,name,title,solution,config,system,control,readout,meaning,bound,keys,plots=[],extras=[]){
  rows.push([name,readout,meaning,bound,plots]);
  const items=[...plots,...extras];
  methods.set(rows.length,{anchor:'method-'+anchor,title,solution,config,system,control,
    products:items.length?'<div class="pb-prod-list">'+items.map(product).join('\n')+'</div>':'',
    meta:'<div class="pb-assay-meta-foot"><span>实验设计建议</span><span>资料依据 '+cite(...keys,...items)+'</span></div>'});
}
method('evaluation-01','配体竞争','受体结合与特异性',
  '比较候选物对标记胰高血糖素结合的影响，再核对该信号是否依赖 GCGR。',
  '人 GCGR 表达细胞或膜制备物、标记和未标记胰高血糖素、阴性细胞、匹配读数平台。',
  '以特异结合量为读数，比较不同配体的竞争曲线。','未标记配体界定非特异结合。阴性细胞用于估计背景。',
  '特异结合量 · 竞争曲线','标记配体的特异结合量随候选物浓度升高而下降，提示存在竞争。','未观察到竞争仍可能涉及不同的结合位点。激动或阻断需另看功能响应。',['structure','multiplex','humanloss']);
method('evaluation-02','cAMP 激动','人 GCGR 的 Gs–cAMP 响应',
  '单独测候选物引发的 cAMP 响应，与胰高血糖素比较效价和最大反应。',
  '持续筛选可用 95-0042C2，分批测定可用 95-0042E2。根据细胞形式配套 cAMP 检测和读板仪。',
  '在人 GCGR 单受体模型中测 cAMP。原图为发光读数，换用竞争型 HTRF 时按该平台的标准曲线换算。',
  '以溶媒为基线，以胰高血糖素为参照。相同条件下比较完整曲线。',
  '半数有效浓度 EC₅₀ · 最大反应 Emax','胰高血糖素在两种细胞中均产生随浓度升高而增强的响应。稳定系和即用型细胞的 EC₅₀ 分别为 0.51 和 0.1 nM。','两份原图来自不同实验条件，数值不能直接用于判断哪种产品更灵敏，也不能代替肝细胞功能结果。',['physiology','structure'],['95-0042C2','95-0042E2'],['gcgr-platform']);
method('antagonism','拮抗与残余激动','胰高血糖素诱导信号的抑制',
  '比较候选物单独作用和与胰高血糖素共同作用时的信号，区分阻断与部分激动。',
  '人 GCGR 功能细胞、胰高血糖素、拮抗参照、cAMP 和细胞活率检测。',
  '分别观察自身激动响应和对胰高血糖素响应的抑制幅度。','同时查看细胞活率及非受体途径引发的 cAMP 响应，排查非特异影响。',
  '抑制幅度 · 残余激动响应','候选物自身响应很小，同时削弱了胰高血糖素诱导的响应，支持拮抗作用。','单独作用时没有信号也可能是没有活性。抑制幅度会随激动剂浓度改变。',['antagonist','physiology']);
method('evaluation-03','多受体活性','GCGR、GLP-1R 与 GIPR 的功能比较',
  '分别测三个受体的响应，判断候选物在哪些受体上有活性。',
  '三种单受体细胞、对应天然配体、统一的 cAMP 检测平台和受体表达量资料。',
  '逐个比较候选物与各自天然配体的浓度响应。','记录受体构建、表达量和细胞背景。出现差异时，先检查各自参照曲线。',
  '各受体上的相对效价与最大响应','对每个受体分别报告效价和最大响应，能区分某一端效价较低与最大响应不足。','细胞中的效价比不能换算成各受体对减重的贡献比例。',['multiplex','survo','reta']);
method('evaluation-04','β-arrestin 2 招募','GCGR 与 β-arrestin 2 的接近',
  '观察受体激活后能否招募 β-arrestin 2，再与同一参照下的 cAMP 响应比较。',
  'CHO-K1 稳定系 93-0241C2 或即用型 93-0241E2，配套发光检测试剂和读板仪。',
  '受体和 β-arrestin 2 靠近时，酶片段互补产生可测的发光信号。','比较配体时使用相同受体构建、相同读数时间和共同参照。',
  'β-arrestin 2 招募的浓度响应','两种形式的招募信号都随胰高血糖素浓度升高而增强。纵轴为各自的发光读数。','原始发光值受检测条件影响。不同体系的 EC₅₀ 直接相除不足以证明信号偏向。',['trafficking'],['93-0241C2','93-0241E2']);
method('evaluation-05','内吞与回收','总内吞、膜面恢复与再次刺激',
  '观察受体是否进入内体。若要解释再次刺激时的响应，还要跟踪受体何时回到细胞表面。',
  '总内吞可用 HEK 293 稳定系 93-0820C1 或即用型 93-0820E1。回收另配膜面标记和成像，功能恢复另测 cAMP。',
  'Total 格式报告受体与内体标记接近。回收实验单独观察洗去配体后膜面受体的恢复。','比较基础信号和胰高血糖素响应。受体回收和再次刺激分别记录。',
  '内体相关信号 · 膜面恢复 · 再刺激响应','两张图均为总内吞。两种制备形式的 EC₅₀ 相差较大，先核对各自的数据表与检测条件。','总内吞曲线没有给出回收速度，也无法判断内吞是否依赖 β-arrestin。',['trafficking'],['93-0820C1','93-0820E1']);
method('evaluation-06','葡萄糖输出','肝细胞释放的葡萄糖',
  '直接比较肝细胞向培养液释放的葡萄糖，检验受体信号能否转化为供糖变化。',
  '保留 GCGR 响应的肝细胞、葡萄糖定量试剂、细胞活率或蛋白定量，以及糖原含量资料。',
  '分析上清葡萄糖净增量，同时记录起始糖原储备和底物条件。','比较溶媒、胰高血糖素及受体阻断对照，按活细胞量或蛋白量归一化。',
  '单位细胞量的葡萄糖净输出','若胰高血糖素能提高葡萄糖输出，且阻断受体后增幅变小，支持 GCGR 参与供糖。','总输出包含糖原分解和糖异生的影响。要区分两条来源，需增加独立的代谢证据。',['glycogen','physiology','creb']);
method('urea','氨基酸与尿素','肝细胞处理氨基酸的能力',
  '把氨基酸浓度变化和尿素生成放在一起看，了解含氮底物的处理情况。',
  '保留尿素生成功能的肝细胞、氨基酸底物、尿素和氨基酸定量、细胞量指标。',
  '在可比的底物背景下比较尿素生成，同时记录培养液中氨基酸的变化。','比较底物单独作用与加入胰高血糖素后的差异，关注供体和细胞状态。',
  '尿素生成量 · 氨基酸浓度变化','原代人肝细胞研究观察到，胰高血糖素增强了氨基酸诱导的尿素生成。'+cite('urea'),'离体肝细胞无法直接显示完整的胰岛反馈，也无法据此预测 α 细胞数量变化。',['urea','liverko','humanloss']);
method('species','种属与代谢评价','跨物种活性和整体代谢结果',
  '先核对候选物在模型物种受体上的活性，再结合暴露量解读血糖、能耗和体重。',
  '人和模型物种的受体功能资料、药物暴露数据、血糖与摄食记录，按研究问题增加能耗或肝脂肪指标。',
  '多受体药物应逐个核对相关受体。将短期血糖变化与长期体重、肝脏指标分开报告。','比较暴露、摄食和起始代谢状态，记录受体物种与宿主细胞来源。',
  '跨物种响应 · 暴露量 · 整体代谢终点','候选物在模型物种的某一受体上作用较弱时，多受体药物在该模型中的作用构成也可能改变。','短时能耗升高不能直接预测长期体重变化。拮抗剂的降糖与肝脂肪结果也需分别解读。',['triagonist','humanenergy','coinfusion','antagonist']);
const assayGuide={rows,methods,extLabel:'信号与肝脏功能',groups:[
  ['候选物能否与胰高血糖素竞争结合 GCGR？',[1]],
  ['候选物会激活 GCGR，还是阻断胰高血糖素的作用？',[2,3]],
  ['候选物还作用于 GLP-1R 或 GIPR 吗？',[4]],
  ['受体激活后去了哪里？再次刺激时还能响应吗？',[5,6]],
  ['肝细胞的葡萄糖输出和氨基酸代谢怎样变化？',[7,8]],
  ['动物模型能反映候选物在人体内的作用吗？',[9]]
]};
const cats={reg:'监管标签',bio:'机制与生理资料',drug:'药物与研究案例',vendor:'厂商产品与手册'};
const allRefs=Array.from(refs.values());
const references=section('references','04','资料与文献','点击正文角标可定位原文，产品数据表与手册可直接打开',`${anchors(['resources'])}<div class="pb-toolbar"><div class="pb-filter-chips" id="refFilters">${chips('rcat',[['all',`全部 ${refs.size}`],...Object.entries(cats).map(([k,v])=>[k,`${v} ${allRefs.filter(s=>s.cat===k).length}`])])}</div></div>
<ol class="pb-ref-list" id="refList">${allRefs.map((s,i)=>`<li class="pb-ref-item" id="ref-${s.id}" data-rcat="${s.cat}"><span class="pb-ref-n">${num(i)}</span><div style="min-width:0;overflow-wrap:anywhere">${anchors(s.aliases.map(id=>'ref-'+id))}${external(s.url,s.title,'pb-ref-title')}<div class="pb-ref-meta"><span class="pb-ref-cat">${cats[s.cat]}</span>${esc(s.note)}</div></div></li>`).join('\n')}</ol>
<p class="pb-gaps"><strong>资料范围</strong>　产品曲线来自人 GCGR 细胞的数据表。药物表所列阶段对应引用的研究，未汇总全部研发进展。</p>`);
const cards=[
  ['谁发出信号？','血糖降低时，胰岛 α 细胞释放<strong>胰高血糖素</strong>。肝细胞通过 GCGR 接收信号。'+cite('label','gene')],
  ['肝脏怎样响应？','肝脏分解糖原、合成葡萄糖，帮助维持血糖。它也会加快处理氨基酸，生成尿素。'+cite('glycogen','urea')],
  ['为什么减重药也激活 GCGR？','胰高血糖素可增加短期能量消耗。研究者将 GCGR 与 GLP-1R 激动作用结合，探索如何兼顾体重和血糖。'+cite('coinfusion','reta')],
  ['阻断 GCGR 要关注什么？','在 LY2409021 的临床研究中，降糖与肝脂肪增加同时出现。评价时要把两项结果放在一起看。'+cite('antagonist')]
];
const snapshot=`<section id="snapshot" class="pb-block"><div class="pb-hero">
<div class="pb-kicker"><span class="pb-pill pb-pill-brand">Class B1 GPCR · Target Playbook</span><span class="pb-pill">天然配体　胰高血糖素</span><span class="pb-pill pb-pill-scope">肝脏供糖与氨基酸代谢</span></div>
<div class="pb-title-row"><h1>GCGR</h1><span class="pb-gene">GCGR</span></div>
<p class="pb-sub">胰高血糖素受体（Glucagon Receptor）</p>
<div class="pb-thesis"><strong>一句话研发核心</strong>　先看候选物激活还是阻断 GCGR，再看肝细胞的<strong>葡萄糖输出和尿素生成</strong>如何变化。多受体分子还要分别确认每个受体的作用。</div>
<div class="pb-snapshot-grid">${cards.map(([title,txt])=>`<div class="pb-snap-card"><div class="pb-snap-label">${title}</div><p>${txt}</p></div>`).join('\n')}</div>
<div class="pb-hero-meta"><span>主信号 <strong>Gαs → cAMP</strong></span><span>代表分子与工具 <strong>${molecules.length} 项</strong></span><span>实验方案 <strong>${methods.size} 项</strong></span><span>产品与平台 <strong>${Object.keys(products).length} 类</strong></span><span>资料与文献 <strong>${refs.size} 条</strong></span></div></div></section>`;
const result=buildPlaybookPage('gcgr',{
  description:'GCGR 如何调节肝脏供糖和氨基酸代谢？比较激动、拮抗及多受体药物，按研究问题查看 cAMP、招募、内吞和肝细胞实验方案与推荐配置。',
  mainInnerHtml:[snapshot,biology,drugs,'<section id="assays"></section>',references].join('\n'),assayGuide
});
const html=fs.readFileSync(result.file,'utf8').replace(/(assets\/)(playbook\.(?:css|js))(?:\?v=[a-f0-9]+)?"/g,(_,prefix,name)=>{
  const content=fs.readFileSync(path.join(root,'assets',name),'utf8').replace(/\r\n/g,'\n');
  return `${prefix}${name}?v=${crypto.createHash('sha256').update(content).digest('hex').slice(0,12)}"`;
});
fs.writeFileSync(result.file,html);
console.log('GCGR',methods.size,'methods',refs.size,'references');
