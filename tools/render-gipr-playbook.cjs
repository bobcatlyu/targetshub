'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { buildPlaybookPage, loadDB, esc } = require('./playbook-shell.cjs');
const root = path.resolve(__dirname, '..');
const target = loadDB().targets.find(t => t.id === 'gipr');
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
  const id = key.startsWith('gipr-') ? key : 'gipr-bio-20261104-'+key;
  const s = records.get(id);
  add(key,cat,id,s.title,s.url,`${s.org} · ${note}`,aliases);
}
add('label','reg','gipr-drug','Mounjaro 美国处方说明书（2025 年 12 月）','https://www.accessdata.fda.gov/drugsatfda_docs/label/2025/215866s041lbl.pdf','FDA · 第 1、12.1 节，替尔泊肽的双受体激动作用');
original('gipr-bio','drug','替尔泊肽与多受体肽的结合结构');
original('gipr-traffic','drug','替尔泊肽在两个受体上的效价、招募和内吞',['gipr-bio-20261104-dualbias']);
original('humanislet','drug','两种受体对离体胰岛分泌的贡献随物种变化',['gipr-phys']);
add('mari','drug','gipr-maritide','Once-Monthly Maridebart Cafraglutide for the Treatment of Obesity — A Phase 2 Trial','https://pubmed.ncbi.nlm.nih.gov/40549887/','Jastreboff 等 · NEJM 2025 · GIPR 拮抗与 GLP-1R 激动组合的临床研究');
add('reta','drug','gipr-retatrutide','Retatrutide, a Triple Hormone Receptor Agonist, for Treatment of Obesity','https://pubmed.ncbi.nlm.nih.gov/42814954/','NEJM · GIPR、GLP-1R 与 GCGR 三受体激动剂的随机试验');
for (const [key,note] of Object.entries({
  processing:'肠道 GIP 前体的加工', dpp4:'DPP-4 对 GIP N 端的切割',structure:'GIP 两端与人 GIPR 的结合方式',
  glycemicclamp:'不同血糖水平下的胰岛素和胰高糖素反应',epac:'cAMP 下游 PKA 与 EPAC 的协作',
  cns2019:'下丘脑受体表达与摄食调节',cns2021:'中枢受体参与小鼠摄食和体重变化',paradox:'雄鼠中激动与拮抗对 GLP-1R 的依赖不同',
  trafficking:'受体回收减慢与表面受体减少',arrestin:'β-arrestin 2 在胰岛分泌中的作用',genetics:'受体表面量和信号能力的差别',
  adipose:'胰岛素和营养条件对脂肪组织反应的影响',bonehealthy:'人体短期骨吸收标志物变化',bonet1d:'1 型糖尿病受试者的骨吸收反应',
})) original(key,'bio',note);
original('gipr-platform','vendor','62AM4PEC，竞争型 cAMP 检测，需另配受体细胞');
const documents = [
  ['95-0146C2','cAMP Hunter 人 GIPR Gs 稳定细胞系','CHO-K1 · 第 1–2 页，受体、参照配体及检测组件'],
  ['95-0146E2','cAMP Hunter eXpress 人 GIPR 检测','CHO-K1 · 第 1 页，即用型细胞及 GIP 浓度响应'],
  ['70-450','cAMP Hunter Tirzepatide (GIP RA) Bioassay Kit 操作手册','Rev. 1 · 第 3–5 页，EFC 原理、包装和 GIP 对照'],
  ['93-1095C2','PathHunter 人 GIPR β-arrestin 2 稳定细胞系','CHO-K1 · 第 1 页，PK1 标签及 β-arrestin 2 招募'],
  ['93-1095E2','PathHunter eXpress 人 GIPR β-arrestin 2 检测','CHO-K1 · 第 1 页，即用型招募检测'],
  ['95-0154C2','cAMP Hunter 小鼠 GIPR Gs 稳定细胞系','CHO-K1 · 第 1 页，小鼠受体及对照响应'],
  ['95-1028C2','cAMP Hunter 大鼠 GIPR Gs 稳定细胞系','CHO-K1 · 第 1 页，大鼠受体及对照响应'],
  ['95-1029C2','cAMP Hunter 食蟹猴 GIPR Gs 稳定细胞系','CHO-K1 · 第 1 页，食蟹猴受体及对照响应'],
];
for(const [sku,title,note] of documents){
  const url=`documents/${sku}.pdf`;
  if(!fs.existsSync(path.join(root,'targets/gipr',url))) throw Error(`Missing ${url}`);
  add(sku,'vendor','gipr-'+sku,`${title} · ${sku}`,url,`Eurofins DiscoverX · ${note}`);
}
const cite = (...keys) => keys.map(key=>{
  const s=refs.get(key);
  if(!s) throw Error(`Missing reference ${key}`);
  return `<a class="pb-cite" href="#ref-${s.id}" aria-label="来源 ${s.n}，${esc(s.title)}">[${s.n}]</a>`;
}).join('');
const bio = [
  ['加工与识别','吃过饭，肠道怎样把消息传给胰岛？','进食后，小肠 K 细胞释放 <strong>GIP</strong>。活性肽 GIP(1–42) 随血液到达胰岛，与细胞表面的 GIPR 结合。',[
    `肽的 C 端帮助它结合受体，N 端进入跨膜口袋，启动 Gs 信号。${cite('structure')}`,
    `DPP-4 切去 N 端两个氨基酸后，促胰岛素活性明显减弱。因此，总 GIP 浓度可能高于完整活性肽浓度。${cite('processing','dpp4')}`
  ],['bio-group-foundation','bio-topic-1']],
  ['胰岛与血糖','血糖水平决定哪种激素反应更明显','同样是 GIP，血糖变化时，胰岛的反应也会变。人体钳夹研究分别观察了两种激素。'+cite('glycemicclamp'),[
    `<strong>血糖较高时</strong>，β 细胞已在分泌胰岛素。GIPR 通过 Gs 提高 cAMP，让更多胰岛素颗粒释放出来。${cite('epac','arrestin')}`,
    '<strong>血糖正常或偏低时</strong>，促进胰岛素分泌的作用较弱。GIP 可增加胰高糖素分泌，低血糖时这一变化在早期更明显。'
  ],['bio-topic-2','bio-topic-3']],
  ['摄食与体重','为什么激动和拮抗都有人研究？','在雄性小鼠中，两种干预都能减少摄食，但依赖的神经通路不同。'+cite('paradox'),[
    `<strong>激动 GIPR</strong> 可通过表达这类受体的中枢神经元减少摄食。${cite('cns2019','cns2021')}`,
    `<strong>拮抗 GIPR</strong> 在这项研究中需要完整的 GLP-1R 信号。人体试验评估的是双靶点分子的整体效果，单独阻断 GIPR 的贡献仍需区分。${cite('mari')}`
  ],['bio-group-function','bio-topic-5','bio-group-context','bio-topic-8']],
  ['受体回收与物种','为什么同一分子在不同模型中表现不同？','细胞表面有多少受体、受体来自哪个物种，都会改变测到的反应。',[
    `<strong>受体回收</strong>影响下一次刺激。在脂肪细胞模型里，GIP 让受体返回膜面的速度变慢，表面受体随之减少。${cite('trafficking')}`,
    `<strong>物种</strong>影响双受体药物的作用。替尔泊肽在离体人胰岛中通过两种受体促泌，在所测小鼠胰岛中则更依赖 GLP-1R。${cite('humanislet')}`
  ],['bio-topic-7','bio-topic-9']],
];
const diagram = `<div class="pb-diagram-card" id="bio-mechanism">
<div class="pb-diagram-head"><h3 id="bio-map-title">餐后 GIP 信号如何影响胰岛激素</h3><span>左侧为受体激活过程，右侧为人体研究中的激素反应</span></div>
<div class="pb-svg-wrap" role="region" aria-label="GIPR 机制图，窄屏可横向滚动" tabindex="0">
<svg viewBox="0 0 880 274" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="gip-title gip-desc">
<title id="gip-title">从肠道释放 GIP 到不同血糖下的胰岛反应</title>
<desc id="gip-desc">小肠 K 细胞释放 GIP。高血糖时 GIP 放大胰岛素分泌，正常或低血糖时可促进胰高糖素分泌。</desc>
<defs><marker id="gip-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#387361"/></marker></defs>
<rect x="2" y="3" width="424" height="267" rx="14" fill="#f4f8f5"/><rect x="440" y="3" width="438" height="267" rx="14" fill="#f8f7f2"/>
<g font-size="13" fill="#22594c" font-weight="700"><text x="20" y="28">01　从小肠到胰岛 β 细胞</text><text x="460" y="28">02　血糖水平与激素分泌</text></g>
<g fill="#fff" stroke="#b4d0c4"><rect x="22" y="49" width="125" height="42" rx="9"/><rect x="273" y="49" width="127" height="42" rx="9"/><rect x="109" y="209" width="209" height="41" rx="8"/></g>
<g stroke="#387361" stroke-width="1.8" fill="none" marker-end="url(#gip-arr)"><path d="M148 70H188"/><path d="M211 86V120"/><path d="M211 177V207"/></g>
<path d="M232 70H271" stroke="#ab6a30" stroke-dasharray="4 3" stroke-width="1.6"/>
<g fill="#c0d9ce"><rect x="25" y="133" width="375" height="7" rx="3"/><rect x="25" y="154" width="375" height="7" rx="3"/></g>
<g fill="none" stroke="#296856" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M165 115Q184 107 184 130V169Q190 181 195 169V127Q200 116 206 127V169Q211 180 216 169V127Q221 116 226 127V169Q231 180 236 169V127Q242 116 247 127V174"/></g>
<g fill="#bf7a32" stroke="#fff" stroke-width="1.5"><circle cx="198" cy="67" r="7"/><circle cx="207" cy="73" r="7"/><circle cx="216" cy="66" r="7"/><circle cx="224" cy="73" r="7"/></g>
<g font-size="14" fill="#203b34" text-anchor="middle" font-weight="600"><text x="84" y="75">小肠 K 细胞</text><text x="211" y="53">GIP(1–42)</text><text x="336" y="75" fill="#97501a">DPP-4 切割</text><text x="302" y="127">GIPR</text><text x="213" y="235">Gs → cAMP ↑</text></g>
<g fill="#64736e" font-size="12"><text x="289" y="106">活性减弱</text><text x="29" y="182">β 细胞膜</text><text x="228" y="196">胞内信号</text></g>
<rect x="458" y="46" width="401" height="93" rx="10" fill="#e5f1ea"/><rect x="458" y="151" width="401" height="99" rx="10" fill="#f9ebd8"/>
<g font-weight="700" font-size="16"><text x="476" y="73" fill="#235648">高血糖</text><text x="476" y="180" fill="#93531d">正常血糖或低血糖</text></g>
<g font-size="15" fill="#243d37"><text x="476" y="100">β 细胞的胰岛素分泌增强</text><text x="476" y="207">可促进胰高糖素分泌</text></g>
<g font-size="13" fill="#51635b"><text x="476" y="122">GIP 放大葡萄糖已触发的分泌反应</text><text x="476" y="230">低血糖时，早期反调节反应更明显</text></g></svg></div>
<p class="pb-diagram-note">右侧概括健康受试者的钳夹研究结果。两种血糖条件分别观察，箭头仅表示变化方向。${cite('structure','glycemicclamp','dpp4')}</p></div>`;
const biology = section('biology','01','靶点生物学与成药机制','从餐后激素分泌到体重调节',diagram+`
<div class="pb-bio-grid">${bio.map(([tag,title,intro,points,ids],i)=>`<article class="pb-bio-card"><div class="pb-bio-card-top"><span class="pb-bio-idx">${anchors(ids)}BIO ${num(i)}</span><span class="pb-pill">${tag}</span></div><h3>${title}</h3><p>${intro}</p><ul>${points.map(p=>`<li>${p}</li>`).join('')}</ul></article>`).join('\n')}</div>
<div class="pb-pitfall-box"><div class="pb-pitfall-title">解读 GIPR 实验时容易混淆的四件事</div><ul class="pb-pitfall-grid">
<li><strong>激动与阻断</strong>　候选物单独给药时没有响应，还要看它能否抑制 GIP 的作用。</li>
<li><strong>双受体贡献</strong>　两条 cAMP 曲线可以比较效价，无法按比例分配人体减重效果。${cite('gipr-traffic','humanislet')}</li>
<li><strong>招募与内吞</strong>　β-arrestin 招募、内吞和回收是三个过程。表面受体减少也可能源于回收减慢。${cite('trafficking')}</li>
<li>${anchors(['bio-topic-4','bio-topic-6'])}<strong>短期与长期</strong>　人体研究观察到脂肪组织代谢及骨吸收指标变化，长期体重与骨折风险还需独立证据。${cite('adipose','bonehealthy','bonet1d')}</li></ul></div>`);

