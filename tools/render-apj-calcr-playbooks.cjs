'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {buildPlaybookPage,loadDB,esc}=require('./playbook-shell.cjs');
const root=path.join(__dirname,'..'),db=loadDB();
const num=n=>String(n).padStart(2,'0');
const alias=id=>`<span id="${id}" class="bio-anchor-alias" aria-hidden="true"></span>`;
const section=(id,n,title,sub,body)=>`<section id="${id}" class="pb-block">
<div class="pb-sec-head"><div class="pb-sec-title-wrap"><span class="pb-sec-no">${num(n)}</span><h2>${title}</h2></div><span class="pb-sec-sub">${sub}</span></div>
${body}
</section>`;
// Display title, construct details, then original page-one values for the selected plots.
const docs={
  'HTS068RTA':["APJ 即用型钙信号细胞","人 APJ · Chem-5 工程细胞"],
  'HTS068M':["APJ 膜制备物","人 APJ · 放射配体结合"],
  'HTS068C':["APJ 钙信号稳定细胞","人 APJ · Chem-5 工程细胞"],
  '95-1187C2':["人 CTR · Gs–cAMP · 稳定细胞","CHO-K1 · 对照为人降钙素",["0.087","9.2",30,"人降钙素","CHO-K1","384 孔板 · 10000 个细胞/孔"]],
  '95-1033C2':["人 AMY3 · Gs–cAMP · 稳定细胞","CHO-K1 · 对照为Amylin",["0.553","6.5",30,"Amylin","CHO-K1","384 孔板 · 10000 个细胞/孔"]],
  '95-0166C6':["人 AMY3 · Gs–cAMP · 稳定细胞","1321N1 · 对照为大鼠肾上腺髓质素"],
  '95-0147E2':["人 APJ · Gi–cAMP · 即用型","CHO-K1 · 对照为Apelin-13",["0.2","5.6",30,"Apelin-13","CHO-K1","96 孔板 · 30000 个细胞/孔 · 15 μM Forskolin"]],
  '95-0147C2':["人 APJ · Gi–cAMP · 稳定细胞","CHO-K1 · 对照为Apelin-13",["0.32","13.5",30,"Apelin-13","CHO-K1","384 孔板 · 10000 个细胞/孔 · 15 μM Forskolin"]],
  '93-1222C2':["大鼠 CTR · β-arrestin 2 招募 · 稳定细胞","CHO-K1 · 对照为人降钙素",["43.5","9.2",90,"人降钙素","CHO-K1","384 孔板 · 5000 个细胞/孔"]],
  '93-1221C2':["人 AMY1 · β-arrestin 2 招募 · 稳定细胞","CHO-K1 · 对照为Amylin",["1020","10.6",90,"Amylin","CHO-K1","384 孔板 · 5000 个细胞/孔"]],
  '93-1210E2':["人 AMY3 · β-arrestin 2 招募 · 即用型","CHO-K1 · 对照为Amylin",["15.1","4",90,"Amylin","CHO-K1","96 孔板 · 10000 个细胞/孔"]],
  '93-1210C2':["人 AMY3 · β-arrestin 2 招募 · 稳定细胞","CHO-K1 · 对照为Amylin",["164","3.5",90,"Amylin","CHO-K1","384 孔板 · 5000 个细胞/孔"]],
  '93-1050E2':["人 APJ · β-arrestin 1 招募 · 即用型","CHO-K1 · 对照为Apelin-13 三氟乙酸盐"],
  '93-1050C2':["人 APJ · β-arrestin 1 招募 · 稳定细胞","CHO-K1 · 对照为Apelin-13",["4.2","5.3",120,"Apelin-13","CHO-K1","384 孔板 · 5000 个细胞/孔"]],
  '93-0710E3':["人 APJ · 活化内吞 · 即用型","U2OS · 对照为Apelin-13 三氟乙酸盐",["0.71","14.3",180,"Apelin-13 三氟乙酸盐","U2OS","96 孔板 · 10000 个细胞/孔"]],
  '93-0710C3':["人 APJ · 活化内吞 · 稳定细胞","U2OS · 对照为Apelin-13",["11.7","22.7",180,"Apelin-13","U2OS","384 孔板 · 5000 个细胞/孔"]],
  '93-0566E3':["人 CTR · β-arrestin 2 招募 · 即用型","U2OS · 对照为人降钙素"],
  '93-0566E2':["人 CTR · β-arrestin 2 招募 · 即用型","CHO-K1 · 对照为人降钙素"],
  '93-0566C3':["人 CTR · β-arrestin 2 招募 · 稳定细胞","U2OS · 对照为降钙素"],
  '93-0566C2':["人 CTR · β-arrestin 2 招募 · 稳定细胞","CHO-K1 · 对照为降钙素",["14.2","13.3",90,"降钙素","CHO-K1","384 孔板 · 5000 个细胞/孔"]],
  '93-0565E2':["小鼠 APJ · β-arrestin 2 招募 · 即用型","CHO-K1 · 对照为Apelin-13 三氟乙酸盐"],
  '93-0565C2':["小鼠 APJ · β-arrestin 2 招募 · 稳定细胞","CHO-K1 · 对照为Apelin-13",["8.0","27.7",90,"Apelin-13","CHO-K1","384 孔板 · 5000 个细胞/孔"]],
  '93-0268C2':["人 AMY3 · β-arrestin 2 招募 · 稳定细胞","CHO-K1 · 对照为降钙素"],
  '93-0267E2':["人 AMY2 · β-arrestin 2 招募 · 即用型","CHO-K1 · 对照为人降钙素"],
  '93-0267C2':["人 AMY2 · β-arrestin 2 招募 · 稳定细胞","CHO-K1 · 对照为人降钙素",["245.0","6.5",90,"人降钙素","CHO-K1","384 孔板 · 5000 个细胞/孔"]],
  '93-0250E2':["人 APJ · β-arrestin 2 招募 · 即用型","CHO-K1 · 对照为Apelin-13 三氟乙酸盐"],
  '93-0250C2':["人 APJ · β-arrestin 2 招募 · 稳定细胞","CHO-K1 · 对照为Apelin-13",["6.3","14.8",90,"Apelin-13","CHO-K1","384 孔板 · 5000 个细胞/孔"]],
};


