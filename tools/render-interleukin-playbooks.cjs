'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {buildPlaybookPage,loadDB,esc}=require('./playbook-shell.cjs');
const root=path.join(__dirname,'..');
const num=n=>String(n).padStart(2,'0');
const alias=id=>`<span id="${id}" class="bio-anchor-alias" aria-hidden="true"></span>`;
const section=(id,n,title,sub,body)=>`<section id="${id}" class="pb-block">
<div class="pb-sec-head"><div class="pb-sec-title-wrap"><span class="pb-sec-no">${num(n)}</span><h2>${title}</h2></div><span class="pb-sec-sub">${sub}</span></div>
${body}
</section>`;

// Curves use the manufacturer's reported concentration units and physical PDF pages.
const defaultDocs={
  '93-0985C3':["IL10RA / IL10RB · 稳定细胞","人受体 · U2OS · 受体组装","93-0985C3",["48","4.2","过夜","IL-10","U2OS","ng/mL","96 孔板 · 5000 个细胞/孔",1,"93-0985C3_datasheet.pdf"],"il10-dimer-cell","il10-dimer-stable"],
  '93-0985E3':["IL10RA / IL10RB · 即用型","人受体 · U2OS · eXpress 受体组装","93-0985E3CP0M / 93-0985E3CP0L",["3.7","4.0",360,"IL-10","U2OS","ng/mL","96 孔板 · 10000 个细胞/孔",1,"93-0985E3x_datasheet.pdf"],"il10-dimer-express","il10-dimer-express"],
  '70-415':["IL-10 受体组装 · 效价试剂盒","U2OS · 两种包装的组成见手册","93-0985Y3-00135 / 93-0985Y3-00136",["28.4","4.6","16 小时","IL-10","U2OS","ng/mL","手册 70-415 · 典型结果",11],"il10-dimer-bioassay"],
  '93-1000C3':["IL-13 受体组装 · U2OS 稳定细胞","人 IL-4Rα / IL-13Rα1 · U2OS","93-1000C3",["4.97","3.8",360,"IL-13","U2OS","ng/mL","96 孔板 · 10000 个细胞/孔"]],
  '93-1000E3':["IL-13 受体组装 · U2OS 即用型","人 IL-4Rα / IL-13Rα1 · U2OS · eXpress","93-1000E3CP5M / 93-1000E3CP5L",["2.3","2.7",360,"IL-13","U2OS","ng/mL","96 孔板 · 10000 个细胞/孔"]],
  '93-1001C1':["IL-13 受体组装 · HEK 293 稳定细胞","人 IL-4Rα / IL-13Rα1 · HEK 293","93-1001C1",["7.8","3.9",360,"IL-13","HEK 293","ng/mL","96 孔板 · 10000 个细胞/孔"]],
  '93-1001E1':["IL-13 受体组装 · HEK 293 即用型","人 IL-4Rα / IL-13Rα1 · HEK 293 · eXpress","93-1001E1CP0M / 93-1001E1CP0L",["1.1","4.3",360,"IL-13","HEK 293","nM","96 孔板 · 10000 个细胞/孔"]],
  '70-445':["IL-15 受体 βγ 链组装 · 效价试剂盒","U2OS · 00188 包装不含配体","93-0998Y3-00183 / 00184 / 00188",["1.67","13.3","16–18 小时","IL-15","U2OS","ng/mL","手册 70-445 · 图 3A",14]],
  '93-1178C055':["IL-15 诱导的 STAT5 报告 · 稳定细胞","人 REH 细胞 · STAT5 响应元件","93-1178C055",["0.34","23.7",960,"IL-15","REH","ng/mL","96 孔板 · 20000 个细胞/孔"]],
  '70-446':["IL-15 诱导的 STAT5 报告 · 效价试剂盒","REH · 00196 包装不含对照品","93-1178Y055-00185 / 00186 / 00196",["233.6","21.7","18 ± 2 小时","IL-15","REH","pg/mL","手册 70-446 · 图 3A",18]],
  '93-0998C3':["IL-2Rβ / γc · 稳定细胞","人受体 · U2OS · 数据表用 IL-2 作对照","93-0998C3"],
  '93-0998E3':["IL-2Rβ / γc · 即用型","人受体 · U2OS · eXpress 数据表用 IL-2 作对照","93-0998E3CP5M / 93-0998E3CP5L"],
  '92-1265':["重组人 IL-15","游离配体 · 用于建立 IL-15 参照响应","92-1265"],
};
function draw(info){
  const box=(x,y,w,lines,accent=false)=>`<g transform="translate(${x},${y})"><rect width="${w}" height="74" rx="10" fill="${accent?'#e1f2ed':'#fbfaf6'}" stroke="${accent?'#6fa79d':'#d9d9d2'}"/><text x="${w/2}" y="30" font-size="16" font-weight="700" fill="#183d38">${lines[0]}</text><text x="${w/2}" y="54" font-size="13" fill="#485956">${lines[1]}</text></g>`;
  return `<svg viewBox="0 0 880 226" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${info.map}" text-anchor="middle">
<title id="${info.id}-diagram-title">${info.map}</title><desc id="${info.id}-diagram-desc">${info.caption}</desc><defs><marker id="${info.arrow}" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#448076"/></marker></defs>
<g font-size="13" font-weight="600" fill="#52746e"><text x="120" y="20">${info.flow[0]}</text><text x="430" y="20">${info.flow[1]}</text><text x="748" y="20">${info.flow[2]}</text></g>
<g fill="none" stroke="#448076" stroke-width="2" marker-end="url(#${info.arrow})"><path d="M230 126 H257 V73 H300"/><path d="M257 126 V175 H300"/><path d="M560 73 H626"/><path d="M560 175 H626"/></g>
${box(10,89,220,info.flow[3],true)}${box(300,36,260,info.flow[4])}${box(300,138,260,info.flow[5])}${box(626,36,244,info.flow[6],true)}${box(626,138,244,info.flow[7],true)}</svg>`;
}

