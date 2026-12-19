'use strict';
const fs=require('node:fs'), path=require('node:path');
const {readMethods,update}=require('./assay-guide.cjs');
const root=path.resolve(__dirname,'..');
const num=n=>String(n).padStart(2,'0');
const alias=id=>`<span id="${id}" class="bio-anchor-alias" aria-hidden="true"></span>`;
const section=(id,n,title,sub,body)=>`<section id="${id}" class="pb-block">
<div class="pb-sec-head"><div class="pb-sec-title-wrap"><span class="pb-sec-no">${n}</span><h2>${title}</h2></div><span class="pb-sec-sub">${sub}</span></div>
${body}
</section>`;
const docs={
  pd1:{
    '93-1153C19':['NFAT 报告','Jurkat PD-1 NFAT 报告细胞','配合 93-1154C3 读取阻断后的 NFAT 响应。数据表把半效浓度标为 IC₅₀。'],
    '93-1154C3':['NFAT 配套','U2OS PD-L1 / TCR Activator','同时提供 PD-L1 和 TCR 激活信号，配合 Jurkat 报告细胞使用。'],
    '93-1104C19':['近端信号','Jurkat PD-1 / SHP1','以 SHP1 的 SH2 结构域报告受体近端招募。'],
    '93-1106C19':['近端信号','Jurkat PD-1 / SHP2','以全长 SHP2 报告招募，与 SHP1 构建分别解读。'],
    '93-1066C3':['招募配套','U2OS PD-L1 配体细胞','与 93-1104C19 或 93-1106C19 配套。NFAT 报告另需 TCR 激活信号。'],
    '93-1130C3':['受体二聚','U2OS PD-1 / PD-1 二聚细胞','检测两条带标签受体的接近，用于研究抗体诱导的受体聚集。']
  },
  vegf:{
    '93-0996C1':['稳定细胞','HEK 293 KDR / KDR 二聚细胞','以 VEGF-121 为对照，检测两个受体构建的接近。'],
    '93-0996E1':['即用型','eXpress KDR / KDR 二聚检测','HEK 293 即用型细胞，数据表给出 VEGF-121 浓度响应。'],
    '70-435':['药物效价 · HS','Bevacizumab Bioassay HS Kit','贝伐珠单抗评价用试剂盒，手册列出两种包装。','93-0996Y1-00165 / 00166'],
    '70-436':['药物效价 · HS','Ranibizumab Bioassay HS Kit','雷珠单抗评价用试剂盒。按对应手册核对试剂及适用范围。','93-0996Y1-00167 / 00168']
  }
};
function prepareReferences(html,id){
  const pd=id==='pd1';
  const entries=html.match(/<li class="pb-ref-item"[^>]*>[\s\S]*?<\/li>/g).slice(0,pd?24:48);
  const ids=entries.map(s=>s.match(/id="ref-([^"]+)"/)[1]);
  const cite=(...numbers)=>numbers.map(n=>`<a class="pb-cite" href="#ref-${ids[n-1]}" aria-label="来源 ${n}">[${n}]</a>`).join('');
  const categories={reg:'监管与标签',bio:'机制与数据库',drug:'药物与研究案例',vendor:'厂商与手册'};
  const add=(key,cat,title,url,note)=>{
    ids.push(key);
    entries.push(`<li class="pb-ref-item" id="ref-${key}" data-rcat="${cat}"><span class="pb-ref-n">${num(ids.length)}</span><div><a class="pb-ref-title" href="${url}" target="_blank" rel="noopener noreferrer">${title} ↗</a><div class="pb-ref-meta"><span class="pb-ref-cat">${categories[cat]}</span>${note}</div></div></li>`);
  };
  if(pd){
    add('peresolimab','drug','A Phase 2 Trial of Peresolimab for Adults with Rheumatoid Arthritis','https://www.nejm.org/doi/full/10.1056/NEJMoa2209856','NEJM 2023 · PD-1 激动剂的临床研究');
    add('nivo-structure','bio','An unexpected N-terminal loop in PD-1 dominates binding by nivolumab','https://pubmed.ncbi.nlm.nih.gov/28165004/','Nature Communications 2017 · 纳武利尤单抗结合表位');
    add('pembro-structure','bio','Exploiting the Innate Plasticity of the Programmed Cell Death-1 Receptor to Design Pembrolizumab H3 Loop Mimics','https://pubmed.ncbi.nlm.nih.gov/36082509/','2022 · PD-1 胞外环与帕博利珠单抗的结合');
  }
  for(const [sku,[label,title,copy]] of Object.entries(docs[id])){
    const url='documents/'+sku+'.pdf';
    if(!fs.existsSync(path.join(root,'targets',id,url))) throw Error(url);
    add(sku,'vendor',title+' · '+sku,url,'Eurofins DiscoverX · '+label+' · '+copy);
  }
  const product=sku=>{
    const [label,title,copy,code=sku]=docs[id][sku];
    return `<article class="pb-prod-card" id="product-${sku}" style="scroll-margin-top:75px"><div class="pb-prod-top"><span class="pb-fit-tag pb-fit-direct">${label}</span><span class="pb-prod-vendor">Eurofins DiscoverX · ${code}</span></div><h4>PathHunter ${title}</h4><p>${copy}${cite(ids.indexOf(sku)+1)}</p><div class="pb-prod-foot"><span>${sku}</span><a href="documents/${sku}.pdf" target="_blank" rel="noopener noreferrer">${sku.startsWith('70-')?'操作手册':'数据表'} PDF ↗</a></div></article>`;
  };
  const chips=Object.entries({all:'全部',...categories}).map(([k,v])=>`<button class="pb-chip${k==='all'?' active':''}" data-rcat="${k}">${v} ${entries.filter(e=>k==='all'||e.includes('data-rcat="'+k+'"')).length}</button>`).join('');
  const refs=section('references','04','资料与文献','点击正文角标可定位来源，数据表和手册可直接打开',alias('resources')+`<div class="pb-toolbar"><div class="pb-filter-chips" id="refFilters">${chips}</div></div>
<ol class="pb-ref-list" id="refList">${entries.join('\n')}</ol>
<p class="pb-gaps"><strong>资料范围</strong>　药物表按所引标签或研究描述作用机制。原厂曲线仅对应标注的产品、参照物及实验条件。</p>`);
  return {refs,cite,product,total:ids.length};
}
const topics={
  pd1:{
    title:'PD-1',gene:'PDCD1',type:'免疫检查点',scope:'受体　PD-1 / CD279',sub:'程序性细胞死亡蛋白 1（Programmed Cell Death Protein 1）',
    core:'先看抗体能否阻断 PD-1 与两种配体的结合，再确认<strong>T 细胞功能能否恢复</strong>。双抗还要分别验证另一端的作用。',
    cards:[
      ['配体识别','谁给 T 细胞发出抑制信号？','活化的 T 细胞表面会出现 PD-1。它与对面细胞上的 PD-L1 或 PD-L2 结合后，可以减弱 T 细胞的反应。',[15,16,17,18],
        '两种配体来自哪些细胞、表达多少，会影响局部的抑制强度。','PD-L1 还可与同一细胞上的 CD80 结合，改变能接触 PD-1 的配体量。',[19]],
      ['抑制信号','PD-1 怎样让 T 细胞反应变弱？','T 细胞识别抗原后，CD28 提供额外的激活信号。PD-1 可以削弱这一信号。',[8],
        'PD-1 的胞内尾部被磷酸化后，可招募 SHP2 等磷酸酶。','在重构体系中，CD28 是优先受到影响的底物。细胞中的结果也取决于共刺激条件。',[8,15]],
      ['阻断与激动','为什么同一个受体既能阻断，也能激动？','治疗目的不同。肿瘤免疫治疗希望解除抑制，一些自身免疫病研究则希望加强抑制。',[1,25],
        '帕博利珠单抗和纳武利尤单抗结合 PD-1 的位置不同，都能阻挡配体。','激动剂研究要确认抑制功能确实增强。观察到受体聚集，还不能得出这个结论。',[2,25,26,27]],
      ['应答与耐药','为什么阻断以后，T 细胞未必恢复？','结果还取决于 T 细胞本身的状态，以及它能否继续识别肿瘤。',[21,22,23],
        '小鼠研究发现，一部分表达 TCF1 的 T 细胞在阻断后仍有扩增能力。','人体耐药病例中曾发现抗原呈递或干扰素信号相关的改变，肿瘤由此可能逃避免疫识别。',[22,23,24]]
    ],
    snap:[['PD-1 在哪里？','它是活化 T 细胞表面的一种抑制性受体。',[15,16]],['两种配体','PD-L1 和 PD-L2 都能结合 PD-1。评价阻断范围时要分开看。',[17,18]],['怎样判断阻断有效？','先看配体结合是否减少，再看受抑制的 T 细胞信号能否恢复。',[3,8]],['双抗多回答一个问题','依沃西单抗同时结合 PD-1 与 VEGF-A。两端是否分别起效，需要各自的功能证据。',[6,7]]],
    caution:[['表达与功能','PD-1 阳性也可见于活化的 T 细胞，单凭表达量无法判定耗竭。',[16,23]],['信号方向','阻断可使 SHP 招募下降，同时让 NFAT 报告信号回升。',[28,30,31]],['双抗与组合','一个分子同时结合两个靶点，与两种抗体联合给药是两种设计。',[6,9]],['免疫耐受','PD-1 也参与维持自身耐受，动物遗传研究为此提供了证据。',[20]]]
  },
  vegf:{
    title:'VEGF',gene:'VEGFA / KDR',type:'血管生成',scope:'配体　VEGF-A　·　受体　VEGFR2',sub:'血管内皮生长因子 A（VEGF-A）与血管内皮生长因子受体 2（VEGFR2）',
    core:'先分清药物中和的是 VEGF-A，还是阻断 VEGFR2。再根据研究目的，分别观察<strong>血管生长和内皮屏障</strong>的变化。',
    cards:[
      ['缺氧与分布','组织缺氧时，为什么更容易长出新血管？','缺氧使 HIF 更稳定，促进 VEGF-A 的产生。附近的血管内皮细胞可以接收这一信号。',[23,24],
        'VEGF-A 有多种形式。121 型较易扩散，189 型更容易留在细胞外基质中，165 型介于两者之间。','因此，即使组织中的总量接近，内皮细胞实际接触的 VEGF-A 也可能不同。',[19,20]],
      ['受体激活','内皮细胞怎样接收 VEGF-A 信号？','VEGF-A 结合 VEGFR2 后，受体成对靠近并发生磷酸化，把信号传入细胞。',[25,49],
        'VEGFR2 也叫 KDR。受体上的 Tyr1175 位点参与 PLCγ 信号，与细胞增殖相关。','其他分支也参与内皮细胞的存活和一氧化氮生成。单个位点无法反映全部变化。',[25,26,37]],
      ['生长与渗漏','血管长得多，为什么还可能漏？','内皮细胞增殖和迁移能形成新的血管结构。相邻细胞的连接松动时，液体也更容易穿过血管壁。',[27,36],
        '肿瘤研究常关注血管结构和灌注。部分模型中，抑制 VEGFR2 后可出现短暂的血管正常化。','眼底病变还要关注渗漏。判断屏障是否改善，需要直接测量通透性。',[30,32,33,12]],
      ['适应与耐受','阻断 VEGF 后，肿瘤为什么仍能获得供血？','部分肿瘤可以利用其他促血管信号，也可能沿着已有血管生长。',[34,35],
        '动物研究中，抑制 VEGF 通路后，其他促血管生成信号可以增加。','在部分肝转移病灶中，肿瘤细胞能利用周围的既有血管。这种现象称为血管劫持。',[34,35]]
    ],
    snap:[['药物作用在哪里？','贝伐珠单抗结合 VEGF-A，雷莫芦单抗结合受体 VEGFR2。',[1,2]],['配体形式有何影响？','VEGF-A 的不同形式在组织里扩散和滞留的程度不同。',[19,20]],['为什么要分开测？','受体信号、血管样网络和内皮渗漏回答的是三个不同的问题。',[25,27,36]],['双抗还作用于谁？','依沃西单抗的另一端是 PD-1，法瑞西单抗的另一端是 Ang-2。',[7,9]]],
    caution:[['家族与异构体','VEGF-B、C、D 和 PlGF 是不同配体。VEGF-A121 与 165 则来自同一基因。',[3,14,15,16,17,18]],['受体与共受体','NRP 和 VEGFR3 也参与部分血管或淋巴管反应，作用取决于组织背景。',[20,21,22]],['发育与稳态','胚胎血管发育和成年血管维持对 VEGF 的需求不同。',[28,29]],['免疫与血管','肿瘤产生的 VEGF 也会影响免疫细胞。内皮实验无法单独说明免疫功能的变化。',[31]]]
  }
};
// Keep source method numbers so reordering questions never invalidates a bookmark.
function assays(html,id,cite,product){
  const pd=id==='pd1', methods=readMethods(html,false);
  const rows=[];
  function entry(n,name,solution,config,system,control,readout,interpretation,boundary,plots=[],extras=[]){
    const method=methods.get(n);
    rows[n-1]=[name,readout,interpretation,boundary,plots];
    Object.assign(method,{solution,config,system,control});
    const extrasHtml=[...plots,...extras].map(product);
    if(extrasHtml.length){
      const keep=[...method.products.matchAll(/<article class="pb-prod-card"[^>]*>[\s\S]*?<\/article>/g)].map(m=>m[0]).filter(x=>!x.includes('id="product-93-')&&!x.includes('id="product-70-'));
      method.products='<div class="pb-prod-list">'+keep.concat(extrasHtml).join('\n')+'</div>';
    }
  }
  if(pd){
    entry(1,'结合与双配体竞争','先确认抗体能结合细胞表面的 PD-1，再分别看它能否阻断两种配体。',
      '人 PD-1、PD-L1 和 PD-L2 蛋白，SPR 或 BLI 平台。竞争检测可选 72005 和 72017。',
      '结合动力学描述抗体怎样结合、解离。两套竞争实验各自检测一种配体与 PD-1 的结合。','设置已知阻断抗体、无关抗体和受体阴性对照，核对蛋白构建和糖基化背景。',
      '结合与解离速率 · 两种配体的阻断幅度','两条竞争曲线都下降，支持候选物在当前体系下阻断两种配体。','两种试剂盒的信号原理不同，应在各自体系内比较。仅有结合证据还无法判断 T 细胞功能。');
    entry(2,'PD-L1 功能阻断','观察 PD-L1 引起的抑制能否被解除。阻断有效时，T 细胞的 NFAT 报告信号通常回升。',
      '可选 Promega J1250 / J1255，或配对使用 Jurkat 93-1153C19 与 U2OS 93-1154C3。两套平台按各自说明配套。',
      '报告细胞提供 PD-1 和 NFAT 读数，对侧细胞同时提供 PD-L1 与 TCR 激活信号。','比较有无配体时的激活水平，并核对细胞活性和抗体自身的信号干扰。',
      '阻断后恢复的发光信号 · 最大恢复幅度','随着对照抗体 NAT105 浓度升高，NFAT 信号回升。下方数值沿用数据表对阻断效价的 IC₅₀ 标注，图中横轴为 g/mL。','原图来自 DiscoverX 配对细胞。这个数值不能移用于 Promega 平台，也无法代表 PD-L2 阻断。',['93-1153C19'],['93-1154C3']);
    entry(3,'PD-L2 功能阻断','单独观察 PD-L2 介导的抑制能否解除，与 PD-L1 结果并列报告。',
      'PD-L2 阳性呈递细胞、匹配的 PD-1 报告细胞与发光底物。72017 仅用于竞争结合。',
      'PD-L2 提供抑制信号，报告细胞反映阻断后的激活程度。'+cite(14,18),'使用不表达 PD-L1 的配套模型。比较 PD-1 阻断抗体和仅识别 PD-L1 的对照。',
      'PD-L2 条件下的信号恢复幅度','PD-L1 和 PD-L2 两种条件下都能恢复信号，才支持双配体功能覆盖。','两种细胞模型的配体表达量可能不同，不能只按原始亮度判断阻断强弱。');
    entry(4,'原代 T 细胞','比较不同供体的 T 细胞是否恢复分泌、增殖或杀伤功能。',
      '多供体人免疫细胞、抗原呈递细胞、细胞因子检测和流式分析。根据问题选择混合淋巴细胞反应或靶细胞共培养。',
      '把细胞因子、增殖和靶细胞变化作为不同终点，分别记录每位供体的结果。','同一供体内比较阻断参照和同型对照，同时记录细胞活率及 PD-1 表达。',
      'IL-2、IFN-γ · 增殖或杀伤读数','若多位供体都出现与报告实验方向一致的变化，说明功能恢复有进一步的细胞证据。','供体状态和刺激背景会影响响应。细胞因子升高不一定伴随杀伤增强。');
    entry(5,'SHP 招募与 CD28','观察 PD-1 附近的抑制信号是否减弱，再用 CD28 磷酸化确认共刺激变化。',
      'Jurkat 93-1104C19 或 93-1106C19 与 U2OS 93-1066C3 配对。CD28 磷酸化另配检测体系。',
      '受体与 SHP 构建接近时出现发光。SHP1 体系使用 SH2 结构域，SHP2 体系使用全长蛋白。','记录配体和受体背景。解释 CD28 结果时，比较有无共刺激的条件。'+cite(8),
      'SHP 招募信号 · CD28 磷酸化','NAT105 阻断 PD-1 与 PD-L1 的相互作用后，招募信号下降。NFAT 检测的是下游激活恢复，曲线方向因而相反。','两张图来自不同构建。两者 IC₅₀ 接近，不能证明 SHP1 和 SHP2 在原代 T 细胞中的作用相同。',['93-1104C19','93-1106C19'],['93-1066C3']);
    entry(6,'双端同时结合','以依沃西单抗为例，先确认两端分别能结合，再看同一分子能否同时结合 PD-1 和 VEGF-A。',
      '两种抗原、顺序结合检测平台、双抗和匹配的单抗对照。',
      '先捕获其中一种抗原，再看另一种抗原是否仍能结合。','交换抗原顺序，与两种单抗的混合物比较，排查固定方式和多价效应。',
      '第二种抗原的增量结合信号','第一种抗原已结合后仍能观察到第二种抗原的特异结合，支持该条件下同时占位。','同时占位不等于两端功能都得到保留。');
    entry(7,'双通路功能','分别检查 PD-1 阻断和 VEGF-A 中和，再比较两种抗原同时存在时的变化。',
      'PD-1 / PD-L1 报告细胞、VEGFR2 功能体系、两种单抗及其混合参照。',
      '两端各自建立单独的功能读数，再检验另一抗原是否会改变响应。','匹配有效结合位点，比较双抗、单抗组合与单端失活对照。',
      '两端的效价和最大响应 · 抗原依赖性','若加入另一抗原后曲线改变，提示该抗原可能影响分子的功能表现。','需要排除抗原浓度、价态和结合位点差异。体外增强不能直接说明临床协同。');
    entry(8,'Fc 效应与细胞保留','检查 Fc 受体信号，同时确认表达 PD-1 的 T 细胞是否仍然存活。',
      'FcγR 报告体系、PD-1 阳性与阴性细胞、流式计数和细胞活率检测。',
      '分别记录 Fc 受体激活和活细胞数。需要时另看吞噬或细胞毒性终点。','比较 Fc 效应不同的匹配抗体，核对 PD-1 表达与起始细胞数。',
      'FcγR 响应 · PD-1 阳性细胞存活数','若 Fc 信号增强并伴随细胞数下降，需要进一步确认是否存在 Fc 介导的清除。','ADCC 报告信号代表受体通路激活，不能当作细胞死亡率。');
    entry(9,'跨物种评价','分别核对候选物与人及模型物种 PD-1 的结合和功能，判断模型能回答哪些问题。',
      '人和拟用物种的受体及配体、功能模型、暴露和受体占位资料。必要时评估人源化受体模型。',
      '对照不同物种的膜表面结合与配体阻断。双抗的另一端也要独立确认。','核对抗体暴露、靶点表达和物种间 Fc 受体差异。',
      '跨物种结合 · 功能阻断 · 受体占位','若一种动物受体缺少对应的抗体结合表位，该模型中较弱的反应可能来自物种差异。','受体人源化只能解决部分差异，仍需考虑免疫细胞与微环境。');
    methods.set(10,{anchor:'method-pd1-dimer',title:'抗体诱导的 PD-1 二聚',products:'',meta:'<div class="pb-assay-meta-foot">受体聚集与功能评价 '+cite(25,33)+'</div>'});
    entry(10,'受体二聚','观察抗体是否使两条 PD-1 受体靠近，再结合功能实验判断作用方向。',
      'U2OS 93-1130C3 和配套发光检测。抑制功能另用 T 细胞模型确认。',
      '两个受体构建靠近后产生酶片段互补信号。','比较抗体浓度响应与背景，关注分子价态和受体构建。',
      '受体接近信号','NAT105 浓度增加时，二聚读数上升。这里的 EC₅₀ 描述受体接近。','受体靠近和抑制信号增强是两个问题。单凭这张曲线不能把抗体归为 PD-1 激动剂。',['93-1130C3']);
    return {rows,methods,extLabel:'细胞与双抗',groups:[
      ['抗体能否同时阻断 PD-L1 和 PD-L2 的结合？',[1]],
      ['阻断两种配体后，T 细胞信号都能恢复吗？',[2,3]],
      ['抗体改变了受体聚集，还是改变了抑制信号？',[5,10]],
      ['原代 T 细胞能否恢复功能并保持存活？',[4,8]],
      ['同一个双抗能同时结合两个靶点并保留两端功能吗？',[6,7]],
      ['动物模型能反映这支抗体对人 PD-1 的作用吗？',[9]]
    ]};
  }
  entry(1,'配体与受体竞争','先分别测候选物与 VEGF-A 和 VEGFR2 的结合，再看它能否阻断配体与受体结合。',
    'VEGF-A165 与 VEGFR2 胞外段可用 BPS 82582 做竞争检测。直接结合可另用 SPR 或 BLI。',
    '分别固定配体或受体，确认候选物的结合对象。竞争体系测量两者还能结合多少。','设置配体和受体各自的结合参照、无候选物背景和读数干扰对照。',
    '直接结合信号 · 竞争抑制幅度','结合 VEGF-A 并降低竞争读数，支持配体中和机制。结合 VEGFR2 并降低读数，则支持受体阻断机制。','只看竞争曲线无法区分两种机制。比较不同 VEGF-A 异构体时还要核对蛋白构建和价态。');
  entry(2,'Tyr1175 磷酸化','在有完整受体的内皮细胞中，检查 VEGF-A 诱导的磷酸化是否下降。',
    '人脐静脉内皮细胞（HUVEC）、VEGF-A、pY1175 检测试剂、总 VEGFR2 检测和兼容读板仪。',
    '用 HTRF 等方法测定受体 Tyr1175 位点的磷酸化，同步记录总受体量。','比较未刺激、配体刺激和阻断参照，同时确认细胞活率。',
    'pVEGFR2 Tyr1175 · 总 VEGFR2','总受体量和细胞活率稳定时，磷酸化下降支持候选物抑制该位点的激活。','单个位点只反映部分信号。受体量或细胞数减少也可能造成读数下降。');
  entry(3,'KDR / NFAT 报告','用报告细胞观察阻断 VEGFR2 后，下游的转录响应能否减弱。',
    'Promega GA2001 或 GA2005。配套使用 KDR / NFAT-RE 报告细胞、VEGF 刺激物、参照品、发光底物和读板仪。',
    'HEK293 细胞表达 KDR 和 NFAT-RE 荧光素酶。VEGF 激活通路后，报告信号上升。','同时检查配体响应、阻断参照、细胞活性和发光干扰。',
    '发光抑制曲线 · 相对效价','候选物使信号下降，支持其抑制这条下游通路。计算相对效价前，先检查样品与参照品曲线是否可比。','报告基因整合了多个信号步骤，无法直接反映内皮细胞的迁移或渗漏。');
  entry(4,'增殖、迁移与成管','分别观察细胞数量、移动能力和血管样网络，找出受影响的环节。',
    '人内皮细胞、增殖与迁移检测、成像平台及活性检测。CBA-200 用于成管观察。',
    '增殖看细胞数量变化，迁移看细胞移动，成管看细胞在基质上形成的网络。','记录基质批次。用无外加 VEGF 条件和已知阻断剂判断对 VEGF 的依赖程度。',
    '增殖率 · 迁移距离 · 网络总长度与分支数','细胞活率稳定时，网络分支减少提示内皮细胞组织成网的能力减弱。','细胞数减少也能造成网络稀疏。体外成管结果不能直接推断组织内的血管灌注。');
  entry(5,'内皮屏障与通透性','测量示踪物穿过内皮单层的量，必要时结合电阻和细胞连接的变化。',
    '组织匹配的内皮模型、通透性小室与示踪物。电阻平台及连接蛋白成像可作为补充。',
    '在稳定的内皮单层上比较加入 VEGF-A 前后的通透性，再观察候选物能否减轻渗漏。','确认单层基线、细胞活率和示踪物背景。眼底研究优先考虑视网膜内皮模型。',
    '示踪物通量 · 屏障电阻 · 连接蛋白定位','若 VEGF-A 诱导的通量升高得到缓解，且电阻回升，两个读数共同支持屏障改善。','不同组织的屏障特性不同。通量、电阻和连接定位应分别报告。');
  entry(6,'双端结合与功能','先确认同一分子可以同时结合两种抗原，再分开检查两端的功能。',
    '两种抗原、顺序结合平台、VEGF-A 中和体系和另一端匹配的功能体系。',
    '依沃西单抗另测 PD-1 阻断。法瑞西单抗另测 Ang-2 相关功能。','交换结合顺序，比较单端参照与无关抗体，核对抗原价态。',
    '第二种抗原结合量 · 双端功能曲线','顺序结合支持同时占位。两种独立的功能响应可进一步说明各端保留了哪些活性。','单独检测 VEGFR2 只能回答 VEGF-A 这一端的问题。');
  entry(7,'双通路相互作用','比较两种抗原分别存在和同时存在时的功能变化，判断另一端是否影响 VEGF-A 中和。',
    '双端功能体系、两种单抗及其混合物、双抗和单端失活对照。',
    '比较不同抗原条件下的功能响应，预先确定剂量匹配方式和协同分析方法。','按有效结合位点匹配参照，排除抗原浓度、分子价态和检测范围带来的差异。',
    '效价变化 · 最大响应 · 预先定义的协同指标','双抗优于匹配的单抗组合，提示分子设计可能改变了该条件下的响应。','判断协同还要与预先定义的相加模型比较。体外结果不能直接推断临床获益。');
  methods.set(8,{anchor:'method-kdr-dimer',title:'VEGF-A121 诱导的 VEGFR2 二聚',products:'',meta:'<div class="pb-assay-meta-foot">厂商数据表与手册 '+cite(49,50,51,52)+'</div>'});
  entry(8,'VEGFR2 二聚','用受体二聚检测观察 VEGF-A 能否让两个 VEGFR2 靠近，以及候选物能否减少这种接近。',
    '可选 HEK 293 稳定细胞 93-0996C1 或即用型 93-0996E1。另列两种抗体效价试剂盒手册，供按药物选择。',
    '两个 KDR 构建靠近时产生酶片段互补信号。图示构建使用第 1 至 790 位氨基酸，不含胞内激酶结构域。','分别设置无配体背景、配体刺激和阻断参照。先核对配体异构体，再比较不同产品的响应。',
    'VEGF-121 诱导的二聚信号','两张图的横轴都是 VEGF-121 浓度。曲线上升表示两个受体构建靠近，EC₅₀ 描述配体的激活效力。','这两张图无法给出抗体的抑制效价。受体是否发生磷酸化，需要用完整受体另测。',['93-0996C1','93-0996E1'],['70-435','70-436']);
  return {rows,methods,extLabel:'内皮功能',lastLabel:'双抗评价',groups:[
    ['候选物结合 VEGF-A 还是 VEGFR2？能阻断两者结合吗？',[1]],
    ['受体二聚和磷酸化都受到抑制了吗？',[8,2]],
    ['受体阻断能传递到下游信号吗？',[3]],
    ['内皮细胞的增殖、迁移和成管有何变化？',[4]],
    ['候选物能减轻 VEGF-A 引起的渗漏吗？',[5]],
    ['双抗的两端能否同时起效，彼此会有影响吗？',[6,7]]
  ]};
}
function render(html,id){
  const pd=id==='pd1',t=topics[id];
  const {refs,cite,product,total}=prepareReferences(html,id);
  const guide=assays(html,id,cite,product);
  if(pd) guide.methods.get(8).title='Fc 效应与 PD-1 阳性 T 细胞清除风险';
  const snapshot=`<section id="snapshot" class="pb-block"><div class="pb-hero">
<div class="pb-kicker"><span class="pb-pill pb-pill-brand">${t.type} · Target Playbook</span><span class="pb-pill">${t.scope}</span></div>
<div class="pb-title-row"><h1>${t.title}</h1><span class="pb-gene">${t.gene}</span></div>
<p class="pb-sub">${t.sub}</p>
<div class="pb-thesis"><strong>一句话研发核心</strong>　${t.core}</div>
<div class="pb-snapshot-grid">${t.snap.map(([title,txt,ns])=>`<div class="pb-snap-card"><div class="pb-snap-label">${title}</div><p>${txt}${cite(...ns)}</p></div>`).join('\n')}</div>
<div class="pb-hero-meta"><span>代表药物 <strong>${pd?5:4} 项</strong></span><span>研发问题 <strong>${guide.groups.length} 个</strong></span><span>实验方案 <strong>${guide.methods.size} 项</strong></span><span>原厂曲线 <strong>${guide.rows.flatMap(r=>r[4]).length} 张</strong></span><span>资料与文献 <strong>${total} 条</strong></span></div></div></section>`;
  const svg=html.split('<section id="biology"')[1].match(/<svg[\s\S]*?<\/svg>/)[0];
  const title=pd?'PD-1 怎样减弱 T 细胞的激活信号？':'从组织缺氧到血管生长与渗漏';
  const diagram=`<div class="pb-diagram-card" id="bio-mechanism"><div class="pb-diagram-head"><h3 id="bio-map-title">${title}</h3><span>${pd?'免疫突触与抗体表位':'VEGF-A 与 VEGFR2 信号'}</span></div><div class="pb-svg-wrap" tabindex="0" role="region" aria-label="${title}">${svg}</div><p class="pb-diagram-note">${pd?'左图显示 PD-1 如何影响 CD28 共刺激，右图标出两种抗体在 PD-1 上识别的区域。'+cite(8,15,19,26,27):'VEGF-A 激活 VEGFR2 后，既能影响内皮细胞生长，也能改变细胞之间的连接。两种作用需要分别评价。'+cite(19,23,25,27)}</p></div>`;
  const anchors=pd?[[],[],[],[]]:[['bio-group-foundation','bio-topic-1','bio-topic-2'],['bio-topic-3','bio-topic-4'],['bio-group-function','bio-topic-5','bio-topic-6','bio-topic-7'],['bio-group-context','bio-topic-8','bio-topic-9']];
  const biology=section('biology','01','靶点生物学与成药机制',pd?'从配体识别到 T 细胞功能恢复':'从配体分布到内皮功能',diagram+`
<div class="pb-bio-grid">${t.cards.map(([tag,q,answer,ns,a,b,more],i)=>`<article class="pb-bio-card"><div class="pb-bio-card-top"><span class="pb-bio-idx">${anchors[i].map(alias).join('')}BIO ${num(i+1)}</span><span class="pb-pill">${tag}</span></div><h3>${q}</h3><p>${answer}${cite(...ns)}</p><ul><li>${a}</li><li>${b}${cite(...more)}</li></ul></article>`).join('\n')}</div>
<div class="pb-pitfall-box"><div class="pb-pitfall-title">解读 ${t.title} 实验时容易混淆的四件事</div><ul class="pb-pitfall-grid">${t.caution.map(([label,copy,ns])=>`<li><strong>${label}</strong>　${copy}${cite(...ns)}</li>`).join('\n')}</ul></div>`);
  const molecules=[
    ['pembrolizumab','帕博利珠单抗','Pembrolizumab · Keytruda','PD-1 单抗','识别 PD-1 的 C′D 环等区域，阻止 PD-L1 和 PD-L2 结合。','分别测两种配体的阻断和 T 细胞信号恢复。','美国说明书与结构研究',[1,27]],
    ['nivolumab','纳武利尤单抗','Nivolumab · Opdivo','PD-1 单抗','结合时主要识别 PD-1 的 N 端环，同样能阻断两种配体。','比较不同表位的抗体时，分别看结合和功能。','美国说明书与结构研究',[2,26]],
    ['ivonescimab','依沃西单抗','Ivonescimab · 依达方','PD-1 × VEGF-A 双抗','同一分子阻断 PD-1 并中和 VEGF-A。','验证同时结合、两端独立功能及另一抗原对活性的影响。<br><a class="pb-drug-link" href="../vegf/#drug-ivonescimab">另见 VEGF 页 →</a>','中国公示与机制研究',[5,6,7]],
    ['nivolumab-relatlimab','纳武利尤单抗与瑞拉利单抗','Nivolumab + Relatlimab · Opdualag','PD-1 与 LAG-3 双检查点阻断','将两种独立抗体按固定剂量组合。','分别确认两种抗体的作用，再评价组合效应。','美国说明书',[9]],
    ['peresolimab','Peresolimab','抗 PD-1 激动性抗体','PD-1 激动剂','增强 PD-1 介导的抑制，用于自身免疫病研究。','直接确认 T 细胞反应是否受到抑制。','类风湿关节炎 Ⅱa 期研究',[25]]
  ];
  const drugs=pd?section('drugs','02','代表药物与分子设计逻辑','比较单抗、双抗、固定组合与激动剂',
    `<div class="pb-table-wrap" tabindex="0" role="region" aria-label="PD-1 药物与分子设计"><table class="pb-table"><thead><tr>${['药物 / 品牌','作用对象与模态','作用机制','研发评价重点','资料来源'].map(v=>`<th scope="col">${v}</th>`).join('')}</tr></thead><tbody>${molecules.map(([key,name,en,mode,action,test,category,ns])=>`<tr id="drug-${key}" style="scroll-margin-top:72px"><td><span class="pb-drug-name">${name}</span><small class="pb-drug-en">${en}</small></td><td>${mode}</td><td>${action}</td><td>${test}</td><td>${category}${cite(...ns)}</td></tr>`).join('\n')}</tbody></table></div>`):html.match(/<section id="drugs"[\s\S]*?<\/section>/)[0];
  const body=[snapshot,biology,drugs,'<section id="assays"></section>',refs].join('\n');
  const out=update(html.replace(/<section id="snapshot"[\s\S]*?<section id="references"[\s\S]*?<\/section>/,()=>body),id,guide)
    .replace(/href="\.\.\/(pd1|vegf|tie2)\/#drug-/g,'href="../$1/index.html#drug-')
    .replace(/PD-1 \(PDCD1 \/ CD279\) 靶点研发实战手册：[^"]+/g,'从 PD-1 与两种配体的结合到 T 细胞功能恢复，比较代表药物、实验方案与推荐配置。');
  return pd?out.replace('<span id="funnel"',alias('funnelStrip')+'<span id="funnel"'):out;
}
module.exports={render};
if(require.main===module){
  for(const id of ['pd1','vegf']){
    const f=path.join(root,'targets',id,'index.html');
    const orig=fs.readFileSync(f,'utf8');
    const out=render(orig,id);
    if(render(out,id)!==out) throw Error('Unstable output for '+id);
    for(const [,anchor] of orig.matchAll(/\sid="([^"]+)"/g)){
      if(!out.includes('id="'+anchor+'"')) throw Error('Missing '+anchor);
    }
    if(orig!==out) fs.writeFileSync(f,out);
    console.log(id,Buffer.byteLength(out));
  }
}