function draw(info){
  const box=(x,y,w,lines,accent=false)=>`<g transform="translate(${x},${y})"><rect width="${w}" height="74" rx="10" fill="${accent?'#e1f2ed':'#fbfaf6'}" stroke="${accent?'#6fa79d':'#d9d9d2'}"/><text x="${w/2}" y="30" font-size="16" font-weight="700" fill="#183d38">${lines[0]}</text><text x="${w/2}" y="54" font-size="13" fill="#485956">${lines[1]}</text></g>`;
  return `<svg viewBox="0 0 880 226" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${info.map}" text-anchor="middle">
<defs><marker id="branch" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#448076"/></marker></defs>
<g font-size="13" font-weight="600" fill="#52746e"><text x="120" y="20">${info.flow[0]}</text><text x="430" y="20">${info.flow[1]}</text><text x="748" y="20">${info.flow[2]}</text></g>
<g fill="none" stroke="#448076" stroke-width="2" marker-end="url(#branch)"><path d="M230 126 H257 V73 H300"/><path d="M257 126 V175 H300"/><path d="M560 73 H626"/><path d="M560 175 H626"/></g>
${box(10,89,220,info.flow[3],true)}${box(300,36,260,info.flow[4])}${box(300,138,260,info.flow[5])}${box(626,36,244,info.flow[6],true)}${box(626,138,244,info.flow[7],true)}</svg>`;
}