add('ant','drug','gipr-ant','GIP(3–30)NH₂ is an efficacious GIP receptor antagonist in humans','https://pubmed.ncbi.nlm.nih.gov/28948296/','Gasbjerg 等 · Diabetologia 2018 · 人体交叉研究中的 GIPR 阻断工具');
const molecules = [
  ['tirzepatide','替尔泊肽','Tirzepatide · Mounjaro','GIPR 与 GLP-1R 双重激动','同一条长效肽作用于两个受体，两端的信号特征各有差异。','分别测两端的 cAMP 和 β-arrestin 招募，再在人胰岛中分别阻断两个受体，观察分泌变化。','美国获批 · 2025 标签',['label','gipr-bio','gipr-traffic','humanislet']],
  ['retatrutide','Retatrutide','三受体激动肽','GIPR、GLP-1R 与 GCGR 激动','在两种肠促胰素受体之外加入胰高糖素受体活性。','在三种单受体细胞上分别与天然配体比较。另用肝细胞功能实验了解 GCGR 端作用。','临床研究',['reta']],
  ['maritide','Maridebart cafraglutide','MariTide · 肽抗体偶联物','GIPR 拮抗与 GLP-1R 激动','抗体部分阻断 GIPR，连接的肽激活 GLP-1R。','在 GIPR 体系测对 GIP 响应的抑制，在 GLP-1R 体系测直接激动。两项结果分别报告。','2025 年 II 期论文',['mari']],
  ['gip-antagonist','GIP(3–30)NH₂','截短肽','GIPR 拮抗','用选择性阻断帮助判断分泌反应中有多少依赖 GIPR。','比较加入阻断剂前后的 GIP 响应。换用其他物种时，先确认阻断是否有效。','人体研究工具',['ant']],
];
const drugs=section('drugs','02','代表药物与分子设计逻辑','先看 GIPR 端的作用方向，再看同一分子的其他靶点',table('代表分子比较',['药物 / 工具','受体与作用方向','分子设计','评价重点','证据与来源'],molecules.map(([id,name,en,action,design,focus,status,keys])=>`<tr id="drug-${id}" style="scroll-margin-top:75px"><td><span class="pb-drug-name">${name}</span><small class="pb-drug-en">${en}</small>${id==='tirzepatide'?'<a class="pb-drug-link" href="../glp1/#drug-tirzepatide">另见 GLP-1 页 →</a>':''}</td><td>${action}</td><td>${design}</td><td>${focus}</td><td><span class="pb-status-chip pb-status-${id==='tirzepatide'?'approved':'contrast'}">${status}</span> ${cite(...keys)}</td></tr>`)));
const products = {
  '95-0146C2':['人 GIPR · 稳定系','cAMP Hunter CHO-K1 GIPR Gs','适合持续筛选。细胞表达野生型人 GIPR，按数据表另配 HitHunter cAMP 检测与培养试剂。'],
  '95-0146E2':['人 GIPR · 即用型','cAMP Hunter eXpress GIPR','CHO-K1 即用型细胞，适合分批比较。资料列出基础型号，具体包装以所选规格为准。'],
  '70-450':['GIPR 端 · 效价试剂盒','cAMP Hunter Tirzepatide (GIP RA) Bioassay Kit','CHO-K1 GIPR 即用细胞，采用 EFC 化学发光。95-0146Y2-00207 为 2 板，-00208 为 10 板，均含 GIP 对照。-00209 为 10 板，不含 GIP 对照。替尔泊肽参考品另配。','95-0146Y2-00207 / 00208 / 00209'],
  'gipr-platform':['通用 cAMP 检测','HTRF cAMP Gs Dynamic Detection Kit','竞争型检测，原始荧光比值随 cAMP 增加而下降。需另配 GIPR 细胞、标准曲线及兼容读板仪。','62AM4PEC'],
  '93-1095C2':['人 GIPR · 稳定系','PathHunter GIPR β-arrestin 2','CHO-K1 细胞共表达人 GIPR–PK1 与 β-arrestin 2–EA。招募使酶片段互补，产生可检测的发光信号。'],
  '93-1095E2':['人 GIPR · 即用型','PathHunter eXpress GIPR β-arrestin 2','CHO-K1 即用型招募检测。与稳定系比较时，分别记录刺激时间和参照配体响应。'],
  '95-0154C2':['小鼠 GIPR','cAMP Hunter mGIPR Gs','CHO-K1 稳定系。与人 GIPR 并行比较候选物和相应物种 GIP 的活性。'],
  '95-1028C2':['大鼠 GIPR','cAMP Hunter Rat GIPR Gs','CHO-K1 稳定系。用于核对大鼠受体药理及对照配体响应。'],
  '95-1029C2':['食蟹猴 GIPR','cAMP Hunter Cyno GIPR Gs','CHO-K1 稳定系。比较食蟹猴与人受体的效价和最大响应。'],
};
function product(key){
  const [label,title,copy,sku=key]=products[key], s=refs.get(key), generic=key==='gipr-platform';
  return `<article class="pb-prod-card" id="product-${generic?'gipr-resource-01':key}" style="scroll-margin-top:75px"><div class="pb-prod-top"><span class="pb-fit-tag pb-fit-${generic?'partial':'direct'}">${label}</span><span class="pb-prod-vendor">${generic?'Revvity':'Eurofins DiscoverX'} · ${sku}</span></div><h4>${title}</h4><p>${copy}${cite(key)}</p><div class="pb-prod-foot"><span>${generic?'检测平台':key==='70-450'?'70-450 · Rev. 1':'原始曲线见第 1 页'}</span>${external(s.url,generic?'厂商资料':key==='70-450'?'操作手册 PDF':'数据表 PDF')}</div></article>`;
}
const methods = [
  {id:'evaluation-01',group:'core',title:'配体结合与受体识别',stage:'结合初筛',q:'候选物能否结合人 GIPR，并与天然 GIP 竞争？',model:'用表达人 GIPR 的细胞或膜制备物，测标记 GIP 的饱和结合及候选物竞争。抗体可另测细胞表面结合。',ctrl:'未标记 GIP 用于界定非特异结合，亲本细胞用于排查背景。比较不同构建时同步测表面受体量。',bom:'受体阳性和阴性模型、标记配体、未标记 GIP、候选物与匹配检测仪器。',limit:'竞争不完全时，先考虑结合位点差异。结合结果本身无法判断激动或拮抗。',refs:['structure','gipr-bio','genetics']},
  {id:'evaluation-02',group:'core',title:'人 GIPR 激动活性与 cAMP 效价',stage:'功能筛选',q:'与天然 GIP 相比，候选物需要多高的浓度，最大响应有多大？',model:'在人 GIPR 单受体模型中测 cAMP 浓度响应，报告 EC₅₀ 和最大效应。脂化肽可平行比较有、无白蛋白时的曲线。',ctrl:'同板设置 GIP(1–42)、溶剂和亲本细胞。做相对效价时另设匹配参考品，先检查曲线形状及平行性。',bom:'选择稳定系或即用型细胞，匹配 cAMP 检测试剂和读板仪。也可使用配套试剂盒，按规格核对随附对照。',limit:'高受体表达可放大弱激动信号。不同检测化学的原始读数方向可能相反，应先换算为 cAMP 或标准化响应。',refs:['gipr-traffic','70-450','gipr-platform'],prod:['95-0146C2','95-0146E2','70-450','gipr-platform']},
  {id:'antagonism',group:'core',title:'GIPR 拮抗与残余激动活性',stage:'阻断确认',q:'分子能否抑制 GIP 引起的响应？它本身是否也有激动活性？',model:'分别测候选物单独给药和加入 GIP 后的 cAMP。再比较不同候选物浓度下完整 GIP 曲线的位置和最大响应。',ctrl:'设置 GIP 单独刺激、已知拮抗剂、细胞活率及绕过 GIPR 的 cAMP 刺激对照，排除普遍抑制。',bom:'人 GIPR 功能细胞、天然 GIP、阻断参照、候选物、cAMP 与活率检测试剂。',limit:'抑制率会随 GIP 浓度和加样顺序变化。单个 IC₅₀ 无法确定竞争方式。',refs:['ant','mari']},
  {id:'evaluation-03',group:'core',title:'GIPR、GLP-1R 与 GCGR 选择性',stage:'多受体评价',q:'同一分子在哪些受体上起作用，各自是激动还是阻断？',model:'分别使用人 GIPR、GLP-1R 和按项目需要加入的 GCGR 单受体模型。各端按预期作用方向独立测定。',ctrl:'各自用 GIP、GLP-1、胰高糖素校准响应。记录表面表达、刺激时间和蛋白条件，设置亲本细胞背景。',bom:'对应单受体细胞、天然配体、必要的选择性拮抗剂、统一的 cAMP 检测与分析条件。',limit:'受体密度和信号放大程度会改变表观效价。各端 EC₅₀ 的比值无法预测体内贡献比例。',refs:['gipr-bio','gipr-traffic','reta','mari']},
  {id:'evaluation-04',group:'ext',title:'β-arrestin 2 招募与信号偏向',stage:'信号分支',q:'相对同一参照配体，候选物对 cAMP 与招募的作用是否不同？',model:'用酶片段互补法测 GIPR 与 β-arrestin 2 的靠近，在可比的细胞背景下同步获取 cAMP 曲线。',ctrl:'两条通路都以天然 GIP 为参照，检查受体表达量、时间窗、检测上限与发光干扰。',bom:'人 GIPR 招募细胞、配套发光试剂、GIP 参照、平行 cAMP 模型与兼容读板仪。',limit:'两套系统的信号放大程度不同。仅比较原始 EC₅₀ 就判定偏向，容易误判弱效或部分激动剂。',refs:['gipr-traffic','arrestin'],prod:['93-1095C2','93-1095E2']},
  {id:'evaluation-05',group:'ext',title:'内吞、回收与再次刺激',stage:'受体运输',q:'表面受体减少，是因为进入细胞更快，还是返回膜面更慢？',model:'分别追踪表面标记受体的进入与返回。洗去配体后再次刺激，比较 cAMP 响应的恢复过程。',ctrl:'同时记录总受体、表面起始量和未刺激时的基础运输。确认洗脱后残留配体不会持续激活受体。',bom:'可区分表面与胞内受体的标记体系、流式或成像平台、洗脱与再刺激条件、cAMP 检测。',limit:'同样的表面下降可由不同运输过程造成。脂肪细胞模型中的回收机制还需在目标细胞中确认。',refs:['trafficking','genetics']},
  {id:'evaluation-06',group:'ext',title:'人胰岛的胰岛素与胰高糖素分泌',stage:'生理验证',q:'血糖条件改变时，候选物对两种激素的影响怎样变化？',model:'在不同葡萄糖条件下平行测离体人胰岛的胰岛素和胰高糖素。双受体分子分别加入 GIPR 或 GLP-1R 阻断剂，比较剩余反应。',ctrl:'设置各糖浓度的基础分泌、天然配体、阻断剂单用及胰岛活性对照。按供者配对比较。',bom:'人胰岛、分泌缓冲体系、天然配体和选择性阻断剂、两种激素的定量试剂与归一化指标。',limit:'离体胰岛保留细胞间相互作用。只看胰岛素会漏掉胰高糖素变化，也无法直接预测人体血糖。',refs:['glycemicclamp','humanislet','ant']},
  {id:'species',group:'invivo',title:'跨物种活性与体内模型选择',stage:'种属与转化',q:'拟用动物的 GIPR 能否充分响应候选物？',model:'先比较人、小鼠、大鼠或食蟹猴 GIPR 的功能曲线。结合候选物暴露水平，判断拟用模型能覆盖哪些受体作用。',ctrl:'各物种使用相应天然配体校准，在相近表达水平下比较。双受体项目同步确认该物种的 GLP-1R 活性。',bom:'人源基准模型和拟用物种受体细胞、匹配参照、cAMP 检测、已有药代和功能数据。',limit:'小鼠 GIPR 上的低活性可能使 GLP-1R 的作用更突出。应分别解读摄食、体重和血糖终点。',refs:['humanislet','cns2021','paradox'],prod:['95-0154C2','95-1028C2','95-1029C2']},
];

