// Three authored profiles using the same reading and resource schema as the
// November additions. Each source describes its actual scope; no inferred SKUs.
const date='2026-12-01';
const {source,product,method,link,drug,map}=require('./new-targets-20261120.cjs');
const topic=(title,shortTitle,text,background,boundary,...refs)=>({title,shortTitle,text,background,boundary,refs});
const drafts=[];

drafts.push({
 id:'cxcr4',name:'CXCR4',symbol:'CXCR4',english:'C-X-C chemokine receptor type 4',subtitle:'CXC 趋化因子受体 4 · 细胞迁移与骨髓滞留',type:'GPCR',category:'GPCR与配体通路',domains:['免疫炎症','罕见病','肿瘤'],actions:['拮抗','阻断'],modalities:['小分子'],color:'teal',
 tasks:['结合与识别','功能活性','信号与调控','内吞与运输','选择性与变异','生理与转化'],
 aliases:['CD184','SDF-1','CXCL12','WHIM','plerixafor','AMD3100','mavorixafor','Xolremdi','Mozobil'],
 summary:'识别 CXCL12 的趋化因子受体，将局部配体环境连接到细胞信号、迁移与骨髓滞留。',
 scope:'从配体识别、Gi 信号和受体运输，到趋化迁移、造血细胞动员及 WHIM 变异。',
 takeaway:'结合、Gi 信号、β-arrestin 与迁移属于不同事件；先定位作用层面，再判断是否改变细胞滞留。',
 identity:[['分子实体','CXCR4（CD184）；主要趋化因子配体 CXCL12／SDF-1'],['类别','七跨膜趋化因子 GPCR'],['近端机制','配体识别 → Gi 相关信号；β-arrestin 与受体运输并行调节'],['相关模型','人受体重组细胞；白细胞、造血细胞及梯度迁移模型']],
 biologyIntro:'CXCR4 是识别趋化因子 CXCL12（SDF-1）的七跨膜受体，参与造血细胞定位、免疫细胞迁移和组织内的细胞保留。配体结合可启动 Gi 相关信号，并通过受体磷酸化、β-arrestin 募集及内化调节响应的强度与持续时间。CXCL12 也可被 ACKR3 识别和清除，因此局部配体梯度与受体表面量共同影响迁移。WHIM 综合征中的部分 CXCR4 功能增强变异会改变信号终止与细胞滞留。研究中应分开验证结合、近端信号、运输及梯度迁移，不能用报告细胞的抑制率直接推断骨髓动员或肿瘤治疗作用。',
 distinction:'CXCR4 与 ACKR3 共享 CXCL12，但信号和配体清除方式不同；抑制 β-arrestin 报告不等于已证明抑制趋化。',
 topics:[
 topic('受体身份：CXCL12 如何识别 CXCR4','识别与身份','CXCR4 的膜外区域和跨膜口袋共同参与配体识别。结构与突变研究说明，受体结合和启动信号可涉及不同接触区域。因此，一个候选物能竞争配体，并不自动说明其改变全部下游反应；标签、突变和受体构建也须与研究问题匹配。','受体结构及配体接触研究提供分子层面的原始依据。','晶体构建和孤立片段的结果不能独立替代活细胞功能。','structure','recognition'),
 topic('Gi 信号：cAMP 与钙响应各代表什么','近端信号','CXCR4 可通过 Gi 相关通路降低受刺激的 cAMP 水平，并在合适细胞中引起钙响应。两种终点的放大与时间尺度不同；若模型经过信号改造，钙信号也不等同于天然细胞中的完整偶联。研究应先确认宿主背景，再比较浓度反应和选择性对照。','人 CXCR4 的 cAMP 产品数据与多读数原始研究提供互补入口。','报告或检测体系被直接干扰时，也会出现表观受体抑制。','camp','bias'),
 topic('β-arrestin 与内化：响应如何被调整','信号与运输','受体活化后，β-arrestin 募集与内化参与响应调整。募集、内化和后续再循环各有独立的检测事件。Tango 用转录放大记录募集相关事件，不能将其终点直接解释为实时内化比例；需结合表面受体、成像及时间过程确认运输。','多终点筛选研究比较 β-arrestin、内化与其他信号。','转录报告还依赖蛋白表达、细胞活性及报告酶状态。','bias','tango'),
 topic('趋化梯度：运动能力与方向感不同','梯度与迁移','趋化实验的核心是细胞对空间梯度的定向响应。均匀配体刺激产生的钙峰或 cAMP 变化并不能证明定向迁移。设置上下室配体分布、无梯度和活性对照，有助于区分趋化、一般运动改变及细胞损伤造成的迁移下降。','CXCR4 多读数研究把趋化与近端信号分开测量。','单一终点迁移数还会受到黏附、起始细胞数及培养时间影响。','bias','whim'),
 topic('骨髓保留：拮抗为何能促进细胞动员','骨髓与动员','CXCL12–CXCR4 参与造血细胞在骨髓中的保留。CXCR4 拮抗可改变这一平衡；plerixafor 的美国标签收录其联合 filgrastim 的造血干细胞动员用途。外周血细胞数、CD34 阳性细胞和采集结果属于整体终点，应与体外受体拮抗分别评价。','Mozobil 标签提供特定患者、联合用药和动员场景的监管依据。','这一用途不能推广为所有造血障碍或肿瘤的有效治疗。','mobilization'),
 topic('WHIM 变异：强响应可能来自终止异常','功能增强变异','WHIM 相关的 CXCR4 变异可使响应增强或终止受损。原始研究中，部分变异即使表面量较低，仍产生更强的配体响应。这提示比较野生型与变异体时，应同时控制受体表面量、刺激时序与恢复，而非只看一次峰值。','患者细胞及重组变异体研究检验了钙响应和迁移。','不同位点不一定具有相同的运输异常或抑制剂敏感性。','whim'),
 topic('ACKR3：共享配体带来的环境调节','共享配体','ACKR3（旧称 CXCR7）能够摄取 CXCL12 并影响其可用量，这与典型 CXCR4 的 Gi 信号不同。共表达或组织模型中的药理变化，可能涉及配体清除和局部梯度。评价 CXCR4 候选物时，应核对 ACKR3 背景，必要时分别建立选择性和配体消耗对照。','原始清除研究直接检验了 ACKR3 对 CXCL12 的摄取与降解。','不能由共享配体推断两种受体具有相同的信号或拮抗谱。','scavenger'),
 topic('药物情境：动员与 WHIM 的终点不同','干预情境','Mavorixafor 在美国获批用于特定 WHIM 患者，以增加循环成熟中性粒细胞和淋巴细胞；plerixafor 的动员用途则有不同的患者和联合用药条件。两者共同说明受体可被药理干预，但不意味着同样的暴露、细胞构成和临床终点可相互替代。','FDA 与药品标签分别给出两种药物的获批用途。','本页列出作用机制与适用范围，不提供用药方案。','whimlabel','mobilization'),
 topic('证据衔接：从受体到细胞定位','评价衔接','先确认受体识别和近端信号，再用 β-arrestin、表面受体与梯度迁移定位差异，最后结合造血或疾病相关细胞。若不同读数排序不一致，应检查受体储备、报告放大和处理时序；这些差异本身不能单独确证偏向性药理。','多终点研究及实际产品模型支持分层评价。','方法组合是研究设计建议，需建立同批次对照和项目验收条件。','bias','camp','tango')],
 sources:[
 source('structure','CXCR4 与小分子、环肽拮抗剂的结构','原始研究 · Science','https://pubmed.ncbi.nlm.nih.gov/20929726/','分子身份、跨膜口袋与结构构建边界'),
 source('recognition','CXCL12 与 CXCR4 识别界面的结构研究','原始研究 · JBC','https://pubmed.ncbi.nlm.nih.gov/19837984/','受体膜外接触与启动信号的分层'),
 source('bias','CXCR4 拮抗剂的多读数筛选策略','原始研究 · Journal of Biomolecular Screening','https://journals.sagepub.com/doi/10.1177/1087057114526283','钙、β-arrestin、内化及迁移的独立评价'),
 source('whim','WHIM 相关 CXCR4 羧基端变异的功能研究','原始研究 · Blood','https://pmc.ncbi.nlm.nih.gov/articles/PMC3390956/','患者及重组细胞、表面量与功能增强'),
 source('scavenger','CXCR7／ACKR3 对 CXCL12 和 CXCL11 的清除','原始研究 · PLOS ONE','https://pubmed.ncbi.nlm.nih.gov/20161793/','共享配体、内化及降解；不等同典型 Gi 信号'),
 source('mobilization','Mozobil（plerixafor）美国标签','DailyMed','https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=0ed08d2b-5051-46b2-aa37-1d6275bf9003','联合 filgrastim、非霍奇金淋巴瘤或多发性骨髓瘤的自体移植动员用途'),
 source('whimlabel','FDA：Xolremdi 的 WHIM 获批用途','FDA','https://www.fda.gov/drugs/news-events-human-drugs/fda-approves-first-drug-whim-syndrome-rare-disorder-can-lead-recurrent-life-threatening-infections','12 岁及以上 WHIM 患者；循环成熟中性粒细胞和淋巴细胞'),
 source('tango','Tango CXCR4-bla U2OS 手册 · K1779','Thermo Fisher Scientific','https://documents.thermofisher.com/TFS-Assets/LSG/manuals/Tango_CXCR4_bla_U2OS_cells.pdf','MAN0002972 Rev.2.0，pp.1–2；人受体、U2OS、募集相关转录报告'),
 source('camp','人 CXCR4 分裂停滞细胞 · DC1004-1','Multispan','https://multispaninc.com/resources/cxcr4-receptor-dc1004-1/','人全长受体、N-FLAG、HEK293T；cAMP；解冻后短期使用')],
 products:[
 product('tango','Thermo Fisher Scientific','Tango CXCR4-bla U2OS Cell-Based Assay','K1779','稳定报告细胞','人 U2OS；人 CXCR4–TEV–转录因子构建与 β-arrestin 融合体系','β-arrestin 相关转录放大；β-lactamase 荧光读数','激动／拮抗和募集相关信号研究','不是实时受体内化或 Gi 测定；需底物、培养试剂及报告干扰对照，具体交付与许可向厂商确认。','tango'),
 product('camp','Multispan','Human CXCR4 Multiscreen Division-Arrested Cell Line','DC1004-1','分裂停滞功能细胞','人 HEK293T；人全长 CXCR4；N 端 FLAG','配体抑制 forskolin 刺激的 cAMP；TR-FRET','Gi 相关 cAMP 功能评价','官方资料注明解冻后稳定 1–2 天，不应当作可连续扩增稳定系；需匹配 cAMP 试剂与活性对照。','camp')],
 methods:[
 method('identity','活细胞识别与表面受体','识别','候选物是否识别正确的膜受体？','核对构建和标签，以非通透流式、宿主对照及配体竞争确认表面识别。','表面量、竞争结合、细胞状态','建立受体与候选物识别基础','标签结合或受体量降低可改变表观竞争。',['structure','recognition','camp'],[link('camp','提供人全长 CXCR4 模型；结合需专项建立','抗体／标记配体、宿主与标签对照')]),
 method('gi','Gi 相关 cAMP 功能','cAMP','是否阻断 CXCL12 的近端功能？','在 forskolin 刺激背景加入配体与候选物，并以细胞活性和非目标 Gi 受体作对照。','cAMP、浓度反应与最大效应','评价受体相关激动或拮抗','低 cAMP 也受宿主及检测体系影响。',['camp','bias'],[link('camp','测量配体引起的 cAMP 下降及其抑制','cAMP 试剂、forskolin、CXCL12 与参考拮抗剂','direct')]),
 method('arrestin','β-arrestin 相关报告与正交验证','募集','是否影响募集相关事件？','以 Tango 报告测浓度反应，加入报告酶、细胞活性及其他受体对照，与 cAMP 平行解释。','β-lactamase 报告、效力与效应幅度','区分募集相关与 Gi 读数','转录放大不能直接表示实时募集动力学。',['tango','bias'],[link('tango','提供受体募集相关转录报告','底物、细胞活性及非目标报告对照','direct')]),
 method('trafficking','内化、表面恢复与 WHIM 变异','运输','作用是否改变受体终止和恢复？','以表面标记和成像追踪内化／恢复，匹配野生型和变异体的初始表面量。','表面下降、胞内分布、恢复时间','解释运输和功能增强背景','Tango 报告不是内化直接读数。',['whim','bias'],[link('tango','可与运输结果配对的募集相关一端','直接内化模型、成像及表面量校准')]),
 method('migration','CXCL12 梯度迁移与选择性','迁移','近端抑制能否改变定向迁移？','使用内源表达合格细胞，配对上下室梯度、均匀配体、无配体及活性对照。','迁移数量、方向性、细胞存活','检验细胞定位相关功能','重组报告细胞并非已验证迁移模型。',['bias','whim','scavenger']),
 method('translation','原代细胞、动员与疾病情境','转化','是否在相关细胞群中保留作用？','比较供者、变异背景及细胞亚群，按动员或 WHIM 问题选择循环细胞和组织分布终点。','亚群响应、持续时间与细胞分布','衔接受体作用和整体终点','体外 IC50 不能直接换算临床动员量或疗效。',['mobilization','whimlabel','whim'])],
 drugs:[
 drug('plerixafor','普乐沙福','Plerixafor（AMD3100）','Mozobil','Sanofi／Genzyme','小分子','CXCR4','拮抗 CXCR4，干预 CXCL12 相关骨髓保留','已获批（所列用途）','美国 · 联合 filgrastim，用于非霍奇金淋巴瘤或多发性骨髓瘤自体移植前的造血干细胞动员','mobilization','动员用途具有明确的患者与联合用药背景；不是肿瘤细胞杀伤证据。'),
 drug('mavorixafor','Mavorixafor','Mavorixafor','Xolremdi','X4 Pharmaceuticals','小分子','CXCR4','拮抗 CXCR4，增加特定 WHIM 患者的循环成熟白细胞','已获批（所列用途）','美国 · 12 岁及以上 WHIM 患者，增加循环成熟中性粒细胞及淋巴细胞','whimlabel','与干细胞动员的评价终点不同；不由体外报告推算临床获益。')],
 mechanism:map('CXCR4：从配体识别到细胞定位','近端信号与受体运输并行影响梯度响应。',['局部 CXCL12／SDF-1','浓度、梯度与清除共同决定暴露'],[['受体与信号',[['CXCR4 识别 → Gi 相关响应','cAMP 及钙响应需核对模型'],['细胞迁移与局部保留','定向运动需空间梯度验证']]],['运输与变异主题',[['β-arrestin／内化／恢复','募集和运输分别检测'],['WHIM 功能增强变异','表面量与响应终止共同评价']],true],['环境与转化主题',[['ACKR3 配体清除','共享配体但机制不同'],['骨髓动员与循环细胞','按患者及用途理解药理']],true]],'同一受体的不同读数需正交衔接，不能以报告抑制代替迁移。','并列主题不表示所有细胞都具备相同通路；概念示意不表达结构或定量关系。',['bias','whim','scavenger','mobilization'])
});