function prepare(t,series={}){
  const docs=series.docs??defaultDocs;
  const id=t.id,title=series.content?t.name:'IL-'+id.slice(2);
  const records=[],indexes={},plotData={},products=new Set(),used=new Set();
  const categories={bio:'生物学与机制',drug:'药物与研究案例',vendor:'产品与手册',sheet:'原厂数据表'};
  function add(key,anchor,cat,name,url,note,aliases=[]){
    if(!url||indexes[key]) throw Error('Check source '+key);
    const r={anchor,cat,name,url,note,aliases,n:records.length+1};
    records.push(r);
    indexes[key]=r;
  }
  const vendor=series.vendors??(id==='il13'?[3]:[1]),drug=series.drugs??{il10:[19],il13:[1,2,12],il15:[]}[id];
  t.sources.forEach((s,i)=>{
    const n=i+1;
    // Some records cite the same label for the drug and its mechanism.
    const existing=series.mergeSources && records.find(r=>r.url===s.url);
    if(existing){
      existing.aliases.push(s.id);
      indexes[n]=existing;
      return;
    }
    add(n,id==='il13'?String(n):s.id,vendor.includes(n)?'vendor':drug.includes(n)?'drug':'bio',s.title,s.url,s.org,id==='il13'?[s.id]:[]);
  });
  if(series.content){
    for(const row of series.sources??[])add(...row);
  }else if(id==='il10'){
    add(20,'il10-dimer-catalog','vendor','Cell-Based Assays for Biologics · IL-10 产品形式清单','https://pub-mediabox-storage.rxweb-prd.com/exhibitor/document/exh-1085aaaf-4159-49a1-a59e-fc14eb999a3a/0789d7e6-e3fb-4034-b02e-9912f92f4c90.pdf','Eurofins DiscoverX · 第 16 页');
    add(21,'il10-reporter-page','vendor','HEK-Blue IL-10 Cells · hkb-il10v2','https://www.invivogen.com/hek-blue-il10','InvivoGen · STAT3 报告细胞');
    add(22,'il10-sequoia','drug','Pegilodecakin 联合 FOLFOX 的 SEQUOIA 随机 Ⅲ 期研究','https://pubmed.ncbi.nlm.nih.gov/33555926/','Hecht 等 · Journal of Clinical Oncology · 2021');
  }else if(id==='il13'){
    add(20,'adbry','drug','ADBRY · Tralokinumab 美国说明书','https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=d8020b69-3001-44e2-9b5d-5f93d9aaf6e1','DailyMed · 第 12.1 节');
    add(21,'r130q','bio','IL-13 R130Q 对人过敏性炎症相关细胞反应的影响','https://pubmed.ncbi.nlm.nih.gov/15711639/','Vladich 等 · Journal of Clinical Investigation · 2005');
    add(22,'il413-tds','vendor','HEK-Blue IL-4/IL-13 Cells · 技术资料','https://www.invivogen.com/sites/default/files/products/files/hek_blue_il4_il13_tds_fc4.pdf','InvivoGen · STAT6 报告细胞');
  }else{
    add(20,'anktiva','drug','ANKTIVA · Nogapendekin alfa inbakicept-pmln 美国说明书','https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=eae31db8-3e7a-d9e0-708d-74419d1b50ff','DailyMed · 第 11 和 12.1 节');
    add(21,'niz985','drug','NIZ985 · 重组 IL-15 与 IL-15Rα 异二聚体的人体研究','https://pubmed.ncbi.nlm.nih.gov/37907221/','Journal for ImmunoTherapy of Cancer · 2023');
  }
  const cite=(...keys)=>keys.map(k=>{
    const r=indexes[k];if(!r)throw Error('Missing source '+k);
    used.add(r.n);
    return `<a class="pb-cite" href="#ref-${r.anchor}" aria-label="来源 ${r.n}">[${r.n}]</a>`;
  }).join('');
  function product(key){
    if(series.cards?.[key]){
      const [anchor,label,vendor,sku,name,note,ref]=series.cards[key];
      return card(anchor,label,vendor,sku,name,note+cite(ref),indexes[ref].url,'厂商资料');
    }
    const [tag,sku,host,signal,source]={
      il10:['IL-10','hkb-il10v2','人 IL-10','STAT3',21],
      il13:['IL-4/IL-13','hkb-il413','IL-4 或 IL-13','STAT6',22],
      il15:['IL-2/IL-15','hkb-il2','IL-2 或 IL-15','STAT5',1]
    }[id]??[];
    if(key==='reporter'){
      return card(id+'-resource-01','转录报告','InvivoGen',sku,'HEK-Blue '+tag+' Cells',host+' 刺激后，以分泌型碱性磷酸酶（SEAP）反映 '+signal+' 介导的转录响应。'+cite(source),indexes[source].url,'厂商资料');
    }
    const [name,note,code,plot,productId=key,refId=key]=docs[key];
    const manual=key.startsWith('70-'),url='documents/'+(plot?.[8]||key+'.pdf');
    if(!fs.existsSync(path.join(root,'targets',id,url)))throw Error(url);
    if(!indexes[key])add(key,refId,manual?'vendor':'sheet',name+' · '+key,url,'Eurofins DiscoverX · '+note);
    if(plot){
      const [ec,sb,time,ligand,cell,unit,conditions,page,file]=plot;
      plotData[key]=[name,ec,sb,time,'EC₅₀',ligand,cell,unit,conditions,page,file];
    }
    return card(productId,manual?'效价试剂盒':key.startsWith('92')?'参照品':key.includes('E')?'即用型':'稳定细胞','Eurofins DiscoverX',code,name,note+'。'+cite(key),url,manual?'手册 PDF':'数据表 PDF');
  }
  function card(key,label,vendor,sku,name,desc,url,link){
    const first=!products.has(key);
    products.add(key);
    return `<article class="pb-prod-card"${first?` id="product-${key}"`:''} style="scroll-margin-top:75px"><div class="pb-prod-top"><span class="pb-fit-tag pb-fit-direct">${label}</span><span class="pb-prod-vendor">${vendor}</span></div><h4>${name}</h4><p>${desc}</p><div class="pb-prod-foot"><span>${sku}</span><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${link} ↗</a></div></article>`;
  }
  const methods=new Map(),rows=[],groups=[];
  const question=q=>groups.push([q,[]]);
  function method(key,short,name,solution,config,system,control,readout,meaning,boundary,refs,items=[]){
    const n=rows.length+1;
    const anchor=typeof key==='number'?(id==='il13'?'assay-':'method-evaluation-')+num(key):'method-'+key;
    groups.at(-1)[1].push(n);
    const cards=items.map(product),plots=items.filter(k=>plotData[k]);
    rows.push([short,readout,meaning,boundary,plots]);
    methods.set(n,{anchor,solution,config,system,control,title:name,
      products:cards.length?`<div class="pb-prod-list">${cards.join('\n')}</div>`:'',
      meta:`<div class="pb-assay-meta-foot">研究与方法依据　${cite(...refs)}</div>`});
  }
  const info=(series.content??{il10,il13,il15}[id])(question,method);
  info.id=id;
  const assayGuide={rows,methods,groups,plotData,extLabel:info.ext,lastLabel:info.last};
  const notes=([label,txt,ns])=>`<div class="pb-snap-card"><div class="pb-snap-label">${label}</div><p>${txt}${cite(...ns)}</p></div>`;
  const snapshot=`<section id="snapshot" class="pb-block"><div class="pb-hero">${id==='il10'?alias('il10'):''}
<div class="pb-kicker"><span class="pb-pill pb-pill-brand">细胞因子 · Target Playbook</span><span class="pb-pill">${info.scope}</span></div>
<div class="pb-title-row"><h1>${title}</h1><span class="pb-gene">${info.gene}</span></div>
<p class="pb-sub">${info.sub}</p><div class="pb-thesis"><strong>一句话研发核心</strong>　${info.core}</div>
<div class="pb-snapshot-grid">${info.snap.map(notes).join('\n')}</div>
<div class="pb-hero-meta"><span>主信号 <strong>${info.signal}</strong></span><span>研发问题 <strong>${groups.length} 个</strong></span><span>实验方案 <strong>${rows.length} 项</strong></span><span>原厂曲线 <strong>${Object.keys(plotData).length} 张</strong></span><span>资料与文献 <strong>${records.length} 条</strong></span></div></div></section>`;
  const oldGroups=['foundation','function','context','regulation'];
  const bio=info.bio.map(([tag,q,a,ns,b,c,other,old],i)=>`<article class="pb-bio-card"><div class="pb-bio-card-top"><span class="pb-bio-idx">${alias('bio-group-'+oldGroups[i])}${old.map(n=>alias('bio-topic-'+n)).join('')}BIO ${num(i+1)}</span><span class="pb-pill">${tag}</span></div><h3>${q}</h3><p>${a}${cite(...ns)}</p><ul><li>${b}</li><li>${c}${cite(...other)}</li></ul></article>`).join('\n');
  const diagram=`<div class="pb-diagram-card" id="bio-mechanism"><div class="pb-diagram-head"><h3 id="bio-map-title">${info.map}</h3><span>${info.signal}</span></div>
<div class="pb-svg-wrap" tabindex="0" role="region" aria-label="${info.map}">${id==='il13'?alias('arr-o')+alias('arr-b'):''}${draw(info)}</div>
<p class="pb-diagram-note">${info.caption}${cite(...info.mapRefs)}</p></div>`;
  const biology=section('biology',1,'靶点生物学与成药机制',info.scope,diagram+`<div class="pb-bio-grid">${bio}</div>
<div class="pb-pitfall-box"><div class="pb-pitfall-title">解读 ${title} 实验时容易混淆的四件事</div><ul class="pb-pitfall-grid">${info.notes.map(([tag,txt,ns])=>`<li><strong>${tag}</strong>　${txt}${cite(...ns)}</li>`).join('')}</ul></div>`);
  const drugs=section('drugs',2,'代表药物与分子设计逻辑','按作用位置与分子形式比较',
    `<div class="pb-table-wrap" tabindex="0" role="region" aria-label="${title} 代表分子"><table class="pb-table"><thead><tr>${['代表分子','分子类型','作用与设计','研发评价重点','资料来源'].map(s=>`<th scope="col">${s}</th>`).join('')}</tr></thead><tbody>${info.molecules.map(([key,name,en,kind,action,read,source,ns])=>`<tr id="drug-${key}" style="scroll-margin-top:72px"><td><span class="pb-drug-name">${name}</span><small class="pb-drug-en">${en}</small></td><td>${kind}</td><td>${action}</td><td>${read}</td><td>${source}${cite(...ns)}</td></tr>`).join('\n')}</tbody></table></div>`);
  const chips=Object.entries({all:'全部',...categories}).map(([k,v])=>`<button class="pb-chip${k==='all'?' active':''}" data-rcat="${k}">${v} ${records.filter(r=>k==='all'||k===r.cat).length}</button>`).join('');
  const references=section('references',4,'资料与文献','点击正文角标可定位来源，原厂数据表可直接打开',alias('resources')+`<div class="pb-toolbar"><div class="pb-filter-chips" id="refFilters">${chips}</div></div>
<ol class="pb-ref-list" id="refList">${records.map(r=>`<li class="pb-ref-item" id="ref-${r.anchor}" data-rcat="${r.cat}">${r.aliases.map(a=>alias('ref-'+a)).join('')}<span class="pb-ref-n">${num(r.n)}</span><div><a class="pb-ref-title" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.name)} ↗</a><div class="pb-ref-meta"><span class="pb-ref-cat">${categories[r.cat]}</span>${esc(r.note)}</div></div></li>`).join('\n')}</ol>
<p class="pb-gaps"><strong>资料范围</strong>　原厂曲线只对应标注的产品、配体和条件。研究分子的用途按引用资料描述。</p>`);
  if(used.size!==records.length) throw Error(id+' unused references '+records.filter(r=>!used.has(r.n)).map(r=>r.anchor));
  return {description:info.description,mainInnerHtml:[snapshot,biology,drugs,'<section id="assays"></section>',references].join('\n'),assayGuide};
}
function render(id,series){
  const input=prepare(loadDB().targets.find(t=>t.id===id),series);
  const result=buildPlaybookPage(id,input);
  const html=fs.readFileSync(result.file,'utf8').replace(/(assets\/)(playbook\.(?:css|js))(?:\?v=[a-f0-9]+)?"/g,(_,prefix,name)=>{
    const content=fs.readFileSync(path.join(root,'assets',name),'utf8').replace(/\r\n/g,'\n');
    return `${prefix}${name}?v=${crypto.createHash('sha256').update(content).digest('hex').slice(0,12)}"`;
  });
  fs.writeFileSync(result.file,html);
  console.log(id,input.assayGuide.rows.length,'methods',Object.keys(input.assayGuide.plotData).length,'figures');
}
module.exports={prepare,render};
if(require.main===module)for(const id of ['il10','il13','il15'])render(id);


