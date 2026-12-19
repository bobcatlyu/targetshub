'use strict';
// Applied to the two existing playbooks after import and after standalone regeneration.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const sheets = {
  '93-1153C19': ['PD-L1 阻断 · NFAT 报告', '3750', '10.7', '配体共培养 300 分钟', 'IC₅₀', 'NAT105', 'Jurkat / U2OS'],
  '93-1104C19': ['PD-1 · SHP1 招募', '103.2', '17.6', '配体共培养 120 分钟', 'IC₅₀', 'NAT105', 'Jurkat / U2OS'],
  '93-1106C19': ['PD-1 · SHP2 招募', '101.6', '20.8', '配体共培养 120 分钟', 'IC₅₀', 'NAT105', 'Jurkat / U2OS'],
  '93-1130C3': ['PD-1 · 受体二聚', '168', '3.7', '960 分钟', 'EC₅₀', 'NAT105', 'U2OS'],
  '93-0996C1': ['KDR 二聚 · 稳定细胞', '7', '3.6', '过夜', 'EC₅₀', 'VEGF-121', 'HEK 293'],
  '93-0996E1': ['KDR 二聚 · 即用型细胞', '5.1', '3.9', '过夜', 'EC₅₀', 'VEGF-121', 'HEK 293'],
  '95-0042C2': ['cAMP · 稳定细胞', '0.51', '12.4', 30],
  '95-0042E2': ['cAMP · 即用型细胞', '0.1', '6.4', 30],
  '93-0241C2': ['β-arrestin 2 · 稳定细胞', '7.1', '24', 90],
  '93-0241E2': ['β-arrestin 2 · 即用型细胞', '6.0', '13.1', 90],
  '93-0820C1': ['总内吞 · 稳定细胞', '139.1', '5.1', 180],
  '93-0820E1': ['总内吞 · 即用型细胞', '10.8', '3.6', 180],
  // PDF page 1, Functional Performance. Keep the reported precision for each construct.
  '95-0062C2': ['cAMP · 稳定细胞', '0.03', '11.9', 30],
  '93-0914C2': ['β-arrestin 1 招募', '16.0', '5.5', 90],
  '93-0300C2': ['β-arrestin 2 招募', '2.2', '19.2', 90],
  '93-1075C3': ['Total · 受体进入内体', '6', '3.6', 180],
  '93-0724C3': ['Activated · β-arrestin 2 进入内体', '9.8', '13.2', 180],
  '95-0146C2': ['cAMP · 稳定细胞', '0.73', '7.5', 30],
  '95-0146E2': ['cAMP · 即用型细胞', '0.08', '7.1', 30],
  '93-1095C2': ['β-arrestin 2 · 稳定细胞', '6.3', '4.4', 90],
  '93-1095E2': ['β-arrestin 2 · 即用型细胞', '7.5', '3.5', 90],
  '95-0154C2': ['小鼠 GIPR', '0.20', '6.1', 30],
  '95-1028C2': ['大鼠 GIPR', '0.353', '9.5', 30],
  '95-1029C2': ['食蟹猴 GIPR', '0.200', '6.3', 30]
};
const pages = {
  glp1: {
    groups: [
      ['候选物能否结合并激活 GLP-1R？', [1,2]],
      ['受体激活后，胰岛素分泌会增加吗？', [3]],
      ['同一个分子还作用于哪些受体？', [4]],
      ['受体会招募哪些蛋白，之后去了哪里？', [5,6,7]],
      ['信号能持续多久，更偏向哪条通路？', [8,9]],
      ['动物模型能反映人受体的反应吗？', [10]]
    ],
    // Navigation label, primary readout, interpretation, boundary, original figures
    rows: [
      ['配体竞争','结合亲和力 Kᵢ','候选物浓度升高时，标记配体的特异结合逐渐下降，说明两者在这个体系里存在竞争。','没有置换出标记配体，也可能是结合位点不同。要判断能否激活受体，继续看 cAMP。'],
      ['cAMP 效价','半数有效浓度 EC₅₀ · 最大反应 Emax','看曲线达到一半最大反应时的浓度，再看平台高度。这里 Exendin-4 的 EC₅₀ 为 0.03 nM，反映它在这株细胞中激活 GLP-1R 的效价。','该值只对应图中稳定细胞。比较脂化肽时，白蛋白含量变化也会使曲线移动。',['95-0062C2']],
      ['胰岛素分泌','低糖与高糖下的胰岛素增量','分别与相同糖浓度下的溶媒组比较。若低糖时增量很小，高糖时增量明显，说明候选物放大了葡萄糖诱导的分泌。','离体分泌结果无法单独预测人体低血糖风险。多受体分子的作用还需要分别归因。'],
      ['多受体活性','GLP-1R、GIPR、GCGR 的相对效价与最大反应','先在各受体内比较候选物与天然配体，再把三个受体的结果并列。某一端最大反应较低，提示在该体系中激活不充分。','不同细胞的受体量和信号放大程度会影响比较，三个效价数值无法换算成临床贡献比例。'],
      ['β-arrestin 招募','β-arrestin 1 和 2 的招募响应','两张图都使用 Exendin-4。两种细胞报告不同亚型的招募，曲线达到半高的位置也不同。','两株细胞的表达量和检测窗口可能不同。仅凭两条曲线的 EC₅₀ 差值，无法判定配体偏向。',['93-0914C2','93-0300C2']],
      ['受体内吞','受体或 β-arrestin 2 与内体的接近程度','Total 追踪带标签的受体。Activated 追踪 β-arrestin 2 靠近内体的信号。两张图的发光都随 Exendin-4 浓度升高而增强。','两种构建报告的事件不同。两条曲线相减，不能算出不依赖 β-arrestin 的内吞比例。',['93-1075C3','93-0724C3']],
      ['回收与降解','膜面受体恢复比例 · 总受体量','洗脱后，原先标记的受体重新出现在细胞表面，说明受体发生回收。总受体量持续减少时，再结合溶酶体定位判断降解。','只看一个时间点的膜面受体量，难以区分回收、再次内吞和新合成。'],
      ['实时 cAMP','峰值 · 信号持续时间 · 再刺激响应','即使两条曲线峰值相同，回落速度也可能不同。再刺激时响应变弱，提示细胞对刺激的敏感性可能下降。','洗脱后仍有残留配体，也会延长信号。体外持续时间不能直接推算给药间隔。'],
      ['信号偏向','相对参考配体的偏向因子及置信区间','以天然 GLP-1 为参照，替尔泊肽在所研究的 GLP-1R 体系中更偏向 cAMP 生成，β-arrestin 招募相对较弱。<a class="pb-cite" href="#ref-27">[27]</a>','偏向取决于参照、检测时间和模型。若对数偏向因子的置信区间跨过零，证据不足以确定方向。'],
      ['种属与体内评价','物种间活性差异 · 暴露量 · 代谢指标','若在人受体上有反应，在动物受体上反应很弱，就要先核对模型能否反映目标药理作用，再解读动物体重或血糖变化。','受体序列、药物暴露和摄食量都可能改变体内结果。体重下降还需区分脂肪和瘦体重的变化。']
    ]
  },
  gipr: {
    groups: [
      ['候选物能否与天然 GIP 竞争结合？', [1]],
      ['候选物会激活 GIPR，还是阻断 GIP 的作用？', [2,3]],
      ['候选物还作用于 GLP-1R 或 GCGR 吗？', [4]],
      ['再次刺激时，为什么反应变弱了？', [5,6]],
      ['血糖变化时，哪种胰岛激素受影响？', [7]],
      ['哪种动物的受体能响应候选物？', [8]]
    ],
    rows: [
      ['配体竞争','标记 GIP 的特异结合量','随着候选物浓度升高，标记 GIP 的结合量下降，提示候选物会干扰 GIP 与受体结合。','竞争结合只能回答是否影响配体结合。要确定作用方向，需分别看直接激动和阻断。'],
      ['cAMP 激动','半数有效浓度 EC₅₀ · 最大反应 Emax','两张图都显示人 GIP 引起的 cAMP 响应。稳定细胞与即用型细胞的半数有效浓度分别为 0.73 和 0.08 nM。','两份数据表的细胞用量和培养条件不同。不能由此认定某种产品更灵敏，也不能把数值移用于替尔泊肽试剂盒。',['95-0146C2','95-0146E2']],
      ['拮抗与残余激动','抑制程度 · 候选物自身的激动响应','先看候选物单独作用时有没有响应。若它单独作用时信号很低，同时又能降低 GIP 诱导的响应，这组结果支持拮抗作用。','单独加候选物没有响应，也可能是没有活性。细胞状态异常或检测干扰同样会让信号降低。'],
      ['多受体活性','三个受体上的激动或抑制响应','把每个受体上的直接激动和抑制作用分开记录。这样就能区分双受体激动与激动一个受体、阻断另一个受体的组合。','不同受体的信号强弱受表达量影响。体外效价比不能换算成各受体对减重的贡献。'],
      ['β-arrestin 招募','β-arrestin 2 招募的浓度响应','两种细胞都随 GIP 浓度升高出现更强的招募信号。曲线半高处反映招募效价，平台高度反映各体系中的最大响应。','招募发生在受体调节过程中。要知道受体是否进入内体、何时回到膜面，还需直接观察受体运输。',['93-1095C2','93-1095E2']],
      ['内吞与回收','膜面受体量 · 回收速度 · 再刺激响应','受体进入细胞后，返回膜面的速度也会改变表面受体量。若回收变慢，再次刺激时可用的受体就可能减少。','表面受体减少有多种原因，单次测量不足以证明内吞加快。'],
      ['人胰岛分泌','各糖浓度下的胰岛素与胰高糖素变化','在每个糖浓度下分别比较两种激素与对应对照的差异。高糖时关注胰岛素增量，正常或低糖时同时关注胰高糖素变化。','离体人胰岛保留了部分细胞间相互作用，无法重现完整的神经和循环调节。'],
      ['跨物种 cAMP','不同物种 GIPR 上的效价与最大响应','三份数据表都用人 GIP 作对照，分别验证小鼠、大鼠和食蟹猴受体能产生 cAMP 响应。图中物种指受体来源，宿主细胞均为 CHO-K1。','三张图来自独立数据表。选择物种时还需要候选物自身与人受体的对照数据。',['95-0154C2','95-1028C2','95-1029C2']]
    ]
  }
};
const glpNotes = [
  'Tag-lite 的读板模式需与手册匹配。平衡结合无法给出结合和解离速率。<a class="pb-cite" href="#ref-33">[33]</a>',
  '竞争型 HTRF 的原始比值随 cAMP 升高而下降，需先按标准曲线换算。Dynamic 指检测范围，连续监测请看实时 cAMP 实验。<a class="pb-cite" href="#ref-36">[36]</a>',
  '纯 β 细胞模型缺少完整胰岛内的旁分泌调节。',
  'CRE-Luc 与直接 cAMP 的信号放大程度不同，比较时请注明读数类型。',
  '低招募仍可能伴随受体内吞。<a class="pb-cite" href="#ref-9">[9]</a>',
  '一个内吞终点也无法说明受体随后去了哪里。',
  '', '', '',
  '部分小分子对人 GLP-1R 的 W33 位点敏感，啮齿类相应位点的差异可能影响活性。'
];
const num = n => String(n).padStart(2,'0');
function figure(id,sku,plotData=sheets) {
  if(!Array.isArray(plotData[sku])){
    const {title,alt,caption,source,page=1}=plotData[sku];
    const image=fs.readFileSync(path.join(root,'targets',id,'curves',sku+'.png'));
    return `<figure><figcaption>${title}</figcaption>
<a href="curves/${sku}.png" target="_blank" rel="noopener" aria-label="放大 ${title} 原图"><img width="${image.readUInt32BE(16)}" height="${image.readUInt32BE(20)}" src="curves/${sku}.png" alt="${alt}"></a>
<div>${caption}</div>
<a class="ag-pdf" target="_blank" rel="noopener" href="documents/${source}.pdf#page=${page}">${source} · PDF 第 ${page} 页 ↗</a></figure>`;
  }
  const [title,ec,sb,time,metric='EC₅₀',compound,host,unit,conditions,page=1,pdf=sku+'.pdf'] = plotData[sku];
  const ligand = compound ?? {glp1:'Exendin-4',gipr:'GIP',gcgr:'Glucagon'}[id];
  const cell = host ?? (sku.startsWith('93-0820') ? 'HEK 293' : sku.endsWith('C3') ? 'U2OS' : 'CHO-K1');
  const png = fs.readFileSync(path.join(root,'targets',id,'curves',sku+'.png'));
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20);
  if(!fs.existsSync(path.join(root,'targets',id,'documents',pdf))) throw Error(pdf);
  return `<figure><figcaption>${title}</figcaption>
<a href="curves/${sku}.png" target="_blank" rel="noopener" aria-label="放大 ${sku} 原图"><img width="${w}" height="${h}" src="curves/${sku}.png" alt="${title}，${ligand} 浓度与发光响应曲线"></a>
<div class="ag-number">${metric} <b>${ec} ${unit ?? (compound?'ng/mL':'nM')}</b> · 信背比 ${sb}</div>
<div>${ligand} · ${cell} · ${typeof time==='number'?time+' 分钟':time}</div>${conditions?'<div>'+conditions+'</div>':''}
<a class="ag-pdf" target="_blank" rel="noopener" href="documents/${pdf}#page=${page}">${sku} · PDF 第 ${page} 页 ↗</a></figure>`;
}
function head(n,title,sub) {
  return `<div class="pb-sec-head"><div class="pb-sec-title-wrap"><span class="pb-sec-no">${n}</span><h2>${title}</h2></div><span class="pb-sec-sub">${sub}</span></div>`;
}
// On import read the original method cards. On subsequent builds recover the
// same fields by method number, independent of the question display order.
function readMethods(html, glp) {
  const methods = new Map();
  if (html.includes('class="ag-plan"')) {
    for (const [,n,anchor,plan] of html.matchAll(/<div class="ag-plan" data-method="(\d+)" id="([^"]+)">([\s\S]*?)<!-- end plan -->/g)) {
      const body = html.split(`<div class="ag-evidence" data-method="${n}">`)[1].split('<!-- end evidence -->')[0];
      const field = label => body.split(`<!-- ${label} -->`)[1].split('<!-- /'+label+' -->')[0];
      methods.set(+n, {anchor, title:body.match(/<h4>(.*?)<\/h4>/)[1],
        config:plan.match(/<p class="ag-config">([\s\S]*?)<\/p>/)[1],
        system:field('system'),control:field('control'),products:field('products'),meta:field('meta')});
    }
    return methods;
  }
  for (let [,anchor,card] of html.matchAll(/<details class="pb-assay-card" id="([^"]+)"[^>]*>([\s\S]*?)<\/details>/g)) {
    if(glp) {
      card=card.replace('需配套验证 · 货号待向厂商确认','招募 · 两种稳定细胞')
        .replace('文献广泛使用 CHO-K1 hGLP1R/β-arrestin-2 EFC 格式','人 GLP-1R / CHO-K1 稳定细胞分别检测 β-arrestin 1（93-0914C2）和 β-arrestin 2（93-0300C2）招募。')
        .replace('；当前官网页未返回可读规格，<strong>不据文献历史编号采购</strong>，须向厂商核实最新套装与检测试剂。','')
        .replace('，现售货号待厂商确认。','。人 GLP-1R / U2OS 的两种构建分别为 Total（93-1075C3）和 Activated（93-0724C3）。')
        .replace('厂商线索','原厂数据表')
        .replace('确认无非葡萄糖依赖低血糖风险','观察低糖下是否有额外分泌')
        .replace('消除不同细胞株受体表达密度差异的干扰','并记录不同细胞株的受体表达差异')
        .replace('可获得最严谨的直接','可获得直接')
        .replace('长效脂化肽必做','长效脂化肽可做')
        .replace(' data-jump-assay="assay-02"','');
    }
    const boxes=Array.from(card.matchAll(/<div class="pb-kv-box[^>]*>\s*<div class="pb-kv-label">[^<]*<\/div>\s*<p>([\s\S]*?)<\/p>\s*<\/div>/g),m=>m[1].trim());
    if(boxes.length!==3) throw Error('Check method fields for '+anchor);
    const [system,control,config]=boxes;
    const products=card.match(/<div class="pb-prod-list">[\s\S]*?<\/article>\s*<\/div>/)?.[0]||'';
    if((card.match(/class="pb-prod-card"/g)||[]).length!==(products.match(/class="pb-prod-card"/g)||[]).length) throw Error('Missing products for '+anchor);
    const meta=card.match(/<div class="pb-assay-meta-foot">[\s\S]*?<\/div>/)[0];
    const title=card.match(/<span class="pb-assay-title">([\s\S]*?)<\/span>/)[1];
    methods.set(methods.size+1,{anchor,title,system,control,config,products,meta});
  }
  return methods;
}
const solutions = {
  glp1:[
    '先看候选物能否置换标记配体，判断它与 GLP-1R 的结合情况。',
    '再测受体激活后的 cAMP 响应。比较脂化肽时，同时看加入白蛋白后效价有无变化。',
    '在人 β 细胞或离体人胰岛中比较低糖和高糖下的胰岛素分泌增量。',
    '分别测三种受体的响应，各自与天然配体比较，判断候选物的作用范围。',
    '分别测 β-arrestin 1 和 2 向受体的招募，比较两个亚型的响应。',
    '追踪受体进入内体的过程，另看 β-arrestin 2 是否也靠近内体。',
    '洗去配体后，跟踪已标记的受体是否回到细胞表面，并记录总受体量。',
    '连续记录 cAMP 的上升和回落，再比较第二次刺激的响应。',
    '以天然 GLP-1 为共同参照，比较 cAMP 和 β-arrestin 两条通路的相对响应。',
    '先对照人和动物受体上的活性，再结合药物暴露、血糖、摄食和体重判断模型是否合适。'
  ],
  gipr:[
    '观察加入候选物后，标记 GIP 与受体的结合量是否下降。',
    '先单独检测候选物能否升高 cAMP，并与天然 GIP 的响应比较。',
    '再看候选物能否抑制 GIP 引起的响应，同时核对它自身是否仍有激动活性。',
    '分别评价 GIPR、GLP-1R 和 GCGR，逐一记录激动与阻断作用。',
    '比较 β-arrestin 2 招募与 cAMP 响应，判断受体调节信号是否变化。',
    '分别追踪受体进入细胞和返回膜面的过程，再看第二次刺激时的 cAMP 响应。',
    '在不同葡萄糖浓度下，同时比较人胰岛释放的胰岛素和胰高糖素。',
    '以人受体为基准，比较候选物在拟用动物受体上的活性，再结合体内暴露选择模型。'
  ]
};
function renderQuestion(id, methods, [question,ns], index, guide) {
  const {rows}=guide;
  const group=index<3?'core':index<5?'ext':'invivo';
  const hasProducts=ns.some(n=>methods.get(n).products);
  const count=ns.reduce((sum,n)=>sum+(rows[n-1][4]?.length||0),0);
  const names=ns.map(n=>rows[n-1][0]).join(' · ');
  const plans=ns.map(n=>{
    const {anchor,config}=methods.get(n);
    return `<div class="ag-plan" data-method="${n}" id="${anchor}">
<div><b>${rows[n-1][0]}</b><p>${methods.get(n).solution ?? solutions[id][n-1]}</p></div>
<div><b>推荐配置</b><p class="ag-config">${config}</p></div>
</div><!-- end plan -->`;
  }).join('\n');
  const evidence=ns.map(n=>{
    const {system,control,title,products,meta}=methods.get(n);
    const [,readout,meaning,bound,plots=[]]=rows[n-1];
    const glp=id==='glp1';
    return `<div class="ag-evidence" data-method="${n}">
<h4>${title}</h4><p class="ag-metric">主要读数　${readout}</p>
<div class="pb-assay-kv">
<div class="pb-kv-box"><div class="pb-kv-label">实验体系</div><p><!-- system -->${system}<!-- /system --></p></div>
<div class="pb-kv-box"><div class="pb-kv-label">对照与判定</div><p><!-- control -->${control}<!-- /control --></p></div>
</div>
<!-- products -->${products}<!-- /products -->
<div class="ag-result ag-count-${plots.length}">
${plots.length?`<div class="ag-plots">${plots.map(sku=>figure(id,sku,guide.plotData)).join('\n')}</div>`:''}
<div class="ag-text"><div><b>${plots.length?'原图解读':glp&&n===9?'研究实例':'如何解读'}</b><p>${meaning}</p></div>
<div><b>解读边界</b><p>${bound}${glp?glpNotes[n-1]:''}</p></div></div></div>
${plots.length?`<p class="ag-credit">来源为 ${guide.credit??(plots.some(s=>s.startsWith('HTS'))?'ChemiScreen':'Eurofins DiscoverX')} ${plots.some(s=>s.startsWith('70-'))?'产品手册或数据表':'产品数据表'}。点击${guide.figureLabel?'原图':'曲线'}可放大，原始条件见各图下方的 PDF。</p>`:''}
<!-- meta -->${meta}<!-- /meta -->
</div><!-- end evidence -->`;
  }).join('\n');
  const anchor=id!=='glp1'&&[0,3].includes(index)?(index===0?'assay-core':'assay-mechanism'):'question-'+num(index+1);
  return `<details class="pb-assay-card" id="${anchor}" data-group="${group}" data-sku="${hasProducts?'yes':'no'}">
<summary><span class="pb-assay-sum-left"><span class="pb-assay-num">${num(index+1)}</span>
<span><span class="pb-assay-title">${question}</span><span class="ag-metric">${names}</span></span></span>
<span class="pb-assay-sum-right">${count?`<span class="ag-plot-tag">${count} 张原图</span>`:''}<span class="pb-res-badge ${hasProducts?'has':'bom'}">${hasProducts?'含产品或平台':'自建体系'}</span><svg class="pb-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></span></summary>
<div class="pb-assay-body">
${plans}
${evidence}
<div class="ag-end"><button class="pb-btn" type="button" data-close-question>↑ 收起本题</button></div>
</div></details>`;
}
function update(html,id,guide=pages[id]) {
  const {rows,groups}=guide;
  const hash=ext=>crypto.createHash('sha256').update(
    fs.readFileSync(path.join(root,'assets/assay-guide.'+ext),'utf8').replace(/\r\n/g,'\n')
  ).digest('hex').slice(0,12);
  const methods=guide.methods ?? readMethods(html,id==='glp1');
  const order=groups.flatMap(g=>g[1]);
  if(methods.size!==rows.length||new Set(order).size!==rows.length||order.length!==rows.length||order.some(n=>!methods.has(n))) throw Error('Check '+id+' method grouping');
  const questions=groups.map((g,i)=>renderQuestion(id,methods,g,i,guide));
  const withProducts=questions.filter(q=>q.includes('data-sku="yes"')).length;
  const header=`<section id="assays" class="pb-block">
<span id="funnel" aria-hidden="true"></span>
${head('03','实验方案与推荐配置',groups.length+' 个问题 · '+rows.length+' 项实验 · '+rows.flatMap(r=>r[4]||[]).length+' 张'+(guide.figureLabel||'原厂曲线'))}
<div class="pb-toolbar"><div class="pb-filter-chips" id="assayFilters">
<button class="pb-chip active" data-filter="all">全部问题 ${groups.length}</button>
<button class="pb-chip" data-filter="core">核心评价 3</button>
<button class="pb-chip" data-filter="ext">${guide.extLabel ?? (id==='glp1'?'信号与运输':'信号与胰岛功能')} 2</button>
<button class="pb-chip" data-filter="invivo">${guide.lastLabel ?? '种属与转化'} 1</button>
<button class="pb-chip" data-filter="has-sku">含产品或平台 ${withProducts}</button>
</div><div><button class="pb-btn" data-action="expand-assays" data-value="open">展开全部</button> <button class="pb-btn" data-action="expand-assays" data-value="close">收起全部</button></div></div>
<div class="pb-assay-list" id="assayList">
${questions.join('\n')}
</div>
</section>
`;
  const updated=html.replace(/\s*<link rel="stylesheet" href="\.\.\/\.\.\/assets\/assay-guide\.css[^"]*">/g,'')
    .replace('首屏速览</a>', '靶点概况</a>')
    .replace('一手资料与文献</a>', '资料与文献</a>')
    .replace('<h2>一手资料与文献</h2>', '<h2>资料与文献</h2>')
    .replace(/\s*<script defer src="\.\.\/\.\.\/assets\/assay-guide\.js[^"]*"><\/script>/g,'')
    .replace(/\s*<\/head>/,`\n  <link rel="stylesheet" href="../../assets/assay-guide.css?v=${hash('css')}">\n  <script defer src="../../assets/assay-guide.js?v=${hash('js')}"></script>\n</head>`)
    .replace(/<a href="#(?:funnel|assays)">[\s\S]*?(?=<a href="#references">)/,'<a href="#assays"><span class="pb-toc-num">03</span>实验方案与配置</a>\n  ')
    .replace(/(<a href="#references"><span class="pb-toc-num">)05/,(_,prefix)=>prefix+'04')
    .replace(/<section id="(?:funnel|assays)"[\s\S]*?(?=<section id="references")/,()=>header)
    .replace(/(<section id="references"[^>]*>[\s\S]*?<span class="pb-sec-no">)05/,(_,prefix)=>prefix+'04')
    .replace('已关联产品：<strong>8 项平台 / SKU','配有产品或平台的实验：<strong>8 项')
    .replace('β-arrestin与GLP1R内吞当前商品配置仍待确认；回收/降解保留原始方法和产品缺口。','招募与内吞见各实验所附原厂数据表，货号对应表中构建。受体回收和降解需自行配置。')
    .replace(/（现售货号待核）|（数据表见实验 05）/,'（数据表见 β-arrestin 招募）');
  if(!updated.includes('class="ag-plan"')||!updated.includes('03</span>实验方案与配置')) throw Error('Missing experimental section');
  return updated;
}
function applyGuide(id) {
  const dest=path.join(root,'targets',id,'index.html');
  const html=fs.readFileSync(dest,'utf8');
  const revised=update(html,id);
  if(html!==revised) fs.writeFileSync(dest,revised);
  return Buffer.byteLength(revised);
}
module.exports={update,readMethods};
if(require.main===module) for(const id of Object.keys(pages)) console.log(id,applyGuide(id));