drafts.push({
 id:'p2x3',name:'P2X3',symbol:'P2RX3',english:'P2X purinoceptor 3',subtitle:'ATP 门控嘌呤受体 · 感觉传入与慢性咳嗽',type:'离子通道',category:'离子通道',domains:['呼吸','神经系统'],actions:['拮抗','抑制'],modalities:['小分子'],color:'blue',
 tasks:['功能活性','信号与调控','选择性与变异','生理与转化'],
 aliases:['P2RX3','P2X2/3','嘌呤受体3','gefapixant','AF-219','Lyfnua'],
 summary:'将胞外 ATP 转化为感觉神经兴奋的配体门控通道，需区分 P2X3 与 P2X2/3。',
 scope:'从 ATP 门控、电流和快速脱敏，到亚型选择性、感觉神经功能及慢性咳嗽。',
 takeaway:'先区分 P2X3 同源通道与 P2X2/3 异源通道；快速脱敏和加样时序会直接影响抑制效力。',
 identity:[['分子实体','P2RX3 编码 P2X3 亚基；可形成同源或参与 P2X2/3 异源通道'],['类别','ATP 门控、阳离子通透的离子通道'],['近端机制','胞外 ATP → 通道开放 → 阳离子电流与膜去极化'],['相关模型','重组 P2X3／P2X2/3 细胞；感觉神经元及气道相关功能模型']],
 biologyIntro:'P2X3 是由 P2RX3 编码的 ATP 门控离子通道亚基，在感觉传入中将胞外核苷酸信号转化为阳离子电流和膜兴奋。它可以形成同源三聚体，也可与 P2X2 形成异源通道；两类通道的脱敏、恢复和药理敏感性不同。P2X3 同源通道快速脱敏，因此加样速度、刺激间隔及既往 ATP 暴露会影响测得的反应。气道刺激相关 ATP 信号与慢性咳嗽研究相连，而 P2X2/3 相关味觉传递也是选择性研究的重要背景。评价应分别验证目标电流、脱敏状态、家族选择性和感觉神经功能，不能用单次钙峰直接替代临床止咳效果。',
 distinction:'P2X 是 ATP 门控离子通道，P2Y 是 GPCR；P2X3 同源通道也不能与 P2X2/3 异源通道互换。',
 topics:[
 topic('亚基与通道：P2RX3 不等于全部构型','身份与组装','P2RX3 编码的亚基可组成 P2X3 同源通道，也可参与 P2X2/3 异源通道。共同含有 P2X3 不表示构型和药理相同。细胞标签、构建比例和通道验证应分别核对；仅证实 P2RX3 RNA 阳性，不能说明表面已形成足量功能通道。','人 P2X3 结构与人 P2X2/3 产品提供不同构型的依据。','共表达模型的功能构型仍需电生理和药理验收。','structure','heterocells'),
 topic('ATP 门控：电流是最直接的功能事件','配体门控','胞外 ATP 结合引起通道构象改变，使阳离子通过并影响膜电位。膜片钳电流能直接记录通道开放，钙相关光学信号则受离子组成、指示体系和其他内源通路影响。因此光学筛选阳性后，应通过目标电流和阴性宿主确认作用层面。','结构研究解析了静息、开放及脱敏状态。','胞外 ATP 还可作用于其他嘌呤受体，不能默认所有信号来自 P2X3。','structure','cells'),
 topic('快速脱敏：刺激历史改变结果','脱敏与恢复','P2X3 的快速脱敏使持续有配体时电流也可能下降，重复刺激又依赖恢复程度。低水平既往激动剂暴露可改变可用通道。因此比较候选物时，要统一加样速度、预处理、洗脱和刺激间隔，避免把自然脱敏造成的反应减弱当作药物抑制。','激动剂使用依赖性研究直接检验脱敏与恢复。','恢复条件随配体和构建变化；不能跨平台照搬时间参数。','desensitization'),
 topic('P2X2/3：同一亚基的另一种功能背景','异源通道','P2X2 与 P2X3 共组装会改变电流时间过程及拮抗剂敏感性。选择性研究应在配置明确的两个模型中采用匹配的刺激和检测原则，而非只把两个不同平台的 IC50 相除。P2X2/3 的光蛋白钙报告也不代表直接电流测量。','官方 P2X 细胞资料分别列出同源与异源模型。','同源、异源和混合表达细胞需分别确认实际构型。','cells','heterocells','structure'),
 topic('感觉传入：ATP 与组织刺激的连接','感觉功能','感觉相关细胞可将局部 ATP 暴露转化为神经兴奋，气道相关传入是止咳研究的重要背景。重组细胞适合定位通道作用，但感觉神经元同时表达多类受体和通道。研究神经功能时，需要目标阻断或遗传对照，区分 P2X3 贡献和一般兴奋性下降。','Lyfnua 药理资料与人感觉神经表达研究给出应用背景。','发育期感觉神经表达不等于成人各组织的定量分布。','label','human'),
 topic('咳嗽研究：通道作用与患者终点','气道与咳嗽','AF-219 的早期随机研究及 gefapixant 的监管资料把 P2X3 含有通道的抑制与慢性咳嗽联系起来。临床咳嗽频率、主观症状和体外电流是不同终点；患者病因、基线和随访时间影响结果。体外高效抑制不能直接推断个体止咳获益。','原始随机研究与欧盟获批资料分别提供临床背景。','所列用途是成人难治性或不明原因慢性咳嗽，不覆盖全部咳嗽类型。','cough','label'),
 topic('味觉传递：选择性窗口为何重要','味觉与选择性','P2X2 和 P2X3 参与味蕾到感觉神经的 ATP 信号。动物遗传研究与临床味觉相关反应提示，研究 P2X3 候选物时应单独考察 P2X2/3。亚型间抑制差异是药理窗口的一部分，不能仅凭重组选择性比值保证临床不会出现味觉改变。','味觉原始研究及药品标签提供不同层面的证据。','动物双敲除结果与单一药物的临床副作用不能一一对应。','taste','label'),
 topic('物种与平台：相同名称不保证可比','模型与转化','重组构建的物种、宿主、表面量和刺激历史都可能改变响应。B’SYS 的公开规格表列出 CHO P2X3，但未在表中明确受体种属，不能据宿主或其他产品推定为人源。人 P2X2/3 光学产品也不能用来替代缺失的人 P2X3 同源模型。','原始规格与产品页分别记录实际公开配置。','未公开的受体序列、种属及固定货号需向厂商确认。','cells','heterocells'),
 topic('证据衔接：从电流到神经与咳嗽','评价衔接','先完成目标电流和刺激重复性验收，再考察浓度反应、恢复和 P2X2/3 选择性。随后用感觉神经元验证兴奋变化，并以与研究用途匹配的咳嗽终点衔接。钙信号与电流不一致时，先检查时间分辨率、脱敏及宿主内源受体，再解释候选物差异。','结构、脱敏及临床研究提供互补的证据层次。','方法组合是建议，需要针对具体细胞与候选物验证。','structure','desensitization','cough')],
 sources:[
 source('structure','人 P2X3 的门控周期与拮抗结构','原始研究 · Nature','https://pubmed.ncbi.nlm.nih.gov/27626375/','同源三聚体、静息／开放／脱敏状态与构建边界'),
 source('desensitization','P2X3 对低浓度激动剂的使用依赖性抑制','原始研究 · Journal of Neuroscience','https://pmc.ncbi.nlm.nih.gov/articles/PMC6725291/','激动剂历史、脱敏与恢复；非药物抑制的替代解释'),
 source('taste','ATP 从味蕾到味觉神经的传递','原始研究 · Science','https://pubmed.ncbi.nlm.nih.gov/16322458/','P2X2／P2X3 双敲除与味觉信号'),
 source('human','人发育期背根神经节 P2X3 表达','原始研究','https://pubmed.ncbi.nlm.nih.gov/22052556/','人感觉神经表达；限定为原文发育期样本'),
 source('cough','AF-219 在难治性慢性咳嗽中的随机 2 期研究','原始研究 · Lancet','https://pubmed.ncbi.nlm.nih.gov/25467586/','早期临床研究设计、咳嗽频率及结果边界'),
 source('approval','Lyfnua 的欧盟授权与用途','EMA','https://www.ema.europa.eu/en/medicines/human/EPAR/lyfnua','欧盟成人难治性或不明原因慢性咳嗽授权'),
 source('label','Lyfnua 产品信息 · gefapixant','EMA','https://www.ema.europa.eu/en/documents/product-information/lyfnua-epar-product-information_en.pdf','SmPC §4.1、4.8、5.1；ATP 门控、P2X2/3 活性与味觉相关反应'),
 source('cells','P2X Cell Lines 规格书 · CHO P2X3／P2X2/3','B’SYS','https://bsys.ch/media/p2x_cell_lines.pdf','pp.3–8：宿主、选择抗生素、电生理与荧光平台；表中未明确受体种属'),
 source('heterocells','PhotoScreen 人 P2RX2/P2RX3 CHO-K1 · AX-014-PCL','Revvity','https://www.revvity.com/product/photoscreen-p2rx2-p2rx3-cell-line-ax-014-pcl','人 P2X2/3、CHO-K1、光蛋白钙发光；网站通用分类不作为受体类型依据')],
 products:[
 product('homocells','B’SYS','CHO P2X3 Cell Line','公开规格未列固定货号；向厂商确认','稳定通道细胞','CHO；P2X3；Hygromycin 选择；受体种属及序列待确认','膜片钳电流；荧光钙检测需匹配平台','P2X3 同源通道的门控与抑制评价','公开规格包含电生理验证，但物种及交付构建需确认；P2X3 的快速脱敏需要专门加样与恢复验收。','cells'),
 product('heterocells','Revvity','PhotoScreen Human P2RX2/P2RX3 CHO-K1 Cell Line','AX-014-PCL','稳定通道报告细胞','CHO-K1；人 P2X2／P2X3 与光蛋白','钙相关发光','P2X2/3 异源通道反应与选择性比较','不是 P2X3 同源通道；钙发光不等于直接电流，需配套光蛋白检测和宿主对照。','heterocells')],
 methods:[
 method('current','目标电流与构型验收','电流','模型是否产生目标通道电流？','快速给药膜片钳确认峰值、时间过程及参考药理；设置宿主和无刺激对照。','峰值电流、脱敏、恢复及电流密度','验收功能与模型身份','蛋白表达不能替代电流与构型验收。',['structure','cells'],[link('homocells','提供 P2X3 表达模型和电生理资料入口','受体物种／序列确认、快速给药与膜片钳平台','direct')]),
 method('inhibition','拮抗效力、时间与可逆性','抑制','候选物能否抑制已验收的目标电流？','固定激动剂水平、预处理和刺激间隔，比较浓度反应、起效及洗脱恢复。','IC50、最大抑制、恢复时间','评价通道抑制作用','配体脱敏、慢性损伤和不完整恢复可造成假抑制。',['desensitization','cells'],[link('homocells','开展 P2X3 电流抑制测定','参考拮抗剂、平台条件和刺激重复性验收','direct')]),
 method('selectivity','P2X3 与 P2X2/3 选择性','亚型','对同源和异源通道的作用是否不同？','两类配置明确的模型采用匹配的配体水平和时间原则，并补充正交电流验证。','亚型浓度反应与效力窗口','界定异源通道覆盖及选择性','跨物种和不同读数的比值不能直接作为固有选择性。',['cells','heterocells','label'],[link('homocells','提供同源通道一侧','物种确认、异源通道和匹配刺激条件'),link('heterocells','提供人异源通道钙发光一侧','人 P2X3 同源模型、光学干扰与电流验证')]),
 method('desensitization','脱敏、恢复与加样历史','门控','反应变化是药物作用还是通道可用量变化？','改变重复刺激间隔、洗脱和预暴露；以无药重复刺激测定模型自身衰减。','脱敏速率、恢复与刺激序列','识别状态依赖和方法混杂','光学终点可能漏掉快速电流变化。',['structure','desensitization'],[link('homocells','记录快速电流及恢复','快速换液、时间分辨率与无药刺激序列','direct')]),
 method('neuron','感觉神经元兴奋与选择性','神经','重组通道抑制能否衔接神经功能？','在来源明确的感觉神经元记录电流和放电，用参考阻断／遗传对照与一般兴奋刺激区分贡献。','ATP 响应、动作电位、细胞活性','建立感觉功能证据','神经元的混合受体和成熟度需单独解释。',['human','structure','label']),
 method('translation','气道功能、咳嗽与味觉窗口','转化','作用是否适配预期组织和用途？','按物种与研究用途选择感觉传入、咳嗽或味觉相关终点，同时考虑暴露与 P2X2/3 覆盖。','神经及咳嗽终点、暴露、味觉相关反应','衔接功能与用途边界','重组选择性不能保证临床疗效或无味觉反应。',['cough','taste','label'])],
 drugs:[drug('gefapixant','Gefapixant','Gefapixant（AF-219）','Lyfnua','Merck／MSD','小分子','P2X3；也作用于 P2X2/3','拮抗 ATP 门控的 P2X3 含有通道，减弱相关感觉传入','已获批（所列地区）','欧盟 · 成人难治性或不明原因慢性咳嗽','approval','P2X2/3 活性及味觉反应见产品信息；不将欧盟授权推定为其他地区授权。')],
 mechanism:map('P2X3：ATP 门控与感觉传入','同源及异源通道并列，门控状态影响每一步功能解释。',['胞外 ATP','局部释放、清除与既往刺激决定暴露'],[['目标通道与功能',[['P2X3 同源通道开放','阳离子电流；快速脱敏与恢复'],['膜去极化与感觉兴奋','神经功能须在相关细胞中确认']]],['亚型与门控主题',[['P2X2/3 异源通道','构型和药理需独立评价'],['刺激历史与可用通道','固定加样及恢复条件']],true],['组织与转化主题',[['气道传入与慢性咳嗽','用途及病因需匹配'],['味觉相关 ATP 传递','选择性窗口与暴露共同考虑']],true]],'先确认通道与时间过程，再衔接神经功能和适当的组织终点。','示意不表示所有感觉反应由 P2X3 单独介导，也不表达原子结构或定量构型。',['structure','desensitization','taste','label'])
});