function il10(q,m){
  q('候选物结合 IL-10，还是直接作用于受体？');
  m(1,'结合与竞争','区分配体、受体和受体复合物',
    '先用直接结合确认作用对象。若候选物是 IL-10 变体，再看它结合 IL10RA 后能否招募 IL10RB。','人 IL-10、两条受体链的胞外段、SPR 或 BLI 平台，配套野生型 IL-10 和阻断参照。',
    '分别检测候选物与配体、受体的相互作用。第二条链的结合应在已有 IL-10 与 IL10RA 复合物的条件下评价。','比较空白表面、无关蛋白与受体阻断条件。检查固定方向与分子价态。','结合及解离速率 · 配体竞争 · 第二条链的结合量',
    '如果变体仍能结合 IL10RA，但招募 IL10RB 的能力下降，下一步应比较两条链组装后的功能。','单独测得的亲和力不能判断细胞里的最大响应，也不能确定抑炎强度。',[2,3,6,7]);
  q('IL-10 能让两条受体链靠近吗？抗体能阻断这一步吗？');
  m('il10-dimerization','IL10RA 与 IL10RB 组装','用受体二聚检测观察两条链的接近',
    '评价激动剂时观察受体组装信号是否升高。评价阻断剂时观察它能否降低 IL-10 诱导的组装信号。','可选 U2OS 稳定细胞 93-0985C3、即用型 93-0985E3 或完整效价试剂盒。各自使用匹配的发光检测试剂。',
    '人 IL10RA 和 IL10RB 分别带有报告片段，两条链靠近后，酶片段互补产生发光。','设置无配体、野生型 IL-10、已知阻断剂和细胞活率对照。排查候选物对检测酶的影响。','组装发光 · EC₅₀ · 阻断幅度',
    '三张图分别来自稳定细胞、即用型细胞和效价试剂盒。IL-10 浓度增加时，受体组装信号都升高。','三种产品的细胞准备方式和刺激时间不同。图中 EC₅₀ 只适用于各自条件，不能拿来比较候选分子优劣。',[3,7,20],['93-0985C3','93-0985E3','70-415']);
  q('受体组装后，STAT3 信号能传到细胞核吗？');
  m(2,'pSTAT3 与转录报告','配对检测早期磷酸化和后续转录',
    '先看 STAT3 磷酸化是否增加，再看下游报告基因是否产生响应。阻断剂则分别观察这两个读数能否回落。','pSTAT3 Tyr705 抗体与磷酸化流式平台，另配 HEK-Blue IL-10 细胞和 SEAP 检测试剂。',
    '磷酸化反映较早的信号变化，SEAP 反映一段时间内累积的转录响应。','分别设置未刺激、受体阻断和活率对照。用无细胞的 SEAP 对照排除显色干扰。','pSTAT3 阳性比例或强度 · SEAP 活性',
    '若 pSTAT3 升高而 SEAP 较弱，先比较信号持续时间和两种模型的受体表达。','STAT3 也参与其他细胞因子通路。要判断 IL-10 依赖性，需要受体对照。',[1,9,10,21],['reporter']);
  q('STAT3 有了响应，单核细胞真的减少炎症因子了吗？');
  m(3,'原代髓系细胞','在人单核细胞或巨噬细胞中确认抑炎作用',
    '在相同炎症刺激下，比较加入候选物前后细胞释放的 TNF 和 IL-6，并记录活细胞数。','多供体人单核细胞或巨噬细胞、炎症刺激参照、细胞因子免疫检测和活率检测。',
    '在同一供体内配对测量早期 pSTAT3 与稍后的炎症因子释放。','对照包括无刺激、仅刺激、加入野生型 IL-10 和阻断 IL10RA。分开报告每位供体的结果。','TNF 与 IL-6 抑制幅度 · 活细胞数',
    '活率稳定、炎症因子下降，且受体阻断能减弱这一变化，支持 IL-10 介导的抑炎作用。','细胞死亡也能减少因子释放。不同供体和分化状态的响应范围应单独报告。',[4,11,12,13]);
  q('抑炎作用能保留，同时减少对 CD8 T 细胞的刺激吗？');
  m('il10-bias','髓系与淋巴细胞比较','比较两类细胞对同一候选物的响应',
    '用同一批分子分别测髓系抑炎和活化 CD8 T 细胞的增殖或效应反应。各自与野生型 IL-10 比较。','供体匹配的髓系细胞和活化 CD8 T 细胞、流式检测、增殖及细胞因子检测。',
    '在两类细胞中记录受体表达和 pSTAT3，再分别观察各自的功能终点。','匹配有效浓度、起始活率与刺激背景。比较完整曲线和最大响应。','髓系抑炎幅度 · CD8 增殖与效应分子',
    '若变体在髓系细胞中保留作用，在 CD8 T 细胞中响应减弱，支持该条件下的细胞偏向。','细胞状态和受体密度也会改变响应。需要多位供体复核。',[3,14,18,19]);
  m(4,'共享受体链','检查作用能否追溯到 IL-10 受体',
    '分别干预 IL10RA 和 IL10RB，并用其他能激活 STAT3 的刺激做参照。','受体阻断工具、IL-10 响应细胞，另配 IL-6 或 IL-22 响应模型。',
    'IL-22 与 IL-10 共享 IL10RB，而 IL-6 也能激活 STAT3。三者可帮助区分作用位置。','先确认每种模型对自身配体有响应，再看候选物是否影响该响应。','各受体背景下的 pSTAT3 变化',
    '若多种刺激都受到抑制，应检查共享链、下游信号和细胞活率。','缺少相应受体的细胞无法用于判断选择性。',[7,8,10]);
  q('长效分子延长了暴露，还是让细胞信号持续更久？');
  m(5,'洗脱与持续响应','分开追踪药物浓度和细胞效应',
    '并列比较短时刺激后洗脱和持续暴露。记录 pSTAT3 回落、再次刺激响应及功能变化。','野生型与长效分子、时间序列取样、游离分子定量、pSTAT3 与功能检测。',
    '以相近的初始效应为基准，分别追踪药物残留和细胞反应。','设未预刺激和持续刺激对照，核查残余配体、细胞数及受体表达。','信号回落时间 · 再刺激响应 · 游离分子浓度',
    '洗脱后仍有响应时，先区分游离分子残留、受体占位和下游信号延续。','体外作用时间不能换算成人体半衰期。临床获益应依据相应试验结果。',[9,19,22]);
  return {
    arrow:'il10-arrow',ext:'细胞功能与选择性',last:'持续作用',signal:'JAK1 / TYK2 → STAT3',scope:'受体　IL10RA 与 IL10RB',gene:'IL10',sub:'白细胞介素 10（Interleukin-10）',
    description:'IL-10 如何在不同细胞中产生不同作用？对照受体组装、STAT3、髓系抑炎和 CD8 T 细胞功能，查看实验配置与原厂数据。',
    core:'先看 IL-10 能否让两条受体链组装并激活 STAT3，再分别确认<strong>髓系细胞的抑炎作用</strong>和<strong>活化 CD8 T 细胞的反应</strong>。',
    snap:[['谁产生 IL-10？','巨噬细胞和调节性 T 细胞等都可以分泌 IL-10。',[4,5]],['两条受体链怎么分工？','IL10RA 先识别 IL-10，IL10RB 随后参与组装和传递信号。',[3,6,7]],['抑炎看什么？','在受刺激的单核细胞中，观察 TNF 等炎症因子的释放是否减少。',[11,12]],['为什么还看 CD8？','在特定激活条件下，IL-10 也能促进 CD8 T 细胞的效应反应。',[18,19]]],
    map:'同一条 IL-10 信号，为什么要看两类细胞？',flow:['受体与信号','响应细胞','功能读数',['IL-10 受体激活','IL10RA / IL10RB → STAT3'],['单核细胞与巨噬细胞','已经受到炎症刺激'],['活化的 CD8 T 细胞','受激活状态和暴露时间影响'],['炎症因子释放减少','例如 TNF 和 IL-6'],['部分条件下效应增强','观察增殖和效应分子']],
    caption:'STAT3 是两类细胞都能使用的信号分子。最终反应还取决于细胞类型和起始状态。',mapRefs:[3,9,11,18],
    bio:[
      ['受体组装','IL-10 怎么把信号传进细胞？','IL-10 通常由两个相同的亚基组成。它先结合 IL10RA，再招募 IL10RB。',[2,3],'两条受体链配合，使细胞内的 JAK1 和 TYK2 参与信号传递。','随后 STAT3 被磷酸化，进入细胞核并调节基因表达。',[6,7,9],[1,2,3]],
      ['髓系抑炎','为什么单核细胞会减少炎症因子释放？','IL-10 启动一组抑制炎症的基因反应，限制细胞受到刺激后的炎症输出。',[11,12],'巨噬细胞的代谢变化也参与了这一过程。','在树突状细胞中，还可以观察抗原呈递相关表型的改变。',[12,13],[4,5]],
      ['组织保护','肠道为什么特别需要 IL-10？','肠道持续接触大量微生物。IL-10 能帮助限制局部免疫反应，减轻组织损伤。',[5,15],'小鼠研究显示，调节性 T 细胞产生的 IL-10 参与保护黏膜。','在人类，IL-10 或其受体的某些遗传缺陷与婴幼儿期严重肠炎有关。',[5,15,16],[6,7]],
      ['细胞差异','IL-10 会让所有免疫细胞都安静下来吗？','不同细胞的反应可以很不一样。已活化的淋巴细胞有时会得到额外支持。',[14,18],'在特定培养条件下，IL-10 可促进 B 细胞分化。肿瘤模型中还观察到 CD8 T 细胞扩增。','研究者因此尝试调整 IL-10 与受体的结合，改变不同细胞对它的敏感性。',[3,14,18],[8,9]]
    ],
    notes:[['结合与组装','结合 IL10RA 后，还要看 IL10RB 能否加入。',[3,7]],['信号与功能','pSTAT3 上升后，应直接测量炎症因子的变化。',[9,11]],['组织与环境','黏膜保护和慢性感染中的免疫调节需要分开理解。',[5,17]],['药效与临床结局','观察到免疫细胞变化，仍需独立评价临床获益。',[19,22]]],
    molecules:[
      ['recombinant-il10','重组人 IL-10','野生型参照','天然序列蛋白','作为受体激活与细胞功能的共同参照。','分别记录受体组装、STAT3 和抑炎结果。','功能研究',[1,11]],
      ['pegilodecakin','Pegilodecakin','AM0010','PEG 化 IL-10','延长体内暴露，研究过对 CD8 T 细胞的影响。','在 SEQUOIA 所研究的转移性胰腺癌人群中，加入该分子未改善总生存期。','临床研究',[19,22]],
      ['il10-partial-agonist','IL-10 部分激动剂','受体界面变体','工程蛋白','调整与 IL10RB 的相互作用，改变不同细胞的响应。','比较保留髓系抑炎作用和减弱淋巴细胞刺激的程度。','结构与功能研究',[3]],
      ['il10-blockade','IL-10 通路阻断','研究工具','配体或受体阻断','用于判断观察到的反应是否依赖 IL-10。','对照有无阻断时的功能变化，结合模型背景解释。','机制研究',[7,17]]
    ]
  };
}

