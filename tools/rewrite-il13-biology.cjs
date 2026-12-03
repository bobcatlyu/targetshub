// Concise biology, with the original study context retained in linked sources.
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(__dirname,'..'),file=path.join(root,'assets/data.js');
const c={};vm.runInNewContext(fs.readFileSync(file,'utf8'),c);
const db=c.TARGET_ATLAS_DATA,t=db.targets.find(t=>t.id==='il13');
if(!t)throw Error('IL-13 profile not found');
const ref=key=>`il13-bio-20261103-${key}`;
const paragraph=(text,...keys)=>({text,refs:keys.map(ref)});
const topics=[
 {id:'bio-topic-1',anchors:['bio-group-foundation'],shortTitle:'来源与作用细胞',title:'IL-13 把免疫信号传给组织',paragraphs:[
  paragraph('IL-13 是参与 2 型免疫反应的细胞因子，主要由 Th2 细胞和 2 型固有淋巴细胞（ILC2）释放。Th2 细胞参与适应性免疫，ILC2 则可响应 IL-25、IL-33 等组织警报，使不同来源的信号汇入 IL-13。','gene','nuocyte','humanilc2'),
  paragraph('它的重要作用是改变上皮细胞、成纤维细胞等组织细胞的状态。哪些细胞接收到信号，以及刺激持续多久，决定了局部组织会产生怎样的反应。','tuning','airway')
 ]},
 {id:'bio-topic-2',anchors:['bio-topic-3'],shortTitle:'受体与信号',title:'两条受体链，启动 STAT6 信号',paragraphs:[
  paragraph('IL-13 先结合 IL-13Rα1，再招募 IL-4Rα，组成能传递信号的 II 型受体。随后，JAK 激酶激活 STAT6；STAT6 进入细胞核，改变与上皮分化、趋化因子和基质相关的基因表达。','structure','jak'),
  paragraph('IL-4 也能使用这套受体，但还可使用由 IL-4Rα 与共同 γ 链组成的 I 型受体。因此，两种细胞因子有共同输出，也有各自的作用范围。SOCS1 等反馈则能压低后续信号，调整反应的强度和时程。','structure','socs')
 ]},
 {id:'bio-topic-5',anchors:['bio-group-function','bio-topic-6','bio-topic-7','bio-topic-8'],shortTitle:'气道、皮肤与重塑',title:'同一信号，在不同组织产生不同效应',paragraphs:[
  paragraph('在气道，IL-13 推动上皮细胞形成产黏液的杯状细胞状态；黏液增加可参与气道阻塞和高反应。','airway','spdef'),
  paragraph('在皮肤，IL-4／IL-13 炎症环境可降低聚丝蛋白等屏障相关蛋白，使屏障更脆弱，炎症与屏障损伤由此相互维持。','skin'),
  paragraph('共享的 IL-4／IL-13 信号还可参与感觉神经敏化和慢性瘙痒。长期 IL-13 刺激也能推动胶原沉积与组织重塑；相关直接机制证据主要来自细胞与动物研究。','itch','fibrosis')
 ]},
 {id:'bio-topic-4',anchors:['bio-group-context','bio-topic-9'],shortTitle:'调节与药物覆盖',title:'配体清除与受体共享，影响干预范围',paragraphs:[
  paragraph('IL-13Rα2 能高亲和结合 IL-13，并参与配体摄取和清除，从而减少可用于经典信号的 IL-13。在特定炎症环境中，它也可参与促重塑信号，因此其作用需结合组织背景理解。','alpha2structure','clearance','alpha2signal'),
  paragraph('直接中和 IL-13，主要减少这一路配体输入；阻断共享的 IL-4Rα，则可同时影响 IL-4 和 IL-13 信号。不同抗 IL-13 抗体也可能保留或阻断 α2 结合，因此作用对象相同，覆盖的信号与清除环节仍可能不同。','structure','clearance')
 ]}
];
t.subtitle='白细胞介素 13 · 2 型炎症与组织反应';
t.summary='连接 2 型免疫与组织反应，影响气道黏液、皮肤屏障和组织重塑。';
t.scope='从来源细胞和受体信号，理解 IL-13 如何改变气道、皮肤及局部组织。';
t.takeaway='IL-13 把 2 型免疫信号传给组织；受体组合和局部环境决定细胞如何响应。';
t.identity=[['分子实体','IL-13；编码基因 IL13'],['类别','2 型免疫相关细胞因子'],['主要信号','IL-13Rα1／IL-4Rα → JAK–STAT6'],['主要作用细胞','上皮细胞、成纤维细胞等组织细胞']];
t.biologyIntro='IL-13 是连接免疫反应与组织变化的信使。它由 Th2 细胞、ILC2 等释放，经 IL-13Rα1／IL-4Rα 受体启动 STAT6 信号，改变气道黏液、皮肤屏障和组织重塑。同一种细胞因子在不同组织中会产生不同效应；理解它，关键是看信号来自哪里、由谁接收，以及如何被调节。';
t.biology=topics.map(b=>({...b,text:b.paragraphs.map(p=>p.text).join(' '),refs:[...new Set(b.paragraphs.flatMap(p=>p.refs))]}));
delete t.biologyReading;
t.biologyExpanded={date:'2026-12-02',sections:topics.length,layout:'concise'};
t.biologyBridge='沿着“配体结合 → STAT6 信号 → 组织功能”选择读数，可分别判断候选物作用于哪一步。';
t.biologyMap={title:'从局部 IL-13 到组织反应',intro:'先看信号怎样传入细胞，再看组织功能与调节。',root:{title:'Th2／ILC2 释放 IL-13',sub:'把 2 型免疫信号带到局部组织'},branches:[
 {title:'信号怎样启动',tone:'activation',nodes:[{title:'IL-13Rα1 结合 IL-13',sub:'再招募 IL-4Rα，组成 II 型受体'},{title:'JAK → STAT6 → 基因表达',sub:'改变细胞的分化和功能程序'}]},
 {title:'组织怎样响应',tone:'activation',relation:'topics',nodes:[{title:'气道：黏液程序增强',sub:'杯状细胞分化与黏液相关基因'},{title:'皮肤：屏障状态改变',sub:'屏障蛋白下降，可与炎症相互维持'}]},
 {title:'信号怎样被调节',tone:'regulation',relation:'topics',nodes:[{title:'IL-13Rα2 摄取配体',sub:'减少可用于经典信号的 IL-13'},{title:'SOCS1 等负反馈',sub:'限制后续 STAT6 活化'}]}
 ],conclusion:'IL-13 的组织效应，取决于接收信号的细胞、刺激时程与局部调节。',note:'组织效应与调节并列展示；IL-13Rα2 在特定环境中也可参与信号。',refs:['structure','airway','spdef','skin','clearance','socs'].map(ref)};
t.profileDate='2026-12-02';db.updatedOn='2026-12-02';
fs.writeFileSync(file,'globalThis.TARGET_ATLAS_DATA='+JSON.stringify(db)+';\n');
const pageFile=path.join(root,'targets/il13/index.html');
const description=t.summary.replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
fs.writeFileSync(pageFile,fs.readFileSync(pageFile,'utf8').replace(/(<meta name="description" content=")[^"]*/,'$1'+description).replace(/(<meta property="og:description" content=")[^"]*/,'$1'+description));
console.log(JSON.stringify({target:t.id,topics:t.biology.length,biologyChars:t.biology.reduce((n,b)=>n+b.text.length,0),introChars:t.biologyIntro.length},null,2));