drafts.push({
 id:'nlrp3',name:'NLRP3',symbol:'NLRP3',english:'NLR family pyrin domain containing 3',subtitle:'NLRP3 炎症小体 · 组装、细胞因子成熟与焦亡',type:'胞内信号蛋白',category:'胞内酶与信号蛋白',domains:['免疫炎症'],actions:['抑制'],modalities:['小分子'],color:'orange',
 tasks:['功能活性','信号与调控','免疫细胞效应','选择性与变异','生理与转化'],
 aliases:['NALP3','cryopyrin','炎症小体','MCC950','CRID3','dapansutrile','OLT1177','CAPS'],
 summary:'胞内炎症小体感知与组装节点，将细胞应激连接到 caspase-1、IL-1β／IL-18 和焦亡。',
 scope:'区分预激、活化与复合物组装，结合细胞因子、caspase-1 和细胞死亡建立因果证据。',
 takeaway:'IL-1β 降低不等于直接抑制 NLRP3；需区分预激、组装、下游加工和非特异细胞损伤。',
 identity:[['分子实体','NLRP3；含 PYD、NACHT 和 LRR 区域的胞内蛋白'],['类别','先天免疫炎症小体感知及组装节点'],['主要事件','NLRP3／ASC → caspase-1 → 细胞因子成熟与 GSDMD 相关效应'],['相关模型','THP-1、原代单核／巨噬细胞；敲除、回补及多终点模型']],
 biologyIntro:'NLRP3 是胞内感知与组装蛋白，可在适当的预激和活化条件下形成炎症小体。经典实验中，预激提高 NLRP3 和炎症底物的可用性，后续应激则促进复合物组装，经 ASC 招募并激活 caspase-1，使 IL-1β、IL-18 成熟，并通过 GSDMD 相关膜孔与焦亡改变释放。不同刺激、细胞和物种对这些步骤的依赖并不完全相同，非经典炎性 caspase 也可造成相似的死亡终点。研究应并行观察组装、酶活、细胞因子及细胞状态，用遗传与正交对照确认作用层面，不能仅凭 IL-1β 或 LDH 下降认定直接抑制 NLRP3。',
 distinction:'NLRP3 抑制、caspase-1 抑制和 IL-1 受体阻断作用于不同层面；ASC 斑点、IL-1β 与死亡也不是互相替代的读数。',
 topics:[
 topic('蛋白与复合物：感知节点不是全部机器','身份与组装','NLRP3 含有参与相互作用和核苷酸相关构象调节的结构域。炎症小体通常还涉及适配蛋白 ASC 和效应酶 caspase-1。检测 NLRP3 表达、观察 ASC 斑点及记录酶活属于不同层级；只有其中一个阳性不能说明完整复合物已形成并产生全部下游作用。','抑制剂机制与 ASC 报告资料分别提供蛋白和复合物层面的依据。','孤立蛋白活性或报告斑点不能独立代替完整细胞因果证据。','binding','asc'),
 topic('预激：表达和底物先准备好','预激阶段','经典巨噬细胞实验常以 TLR 等刺激完成预激，增加 NLRP3 和 pro-IL-1β 等可用量并调整反应状态。若候选物在预激之前加入，IL-1β 下降可能来自转录或整体炎症抑制。应比较加药时序，并检测表达和预激相关终点，定位其作用阶段。','NF-κB 相关原始研究证明 NLRP3 表达是一个调控关口。','两信号框架是常用模型，不意味着所有人单核细胞或刺激均严格相同。','priming'),
 topic('活化刺激：不同输入如何进入组装','应激与活化','多种细胞应激可促进 NLRP3 活化，许多经典模型涉及钾外流。NEK7 在原始小鼠相关模型中连接钾外流与 NLRP3 组装，但其作用不能脱离细胞和物种理解。比较不同刺激有助于判断候选物作用于共同组装阶段，还是某个刺激上游的专属过程。','NEK7 原始研究检验钾外流下游的组装作用。','不能把一种刺激或小鼠模型中的依赖视为全部人源模型的固定规则。','nek7','ko'),
 topic('ASC 斑点：可见组装仍需辨别来源','ASC 与组装','ASC 聚集形成斑点是常用组装相关终点。ASC 同时参与其他炎症小体，因此斑点减少需要结合 NLRP3 缺失、回补及其他感知器刺激来解释。报告融合蛋白表达、成像阈值和细胞数量也会改变斑点计数，宜同时记录这些条件。','THP1-ASC-GFP 资料明确其监测 ASC 依赖炎症小体的用途。','ASC 斑点不是 NLRP3 专一读数，也不直接给出细胞因子成熟量。','asc','ko'),
 topic('Caspase-1：酶活与细胞因子成熟','加工与释放','复合物相关 caspase-1 活化连接组装和 IL-1β／IL-18 成熟。底物酶活、切割片段和上清细胞因子分别反映不同事件。药物若直接抑制 caspase-1 或干扰发光，也会降低酶活终点；应增加酶／报告反筛，并确认细胞内前体和成熟形式。','caspase-1 官方手册与炎性 caspase 原始研究支持分层读数。','总量 ELISA 是否识别前体与成熟体应按具体抗体配置核对。','caspase','gasdermin'),
 topic('GSDMD 与焦亡：死亡需要单独解释','焦亡与膜孔','炎性 caspase 对 GSDMD 的切割可释放成孔片段，连接膜通透性、细胞因子释放与焦亡。LDH 或膜完整性变化也可来自其他损伤。应配对 GSDMD 切割、动态成像及活性对照，避免把全部细胞死亡或释放都归于 NLRP3。','GSDMD 原始研究检验炎性 caspase 切割和焦亡因果。','细胞因子释放与终末裂解并非在所有时点严格同步。','gasdermin','ko'),
 topic('非经典路径：敲除后死亡为何仍存在','路径与选择性','人 caspase-4／5 等非经典路径可通过 GSDMD 造成焦亡，并与 NLRP3 相关细胞因子成熟发生联系。InvivoGen 的 NLRP3 缺失模型资料显示，特定非经典刺激下死亡可以保留。因此 NLRP3 敲除后仍有死亡并不自动否定模型，也不能把总死亡抑制当作目标特异性。','人 NLRP3 缺失细胞资料区分细胞因子成熟与非经典死亡。','跨物种炎性 caspase 名称和依赖需分别核对。','ko','gasdermin'),
 topic('药理与疾病：研究工具与临床证据','抑制与疾病','MCC950 是定位 NLRP3 药理作用的常用研究工具，机制研究支持其作用于核苷酸相关构象过程。Dapansutrile 已有痛风早期人体研究，并有后续试验记录。两者的证据层级和化学结构不同；不能由工具化合物的细胞结果推定临床项目已获批或具有相同效果。','MCC950 原始机制研究、dapansutrile 2a 期研究及注册入口分别列出。','开放、非对照早期研究不能代替随机对照获益结论；登记不代表结果。','inhibitor','binding','trial','registry'),
 topic('证据衔接：定位抑制发生在哪一步','评价衔接','用加药时序区分预激与活化，再配对 ASC 斑点、caspase-1、成熟细胞因子和死亡。通过缺失／回补、其他炎症小体及报告干扰对照检验选择性。只有通路表型一致仍不足以证明直接结合 NLRP3，直接靶向主张需要另外的结合或靶标占有证据。','遗传模型、原始抑制研究和酶活资料提供互补入口。','所列方法是实验设计建议；产品组件不等于已验证完整筛选方案。','ko','inhibitor','binding','caspase')],
 sources:[
 source('priming','NF-κB 相关预激通过 NLRP3 表达许可活化','原始研究 · Journal of Immunology','https://pubmed.ncbi.nlm.nih.gov/19570822/','经典模型中的预激、表达与活化分层'),
 source('nek7','NEK7 在钾外流下游介导 NLRP3 活化','原始研究 · Nature','https://pubmed.ncbi.nlm.nih.gov/26814970/','原文模型中的 NEK7、寡聚与组装；不外推全部物种'),
 source('gasdermin','炎性 caspase 切割 GSDMD 与焦亡','原始研究 · Nature','https://pubmed.ncbi.nlm.nih.gov/26375003/','炎性 caspase、GSDMD 切割与死亡的因果研究'),
 source('inhibitor','MCC950 的 NLRP3 抑制与选择性研究','原始研究 · Nature Medicine','https://pubmed.ncbi.nlm.nih.gov/25686105/','原始细胞及疾病模型；研究工具属性'),
 source('binding','MCC950 与 NLRP3 ATP 水解相关位点的机制','原始研究 · Nature Chemical Biology','https://www.nature.com/articles/s41589-019-0277-7','NACHT／Walker B 相关机制，不代替其他候选物直接靶向证据'),
 source('trial','Dapansutrile 用于痛风发作的开放 2a 期研究','原始研究 · Lancet Rheumatology','https://pmc.ncbi.nlm.nih.gov/articles/PMC7523621/','早期人体概念验证；非随机、非对照设计边界'),
 source('registry','Dapansutrile 痛风试验 · NCT05658575','ClinicalTrials.gov','https://clinicaltrials.gov/study/NCT05658575','后续注册试验入口；实时招募和结果以登记为准，不据登记推定获批'),
 source('ko','THP1-KO-NLRP3 产品与对照信息','InvivoGen','https://www.invivogen.com/thp1-ko-kd-nlrp3','人 THP-1 NLRP3 缺失、THP1-Null2 对照、经典与非经典刺激差异；页面与旧 TDS 货号形式不同'),
 source('asc','THP1-ASC-GFP 细胞 · thp-ascgfp','InvivoGen','https://www.invivogen.com/thp1-asc-gfp','人单核细胞、ASC::GFP；ASC 依赖炎症小体成像用途'),
 source('caspase','Caspase-Glo 1 Inflammasome Assay 手册 · TM456','Promega','https://www.promega.com/resources/protocols/technical-manuals/101/caspaseglo-1-inflammasome-assay/','G9951／G9952／G9953；裂解型 caspase-1 底物发光，不是 NLRP3 特异报告')],
 products:[
 product('ko','InvivoGen','THP1-KO-NLRP3 Cells','thp-konlrp3z（产品页；交付形式向厂商确认）','基因缺失细胞','人 THP-1；NLRP3 缺失；配对 THP1-Null2','遗传因果对照；需另配细胞因子或死亡检测','验证刺激及候选物对 NLRP3 的依赖','不是独立阳性报告模型；旧 TDS 使用 thp-konlrp3，当前页面含后缀，需确认实际形式及匹配亲本。','ko'),
 product('asc','InvivoGen','THP1-ASC-GFP Cells','thp-ascgfp','稳定报告细胞','人 THP-1；ASC::GFP 融合报告','荧光显微镜观察 ASC 斑点','炎症小体组装相关成像','ASC 参与多个炎症小体，不是 NLRP3 专一读数；需匹配缺失／回补和细胞数对照。','asc'),
 product('caspase','Promega','Caspase-Glo 1 Inflammasome Assay','G9951／G9952／G9953','底物酶活检测试剂','裂解型；Z-WEHD-aminoluciferin 底物及发光体系','caspase-1 相关底物酶活发光','炎症小体下游效应酶活性','不是目标结合或 NLRP3 特异检测；需报告／酶干扰反筛及正交切割读数，不能在同孔继续跟踪活细胞。','caspase')],
 methods:[
 method('priming','预激与活化加药时序','预激','候选物作用于表达准备还是后续活化？','分别在预激前、预激后及活化后处理，检测 NLRP3／pro-IL-1β 与细胞活性。','表达、前体、时序响应','定位通路阶段','通用炎症抑制与细胞损伤可降低所有下游信号。',['priming','inhibitor']),
 method('assembly','ASC 斑点与组装相关成像','组装','是否影响炎症小体的组装表型？','记录单细胞斑点、报告量和细胞数，配对 NLRP3 依赖刺激与其他 ASC 感知器刺激。','斑点比例、强度及时间过程','判断组装相关作用','单一 ASC 成像不能证明直接靶向 NLRP3。',['asc','ko'],[link('asc','提供 ASC 斑点荧光成像模型','激活刺激、图像分割及 NLRP3 因果对照','direct')]),
 method('caspase','Caspase-1 与细胞因子成熟','酶活','组装变化是否传递到效应加工？','平行测底物酶活、切割片段及成熟 IL-1β／IL-18；设置直接酶抑制和发光反筛。','酶活、成熟片段、上清细胞因子','连接组装与加工输出','发光下降可来自直接酶／报告干扰；细胞因子试剂须核对识别形式。',['caspase','gasdermin'],[link('caspase','测量裂解样本中的 caspase-1 相关酶活','合格细胞、酶／报告反筛、切割与细胞因子读数','direct')]),
 method('causality','NLRP3 缺失、回补与刺激选择性','因果','作用是否依赖 NLRP3 而非共享下游？','比较匹配亲本、缺失与回补模型，用多种 NLRP3 刺激及 AIM2／其他适当对照定位。','遗传依赖、刺激谱、酶活和细胞因子','建立靶点因果与路径选择性','缺失表型不等于候选物直接结合目标。',['ko','inhibitor','binding'],[link('ko','提供 NLRP3 缺失一侧','匹配亲本、回补、其他炎症小体与读数试剂'),link('caspase','提供跨模型的下游酶活比较','各模型表达校准和直接酶抑制对照')]),
 method('pyroptosis','GSDMD、膜通透与非经典路径','焦亡','死亡变化是否符合相应炎性路径？','配对 GSDMD 切割、膜通透／LDH 与活性，区分经典和人 caspase-4／5 相关刺激。','切割、死亡动力学、细胞因子','区分成熟、释放和终末损伤','总死亡不具 NLRP3 专一性，缺失后非经典死亡可能仍在。',['gasdermin','ko'],[link('ko','检验死亡与成熟对 NLRP3 的不同依赖','亲本、路径选择对照和 GSDMD／死亡检测')]),
 method('translation','原代细胞、供者与直接靶向证据','转化','作用能否跨越工程模型并定位目标？','在人原代细胞比较供者和相关刺激，结合适当结合／靶标占有方法及游离暴露评估。','供者响应、靶向证据与功能窗口','衔接细胞药理和研究用途','单一工程细胞或早期试验不能确证广泛临床获益。',['binding','trial','registry','nek7'])],
 drugs:[
 drug('mcc950','MCC950','MCC950（CRID3）','研究工具 · 无获批品牌','学术研究／多家研究试剂供应商','小分子','NLRP3','抑制 NLRP3 活化及炎症小体相关输出','研究工具','原始研究 · 细胞与动物机制研究','inhibitor','机制研究支持 NACHT 相关作用；工具结果不能外推其他化合物或临床获批。'),
 drug('dapansutrile','Dapansutrile','Dapansutrile（OLT1177）','在研 · 无获批品牌','Olatec Therapeutics','小分子','NLRP3 炎症小体','研究 NLRP3 相关炎症抑制及痛风发作的临床作用','临床研究（所列记录）','痛风 · 已发表 2a 期研究；后续试验见 NCT05658575','registry','注册记录不代表获批或已有随机对照结果；早期开放研究单独列为来源。')],
 mechanism:map('NLRP3：分层定位炎症小体作用','预激、组装、加工和死亡分别建立证据。',['适当预激与活化刺激','按细胞、物种和路径确认依赖'],[['经典相关输出',[['NLRP3／ASC → caspase-1','用遗传及正交读数确认组装和酶活'],['IL-1β／IL-18 成熟与释放','前体、成熟及释放分开检测']]],['膜孔与死亡主题',[['GSDMD 切割及膜孔','细胞因子释放与死亡可有时间差'],['焦亡／其他细胞损伤','LDH 不能单独定位靶点']],true],['选择性与转化主题',[['其他炎症小体／非经典路径','共享 ASC 或下游需排查'],['原代细胞与直接靶向','通路表型不等于直接结合']],true]],'IL-1β 降低必须放回预激、组装和下游加工的具体阶段解释。','并列主题不是所有刺激的固定串联；示意不表示结构、计量或实验数据。',['priming','nek7','gasdermin','ko','binding'])
});