function il13(q,m){
  q('抗体结合 IL-13 后，阻断的是哪一步？');
  m(1,'结合与受体竞争','区分配体结合、受体结合与后续组装',
    '分别测抗体与 IL-13、IL-4Rα 的直接结合。对于结合 IL-13 的抗体，再看它是否阻止 IL-13 接触两种 α 链。','IL-13、IL-13Rα1、IL-13Rα2、IL-4Rα 的胞外段，配套 SPR 或 BLI 平台和机制明确的参照抗体。',
    '分别检测 IL-13 与 α1、α2 的结合。若 α1 仍能结合，继续检测 IL-4Rα 能否加入。','交换固定方向，用无关抗体和不同作用位置的参照抗体排查空间遮挡。','直接结合 · α1 和 α2 竞争 · IL-4Rα 招募',
    '保留 α1 结合但阻止 IL-4Rα 加入，也能切断经典信号。α2 结合是否保留需要另测。','只测游离 IL-13 与抗体的亲和力，无法区分这几种阻断方式。',[1,2,7,11,12,20]);
  q('IL-13 还能让两条受体链组装吗？');
  m('il13-u2os','U2OS 受体组装','在 U2OS 细胞中测量两条受体链的接近',
    '先确认 IL-13 能引起组装，再观察候选物能否降低这一信号。','人 IL-4Rα 与 IL-13Rα1 的 U2OS 稳定细胞 93-1000C3 或即用型 93-1000E3，配套发光检测。',
    '带标签的两条受体链靠近时，酶片段互补产生发光。','比较无配体、仅加 IL-13、已知阻断抗体和候选物单独处理的结果。','受体组装发光 · IL-13 EC₅₀ · 抗体抑制幅度',
    '图中浓度轴是 IL-13。两条上升曲线显示配体诱导受体组装，分别对应稳定细胞与即用型细胞。','图中 EC₅₀ 描述 IL-13 的激动效力。抗体中和效价要在独立的阻断实验中测量。',[7,8],['93-1000C3','93-1000E3']);
  m('il13-hek','HEK 293 受体组装','换用另一种宿主，复核阻断作用',
    '若结果可能受宿主细胞影响，可在 HEK 293 背景复测同一候选物。','人 IL-4Rα 与 IL-13Rα1 的 HEK 293 稳定细胞 93-1001C1 或即用型 93-1001E1。',
    '两种宿主的检测都使用 IL-4Rα 第 1 至 261 位与 IL-13Rα1 第 1 至 371 位的构建。','尽量匹配配体批次、参照抗体和信号范围，各自校准配体浓度响应。','另一宿主中的受体组装信号',
    '稳定细胞的 EC₅₀ 以 ng/mL 报告。即用型数据表将横轴标作 g/mL，将 EC₅₀ 标作 1.1 nM，此处保留原标注。','两张图的数值单位不同，不能直接按数字比较效力。组装检测也不能代替完整受体的 STAT6 响应。',[7,8],['93-1001C1','93-1001E1']);
  q('阻断 IL-13 后，IL-4 还能激活 STAT6 吗？');
  m(2,'双配体与 STAT6','分别用 IL-13 和 IL-4 刺激同一报告体系',
    '对两种配体分别建立响应曲线，再比较同一抗体对两条曲线的影响。','HEK-Blue IL-4/IL-13 细胞、两种配体和 SEAP 底物。另用 pSTAT6 Tyr641 检测确认早期信号。',
    '用 pSTAT6 观察早期信号，SEAP 观察较晚的转录结果。','以抗 IL-13 和抗 IL-4Rα 抗体分别作为参照。确认细胞活率并排除 SEAP 读数干扰。','两种刺激下的 pSTAT6 与 SEAP 抑制幅度',
    '只降低 IL-13 反应，符合配体选择性阻断。两种反应都下降时，需要检查共享受体链及下游通路。','同一报告细胞不能覆盖所有受体组合。要确认 IL-4 的 I 型受体作用，需另配表达 γc 的模型。',[1,2,3,7,9,22],['reporter']);
  m(4,'IL-13 变体比较','核查 R130Q 是否影响中和结果',
    '分别测定野生型 IL-13 和 R130Q 的活性，再在相近起始响应下比较阻断效果。','来源和活性明确的两种 IL-13、STAT6 功能模型及 α2 结合检测。',
    '并列比较配体本身的效力和抗体在各配体条件下的抑制。','区分等摩尔浓度与等效刺激，记录蛋白纯度和活性差异。','变体激动曲线 · 抗体阻断曲线',
    '若变体自身激动作用更强，相同质量浓度下可能需要更多抗体才能压低信号。','阻断曲线变化也可能来自配体效力或 α2 结合差异，不能直接归因于抗体失去结合能力。',[8,11,21]);
  q('IL-13Rα2 还能抓住并清除 IL-13 吗？');
  m(5,'α2 结合与内吞','跟踪配体进入细胞及其后续去向',
    '先观察 IL-13 或抗体复合物是否结合 α2，再区分细胞表面残留、细胞内信号与溶酶体定位。','IL-13Rα2 阳性和阴性细胞、标记配体或抗体、流式与共聚焦成像、溶酶体标记。',
    '对照不同抗体存在时的表面结合与胞内定位。需要判断降解时，继续追踪完整配体的变化。','确认荧光标签不影响结合，排除游离染料、细胞表面信号和非特异摄取。','表面结合量 · 内吞比例 · 溶酶体共定位',
    '已发表的细胞模型中，IL-13 与 Lebrikizumab 的复合物仍可经 α2 内吞。换用不同抗体后这一结果可能改变。','共定位只说明配体到达相应细胞区室。判断体内清除速度还需药代资料。',[1,11,12,13,20]);
  q('信号减弱后，气道黏液或皮肤屏障会改善吗？');
  m(3,'气道与皮肤功能','按组织选择功能终点',
    '气道模型观察黏液相关蛋白和杯状细胞变化。皮肤模型同时观察分化标志和屏障功能。','分化的原代气道上皮、角质形成细胞或重建表皮，配套成像、蛋白定量及屏障检测。',
    '分别观察气道的 MUC5AC、SPDEF 和皮肤的丝聚蛋白，并配对记录 pSTAT6。','比较多位供体的基础状态、仅加配体和阻断条件，确认组织完整性与活率。','黏液相关蛋白 · 丝聚蛋白 · 屏障通透性',
    '黏液读数回落或屏障通透性改善，可为相应组织中的作用提供功能证据。','标志蛋白变化并不等于症状改善。瘙痒与纤维化要用相应的神经或基质模型评价。',[14,15,16,17,18]);
  m('il13-time','信号时程','排除负反馈带来的读数回落',
    '把早期 pSTAT6、后续 SOCS1 和组织功能放在同一时间轴上比较。','多时间点的磷酸化检测、SOCS1 表达检测和匹配的功能终点。',
    '观察单独给予配体时的自然回落，再比较加入抗体后的变化。','同步比较无抗体条件，确认信号下降发生在细胞损伤之前。','pSTAT6 回落 · SOCS1 与功能响应',
    '若不加抗体时信号也会下降，应从药物效应中区分自然反馈。','单个晚期时间点很难区分早期阻断和细胞自身调节。',[9,10]);
  q('选用的动物模型能反映这支抗体的作用吗？');
  m(6,'种属与模型','逐一核对抗体、配体和受体的物种匹配',
    '先确认候选物能否识别模型物种的靶点，再验证相应的配体阻断和组织反应。','人和动物来源的配体、受体及功能细胞。必要时评估人源化模型或替代抗体。',
    '针对配体的抗体核对 IL-13，针对受体的抗体核对 IL-4Rα，并分别确认下游功能。','同时核查抗体暴露和靶点表达，按气道、皮肤或神经问题选择终点。','跨种属结合 · pSTAT6 抑制 · 组织功能',
    '如果抗体不识别动物靶点，模型中缺乏作用可能来自种属差异。','替代抗体可用于研究机制，其效价和暴露不能直接套用到候选药物。',[1,2,14,17,19]);
  return {
    arrow:'arr-g',ext:'清除与组织功能',last:'种属与模型',signal:'Ⅱ 型受体 → STAT6',scope:'Ⅱ 型受体　IL-13Rα1 与 IL-4Rα',gene:'IL13',sub:'白细胞介素 13（Interleukin-13）',
    description:'IL-13 和 IL-4 怎样共用受体？比较三种抗体的阻断位置、STAT6、IL-13Rα2 介导的清除与气道和皮肤功能。',
    core:'先确认抗体阻断了哪一步，再分别看<strong>IL-13 和 IL-4 的信号</strong>。如果关心 IL-13 的清除，还要单独观察 IL-13Rα2。',
    snap:[['谁产生 IL-13？','Th2 细胞和 2 型固有淋巴细胞（ILC2）都能释放 IL-13。',[4,5,6]],['怎样启动信号？','IL-13 先结合 IL-13Rα1，再招募 IL-4Rα，随后激活 STAT6。',[7,9]],['为什么要加测 IL-4？','IL-4 和 IL-13 共用 IL-4Rα。阻断这条链可能同时影响两种配体。',[2,7]],['α2 负责什么？','IL-13Rα2 能结合并内吞 IL-13，影响局部可用的配体量。',[11,12]]],
    map:'IL-13 遇到不同受体，接下来会发生什么？',flow:['局部配体','配体结合','主要结果',['IL-13','来自 Th2 细胞、ILC2 等'],['先结合 IL-13Rα1','再招募 IL-4Rα'],['结合 IL-13Rα2','可与经典信号受体竞争配体'],['激活 STAT6','影响气道黏液和皮肤屏障'],['部分细胞发生内吞','可进一步追踪溶酶体定位']],
    caption:'两种抗体都能降低 STAT6 信号，却可能对 α2 结合和内吞产生不同影响。',mapRefs:[1,7,12,20],
    bio:[
      ['配体来源','为什么气道和皮肤都能受到 IL-13 影响？','两处组织都可能出现局部 2 型免疫反应。附近的免疫细胞释放 IL-13，作用于能接收信号的细胞。',[4,6,19],'上皮受到刺激后释放的 IL-25、IL-33 等信号可以激活 ILC2。','Th2 细胞也是 IL-13 的来源。不同组织中，配体出现的时间和位置并不相同。',[5,6,19],[1,2]],
      ['共享受体','IL-4 和 IL-13 为什么有相似的作用？','它们可以通过相同的两条受体链激活 STAT6，但结合的先后顺序不同。',[7,9],'IL-13 先结合 IL-13Rα1，IL-4 先结合 IL-4Rα。','IL-4 还可使用由 IL-4Rα 和 γc 组成的 I 型受体。因此，同一细胞对两种配体的敏感性可能不同。',[7,8],[3,4]],
      ['组织反应','为什么一种细胞因子能引起不同症状？','气道上皮和皮肤角质形成细胞接到信号后，改变的功能不同。',[14,16],'气道中，黏液相关基因和杯状细胞会发生变化。','皮肤中，丝聚蛋白等屏障相关蛋白可能减少。瘙痒还涉及感觉神经。',[15,16,17],[5,6,7]],
      ['配体清除','IL-13Rα2 会把 IL-13 带到哪里？','在部分细胞模型中，α2 能把结合的 IL-13 带进细胞，并送到溶酶体附近。',[11,12],'抗体是否保留这个过程，与它遮挡的配体表面有关。','特定纤维化模型中也观察到 α2 相关信号，需要结合组织背景解释。',[12,13,18],[8,9]]
    ],
    notes:[['α1 与 α2','α1 和 IL-4Rα 组装后传递经典信号。α2 可以单独结合 IL-13。',[7,11]],['配体与受体','直接结合 IL-13 和阻断 IL-4Rα，对 IL-4 的影响不同。',[1,2]],['内吞与降解','看到配体进入细胞，还要追踪完整配体是否减少。',[12]],['信号与症状','pSTAT6 是通路读数。组织屏障和瘙痒需要各自的证据。',[16,17]]],
    molecules:[
      ['lebrikizumab','Lebrikizumab','Ebglyss','IL-13 单抗','结合 IL-13，阻止 IL-4Rα 加入信号复合物。','分别确认 STAT6 被抑制，以及 α2 介导的内吞是否保留。','美国说明书与机制研究',[1,12]],
      ['tralokinumab','Tralokinumab','Adbry','IL-13 单抗','抑制 IL-13 与 IL-13Rα1 和 IL-13Rα2 的结合。','并列测试 α1 和 α2 结合，比较配体进入细胞的变化。','美国说明书与机制研究',[20,12]],
      ['dupilumab','Dupilumab','Dupixent','IL-4Rα 单抗','结合共享受体链，抑制 IL-4 和 IL-13 的信号。','把两种配体分开刺激，确认对各自通路的阻断作用。','美国说明书',[2]]
    ]
  };
}