const stages=[
  ['结合与识别','配体竞争',[0],'确认候选物能否识别 GIPR。','结合强度不能说明作用方向。'],
  ['激动与拮抗','cAMP · 双模式',[1,2],'区分直接激动、部分激动和阻断。','无激动信号也可能是无活性。'],
  ['多受体谱','GIPR / GLP-1R / GCGR',[3],'逐个受体确定作用方向与活性。','受体间效价比受表达量影响。'],
  ['招募与运输','β-arrestin · 回收',[4,5],'解释持续刺激后反应为何变化。','招募强度无法替代回收速率。'],
  ['胰岛功能','胰岛素 · 胰高糖素',[6],'判断不同糖浓度下的激素反应。','离体分泌只反映部分生理过程。'],
  ['种属与转化','受体活性 · 暴露',[7],'选择能覆盖目标受体活性的物种。','动物体重变化不能直接外推人体。']
];
const jump = i=>`href="#method-${methods[i].id}" data-jump-assay="method-${methods[i].id}"`;
const funnel=section('funnel','03','研发筛选漏斗与实验选型矩阵','点击阶段展开首项实验，表格可直达每项方案',`<div class="pb-funnel-strip">${stages.map(([stage,readout,ids],i)=>`<a class="pb-funnel-step" style="text-decoration:none" ${jump(ids[0])}><span class="step-n">STAGE ${num(i)}</span><span class="step-t">${stage}</span><span class="step-s">${readout}</span></a>`).join('')}</div>`+table('GIPR 实验选型',['研发阶段','对应实验方案','支持的决策','解读限制'],stages.map(([stage,,ids,decision,limit],i)=>`<tr><td>${num(i)} ${stage}</td><td>${ids.map(j=>`<a ${jump(j)}>${num(j)} ${methods[j].title}</a>`).join('<br>')}</td><td>${decision}</td><td>${limit}</td></tr>`)));
const filters=[['all','全部'],['core','常用核心'],['ext','信号与胰岛功能'],['invivo','种属与转化'],['has-sku','含产品配置']];
const assays=section('assays','04','关键实验方案与配置清单（BOM）',`${methods.length} 项实验 · ${Object.keys(products).length} 类产品与平台`,`
<div class="pb-toolbar"><div class="pb-filter-chips" id="assayFilters">${chips('filter',filters.map(([k,name])=>[k,`${name} ${methods.filter(a=>k==='all'||k===a.group||(k==='has-sku'&&a.prod)).length}`]))}</div>
<div><button class="pb-btn" data-action="expand-assays" data-value="open">展开全部</button> <button class="pb-btn" data-action="expand-assays" data-value="close">收起全部</button></div></div>
<div class="pb-assay-list" id="assayList">${methods.map((a,i)=>`${i===0?anchors(['assay-core']):i===4?anchors(['assay-mechanism']):''}
<details class="pb-assay-card" id="method-${a.id}" data-group="${a.group}" data-sku="${a.prod?'yes':'no'}"${i<2?' open':''}>
<summary><span class="pb-assay-sum-left"><span class="pb-assay-num">${num(i)}</span><span class="pb-assay-title">${a.title}</span></span>
<span class="pb-assay-sum-right"><span class="pb-stage-badge">${a.stage}</span><span class="pb-res-badge ${a.prod?'has':'bom'}">${a.prod?a.prod.length+' 类配置':'自建体系'}</span><svg class="pb-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></span></summary>
<div class="pb-assay-body"><p class="pb-assay-q">${a.q}</p><div class="pb-assay-kv">${[['实验体系与读数',a.model],['必设对照与判定',a.ctrl],['最小配置清单（BOM）',a.bom]].map(([label,txt],j)=>`<div class="pb-kv-box${j===2?' full':''}"><div class="pb-kv-label">${label}</div><p>${txt}</p></div>`).join('')}</div>
${a.prod?`<div class="pb-prod-list">${a.prod.map(product).join('')}</div>`:''}
<p class="pb-assay-pitfall">${a.limit}</p><div class="pb-assay-meta-foot"><span>实验设计建议</span><span>资料依据 ${cite(...a.refs)}</span></div></div></details>`).join('\n')}</div>`);
const cats={reg:'监管标签',bio:'机制与生理原文',drug:'药物与研究工具',vendor:'厂商产品与手册'};
const allRefs=Array.from(refs.values());
const references=section('references','05','一手资料与文献','点击正文角标可定位原文，产品数据表与手册可直接打开',`${anchors(['resources'])}<div class="pb-toolbar"><div class="pb-filter-chips" id="refFilters">${chips('rcat',[['all',`全部 ${refs.size}`],...Object.entries(cats).map(([k,v])=>[k,`${v} ${allRefs.filter(s=>s.cat===k).length}`])])}</div></div>
<ol class="pb-ref-list" id="refList">${allRefs.map((s,i)=>`<li class="pb-ref-item" id="ref-${s.id}" data-rcat="${s.cat}"><span class="pb-ref-n">${num(i)}</span><div style="min-width:0;overflow-wrap:anywhere">${anchors(s.aliases.map(id=>'ref-'+id))}${external(s.url,s.title,'pb-ref-title')}<div class="pb-ref-meta"><span class="pb-ref-cat">${cats[s.cat]}</span>${esc(s.note)}</div></div></li>`).join('\n')}</ol>
<p class="pb-gaps"><strong>资料范围</strong>　药物表按所引标签和论文描述研究结果。数据表中的曲线对应各自的细胞和实验条件。结合、受体回收与人胰岛分泌列出实验配置，需按项目建立方法。</p>`);
const cards=[
  ['天然配体与受体','进食后，小肠释放 <strong>GIP</strong>。它结合 GIPR 后升高细胞内 cAMP，放大高血糖下的胰岛素分泌。'+cite('structure','glycemicclamp')],
  ['两种激素要一起看','高血糖时重点看<strong>胰岛素</strong>。血糖正常或偏低时，GIP 也能促进<strong>胰高糖素</strong>分泌。'+cite('glycemicclamp')],
  ['同一个受体，两种药物设计','替尔泊肽激动 GIPR，MariTide 阻断 GIPR。两者都激动 GLP-1R，因此要分别测清两个受体的作用。'+cite('label','mari')],
  ['从人受体到动物模型','替尔泊肽在人和小鼠 GIPR 上的活性不同。选择动物模型前，应先确认候选物能否作用于该物种的受体。'+cite('humanislet')],
];
const snapshot=`<section id="snapshot" class="pb-block"><div class="pb-hero">
<div class="pb-kicker"><span class="pb-pill pb-pill-brand">Class B1 GPCR · Target Playbook</span><span class="pb-pill">天然配体　GIP</span><span class="pb-pill pb-pill-scope">GIPR 可被激动，也可被阻断</span></div>
<div class="pb-title-row"><h1>GIPR</h1><span class="pb-gene">GIPR</span></div>
<p class="pb-sub">葡萄糖依赖性促胰岛素多肽受体（Glucose-dependent Insulinotropic Polypeptide Receptor）</p>
<div class="pb-thesis"><strong>一句话研发核心</strong>　先确定候选物是激动还是阻断 GIPR，再分别测量各受体的活性，最后用<strong>不同血糖条件下的胰岛激素分泌</strong>检验这些信号的生理意义。</div>
<div class="pb-snapshot-grid">${cards.map(([title,txt])=>`<div class="pb-snap-card"><div class="pb-snap-label">${title}</div><p>${txt}</p></div>`).join('\n')}</div>
<div class="pb-hero-meta"><span>主信号 <strong>Gαs → cAMP</strong></span><span>代表分子与工具 <strong>${molecules.length} 项</strong></span><span>实验方案 <strong>${methods.length} 项</strong></span><span>产品与平台 <strong>${Object.keys(products).length} 类</strong></span><span>资料与文献 <strong>${refs.size} 条</strong></span></div></div></section>`;
const result=buildPlaybookPage('gipr',{
  description:'GIPR 怎样随血糖调节胰岛素和胰高糖素？比较替尔泊肽、Retatrutide 和 MariTide 的作用方向，查看 cAMP、受体运输、人胰岛及种属评价方案。',
  mainInnerHtml:[snapshot,biology,drugs,funnel,assays,references].join('\n'),
});
const html=fs.readFileSync(result.file,'utf8').replace(/(assets\/)(playbook\.(?:css|js))(?:\?v=[a-f0-9]+)?"/g,(_,prefix,name)=>{
  const content=fs.readFileSync(path.join(root,'assets',name),'utf8').replace(/\r\n/g,'\n');
  return `${prefix}${name}?v=${crypto.createHash('sha256').update(content).digest('hex').slice(0,12)}"`;
});
fs.writeFileSync(result.file,html);
console.log(`GIPR: ${methods.length} assays, ${Object.keys(products).length} products, ${refs.size} sources.`);