// Keep the existing four-part page, nine-topic reading order, and method-linked
// resources contract. Dates and taxonomies are supplied by this authored batch.
function buildTarget(d){
 const ref=key=>`${d.id}-${key}-20261201`;
 const sources=d.sources.map(({key,...s})=>({...s,id:ref(key),checkedOn:date}));
 const productKind=p=>p.format.includes('酶活')?'生化酶活检测':p.format.includes('细胞')?'细胞功能检测':'平台/服务';
 const products=d.products.map(({key,ref:sourceKey,...p})=>({...p,id:`${d.id}-${key}`,ref:ref(sourceKey),relatedRefs:[],kind:productKind(p),origin:'官方技术资料',status:`来源核对 ${date}；供货与项目适配需确认`}));
 const assays=d.methods.map((m,i)=>({id:m.key,group:i<3?'core':'mechanism',title:m.title,tag:m.tag,question:m.question,model:m.model,readout:m.readout,decision:m.decision,limit:m.limit,evidence:'实验设计建议',refs:m.refs.map(ref),methodRefs:m.refs.map(ref),resourceLinks:m.links.map(({product:productKey,...l})=>{const p=products.find(p=>p.id===`${d.id}-${productKey}`);if(!p)throw Error(d.id+': missing '+productKey);return {...l,productId:p.id,limit:p.boundary};}),resourceGap:m.links.length?'':'尚未确认可覆盖本方法的现成产品配置；所列原始研究支持设计方向，模型与检测组件需另行适配。'}));
 const biology=d.topics.map((b,i)=>({id:`bio-topic-${i+1}`,title:b.title,shortTitle:b.shortTitle,text:b.text,refs:b.refs.map(ref)}));
 const biologyReading={groups:[{id:'foundation',level:'分子层面',title:'先认识靶点与作用基础',question:d.topics.slice(0,3).map(t=>t.shortTitle).join(' · '),topics:[0,1,2]},{id:'function',level:'细胞与调控',title:'再看功能如何产生与调整',question:d.topics.slice(3,6).map(t=>t.shortTitle).join(' · '),topics:[3,4,5]},{id:'context',level:'组织与研究情境',title:'连接整体作用与干预证据',question:d.topics.slice(6,9).map(t=>t.shortTitle).join(' · '),topics:[6,7,8]}],topics:d.topics.map(b=>({evidence:[['文献背景',b.background,b.refs.map(ref)],['解读边界',b.boundary]]}))};
 const biologyMap={...d.mechanism,refs:d.mechanism.refs.map(ref)};
 const drugs=d.drugs.map(({ref:sourceKey,context,...x})=>({...x,ref:ref(sourceKey),relatedTargets:[d.id]}));
 const target={id:d.id,name:d.name,subtitle:d.subtitle,symbol:d.symbol,english:d.english,type:d.type,domains:d.domains,actions:d.actions,modalities:d.modalities,tasks:d.tasks,color:d.color,aliases:d.aliases,summary:d.summary,scope:d.scope,takeaway:d.takeaway,identity:d.identity,biology,flow:d.mechanism.branches[0].nodes,distinction:d.distinction,assays,products,sources,drugLinks:d.drugs.map(x=>({drugId:x.id,ref:ref(x.ref),context:x.context})),
  gaps:'本页为代表性靶点与实验入口，不是完整药物或可采购产品目录。方法组合为研究设计建议；未找到已核实配置的方法明确保留缺口。未移植或生成实验曲线，产品性能范围以所链原始资料和实际项目验证为准。',
  assayPolicy:'按作用对象、主要功能和机制拓展分层评价。关联产品仅覆盖注明的事件或材料；“需配套验证”不表示已完成本靶点完整方法验证。',
  category:d.category,profileDate:date,researchTasks:d.methods.map(m=>m.title),resourceReview:{date,status:'逐项官方来源核对',note:'产品事实按所链资料记录；未推定未公开的货号、种属或活性。'},resourceKinds:[...new Set(products.map(p=>p.kind))],biologyIntro:d.biologyIntro,biologyBridge:d.takeaway,biologyMap,biologyExpanded:{date,sections:9},biologyReading,methodResourcePilot:{date,version:2},resourcesMode:'literature',inlineProductDetails:true};
 return {target,drugs};
}
module.exports={date,drafts,buildTarget};