function il15(q,m){
  q('手里的样品是游离 IL-15，还是带有 IL-15Rα 的复合物？');
  m(1,'分子组成与结合','确认活性组分和受体结合',
    '先确认样品里有哪些组分，再根据分子形式选择结合实验。游离 IL-15 看它与 α 链的结合，预组装复合物重点看能否继续接触 β 链。','游离人 IL-15 参照品、IL-15Rα 和 IL-2Rβ 胞外段、体积排阻色谱及 SPR 或 BLI 平台。',
    '比较游离配体、预组装复合物与受体的相互作用。含 Fc 的分子还要考虑每个分子携带的 IL-15 数量。','设独立 α 链和匹配的 Fc 对照。核对样品完整性、聚集状态和浓度换算方式。','游离组分比例 · 结合与解离 · β 链结合量',
    '预组装分子的 α 链结合位点可能已经被占用。它与外加 α 链结合较少时，要结合 β 链和功能结果判断。','等质量的游离蛋白和复合物未必含有相同数量的 IL-15。比较前应明确按整分子还是活性组分计量。',[4,16,17,20,21],['92-1265']);
  q('IL-15 能让响应细胞上的 β 链和 γc 靠近吗？');
  m('il15-dimer','共享受体链组装','IL-2Rβ 与 γc 的二聚检测',
    '用 IL-15 建立受体组装响应，再看候选物能否增强或阻断两条链的接近。','若要对照 IL-15 原厂曲线，使用手册 70-445 对应的 U2OS 效价试剂盒。另有共享链稳定细胞和即用型细胞。',
    'IL-2Rβ（CD122）和 γc（CD132）分别携带报告片段，两条链靠近后发光增强。','分别设置 IL-15 和 IL-2 刺激、无配体背景及受体阻断对照。区分两种配体的响应范围。','βγ 组装发光 · EC₅₀ · 最大响应',
    '手册 70-445 用 IL-15 刺激，图中 EC₅₀ 为 1.67 ng/mL。另列的 93-0998C3 和 93-0998E3 数据表用 IL-2 作对照。','该图只反映 βγ 链的接近。要判断 IL-15Rα 介导的细胞间呈递，还需两类细胞参与的模型。',[3,4,5],['70-445','93-0998C3','93-0998E3']);
  q('受体组装后，STAT5 信号有多强？');
  m(2,'pSTAT5 与转录报告','早期磷酸化和累积转录响应',
    '用早期 pSTAT5 观察信号启动，再用 STAT5 报告细胞比较候选物与参照品的浓度响应。','磷酸化流式检测配合 REH 稳定细胞 93-1178C055 或手册 70-446 对应的报告试剂盒。也可独立使用 SEAP 报告平台。',
    'REH 报告细胞利用 STAT5 响应元件驱动报告蛋白表达，最终通过酶片段互补产生发光。','比较无配体、IL-15 参照品、受体阻断及细胞活率。评价相对效价前先检查曲线可比性。','pSTAT5 · STAT5 报告活性 · 相对效价',
    '稳定细胞数据表的 EC₅₀ 为 0.34 ng/mL。试剂盒手册为 233.6 pg/mL，即 0.2336 ng/mL。两图均以 IL-15 为刺激物。','两张图来自不同产品。几小时内累积的报告信号与短时 pSTAT5 读数不能直接互换。',[1,2,3],['93-1178C055','70-446','reporter']);
  q('响应来自细胞接触时的反式呈递，还是可溶性配体？');
  m(4,'反式呈递与共享链','比较直接接触和隔开培养',
    '让表达 IL-15Rα 的呈递细胞与响应细胞直接接触，再与隔开培养、上清液和可溶性复合物条件比较。','表达或缺失 IL-15Rα 的呈递细胞、带 βγ 链的响应细胞、分隔培养小室和区分两类细胞的流式标记。',
    '在响应细胞中读出 pSTAT5，另测呈递细胞表面的 IL-15 与上清中的游离配体或复合物。','比较有无呈递细胞 α 链、有无响应细胞 β 链阻断的情况。用 IL-2 检查共享通路是否仍能响应。','响应细胞 pSTAT5 · 接触依赖性 · α 链依赖性',
    '若直接接触时响应更强，同时依赖呈递细胞的 α 链，结果支持反式呈递。','可溶性复合物同样可能激活响应细胞。需要排除释放、残留配体和其他细胞接触信号的影响。',[3,5,6,7,13,17,18]);
  q('NK 细胞和记忆 CD8 T 细胞都能维持功能吗？');
  m(3,'NK 细胞功能','把存活、增殖与效应功能分开',
    '先确认活 NK 细胞是否增加，再按相同的活细胞数比较脱颗粒和靶细胞变化。','多供体原代人 NK 细胞、活细胞计数、增殖示踪、CD107a 检测及匹配的功能模型。','把单位细胞的效应与整个培养体系的总效应分开报告。','使用同供体的未刺激和 IL-15 参照组，记录起始亚群、细胞数及活率。','活 NK 细胞数 · 增殖 · CD107a · 靶细胞变化',
    '如果总效应增加而单位细胞功能不变，主要变化可能来自存活或细胞数。','脱颗粒只反映效应过程中的一个环节。确认细胞杀伤还要看靶细胞的实际变化。',[9,10,13,19]);
  m('il15-memory','记忆 CD8 T 细胞','区分细胞存活和持续更新',
    '分别记录记忆 CD8 T 细胞的分裂、存活与撤去刺激后的保留情况。','按记忆表型区分的 CD8 T 细胞、增殖示踪、流式表型和绝对计数。','按亚群跟踪细胞数量及分裂情况，并观察后续刺激时的功能。','保持初始亚群构成可比，记录抗原刺激和其他细胞因子的影响。','活细胞保留率 · 分裂比例 · 再应答',
    '细胞数稳定但分裂增加时，需要同时检查细胞损失，才能解释群体如何维持。','动物研究中的长期稳态与短期人细胞培养回答的问题不同。',[7,11,12,14,15]);
  q('持续刺激后，细胞还能再次响应吗？');
  m(5,'暴露时程与恢复','比较持续暴露和间歇暴露',
    '比较连续与间歇刺激下的功能变化。撤去配体后，再测一次 pSTAT5 和细胞效应。','同供体 NK 或 CD8 T 细胞、配体残留检测、磷酸化流式、活率与功能检测。',
    '分时点记录信号、活细胞数量和单位细胞功能。把短时峰值与恢复后的反应分开。','注明比较的是相同峰值还是相近累积暴露。核对残留配体、细胞密度和营养条件。','信号回落 · 再刺激响应 · 单位细胞效应',
    '已有体外人 NK 细胞研究观察到持续 IL-15 暴露后功能下降。应检查候选物是否也出现这一变化。','单个标志物或一次信号回落不足以判定细胞耗竭，也不能据此确定临床给药间隔。',[18,19]);
  return {
    arrow:'il15-arrow',ext:'呈递与细胞功能',last:'持续作用',signal:'JAK1 / JAK3 → STAT5',scope:'IL-15Rα 呈递与 βγ 链信号',gene:'IL15',sub:'白细胞介素 15（Interleukin-15）',
    description:'IL-15 如何通过反式呈递支持 NK 和记忆 CD8 T 细胞？比较游离配体、可溶性复合物、受体组装与 STAT5 功能实验。',
    core:'先分清 IL-15 是游离的、与 α 链组成可溶性复合物，还是由另一细胞呈递。再判断<strong>NK 细胞和记忆 CD8 T 细胞</strong>能否持续响应。',
    snap:[['谁递送信号？','树突状细胞等可用表面的 IL-15Rα 携带 IL-15，交给相邻细胞识别。',[5,6,13]],['谁接收信号？','响应细胞上的 IL-2Rβ 和 γc 共同传递信号，激活 STAT5。',[2,3]],['为什么要测 IL-2？','两种配体共用 βγ 链。用 IL-2 作对照能检查共享信号是否受到影响。',[3,4]],['功能看什么？','除了细胞增殖，还要看 NK 细胞效应和记忆 CD8 T 细胞的存活。',[9,10,11,12]]],
    map:'IL-15 怎样从一个细胞传到另一个细胞？',flow:['呈递细胞','相邻的响应细胞','长期关注的功能',['IL-15 与 IL-15Rα','复合物位于呈递细胞表面'],['NK 细胞','βγ 链接收信号，激活 STAT5'],['记忆 CD8 T 细胞','βγ 链接收信号，激活 STAT5'],['存活与效应功能','分别看细胞数和单位细胞活性'],['维持记忆细胞群','分别看存活与增殖']],
    caption:'图中 α 链和 βγ 链位于不同细胞上，这叫反式呈递。把可溶性 IL-15 加入单一报告细胞，也能激活 βγ 链。',mapRefs:[2,4,5,7,16],
    bio:[
      ['递送','为什么不能只看上清里有多少 IL-15？','一部分 IL-15 会与 IL-15Rα 一起出现在细胞表面。只测上清会漏掉这部分。',[5,6],'细胞内存在 IL15 转录本，也不代表一定会释放相应数量的蛋白。','当呈递细胞和响应细胞相遇时，表面的复合物能把信号传给邻近细胞。',[7,8],[1,2,3]],
      ['共享信号','IL-2 和 IL-15 都能激活 STAT5，差别在哪里？','两者共用 β 链和 γc，但各有识别自己的 α 链，接触响应细胞的方式也不完全相同。',[2,3,4],'IL-15Rα 可以在呈递细胞表面携带 IL-15。IL-2 使用的专属 α 链是 CD25。','两种配体都能引起 pSTAT5，因此单看这项读数无法判断是哪种配体在起作用。',[2,5],[4,5,6]],
      ['细胞功能','为什么研究 IL-15 时常同时看 NK 和 CD8 T 细胞？','IL-15 参与维持这两类细胞，但评价重点不同。',[9,11],'对 NK 细胞，既要看存活和增殖，也要确认效应功能。','对记忆 CD8 T 细胞，还要关注缺少持续抗原刺激时，细胞群能否保留下来。',[10,12,14,15],[7,8]],
      ['持续作用','信号持续越久，功能就越好吗？','未必。体外人 NK 细胞研究发现，持续刺激后，部分细胞功能反而减弱。',[19],'细胞表面的复合物可以回收或释放，改变邻近细胞接收信号的时长。','因此，比较长效分子时还应观察撤去刺激后的恢复情况。',[5,17,18],[9]]
    ],
    notes:[['游离与复合物','等质量的样品可能含有不同数量的 IL-15 分子。',[16,20]],['共用与专属','βγ 链是 IL-2 和 IL-15 共用的信号链，α 链各自不同。',[3,4]],['可溶与膜呈递','可溶性复合物能激活报告细胞，反式呈递还涉及细胞接触。',[5,6,16]],['数量与功能','活细胞数增加时，每个细胞的效应可能不变或减弱。',[10,19]]],
    molecules:[
      ['rh-il15','重组人 IL-15','rhIL-15','游离细胞因子','用于建立未与 α 链预组装的参照响应。','记录摩尔浓度和响应细胞的受体组成。','结构研究与数据表',[4,'92-1265']],
      ['niz985','NIZ985','hetIL-15','重组异二聚体','IL-15 与 IL-15Rα 组成可溶性复合物。','比较游离配体、可溶性复合物和细胞表面呈递的作用。','Ⅰ / Ⅰb 期研究',[21]],
      ['anktiva','Nogapendekin alfa inbakicept','Anktiva','IL-15 受体激动剂','IL-15 N72D 变体与 IL-15Rα 片段和 Fc 构成的融合蛋白结合。','按活性组分计量，分别测受体组装、STAT5 和免疫细胞功能。','美国说明书',[20]]
    ]
  };
}