function make(id){
  const ap=id==='apj',t=db.targets.find(v=>v.id===id);
  const title=ap?'APJ':'CALCR / AMY3';
  const records=[],indexes={},byUrl=new Map(),plotData={},used=new Set();
  const categories={bio:'生物学与机制',drug:'药物与研究案例',vendor:'厂商与手册',sheet:'原厂数据表'};
  function add(key,anchor,cat,name,url,note){
    if(!url||indexes[key])throw Error('Check '+key);
    let row=byUrl.get(url);
    if(!row){
      row={anchor,cat,name,url,note,n:records.length+1,aliases:[]};
      records.push(row);
      byUrl.set(url,row);
    }else row.aliases.push(anchor);
    indexes[key]=row;
  }
  t.sources.forEach((s,i)=>{
    const n=i+1;
    const vendor=ap?n===4||n>=23:[4,7].includes(n)||n>=24;
    add(n,s.id,vendor?'vendor':[2,3,10,15].includes(n)&&(!ap||n===3)?'drug':'bio',s.title,s.url,s.org);
  });
  if(ap){
    add(29,'mm07','drug','MM07 的信号偏向与人体血管反应','https://pubmed.ncbi.nlm.nih.gov/25712721/','Hypertension · 2015');
    add(30,'amg986','drug','AMG 986 在健康受试者和心力衰竭患者中的首次人体研究','https://pubmed.ncbi.nlm.nih.gov/35460392/','Cardiovascular Drugs and Therapy · 2023');
    add(31,'azelaprag','drug','Azelaprag 与 AMG 986 的名称及药理信息','https://www.guidetopharmacology.org/GRAC/LigandDisplayForward?ligandId=10061&tab=biology','IUPHAR / BPS Guide to Pharmacology');
  }
  if(ap) add(32,'70-408','vendor','PathHunter CHO-K1 AGTRL1 Bioassay Kit · 70-408','documents/70-408.pdf','Eurofins DiscoverX · 操作手册 Rev 0 · 93-0250Y2-00121 与 93-0250Y2-00122');
  const cite=(...keys)=>keys.map(k=>{
    const r=indexes[k];if(!r)throw Error('Missing source '+k);
    used.add(r.n);
    return `<a class="pb-cite" href="#ref-${r.anchor}" aria-label="来源 ${r.n}">[${r.n}]</a>`;
  }).join('');
  const methods=new Map(),rows=[],groups=[],products=new Set();
  const question=q=>groups.push([q,[]]);
  function product([sku,label,desc]){
    if(docs[sku]){
      const [name,note,plot]=docs[sku],url='documents/'+sku+'.pdf';
      if(!fs.existsSync(path.join(root,'targets',id,url))) throw Error(url);
      if(!indexes[sku])add(sku,sku,'sheet',name+' · '+sku,url,(sku.startsWith('HTS')?'ChemiScreen':'Eurofins DiscoverX')+' · '+note);
      if(plot){
        const [ec,sb,time,ligand,host,setup]=plot;
        plotData[sku]=[name,ec,sb,time,'EC₅₀',ligand,host,'nM',setup];
      }
      const brand=sku.startsWith('HTS')?'ChemiScreen':sku.startsWith('95')?'cAMP Hunter':'PathHunter';
      return card(sku,label,brand,sku,name,note+'。'+(desc||'')+cite(sku),url,'数据表 PDF');
    }
    const p=t.products.find(x=>x.id===id+'-'+sku);
    if(!p)throw Error(sku);
    const source=t.sources.findIndex(s=>s.id===p.ref)+1;
    if(sku==='pathhunter') return card(p.id,label,p.vendor,'93-0250Y2-00121 / 00122',p.name,desc+cite(source,32),indexes[32].url,'操作手册 PDF');
    return card(p.id,label,p.vendor,p.sku,p.name,desc+cite(source),indexes[source].url,'厂商资料');
  }
  function card(key,label,vendor,sku,name,desc,url,link){
    const first=!products.has(key);
    products.add(key);
    const old=key==='95-0147E2'?alias('product-apj-camp-hunter'):'';
    return `<article class="pb-prod-card"${first?` id="product-${key}"`:''} style="scroll-margin-top:75px">${old}<div class="pb-prod-top"><span class="pb-fit-tag pb-fit-direct">${label}</span><span class="pb-prod-vendor">${esc(vendor)}</span></div><h4>${esc(name)}</h4><p>${desc}</p><div class="pb-prod-foot"><span>${esc(sku)}</span><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${link} ↗</a></div></article>`;
  }
  function method(anchor,short,name,solution,config,system,control,readout,meaning,boundary,refs,items=[]){
    const n=rows.length+1;
    groups.at(-1)[1].push(n);
    const cards=items.map(product);
    const plots=items.map(x=>x[0]).filter(k=>plotData[k]);
    rows.push([short,readout,meaning,boundary,plots]);
    methods.set(n,{anchor:'method-'+anchor,solution,config,system,control,title:name,
      products:cards.length?`<div class="pb-prod-list">${cards.join('\n')}</div>`:'',
      meta:`<div class="pb-assay-meta-foot">研究与方法依据　${cite(...refs)}</div>`});
  }
  const info=ap?apelin(question,method):calcitonin(question,method);
  const assayGuide={rows,methods,groups,plotData,extLabel:ap?'受体调节':'招募与持续信号',lastLabel:ap?'组织功能':'种属比较'};
  const notes=([label,txt,ns])=>`<div class="pb-snap-card"><div class="pb-snap-label">${label}</div><p>${txt}${cite(...ns)}</p></div>`;
  const snapshot=`<section id="snapshot" class="pb-block"><div class="pb-hero">
<div class="pb-kicker"><span class="pb-pill pb-pill-brand">${ap?'Class A':'Class B1'} GPCR · Target Playbook</span><span class="pb-pill">${info.scope}</span></div>
<div class="pb-title-row"><h1>${title}</h1><span class="pb-gene">${info.gene}</span></div>
<p class="pb-sub">${info.sub}</p><div class="pb-thesis"><strong>一句话研发核心</strong>　${info.core}</div>
<div class="pb-snapshot-grid">${info.snap.map(notes).join('\n')}</div>
<div class="pb-hero-meta"><span>主信号 <strong>${ap?'Gi → cAMP 下降':'Gs → cAMP 上升'}</strong></span><span>研发问题 <strong>${groups.length} 个</strong></span><span>实验方案 <strong>${rows.length} 项</strong></span><span>原厂曲线 <strong>${Object.keys(plotData).length} 张</strong></span><span>资料与文献 <strong>${records.length} 条</strong></span></div></div></section>`;
  const oldGroups=['molecular','cellular','organs',ap?'stimuli':'attribution'];
  const bio=info.bio.map(([tag,q,a,ns,b,c,other,old],i)=>`<article class="pb-bio-card"><div class="pb-bio-card-top"><span class="pb-bio-idx">${alias('bio-group-'+oldGroups[i])}${old.map(n=>alias('bio-topic-'+n)).join('')}BIO ${num(i+1)}</span><span class="pb-pill">${tag}</span></div><h3>${q}</h3><p>${a}${cite(...ns)}</p><ul><li>${b}</li><li>${c}${cite(...other)}</li></ul></article>`).join('\n');
  const diagram=`<div class="pb-diagram-card" id="bio-mechanism"><div class="pb-diagram-head"><h3 id="bio-map-title">${info.map}</h3><a class="pb-drug-link" href="../../assets/images/${id}-mechanism-map-v1.png" target="_blank" rel="noopener">查看完整机制图 ↗</a></div>
<div class="pb-svg-wrap" tabindex="0" role="region" aria-label="${info.map}">${draw(info)}</div>
<p class="pb-diagram-note">${info.caption}${cite(...info.mapRefs)}</p></div>`;
  const biology=section('biology',1,'靶点生物学与成药机制',info.scope,diagram+`<div class="pb-bio-grid">${bio}</div>
<div class="pb-pitfall-box"><div class="pb-pitfall-title">解读 ${title} 实验时容易混淆的四件事</div><ul class="pb-pitfall-grid">${info.notes.map(([tag,txt,ns])=>`<li><strong>${tag}</strong>　${txt}${cite(...ns)}</li>`).join('')}</ul></div>`);
  const drugs=section('drugs',2,'代表药物与分子设计逻辑','天然配体与研究分子分开比较',
    `<div class="pb-table-wrap" tabindex="0" role="region" aria-label="${title} 代表分子"><table class="pb-table"><thead><tr>${['代表分子','分子类型','作用与设计','研发评价重点','资料来源'].map(s=>`<th scope="col">${s}</th>`).join('')}</tr></thead><tbody>${info.molecules.map(([key,name,en,kind,action,read,source,ns])=>`<tr id="drug-${key}" style="scroll-margin-top:72px"><td><span class="pb-drug-name">${name}</span><small class="pb-drug-en">${en}</small></td><td>${kind}</td><td>${action}</td><td>${read}</td><td>${source}${cite(...ns)}</td></tr>`).join('\n')}</tbody></table></div>`);
  const chips=Object.entries({all:'全部',...categories}).map(([k,v])=>`<button class="pb-chip${k==='all'?' active':''}" data-rcat="${k}">${v} ${records.filter(r=>k==='all'||k===r.cat).length}</button>`).join('');
  const references=section('references',4,'资料与文献','点击正文角标可定位来源，原厂数据表可直接打开',alias('resources')+`<div class="pb-toolbar"><div class="pb-filter-chips" id="refFilters">${chips}</div></div>
<ol class="pb-ref-list" id="refList">${records.map(r=>`<li class="pb-ref-item" id="ref-${r.anchor}" data-rcat="${r.cat}">${r.aliases.map(a=>alias('ref-'+a)).join('')}<span class="pb-ref-n">${num(r.n)}</span><div><a class="pb-ref-title" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.name)} ↗</a><div class="pb-ref-meta"><span class="pb-ref-cat">${categories[r.cat]}</span>${esc(r.note)}</div></div></li>`).join('\n')}</ol>
<p class="pb-gaps"><strong>资料范围</strong>　原厂曲线只对应标注的产品、配体和条件。研究分子的用途按引用资料描述。</p>`);
  const result=buildPlaybookPage(id,{description:info.description,mainInnerHtml:[snapshot,biology,drugs,'<section id="assays"></section>',references].join('\n'),assayGuide});
  const html=fs.readFileSync(result.file,'utf8').replace(/(assets\/)(playbook\.(?:css|js))(?:\?v=[a-f0-9]+)?"/g,(_,prefix,name)=>{
    const content=fs.readFileSync(path.join(root,'assets',name),'utf8').replace(/\r\n/g,'\n');
    return `${prefix}${name}?v=${crypto.createHash('sha256').update(content).digest('hex').slice(0,12)}"`;
  });
  fs.writeFileSync(result.file,html);
  console.log(id,rows.length,'methods',products.size,'products',records.length,'references','unused',records.filter(r=>!used.has(r.n)).map(r=>r.anchor));
}

function apelin(question,method){
  question('候选物能结合 APJ 吗？');
  method('binding','配体竞争','APJ 特异性结合',
    '用标记配体观察候选物能否占据 APJ，再核对不表达受体的细胞是否也有信号。','可用人 APJ 膜制备物 HTS068M 配合放射配体，或选择 2154 结合检测服务。',
    '固定标记配体，比较不同浓度候选物存在时的特异结合量。','以过量未标记配体界定非特异结合，并核对参照配体和受体种属。',
    '标记配体置换率 · 竞争 IC₅₀','特异结合随浓度升高而下降，支持候选物干扰标记配体与 APJ 的结合。','竞争实验无法区分激动和拮抗。未发生置换也不能排除其他位点的结合。',[1,8,23],
    [['HTS068M','膜制备物','需另配标记配体。'],['radioligand','结合服务','报告配体竞争结果，功能方向另测。']]);
  question('看到 cAMP 下降，怎样确认是 APJ 激动？');
  method('gi-camp','Gi–cAMP','激动与拮抗的功能判断',
    '先用 Forskolin 提高 cAMP，再看候选物能否通过 APJ 让它回落。若研究拮抗作用，再看它能否阻止 Apelin-13 引起的回落。',
    '人 APJ 的 CHO-K1 稳定细胞 95-0147C2 或即用型 95-0147E2，配套 cAMP 检测与 Apelin-13 参照。',
    'APJ 可通过 Gi 抑制腺苷酸环化酶。图示体系在 Forskolin 背景上测量浓度响应。','比较仅加 Forskolin、加入 Apelin-13 和受体阴性条件。同步排查细胞损伤与发光干扰。',
    'cAMP 抑制幅度 · EC₅₀ · 最大响应','图中 Apelin-13 浓度越高，读数越低。这是 Gi 激动反应。稳定细胞图选自数据表的图 1A，图 1B 是单独的 Forskolin 对照。','两图的铺板密度和细胞形式不同。判断拮抗作用还要排除候选物自身的部分激动活性。',[13,15,24],
    [['95-0147C2','稳定细胞'],['95-0147E2','即用型']]);
  method('calcium','钙信号复核','工程细胞中的钙响应',
    '需要第二种功能读数时，可用工程细胞观察钙信号，再与 Gi 结果对照。','Chem-5 背景细胞与钙荧光读板平台。稳定型和冻存即用型分别选择。',
    '工程化的偶联方式让 APJ 激活转为钙信号。','检查宿主细胞响应、化合物荧光与非特异性钙动员。','钙荧光峰值 · 相对响应',
    '候选物仅在表达 APJ 的细胞上产生响应，能够补充受体依赖性的证据。','工程细胞中的钙响应无法确定组织内主要使用哪种 G 蛋白。',[13,14,15],
    [['HTS068C','稳定细胞'],['HTS068RTA','冻存即用']]);
  question('在人 APJ 上有效，换成小鼠受体还有效吗？');
  method('selectivity','人和小鼠受体','同一通路下的跨种属比较',
    '在相同宿主和读数下比较两种受体，先确认参照配体有效，再看候选物的差异。','可配对使用人 93-0250C2 与小鼠 93-0565C2。需要时用独立的表面表达检测校正受体量。',
    '两套 CHO-K1 稳定细胞都报告 β-arrestin 2 招募。','比较相同配体、时间与表达范围。受体阴性细胞和相关受体用于排查非特异作用。',
    '两种受体的 EC₅₀ 与最大响应','图中小鼠 APJ 对 Apelin-13 有明确响应。人受体原图见下一题，应在相同实验条件下复核候选物。','β-arrestin 2 结果只反映这一通路。若拟用 Gi 活性解释动物作用，还需补测小鼠受体上的 cAMP。',[5,15,19],
    [['93-0565C2','小鼠受体'],['93-0565E2','小鼠受体']]);
  question('候选物更偏向 Gi 信号，还是 β-arrestin 招募？');
  method('arrestin-bias','两种 β-arrestin','β-arrestin 1 与 2 招募',
    '选同一种参照配体，分别比较候选物在 cAMP、β-arrestin 1 和 2 三个读数上的相对效应。','人 APJ 稳定细胞可选 93-1050C2 和 93-0250C2。即用型另有两套对应产品。',
    '受体被激活后，带标签的 β-arrestin 靠近受体，酶片段互补使发光增强。','比较参照物和候选物的完整曲线、最大响应和时间过程。用匹配模型分析相对偏向。',
    '两种亚型的招募幅度 · 相对效力','两图中 Apelin-13 都引起招募。β-arrestin 1 和 2 的刺激时间分别为 120 和 90 分钟。','不能把两张原图的 EC₅₀ 相除来判定信号偏向。还要考虑受体表达和信号放大。',[4,15,29],
    [['93-1050C2','亚型 1'],['93-0250C2','亚型 2'],['93-1050E2','亚型 1'],['93-0250E2','亚型 2'],['pathhunter','配套试剂盒','产品页另列 Bioassay Kit。完整试剂盒与单独细胞的配置需分别核对。']]);
  question('激活后 APJ 会内吞吗？再次刺激还能响应吗？');
  method('trafficking','活化内吞','追踪 β-arrestin 与内体接近',
    '先观察受体激活后 β-arrestin 是否进入内体附近，再独立测量膜表面受体。','人 APJ 的 U2OS 稳定细胞 93-0710C3 或即用型 93-0710E3，配套发光检测。',
    '该体系使用未加标签的受体。β-arrestin 2 与内体上的报告片段接近后发光。','与未刺激、参照配体和受体阴性背景比较，并核对刺激时间。',
    '内体相关发光 · 浓度响应','两图都显示 Apelin-13 诱导的活化内吞信号升高。','发光反映 β-arrestin 与内体接近，无法直接换算成内吞受体的百分比。',[15,16],
    [['93-0710C3','稳定细胞'],['93-0710E3','即用型']]);
  method('recovery','受体回收与再刺激','表面受体和信号恢复',
    '洗去配体后分时点比较表面受体量，并检测再次刺激引起的 cAMP 变化。','经验证的胞外 HiBiT 标记 APJ 细胞、表面检测和配套 cAMP 体系。',
    '并行追踪表面受体、总受体和第二次刺激的响应。','排除残余配体和新合成受体的影响，设置未预刺激对照。',
    '表面受体恢复率 · 再刺激响应','膜表面受体恢复而功能仍偏弱，提示还要检查脱敏或下游信号恢复。','单次表面读数不能区分回收和新合成。',[16,25,26],
    [['hibit-surface','表面表达','需另配带胞外标签的 APJ 细胞，并确认标签不影响配体作用。']]);
  question('受体信号能转化为肌肉或血管功能变化吗？');
  method('tissue-function','肌肉与血管功能','从受体信号到组织功能',
    '研究代谢时测肌细胞摄糖，研究血管时测舒张反应。分别验证对 APJ 的依赖。','肌管模型与葡萄糖摄取试剂，或独立的离体血管张力系统。另配受体表达和活性检测。',
    '结合受体表达，比较加入配体前后的葡萄糖摄取量或血管张力。','设置受体缺失或阻断对照，区分细胞活率、内皮完整性和基础张力的影响。',
    '葡萄糖摄取 · 血管舒张幅度','受体干预能削弱功能变化时，结果支持 APJ 在该模型中参与这一过程。','摄糖增加无法证明肌力增强。离体血管舒张也不能单独推断人体心脏获益。',[7,17,20,21,27,28,29],
    [['glucose-uptake','摄糖检测','该试剂测量细胞对葡萄糖类似物的摄取。血管张力需要独立的模型和设备。']]);
  return {
    scope:'内源配体　Apelin 与 Elabela',gene:'APLNR',sub:'Apelin 受体（Apelin Receptor，旧称 AGTRL1）',
    description:'APJ 如何响应 Apelin 和 Elabela？比较 Gi、β-arrestin 招募和活化内吞，查看人和小鼠受体实验配置与原厂曲线。',
    core:'先看候选物能否通过 APJ <strong>降低 cAMP</strong>，再分开看受体调节和组织功能。研究肌肉或血管时，要回到相应的功能模型。',
    snap:[['谁能激活 APJ？','Apelin 与 Elabela 是两类天然肽，都能激活 APJ。',[8,11,12]],['为什么曲线向下？','APJ 可通过 Gi 减少 cAMP 生成。对这种读数，信号下降可以代表激动。',[13]],['受体去了哪里？','β-arrestin 被招募到受体附近后，还可以继续跟踪它与内体的接近。',[15,16]],['怎样验证功能？','肌肉研究可看葡萄糖摄取，血管研究可看舒张反应。',[17,20]]],
    map:'同一个 APJ，为什么会出现方向相反的曲线？',flow:['配体与受体','细胞内发生什么','实验看到什么',['Apelin 或 Elabela','结合细胞膜上的 APJ'],['Gi 抑制腺苷酸环化酶','细胞生成的 cAMP 减少'],['β-arrestin 接近受体','带标签的酶片段相遇'],['cAMP 下降','以 Forskolin 刺激为基线'],['招募发光上升','可另测内体相关信号']],
    caption:'两条曲线都可能来自 APJ 激动。先确认实验读的是 cAMP 还是蛋白接近产生的发光。',mapRefs:[1,6,13,15],
    bio:[
      ['配体','Apelin 和 Elabela 是同一种肽吗？','两者来自不同基因，都能被 APJ 识别。',[2,8,11],'Apelin 的前体可以剪切成不同长度的肽。人体心脏组织中曾检出丰富的 [Pyr¹]Apelin-13。','Elabela 也叫 ELA 或 Apela。比较配体时应标出所用的肽段。',[9,10,12],[1,2,3]],
      ['信号','为什么一次激活能产生多个结果？','APJ 可以调节 cAMP，也可以招募 β-arrestin。这两种反应的强弱不一定同步。',[13,15],'配体的长度、细胞背景和受体伙伴都会影响响应。','持续刺激后，部分受体会离开细胞表面。再次刺激时，细胞的反应可能变弱。',[14,16],[4,5]],
      ['组织','APJ 在不同组织里有什么用？','在血管中，人们关注血流和舒张。在骨骼肌中，人们更关注能量利用。',[7,17,20],'人体研究观察过 Apelin 对血流的短时影响。小鼠研究还发现它参与肌肉适应和葡萄糖利用。','动物研究提示，Apelin 也参与调节加压素和水分平衡。',[18,19,21],[6,7,8]],
      ['牵张','心肌受到牵拉时，APJ 也会响应吗？','在特定心肌和压力负荷模型中，机械牵张也能引起与 APJ 有关的反应。',[22],'牵张和肽配体刺激可能让受体更倾向于不同的信号通路。','因此，研究心肌负荷时要分别比较机械刺激和配体刺激。',[22],[9]]
    ],
    notes:[['受体与配体','APLNR 编码受体，Apelin 和 Elabela 是配体。',[5,8,11]],['激动与抑制','Gi 让 cAMP 降低，激动剂也可以产生向下的曲线。',[13]],['招募与内吞','受体旁的 β-arrestin 和到达内体附近的 β-arrestin 是两个读数。',[15,16]],['功能与疗效','细胞摄糖、动物肌力和人体功能来自不同层次的证据。',[20,21]]],
    molecules:[
      ['apelin','[Pyr¹]Apelin-13','焦谷氨酸化短肽','天然配体','可作为比较不同 APJ 激动剂的参照。','记录末端修饰。下方数据表注明的 Apelin-13 应按原文区分。','人体组织研究',[10,17]],
      ['ela','Elabela','ELA / Apela','天然配体','与 Apelin 共享受体，序列与加工形式不同。','选择明确的肽段，配对测量 cAMP 和招募。','机制研究',[11,12,15]],
      ['mm07','MM07','环肽','研究用激动剂','研究中表现出相对偏向 G 蛋白信号的特征。','与共同参照配体比较两条通路，再看血流变化。','人体血管研究',[29]],
      ['azelaprag','Azelaprag','AMG 986','小分子激动剂','以小分子激活 APJ，已有早期人体研究。','STRIDES 研究在观察到肝转氨酶升高后停止。安全性与受体活性分别评价。','人体研究及公司公告',[30,31,3]]
    ]
  };
}

function calcitonin(question,method){
  question('细胞表面有多少 CTR？它与 RAMP3 组装成 AMY3 了吗？');
  method('binding','表面表达与结合','先校准受体量，再比较配体结合',
    '并排比较只表达 CTR 和同时表达 CTR、RAMP3 的细胞，先确认表面受体水平，再看配体结合。','同一 CALCR 剪接体的配对细胞、胞外 HiBiT 检测或流式抗体、标记配体与参照品。',
    '表面标记报告可接触的受体量。另用配体竞争实验测定特异结合。','核对宿主自身的 RAMP 表达。加入未标记配体、受体阴性细胞和标签对照。',
    '表面受体量 · 特异结合 · 竞争 IC₅₀','在表面表达相近的条件下，结合变化才更容易归因于配体识别差异。','表面 CTR 的总量包含游离和已组装的受体。不能由此算出 AMY3 的比例。',[5,21,22,24,26,27],
    [['hibit','表面定量','需另配带胞外标签的受体细胞，确认标签没有影响配体识别。'],['membranes','结合材料','选择膜制备物前须核对 CTR 剪接体与 RAMP3 构建。具体 AMY3 膜制备物货号仍需确认。']]);
  method('assembly-duration','复合物确认','直接检测 CTR 和 RAMP3 的接近',
    '用双组分接近检测观察 CTR 和 RAMP3 的相互作用，与只含 CTR 的细胞并列比较。','带互补标签的两种亚基、适配的能量转移或互补检测平台，以及独立的功能检测。',
    '记录两种亚基的接近信号，结合表面表达和配体响应判断是否形成功能性复合物。','设置单标签、无关膜蛋白和表达量对照，检查标签方向及两种亚基的比例。',
    '亚基接近信号 · 配体响应','两种亚基存在特异接近信号，同时出现预期的药理变化，支持功能性 AMY3 的形成。','共表达的细胞仍可能保留游离 CTR。单一接近信号无法确定全部受体的组成。',[8,19]);
  question('同一个候选物对 CTR 和 AMY3 的激动作用有多强？');
  method('gs-camp','Gs–cAMP','同一候选物的两条浓度响应曲线',
    '把同一批候选物放到两种受体上分别测 cAMP，同时比较半效浓度和最大响应。','CHO-K1 背景的人 CTR 95-1187C2 与人 AMY3 95-1033C2。各配对应参照品与兼容的 cAMP 检测。',
    'Gs 激活腺苷酸环化酶，使细胞内 cAMP 增加。数据表采用 HitHunter 检测。','两边都加入同一候选物和共同参照，另用人降钙素与胰淀素检查各自的响应范围。',
    'EC₅₀ · 最大响应 · 相对效力','第一张图用人降钙素激活 CTR，第二张图用胰淀素激活 AMY3。两条上升曲线分别证明各自的参照配体能引起响应。','两张图的配体不同，不能用 0.087 与 0.553 nM 计算受体选择性。所列 1321N1 产品用的是另一种参照配体。',[1,2,4,7,11,12],
    [['95-1187C2','CTR'],['95-1033C2','AMY3'],['95-0166C6','另一宿主','数据表采用大鼠肾上腺髓质素，受体为人源。'],['htrf-camp','替代读数','另配受体细胞。竞争型 HTRF 原始比值与 cAMP 浓度方向相反，应按标准曲线换算。']]);
  question('对 AMY3 有活性，能说明它偏好 AMY3 吗？');
  method('selectivity','四种受体比较','CTR、AMY1、AMY2 和 AMY3 的活性谱',
    '把同一候选物放到四种受体上比较。先看同一读数的效力与最大响应，再确认差异能否在另一通路重现。','人源 CHO-K1 招募模型可选 CTR 93-0566C2、AMY1 93-1221C2、AMY2 93-0267C2 和 AMY3 93-1210C2。','四组使用相同的 CTR 剪接体，分别不外加 RAMP 或加入 RAMP1、2、3。若目标是 Gs 选择性，另建四组 cAMP 模型。','统一配体、时间和信号通路，核对表面受体及复合物水平。关注最大响应是否达到平台。',
    '四种受体的浓度响应 · 最大效应','两图展示 AMY1 和 AMY2 的招募检测。前者用胰淀素，后者用人降钙素。CTR 和 AMY3 的示例见下一题。','原厂图分别用于确认体系可响应。缺少共同候选物的完整对照时，无法把四种受体按敏感性排序。',[5,8,9,10,19],
    [['93-1221C2','AMY1'],['93-0267C2','AMY2'],['93-0267E2','AMY2 即用型']]);
  question('cAMP 升高时，β-arrestin 也会被招募吗？');
  method('arrestin-bias','β-arrestin 2 招募','比较 CTR 与 AMY3 的招募反应',
    '分别记录两种受体的 β-arrestin 2 招募，并把候选物相对参照配体的效应与 cAMP 结果对照。','CHO-K1 稳定细胞可选 93-0566C2 和 93-1210C2。AMY3 另有即用型 93-1210E2。','受体激活后，受体和 β-arrestin 2 上的报告片段靠近，发光随招募增加。','使用相同参照物和可比较的刺激时间。测拮抗作用时另设候选物单独刺激组。',
    'β-arrestin 2 招募 · 最大响应','第一张图用降钙素刺激 CTR。后两张图都用胰淀素刺激 AMY3，分别来自稳定细胞和即用型细胞。','两种 AMY3 产品的铺板密度和细胞准备方式不同。效价差异无法直接证明通路偏向。',[11,12,14,25],
    [['93-0566C2','CTR'],['93-1210C2','AMY3'],['93-1210E2','AMY3 即用型'],['93-0268C2','AMY3 另一构建','该表以降钙素为参照。'],['arrestin','拮抗检测服务','该服务针对人 AMY3 的拮抗作用，激动曲线需另行测定。']]);
  question('洗去配体后，信号还会持续多久？');
  method('trafficking','洗脱与再刺激','区分持续信号、内吞和功能恢复',
    '洗去配体后，分别追踪 cAMP、表面受体和第二次刺激的响应。','实时 cAMP 报告体系、胞外标签受体细胞、表面检测和独立的内体成像。','以人降钙素和鲑鱼降钙素在 CTR 上的研究为例，分别记录刺激期与洗脱后的信号。','加入持续刺激和未预刺激对照，排查残余配体、再结合与报告系统延迟。',
    '信号回落时间 · 表面受体恢复 · 再刺激响应','在已发表的 CTR 模型中，鲑鱼降钙素诱导的信号比人降钙素更持久。AMY3 需要单独验证。','持续信号无法独立定位到内体，也不能换算成药物在人体内的半衰期。',[14,26,27,28,29],
    [['glosensor','实时 cAMP','在配对模型中分别跟踪 cAMP，另用表面检测判断受体位置。'],['hibit','表面表达','比较洗脱前后的膜表面受体量。内体位置需另行确认。']]);
  question('动物受体能代表人 CTR 或 AMY3 的反应吗？');
  method('species','种属与宿主','先对齐受体构建，再比较种属',
    '先比较人和大鼠的 CTR，再为 AMY3 配上对应物种的 RAMP3。换用宿主细胞应单独比较。','大鼠 CTR 93-1222C2 与人 CTR 93-0566C2 均使用 CHO-K1。若要测大鼠 AMY3，应另配复合物模型。','保持同一候选物、宿主和招募通路。改变宿主时固定受体种属。','核对受体剪接体和内源 RAMP。区分受体来源、细胞来源和参照配体来源。',
    '跨种属效力与最大响应 · 宿主依赖性','这张图用人降钙素刺激大鼠 CTR。细胞宿主为 CHO-K1，构建没有外加 RAMP。','它只提供大鼠 CTR 的响应证据，无法据此判断大鼠 AMY3 的活性或人体饱腹作用。',[16,17,21,22],
    [['93-1222C2','大鼠 CTR'],['93-0566E2','人 CTR'],['93-0566C3','人 CTR'],['93-0566E3','人 CTR']]);
  return {
    scope:'降钙素受体与胰淀素受体',gene:'CALCR / RAMP3',sub:'降钙素受体（CTR）与 3 型胰淀素受体（AMY3）',
    description:'CALCR 编码的 CTR 如何与 RAMP3 组成 AMY3？比较四种受体、cAMP、β-arrestin 2 招募和信号持续时间。',
    core:'CTR 单独就能响应降钙素。它与 RAMP3 结合后形成 <strong>AMY3</strong>。要判断候选物偏好哪一种受体，先确认受体组成，再用同一配体做比较。',
    snap:[['CALCR 是什么？','CALCR 是基因名，它编码的受体蛋白简称 CTR。',[7,11]],['AMY3 怎样形成？','CTR 与辅助蛋白 RAMP3 组装在一起，构成 AMY3。',[5,8]],['为什么都看 cAMP？','两种受体都能通过 Gs 升高 cAMP。只看信号方向分不出是哪种受体。',[1,2]],['选择性怎样判断？','比较同一分子对 CTR 和三种胰淀素受体的作用。',[9,10,19]]],
    map:'同一个 CTR，配上 RAMP3 后有什么变化？',flow:['共同的受体蛋白','受体组成','典型的功能检测',['CTR','由 CALCR 基因编码'],['CTR 单独表达','降钙素受体'],['CTR 与 RAMP3 组装','3 型胰淀素受体 AMY3'],['降钙素刺激','Gs 激活，cAMP 上升'],['胰淀素刺激','Gs 激活，cAMP 上升']],
    caption:'图中列的是常用参照配体。部分配体能激活多种受体，因此还需比较同一配体在不同受体上的效应。',mapRefs:[1,2,5],
    bio:[
      ['受体组成','为什么一个基因能对应几种受体？','CALCR 编码 CTR。CTR 可以独立工作，也能和不同的受体活性修饰蛋白（RAMP）搭配。',[5,11],'配上 RAMP1、RAMP2 或 RAMP3，分别形成 AMY1、AMY2 或 AMY3。','名称相似的 CALCRL 编码另一个受体蛋白 CLR。CLR 与 RAMP3 组成的是 AM₂ 受体。',[5,6],[1,2,3]],
      ['配体识别','RAMP3 会改变什么？','RAMP3 改变受体识别配体的方式，使胰淀素更容易在这个复合物上发挥作用。',[1,5,12],'CTR 和 AMY3 都能通过 Gs 提高 cAMP。部分模型还会出现其他信号。','若只有部分 CTR 与 RAMP3 组装，测到的信号可能来自两种受体。',[8,13,19],[4,5,6]],
      ['组织作用','为什么既谈骨代谢，又谈饱腹感？','这两类作用与不同组织、配体和受体组合有关。',[15,17,18],'甲状腺 C 细胞分泌降钙素。它作用于破骨细胞上的 CTR，抑制骨吸收。','胰淀素参与调节进食和胃排空。相关生理效应不能全部归给 AMY3。',[16,20,23,3],[7,8]],
      ['持续作用','为什么早期响应接近，后续变化却不同？','配体结合的时间、受体位置和信号恢复速度，都会影响反应能维持多久。',[14],'例如，人降钙素和鲑鱼降钙素都能激活 CTR，后者在研究模型中引起更持久的信号。','CALCR 还有不同剪接体。跨模型比较时应先核对所用的受体序列。',[14,21,22],[9]]
    ],
    notes:[['CALCR 与 CALCRL','两个基因编码不同的受体核心，即使都加 RAMP3，产物也不同。',[5,6]],['共表达与组装','细胞里同时有两种蛋白，无法证明全部 CTR 都已组成 AMY3。',[8,19]],['效价与选择性','同一种配体在多个受体上的配对结果，才适合用来判断受体偏好。',[9,10]],['持续信号与暴露','洗脱后继续产生的细胞信号和药物在血液中的停留时间是两个指标。',[14]]],
    molecules:[
      ['calcitonin','人降钙素','Human calcitonin','天然肽','激活 CTR，可作降钙素受体的功能参照。','确认 CTR 剪接体和 RAMP 背景。','受体药理研究',[11,14]],
      ['salmon-calcitonin','鲑鱼降钙素','Salmon calcitonin','跨受体激动肽','能作用于 CTR 和胰淀素受体。','比较洗脱后的持续响应，避免只看早期峰值。','结构与功能研究',[1,14]],
      ['pramlintide','普兰林肽','Pramlintide · Symlin','胰淀素类似物','用于理解胃排空、餐后胰高血糖素及饱腹感的变化。','说明书描述整分子的作用，无法单独确定 AMY3 的贡献。','美国说明书',[3]],
      ['cagrilintide','卡格列肽','Cagrilintide','长效胰淀素类似物','结构研究显示其可结合 CTR 和三种胰淀素受体。','并列比较四种受体的功能，再评价信号持续时间。','结构与药理研究',[2,10]]
    ]
  };
}

for(const id of ['apj','calcr-amy3']) make(id);
