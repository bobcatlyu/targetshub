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


const defaultDocs={
  '93-0193C2':["人源 CCR4 β-arrestin 2 稳定细胞","CHO-K1 · 对照为 CCL22",["1.4","14.9",90,"CCL22","CHO-K1","384 孔板 · 5000 个细胞/孔"]],
  '93-0193E2':["人源 CCR4 β-arrestin 2 即用型","CHO-K1 · 对照为 Recombinant Human MDC (CCL22)",["1.5","7.8",90,"Recombinant Human MDC (CCL22)","CHO-K1","96 孔板 · 10000 个细胞/孔"]],
  '93-0225C2':["人源 CRHR1 β-arrestin 2 稳定细胞","CHO-K1 · 对照为 Sauvagine",["3.0","20.9",90,"Sauvagine","CHO-K1","384 孔板 · 5000 个细胞/孔"]],
  '93-0225E2':["人源 CRHR1 β-arrestin 2 即用型","CHO-K1 · 对照为 Sauvagine"],
  '93-0251C2':["人源 CRHR2 β-arrestin 2 稳定细胞","CHO-K1 · 对照为 Sauvagine",["3.2","56.6",90,"Sauvagine","CHO-K1","384 孔板 · 5000 个细胞/孔"]],
  '93-0251E2':["人源 CRHR2 β-arrestin 2 即用型","CHO-K1 · 对照为 Sauvagine"],
  '93-0363C2A':["GPR75 β-arrestin 2 稳定细胞","人源 GPR75-PK1 · CHO-K1"],
  '93-0363E2A':["GPR75 β-arrestin 2 即用型","人源 GPR75-PK1 · CHO-K1"],
  '93-0402C2':["人源 SSTR5 β-arrestin 2 稳定细胞","CHO-K1 · 对照为 Somatostatin 28",["10.9","7.8",90,"Somatostatin 28","CHO-K1","384 孔板 · 5000 个细胞/孔"]],
  '93-0402C3':["人源 SSTR5 β-arrestin 2 稳定细胞","U2OS · 对照为 Somatostatin 28",["105.0","3",90,"Somatostatin 28","U2OS","384 孔板 · 5000 个细胞/孔"]],
  '93-0402E3':["人源 SSTR5 β-arrestin 2 即用型","U2OS · 对照为 Somatostatin 28",["48.7","2.5",90,"Somatostatin 28","U2OS","96 孔板 · 10000 个细胞/孔"]],
  '93-0515C2':["小鼠 CCR4 β-arrestin 2 稳定细胞","CHO-K1 · 对照为 CCL22 (murine)",["2.0","41.1",90,"CCL22 (murine)","CHO-K1","384 孔板 · 5000 个细胞/孔"]],
  '93-0515E2':["小鼠 CCR4 β-arrestin 2 即用型","CHO-K1 · 对照为 Recombinant Murine MDC (CCL22)",["1.8","19.7",90,"Recombinant Murine MDC (CCL22)","CHO-K1","96 孔板 · 10000 个细胞/孔"]],
  '93-0726C3':["人源 CRHR1 活化内吞 稳定细胞","U2OS · 对照为 Sauvagine",["19.0","26.2",180,"Sauvagine","U2OS","384 孔板 · 5000 个细胞/孔"]],
  '93-0752C3':["人源 CRHR2 活化内吞 稳定细胞","U2OS · 对照为 Sauvagine",["47.1","6.1",180,"Sauvagine","U2OS","384 孔板 · 5000 个细胞/孔"]],
  '93-0845C3':["人源 CCR4 总内吞 稳定细胞","U2OS · 对照为 CCL22",["3.7","4.2",180,"CCL22","U2OS","384 孔板 · 5000 个细胞/孔"]],
  '93-0845E3':["人源 CCR4 总内吞 即用型","U2OS · 对照为 Recombinant Human MDC (CCL22)",["0.66","2.4",180,"Recombinant Human MDC (CCL22)","U2OS","96 孔板 · 10000 个细胞/孔"]],
  '95-0047C2':["人源 CRHR1 cAMP 稳定细胞","CHO-K1 · 对照为 Sauvagine",["0.56","5.5",30,"Sauvagine","CHO-K1","384 孔板 · 10000 个细胞/孔"]],
  '95-0047E2':["人源 CRHR1 cAMP 即用型","CHO-K1 · 对照为 Sauvagine",["0.06","7",30,"Sauvagine","CHO-K1","96 孔板 · 30000 个细胞/孔"]],
  '95-0048C2':["人源 CRHR2 cAMP 稳定细胞","CHO-K1 · 对照为 Sauvagine",["2.0","6.8",30,"Sauvagine","CHO-K1","384 孔板 · 10000 个细胞/孔"]],
  '95-0048E2':["人源 CRHR2 cAMP 即用型","CHO-K1 · 对照为 Sauvagine",["4.2","9.9",30,"Sauvagine","CHO-K1","96 孔板 · 30000 个细胞/孔"]],
  '95-0133C2':["人源 SSTR5 cAMP 稳定细胞","CHO-K1 · 对照为 Somatostatin 28",["0.26","10.5",30,"Somatostatin 28","CHO-K1","384 孔板 · 10000 个细胞/孔 · 15 μM Forskolin"]],
  'HTS009C':["CCR4 钙流稳定细胞","人源受体 · Chem-5 工程化钙流检测"],
  'HTS009RTA':["CCR4 钙流即用型细胞","人源受体 · Chem-5 工程化钙流检测"],
  'HTS023C':["CRHR1 钙流稳定细胞","人源受体 · Chem-1 工程化钙流检测"],
  'HTS023M':["CRHR1 膜制备物","人源受体 · 放射性配体结合"],
  'HTS023RTA':["CRHR1 钙流即用型细胞","人源受体 · Chem-1 工程化钙流检测"],
  'HTS024C':["CRHR2 钙流稳定细胞","人源受体 · Chem-1 工程化钙流检测"],
  'HTS024M':["CRHR2 膜制备物","人源受体 · 放射性配体结合"],
  'HTS024RTA':["CRHR2 钙流即用型细胞","人源受体 · Chem-1 工程化钙流检测"]
};

function draw(info){
  const box=(x,y,w,lines,accent=false)=>`<g transform="translate(${x},${y})"><rect width="${w}" height="74" rx="10" fill="${accent?'#e1f2ed':'#fbfaf6'}" stroke="${accent?'#6fa79d':'#d9d9d2'}"/><text x="${w/2}" y="30" font-size="16" font-weight="700" fill="#183d38">${lines[0]}</text><text x="${w/2}" y="54" font-size="13" fill="#485956">${lines[1]}</text></g>`;
  return `<svg viewBox="0 0 880 226" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${info.map}" text-anchor="middle">
<defs><marker id="branch" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#448076"/></marker></defs>
<g font-size="13" font-weight="600" fill="#52746e"><text x="120" y="20">${info.flow[0]}</text><text x="430" y="20">${info.flow[1]}</text><text x="748" y="20">${info.flow[2]}</text></g>
<g fill="none" stroke="#448076" stroke-width="2" marker-end="url(#branch)"><path d="M230 126 H257 V73 H300"/><path d="M257 126 V175 H300"/><path d="M560 73 H626"/><path d="M560 175 H626"/></g>
${box(10,89,220,info.flow[3],true)}${box(300,36,260,info.flow[4])}${box(300,138,260,info.flow[5])}${box(626,36,244,info.flow[6],true)}${box(626,138,244,info.flow[7],true)}</svg>`;
}

function crhr(q,m){
  q('候选分子更容易结合 CRHR1 还是 CRHR2？');
  m('evaluation-01','双亚型竞争结合','比较两种受体的配体结合','用同一种示踪肽分别测两种受体，比较候选分子置换示踪肽的能力。','人 CRHR1 与 CRHR2 膜制备物，采用两份原厂数据表共同使用的 ¹²⁵I-Sauvagine。','先测每个亚型的示踪剂亲和力，再做竞争结合。','过量未标记肽界定非特异结合，记录受体剪接形式。','特异结合量 · Ki · 亚型比值','同一竞争模型下，Ki 较小的亚型对分子亲和力较高。','未置换示踪肽仍可能通过别构位点调节受体，需要功能实验复核。',[7,10,13],[['HTS023M','CRHR1'],['HTS024M','CRHR2']]);
  q('分子能激活受体，还是阻断 CRH 引起的信号？');
  m('evaluation-02','Gs / cAMP','区分激动、部分激动与拮抗','先看分子单独加入能否升高 cAMP，再看它能否抑制参照肽的响应。','两株 CHO-K1 稳定细胞配套 HitHunter 检测。另可用 HTRF 建立独立读数。','两个亚型分别测参照肽的完整曲线，按各自相近的响应水平做阻断比较。','保留溶剂、亲本细胞和 Forskolin 对照，排除对下游酶或检测的干扰。','激动 EC₅₀、Emax · 阻断 IC₅₀','Sauvagine 在 CRHR1 和 CRHR2 上的半最大响应浓度分别为 0.56 和 2.0 nM。','这些数值只描述对照肽的激动效价。测 crinecerfont 时，需另报刺激肽和阻断曲线。',[3,7,19],[['95-0047C2','CRHR1'],['95-0048C2','CRHR2'],['resource-01','替代读数','竞争型 HTRF 的原始比值随 cAMP 升高而降低。按标准曲线换算后再比较。']]);
  q('换一种读数或细胞规格，亚型选择性还成立吗？');
  m('evaluation-03','亚型选择性复核','用即用型细胞复核，再看下游转录','同批测两个亚型的 cAMP，另用 CRHR1 的 CRE 报告基因观察累积效应。','两株即用型细胞配对使用。CRE-bla 只用于 CRHR1 端。','以 Ucn1 作双亚型参照，以 Ucn2 或 Ucn3 检查 CRHR2 偏好。','同一批次匹配细胞背景、时间和参照肽，分别对各自最大效应归一化。','亚型效价比 · 相对 Emax · CRE 响应','即用型细胞中 Sauvagine 的 EC₅₀ 分别为 0.06 和 4.2 nM，间距比稳定株大。','细胞数和板型也发生了变化。不能把这个间距直接解释为固有亲和力差异。',[2,5,6,17],[['95-0047E2','CRHR1'],['95-0048E2','CRHR2'],['resource-02','转录复核','CRE 驱动 β-内酰胺酶表达，反映较长时间内的转录响应。']]);
  m('calcium','工程化钙流','快速检查刺激后的钙信号','用钙流复查候选物排序与 cAMP 结果是否一致。','按亚型配对选用 Chem-1 稳定株或即用型细胞。','以同一读板方式记录刺激后的瞬时钙信号。','同时测亲本背景和化合物自发荧光。','峰值 · 曲线下面积','若仅钙流有反应，先排查工程化偶联和荧光干扰。','该体系人为连接了钙信号，不能据此判定天然组织以 Gq 为主。',[7,18],[['HTS023C','CRHR1'],['HTS024C','CRHR2'],['HTS023RTA','CRHR1 即用'],['HTS024RTA','CRHR2 即用']]);
  q('cAMP 响应相近时，两个受体招募 β-arrestin 的能力也相近吗？');
  m('evaluation-04','β-arrestin 2 招募','逐亚型对照第二信使与招募','让同一组配体分别作用于两株招募细胞，与各自的 cAMP 曲线对照。','优先用同规格 CHO-K1 稳定株，少量复核可用即用型。','酶片段互补检测受体与 β-arrestin 2 的接近。','两个通路都设置同一参照肽，并记录表达量和时间窗。','招募 EC₅₀ · 相对最大响应','两株稳定细胞中 Sauvagine 的招募效价接近，信背比分别为 20.9 和 56.6。','信背比描述检测窗口。比较配体偏向还要校正参照配体及体系放大效应。',[24,25],[['93-0225C2','CRHR1'],['93-0251C2','CRHR2'],['93-0225E2','CRHR1 即用'],['93-0251E2','CRHR2 即用']]);
  q('刺激后受体进入内体了吗？再次刺激还能响应吗？');
  m('evaluation-05','活化内吞与恢复','区分内体信号、膜面受体和功能恢复','先测 β-arrestin 2 靠近内体的信号，再跟踪洗脱后膜面受体与 cAMP 的恢复。','U2OS 活化内吞株配合表面染色及同一亚型的二次刺激。','分开记录刺激期和恢复期，用未刺激组定义膜面基线。','比较持续暴露、洗脱和未预刺激组，排除残留配体。','内体邻近信号 · 膜面恢复率 · 第二次响应','Sauvagine 在两株细胞中均产生内体相关信号，CRHR2 曲线的半高点更靠右。','活化内吞追踪的是 β-arrestin 2 与内体的接近程度，无法直接给出受体总内吞率。',[1,24,26],[['93-0726C3','CRHR1'],['93-0752C3','CRHR2']]);
  q('CRHR1 拮抗能否降低垂体细胞释放的 ACTH？');
  m('evaluation-06','垂体 ACTH 分泌','从受体阻断验证到激素分泌','在能响应 CRH 的垂体模型中，检验候选物能否降低刺激诱发的 ACTH 分泌。','选择已确认 CRHR1 表达的促肾上腺皮质激素细胞，配套 ACTH 免疫检测。','并行记录基础分泌、刺激后分泌及细胞活性。','设 CRH 单独刺激和参照拮抗剂组，保持糖皮质激素背景一致。','ACTH 释放量 · 相对抑制率','CRH 诱导的增量下降而基础活性保留，支持分子影响刺激依赖的分泌。','离体系统缺少完整的下丘脑、垂体和肾上腺反馈，不能据此推算临床激素剂量。',[20,21,22,27]);
  return {ext:'招募与内吞',last:'垂体功能',signal:'Gs → cAMP 上升',gene:'CRF₁ · CRF₂',sub:'促肾上腺皮质激素释放激素受体 1 和 2 · Corticotropin-releasing hormone receptors',scope:'应激反应与垂体激素',core:'要判断分子能否选择性阻断 CRHR1，先在两个亚型上比较 <strong>cAMP 响应</strong>，再看垂体细胞释放的 ACTH 是否减少。',description:'对照 CRHR1 和 CRHR2 的配体偏好、信号与内吞，结合 crinecerfont 理解从受体选择性到 ACTH 分泌的评价。',
    snap:[['天然配体','CRH 偏好 CRHR1，Ucn1 可激活两者，Ucn2 和 Ucn3 偏好 CRHR2。',[5,6,13]],['共同信号','两个亚型都能通过 Gs 升高细胞内 cAMP。',[7,19]],['药物实例','Crinecerfont 阻断垂体 CRHR1，减少 ACTH 对肾上腺的刺激。',[3,27]],['实验重点','同一参照肽配对测两个亚型，再单独验证内吞和激素分泌。',[24,21]]],
    map:'同样升高 cAMP，为什么生理作用不同？',flow:['配体','受体与组织举例','下游效应',['CRH / Urocortins','不同肽偏好的受体不同'],['垂体 CRHR1','CRH → Gs → cAMP ↑'],['血管 CRHR2','Ucn2 / Ucn3 → Gs → cAMP ↑'],['ACTH 释放增加','促进肾上腺激素合成'],['血管舒张','见于人血管离体研究']],caption:'垂体和血管是两个例子。两种受体在中枢也有分布，实验结论要注明组织和物种。',mapRefs:[15,16,21],
    bio:[['受体','CRH 和 CRF 是两种激素吗？','两者常指同一种下丘脑释放肽。它的两种受体分别由 CRHR1 和 CRHR2 编码。',[8,9],'CRHR1 也称 CRF₁，CRHR2 也称 CRF₂。','CRHR2 存在不同剪接形式，比较实验时应核对构建。',[10],[1,2,3]],['配体','哪些肽能帮助区分两个亚型？','Ucn1 可结合两者。Ucn2 和 Ucn3 更偏好 CRHR2，适合做亚型对照。',[11,12,13],'肽与受体胞外区及跨膜区相互作用，触发受体激活。','样品中的 CRH 结合蛋白可改变游离肽的量。',[7,14],[4,5]],['生理','CRHR1 怎样影响肾上腺？','CRH 刺激垂体释放 ACTH，ACTH 随血液到达肾上腺，促进激素合成。',[21],'糖皮质激素反过来抑制 ACTH 释放。','动物的应激行为还涉及中枢神经环路，单测 ACTH 无法概括。',[22,23],[6,7,8]],['调节','为什么初次和再次刺激结果会不同？','受体激活后可能发生磷酸化、招募 β-arrestin，并从细胞表面转入内体。',[24,25],'受体返回膜面的速度会影响下一次响应。','不同配体在内体中的处理过程也会影响恢复。',[26],[9]]],
    notes:[['参照肽','本页展示的原厂曲线采用 Sauvagine，测 CRH 需重新定标。',['95-0047C2']],['激动与阻断','参照肽的 EC₅₀ 无法代替拮抗剂的 IC₅₀。',[3]],['时间窗','CRE 转录整合了较长时间的输入。',[2]],['组织差异','CRHR2 的血管效应需在血管模型中验证。',[16]]],
    molecules:[['crinecerfont','Crinecerfont','CRENESSITY','小分子拮抗剂','选择性阻断 CRHR1，降低 ACTH 驱动的肾上腺雄激素生成。','对比 CRHR2 阻断活性，复核 ACTH。','FDA 标签与临床研究',[3,27]],['crh','CRH','CRF','天然肽','连接下丘脑信号与垂体分泌。','垂体 ACTH 释放。','内分泌生理',[21]],['ucn1','Urocortin 1','Ucn1','天然肽','可结合两种受体，适合作共同参照。','比较两个亚型的亲和力。','结合研究',[13]],['ucn23','Urocortin 2 / 3','Ucn2 / Ucn3','天然肽','偏好 CRHR2。','检查 CRHR1 残余活性。','配体研究',[5,6]]]};
}

function sstr5(q,m){
  q('分子对 SSTR5 的亲和力比 SSTR2 高吗？');
  m('evaluation-01','竞争结合','从结合实验看亚型偏好','分别测候选分子对人 SSTR5 和 SSTR2 的结合，再扩展到其余三个亚型。','匹配的受体膜制备物，配合经各亚型验证的标记肽。','先确定每种受体的示踪剂亲和力，再拟合竞争曲线。','用过量未标记肽界定非特异结合，记录亚型和受体密度。','Ki · SSTR2 与 SSTR5 的 Ki 比值','在相同分析模型下，SSTR5 的 Ki 越低，说明分子与它结合得越紧。','亲和力无法说明分子会激活还是阻断受体。',[8,15,24]);
  q('激活 SSTR5 后，细胞内的 cAMP 降了多少？');
  m('evaluation-02','Gi / cAMP 抑制','用升高的 cAMP 基线测抑制幅度','先用 Forskolin 提高 cAMP，再看候选物能否使它下降。测拮抗时，观察候选物能否逆转 SST-28 的抑制。','CHO-K1 SSTR5 Gi 稳定株配合 HitHunter cAMP 检测。','分别测基础值、Forskolin 刺激值和加入配体后的 cAMP。','SST-28 作阳性参照，亲本细胞排查受体以外的抑制作用。','抑制性激动 EC₅₀ · 最大抑制率','图 1A 中 SST-28 使信号下降，半最大效应浓度为 0.26 nM。图 1B 单测 Forskolin，用来确定起始窗口。','图中使用 15 μM Forskolin。更换细胞后应复核动态范围，避免把读数下限当成完全抑制。',[1,15],[['95-0133C2','功能主读数'],['resource-01','平台资料','用于了解其他亚型的功能检测方式，具体构建需按产品核实。']]);
  q('候选物只作用于 SSTR5，还是同时影响其他亚型？');
  m('evaluation-03','五亚型功能比较','把亲和力偏好与功能选择性分开','在 SSTR1 至 SSTR5 上用同一方向的 cAMP 检测，逐个比较效价与最大效应。','同宿主的五株单亚型细胞，以 SST-14 或 SST-28 为共同参照。','激动和拮抗分别分析。测拮抗时按各亚型的参照肽曲线选取等效刺激。','加入帕瑞肽和奥曲肽作不同亚型谱的参照，记录表面表达。','各亚型的 EC₅₀ 或 IC₅₀ · 相对 Emax','若 SSTR5 上效价高，但 SSTR2 也达到较大效应，应同时报告两个亚型的有效浓度范围。','高受体表达会放大部分激动效应，不能只凭单点抑制率下结论。',[2,8,15,24]);
  q('为什么同一种 SST-28 在不同招募实验中效价不同？');
  m('evaluation-04','β-arrestin 2 招募','对照宿主、标签和细胞规格','在同一构建中给候选物排序，再对照各自的 SST-28 参照曲线。','CHO-K1 稳定株与 U2OS 稳定株用于比较体系，另有 U2OS 即用型。','受体与 β-arrestin 2 接近时，酶片段互补产生发光。','固定刺激时长，记录宿主、融合标签及板型，另测表面受体。','招募 EC₅₀ · 信背比 · 相对 Emax','SST-28 在 CHO-K1 和 U2OS 稳定株的 EC₅₀ 分别为 10.9 和 105 nM。U2OS 即用型为 48.7 nM。','宿主、标签或细胞规格同时变化，无法据此把差异归因于单个因素，也无法单凭三图判断通路偏向。',[14,15],[['93-0402C2','CHO-K1','标签为 ARMS2-PK2。'],['93-0402C3','U2OS','标签为 PK1。'],['93-0402E3','U2OS 即用','标签为 PK1。']]);
  q('刺激停止后，受体多久回到膜面并恢复功能？');
  m('evaluation-05','内吞与再敏化','分别追踪受体位置和第二次响应','比较刺激前、刺激后和洗脱后的膜面受体，再用同一参照肽复测 cAMP。','表面标记或成像配对 Gi 功能检测，可增加 Thr333 磷酸化读数。','区分膜面受体、胞内受体和总蛋白，记录恢复过程。','设置未预刺激和持续刺激对照，确认洗脱充分。','表面恢复率 · 第二次抑制幅度','膜面先恢复而抑制能力仍低，说明受体位置与信号恢复可能不同步。','单一时间点的招募信号无法给出回收速率。',[14]);
  q('抑制垂体激素的同时，会不会影响胰岛分泌？');
  m('evaluation-06','垂体激素分泌','按垂体细胞类型选择激素终点','在对应的垂体模型中检测 ACTH 或生长激素（GH），同时记录 SSTR2 和 SSTR5。','促肾上腺皮质激素细胞测 ACTH，生长激素细胞测 GH。','按样本记录受体表达、基础分泌和刺激后的激素量。','帕瑞肽作多亚型参照，加入亚型选择性干预并检查细胞活性。','ACTH 或 GH 释放量 · 最大抑制率','不同样本的抑制幅度应结合受体表达与基础分泌逐例解释。','多亚型类似物的整体效果不能全部归于 SSTR5。',[11,16,17]);
  m('islet','人胰岛分泌','把胰岛效应与垂体效应配对比较','在相同暴露范围内，另测人胰岛的胰岛素和胰高血糖素释放。','分供体分析的人胰岛，以不同葡萄糖背景分别测两种激素。','按供体配对比较 SSTR2 与 SSTR5 的激动或阻断。','设葡萄糖刺激、溶剂和分泌能力对照。','胰岛素与胰高血糖素变化 · 供体差异','若胰岛素下降，检查 SSTR2 干预能否改变该效应，再评价 SSTR5 的贡献。','人体血糖还受肠促胰素等影响，离体胰岛结果无法单独预测血糖变化。',[13,18,19,22,23]);
  return {ext:'招募与回收',last:'激素分泌',signal:'Gi/o → cAMP 下降',gene:'SSTR5 · SST₅',scope:'垂体与胰岛分泌',sub:'生长抑素受体 5 · Somatostatin receptor 5',core:'评价 SSTR5 分子时，把 <strong>SSTR2 放在同一组比较</strong>，再看垂体激素与胰岛激素各自怎样变化。',description:'从 SSTR5 的 Gi 信号和亚型选择性，理解帕瑞肽、奥曲肽及 SSTR5 拮抗剂对垂体和胰岛分泌的影响。',
    snap:[['天然配体','SST-14 和 SST-28 都来自生长抑素前体。',[6,7]],['主要作用','受体激活后可降低 cAMP，抑制某些细胞释放激素。',[1,16,17]],['药物实例','帕瑞肽作用于多个亚型，对 SSTR5 亲和力高。',[2]],['关键比较','人胰岛中 SSTR2 也可能占主导，需与 SSTR5 同测。',[18,19]]],
    map:'同一种抑制信号，为什么要测不同激素？',flow:['受体信号','细胞类型','需要验证的分泌变化',['SST → SSTR5','Gi/o → cAMP ↓'],['垂体内分泌细胞','按细胞类型选择终点'],['胰岛内分泌细胞','同时考虑 SSTR2 的贡献'],['ACTH 或 GH','观察激素释放是否减少'],['胰岛素与胰高血糖素','分别观察两种激素的变化']],caption:'这两条路径对应两类组织。垂体和胰岛都可能表达多个亚型，同一分子的作用幅度可以不同。',mapRefs:[10,11,16,17,19],
    bio:[['配体','SST-14 和 SST-28 有什么区别？','同一种前体经不同加工，产生两条长度不同的活性肽。数字表示氨基酸个数。',[6,7],'两条肽都能激活 SSTR5。','比较候选物时应固定参照肽，注明使用哪一种。',[5,15],[1,2,3]],['信号','为什么激动剂会让 cAMP 曲线向下？','SSTR5 通过 Gi/o 抑制腺苷酸环化酶，细胞产生的 cAMP 因而减少。',[1,9],'基线过低时，细胞可供观察的下降幅度很小。','部分模型还观察到钾通道调节，需留意物种和细胞类型。',[12],[4,5]],['组织','抑制垂体分泌为什么还要关注血糖？','生长抑素受体也分布于胰岛。帕瑞肽可影响胰岛素和肠促胰素分泌。',[10,23],'垂体实验按细胞类型测 ACTH 或 GH。','人胰岛研究对主导亚型的判断有差异，需做亚型对照。',[13,18,19],[6,7,8]],['受体形式','检测到 SSTR5 就意味着受体功能正常吗？','组织可能同时表达全长和截短变体。抗体识别的位置会影响检测结果。',[11,20,21],'核对检测方法能否区分全长受体与 sst5TMD4。','全长受体还会发生磷酸化和内吞，膜面数量随刺激改变。',[14],[9]]],
    notes:[['曲线方向','先确认仪器读数与 cAMP 的换算关系。',['95-0133C2']],['多亚型','帕瑞肽的效应需要分亚型复核。',[2]],['肿瘤表达','生长抑素受体阳性的适应症不能单独证明 SSTR5 的贡献。',[3]],['激动与拮抗','研究拮抗剂时要看原有的抑制作用能否解除。',[25]]],
    molecules:[['pasireotide','帕瑞肽','Pasireotide · SIGNIFOR','环肽激动剂','作用于多个亚型，对 SSTR5 亲和力高。','比较 ACTH 抑制和胰岛分泌变化。','标签与人体研究',[2,23]],['octreotide','奥曲肽','Octreotide','环肽激动剂','偏好 SSTR2，也能作用于 SSTR5。','与帕瑞肽并排测亚型功能谱。','结构研究',[8,24]],['sco240','SCO-240','研究分子','小分子拮抗剂','选择性阻断 SSTR5，研究解除生长抑素抑制后的激素变化。','比较 GH 和 IGF-1 的时间变化。','早期人体研究',[25]],['sst','SST-14 / SST-28','Somatostatin','天然肽','作为多亚型的参照激动剂。','分别建立浓度响应曲线。','受体药理',[15]]]};
}

function ccr4(q,m){
  q('候选物能结合细胞膜上的 CCR4 吗？会干扰趋化因子结合吗？');
  m('evaluation-01','表面结合与占位','分别检测受体、抗体与趋化因子','先用非竞争性探针量化膜面 CCR4，再测候选抗体结合或候选物对标记配体的置换。','人 CCR4 阳性与阴性细胞配对，CCL17 和 CCL22 分开测试。','流式记录阳性比例和荧光强度，结合读数与表面表达同步采集。','设置同型抗体、过量未标记配体和无受体细胞，排查表位遮挡。','表面受体量 · 特异结合 · 配体置换率','抗体有特异结合而配体仍能结合，提示两者识别的区域可能不同。','别构拮抗剂可能保留配体结合。还需直接验证趋化功能。',[3,4,5,6,7]);
  q('分子能同时阻断 CCL17 和 CCL22 引起的细胞迁移吗？');
  m('migration','定向迁移','以细胞移动验证趋化阻断','分别建立两种趋化因子的迁移曲线，在各自有效的梯度下比较阻断效果。','CCR4 阳性 T 细胞配合上下室迁移检测，按活细胞数归一化。','比较有梯度、无梯度及两侧等浓度的条件。','加入无关趋化受体的刺激对照，排查普遍运动受损或细胞死亡。','迁移细胞数 · 趋化指数 · 抑制率','两种配体诱发的定向迁移都降低，且其他刺激仍有效，支持 CCR4 相关阻断。','趋化响应可能先升后降。单一浓度容易漏掉峰值移动。',[5,6,8,11,21]);
  m('signaling','钙流与招募','从迁移结果回看受体信号','用工程化钙流快速观察响应，再独立检测 β-arrestin 2 招募。','Chem-5 钙流细胞配合 CHO-K1 招募细胞，按需选择稳定株或即用型。','两条配体都做浓度系列，记录不同通路的响应幅度。','设置亲本细胞、溶剂和参照配体，确认系统可以检测到相应信号。','钙流峰值 · 招募 EC₅₀ 与 Emax','下方两图均为人 CCR4 的 CCL22 招募实验，稳定株和即用型的半高点分别为 1.4 和 1.5 nM。','图中没有 CCL17 的对照数据。钙流和招募均不能直接代表迁移距离。',[8,9],[['HTS009C','钙流'],['HTS009RTA','钙流即用'],['93-0193C2','人源招募'],['93-0193E2','人源招募']]);
  q('首次刺激后，CCR4 去了哪里？细胞还会响应第二次刺激吗？');
  m('evaluation-05','受体内吞与脱敏','同时追踪内体、膜面与再次响应','用 CCL17 或 CCL22 预刺激，洗脱后交叉更换配体，观察表面受体与迁移是否恢复。','U2OS 总内吞细胞配合表面流式检测，T 细胞用于二次趋化。','内吞检测追踪带标签的受体靠近内体，另测膜面与总蛋白。','设置未预刺激、同配体和交叉再刺激组，排除检测表位被占用。','受体与内体邻近信号 · 膜面恢复率 · 再刺激响应','两图均显示 CCL22 诱导受体靠近内体。两种细胞规格的半最大效应浓度不同。','单看内体信号，无法判断受体随后回到膜面还是被降解。',[7,9,10],[['93-0845C3','总内吞'],['93-0845E3','总内吞']]);
  q('抗体结合 CCR4 后，能否通过 Fc 段清除靶细胞？');
  m('evaluation-02','FcγRIIIa 报告与 ADCC','把 Fc 受体激活和靶细胞死亡分开测','先用报告细胞比较抗体激活 FcγRIIIa 的能力，再用自然杀伤细胞验证抗体依赖的细胞毒作用（ADCC）。','CCR4 阳性和阴性靶细胞，搭配 FcγRIIIa 报告体系及独立的靶细胞存活检测。','记录抗体结合量、报告信号和剩余活靶细胞数。','使用同型、弱 Fc 效应及参照抗体，比较多个供体。','报告信号 EC₅₀ · 特异性杀伤率','若报告信号增强但靶细胞数未下降，应检查靶抗原密度和效应细胞状态。','报告体系只测 Fc 受体下游信号。需要活靶细胞数据才能报告杀伤率。',[1,2,20],[['resource-01','Fc 功能','V158 型 FcγRIIIa 报告平台，需另配经过验证的 CCR4 靶细胞。']]);
  q('靶细胞减少由哪种机制引起？哪些正常细胞也会受影响？');
  m('evaluation-03','补体与直接作用','区分补体依赖的细胞毒作用和直接作用','去掉效应细胞，比较抗体单独处理及有无活性补体时的靶细胞存活。','同一批靶细胞分别配抗体、活性补体和失活补体。','同步检测补体沉积和细胞存活。','保留无抗体、无补体和补体敏感对照，确认系统有效。','补体沉积 · 特异性死亡率','只有加入活性补体才增加死亡，才支持补体参与。','这是候选抗体的机制鉴别实验。莫格利珠单抗标签描述的主要机制是 ADCC。',[1,20]);
  m('evaluation-04','细胞亚群选择性','比较肿瘤细胞与正常免疫细胞','按 CCR4 表达和细胞亚群分层，比较抗体处理前后的活细胞绝对数。','纳入肿瘤细胞、调节性 T 细胞、活化辅助 T 细胞和记忆 CD8⁺ T 细胞。','同步记录每群细胞的抗原密度，已知 CCR4 突变样本单独分析。','设置同供体基线、非竞争检测抗体和计数微球。','各亚群存活数 · 清除比例','同时观察肿瘤细胞与正常细胞的清除范围，识别可能同时受影响的亚群。','表面 CCR4 减少也可能来自内吞或遮挡，应结合独立细胞标志物计数。',[12,17,18,19]);
  q('在人 CCR4 上观察到的效果，能在小鼠受体上复现吗？');
  m('species','人鼠受体比较','先核实跨物种活性，再解释动物结果','分别用人源和鼠源配体校准对应受体，随后比较候选分子。抗体还需直接验证交叉结合。','小鼠 CCR4 招募细胞与同规格人 CCR4 细胞配对，先比较 CCL22 响应。','分别按各自参照配体的最大响应归一化。','记录配体、受体和效应细胞的物种。抗体项目另核查 Fc 受体匹配。','相对效价 · 最大响应 · 跨物种结合','小鼠 CCL22 在两种小鼠受体构建中的半最大响应浓度约为 2 nM，说明该检测有可用的参照窗口。','鼠配体能激活鼠受体，不能证明人用抗体也能结合鼠受体。',[5,6,13,14],[['93-0515C2','鼠源受体'],['93-0515E2','鼠源受体']]);
  return {ext:'抗体清除',last:'种属比较',signal:'Gi/o · 趋化',gene:'CCR4 · CD194',scope:'T 细胞迁移与抗体清除',sub:'C-C 趋化因子受体 4 · C-C chemokine receptor 4',core:'先分清研发目的。阻断趋化要看细胞<strong>是否还会定向迁移</strong>，清除抗体要看<strong>哪些细胞真正减少</strong>。',description:'比较 CCR4 趋化阻断与抗体清除，覆盖 CCL17、CCL22、受体内吞、Fc 功能及人鼠受体的配对评价。',
    snap:[['两种配体','CCL17 和 CCL22 都能引导表达 CCR4 的细胞迁移。',[5,6]],['表达细胞','部分 Th2 细胞、调节性 T 细胞及恶性 T 细胞表达 CCR4。',[11,12,17,19]],['小分子','观察分子能否阻断两种配体引起的迁移。',[4,21]],['抗体','莫格利珠单抗利用 Fc 段招募效应细胞，清除 CCR4 阳性细胞。',[1,20]]],
    map:'同样靶向 CCR4，为什么要测两种结果？',flow:['作用对象','干预方式','关键结果',['CCR4 阳性细胞','表面受体可被不同分子识别'],['拮抗剂阻断趋化信号','分别测试 CCL17 和 CCL22'],['抗体结合 CCR4','Fc 段招募效应细胞'],['定向迁移减少','核实细胞仍然存活'],['活靶细胞减少','区分肿瘤与正常免疫细胞']],caption:'迁移孔里细胞变少有两种可能。细胞没有迁过去，或者可供迁移的活细胞已经减少。加入独立的存活计数才能区分。',mapRefs:[1,8,21],
    bio:[['趋化','CCR4 怎样帮助细胞找到方向？','组织释放趋化因子形成浓度梯度。表达 CCR4 的细胞感知梯度，向信号较强的位置移动。',[3,5,6],'CCL17 也叫 TARC，CCL22 也叫 MDC。','两者都能激活 CCR4，但引起的内吞和脱敏程度可能不同。',[8,9],[1,2,3]],['组织','哪些细胞会沿这条路径移动？','部分 Th2 细胞和调节性 T 细胞会借助 CCR4 进入组织或靠近其他免疫细胞。',[11,12,13,14],'皮肤炎症研究关注 T 细胞进入皮肤。','肿瘤研究也关注调节性 T 细胞的募集和局部免疫抑制。',[15,16],[4,5]],['抗体','为什么抗 CCR4 抗体能减少细胞？','抗体的一端识别 CCR4，另一端可以结合效应细胞上的 Fc 受体，引发靶细胞杀伤。',[1,20],'正常免疫细胞也可能表达 CCR4。','评估时要分别统计效应型调节性 T 细胞和记忆 CD8⁺ T 细胞。',[17,18],[6,7,8]],['内吞','膜面 CCR4 减少意味着什么？','受体可能进入细胞内部，细胞本身仍然存活。部分受体随后会被降解。',[7,10],'再次给予趋化因子时，细胞响应可能减弱。','部分成人 T 细胞白血病或淋巴瘤中的 CCR4 突变会改变受体调节。',[9,19],[9]]],
    notes:[['配体选择','只测 CCL22 可能漏掉 CCL17 的差异。',[9]],['迁移计数','同时确认细胞活性和无梯度运动。',[8]],['表面信号','受体内吞会影响流式染色。',[7]],['报告信号','FcγRIIIa 激活后还需复核靶细胞死亡。',[2]]],
    molecules:[['mogamulizumab','莫格利珠单抗','Mogamulizumab · POTELIGEO','去岩藻糖基化 IgG1','结合细胞表面 CCR4，通过 Fc 介导 ADCC。','同时测抗原密度、Fc 功能和细胞清除。','药品标签',[1,20]],['rpt193','Zelnecirnon','RPT193','研究性小分子','选择性拮抗 CCR4，干预趋化因子诱发的迁移。','比较两种配体下的迁移抑制。','药理研究',[21]],['ccl17','CCL17','TARC','内源趋化因子','激活 CCR4 并引导细胞迁移。','与 CCL22 对照测趋化。','配体研究',[5]],['ccl22','CCL22','MDC','内源趋化因子','可诱导受体内吞和脱敏。','比较预刺激前后的响应。','配体研究',[6,9]]]};
}

function gpr75(q,m){
  q('细胞里能检测到 GPR75，它到达膜面或纤毛了吗？');
  m('evaluation-01','表达与定位','分别确认总表达、膜面表达与纤毛定位','先确认融合蛋白表达，再用表面染色检查膜面受体。研究神经元时，另看它是否进入初级纤毛。','CHO-K1 表达株用于核对原厂数据，带初级纤毛的神经元模型用于定位。','总蛋白免疫印迹配合非通透表面检测，纤毛成像加入独立标志物。','使用亲本细胞、受体缺失对照及不同标签的构建，核对检测特异性。','总蛋白条带 · 表面与总量之比 · 纤毛富集程度','两图中经 PNGase F 处理的第 3 泳道条带均下移，支持细胞表达了带糖链的 GPR75 融合蛋白。','全细胞裂解物无法显示蛋白在膜面或纤毛中的比例。CHO-K1 的表达结果也不能代替神经元定位。',[3,5,7],[['93-0363C2A','稳定株'],['93-0363E2A','即用型']]);
  q('20-HETE 或 CCL5 引起的响应，真的依赖 GPR75 吗？');
  m('evaluation-02','候选配体复核','对照表达、缺失与恢复表达三种背景','分别测两种分子单独加入的效应。若能重复观察到 20-HETE 响应，再测 CCL5 是否改变它。','配对亲本细胞与 GPR75 表达细胞，并在有内源表达的细胞中复核受体依赖性。','用两种独立读数比较浓度与时间关系，分别记录每个细胞背景。','匹配脂质载体，核查细胞自有的 CCL5 受体。另设已知能激活检测通路的参照。','相对载体的响应 · 受体缺失后变化 · 恢复程度','缺失受体后响应消失，恢复表达后重现，支持该效应依赖 GPR75。若亲本同样响应，应先解释背景。','受体依赖性仍不能证明直接结合。没有可重复的窗口时，保留阴性结果，不拟合效价。',[2,13,14,16,17]);
  q('应该优先看 Gq、Gi，还是无配体时的基础信号？');
  m('evaluation-03','G 蛋白与第二信使','并行比较基础偶联和刺激响应','先在未加候选配体时比较 G 蛋白偶联，再看刺激是否改变 IP1、钙信号或 cAMP。','近端 G 蛋白传感器配合 Gq 的 IP1 或钙流检测，Gi 方向另测升高基线后的 cAMP。','表达量相近的细胞并行检测，分开记录基础值及刺激后的变化量。','每条通路都放入功能已知的参照受体，核实检测窗口。','基础偶联幅度 · IP1 或钙变化 · cAMP 抑制率','有研究在血管模型中报告 Gq 信号，另有筛查报告基础 Gi1 偶联。两类实验的刺激条件不同。','工程化 G 蛋白形成的结构不能单独判定天然细胞主要使用哪条通路。',[2,15,17],[['resource-01','平台资料','提供通用 GPCR 读数选择。此链接未提供 GPR75 的配体效价标准。']]);
  q('β-arrestin 试剂的原厂柱状图能证明配体激活吗？');
  m('evaluation-04','基础发光与招募','读懂外源 EA 对照，再做招募实验','先用原厂图确认报告构建能被检测。若要验证招募，需另做候选分子刺激前后的响应比较。','CHO-K1 中的人 GPR75-PK1 与 β-arrestin 2-EA 互补体系，配亲本对照。','把外加饱和 EA 的表达检测与不加外源 EA 的招募检测分开。','用已知可招募 β-arrestin 的参照体系检查平台，另排除化合物对酶和发光的影响。','基础发光 · 补加 EA 后的发光 · 刺激诱导增量','两图中补加 EA 后 GPR75 细胞发光升高，反映可与 EA 互补的受体标签量。横轴列出的是细胞组别。','EA 是报告酶片段。柱高不能换算配体 EC₅₀，也无法单凭基础发光判断受体持续活化或发生内吞。',[4,'93-0363C2A','93-0363E2A'],[['93-0363C2A','基础信号'],['93-0363E2A','基础信号']]);
  q('基础信号下降，能否说明分子具有反向激动作用？');
  m('evaluation-05','基础活性与反向激动','先确认基础活性来自受体，再检查为何下降','确认无外加配体时存在稳定的受体依赖性信号。加入分子后，同时检查表面受体、总量和细胞状态。','同一宿主中比较 GPR75 与空载体，配合近端偶联及独立下游读数。','以受体依赖的基础活性为基准，记录处理前后变化。','加入无关受体、报告酶干扰和细胞活性对照，控制培养基中的潜在刺激物。','相对基础活性 · 表面受体量 · 细胞存活率','在受体量稳定、检测无干扰时，多种读数一致朝基础活性降低的方向变化，才支持反向激动的解释。','若基础值接近噪声，或分子同时降低膜面表达，现有结果不足以确认反向激动。',[15,16,17]);
  q('细胞里的信号变化，怎样与摄食和体重证据联系起来？');
  m('evaluation-06','神经元与代谢表型','把人群关联、神经元功能和动物表型分层比较','对照人群遗传结果和不同小鼠模型，判断摄食变化出现的时间以及它与体重变化的关系。','以人群变异研究、神经元定位资料和成年期干预研究为依据，逐项对照。','按年龄、饮食条件及干预组织分组，分别记录食量、体成分、活动和能量消耗。','比较发育期与成年期干预，结合配对喂养结果区分摄食与其他代谢效应。','摄食变化 · 脂肪量 · 体重轨迹','若摄食先下降且配对喂养缩小体重差异，支持摄食参与。成年期研究有助于评估发育因素。','遗传缺失与短期给药的暴露范围和持续时间不同。现有模型无法直接预测人体药物减重幅度。',[1,3,9,11,18]);
  return {ext:'基础活性与招募',last:'摄食与体重',figureLabel:'原厂实验图',signal:'Gq / Gi 待复核',gene:'Class A orphan',scope:'孤儿受体与体重调节',sub:'G 蛋白偶联受体 75 · G protein-coupled receptor 75',core:'人群遗传学提示 GPR75 功能降低与较低体重相关。评价候选分子时，第一步是确认<strong>测到的信号是否依赖 GPR75</strong>。',description:'区分 GPR75 人群遗传证据、神经元纤毛定位与候选配体研究，解读表达和基础发光原图，评估药理证据边界。',
    snap:[['人群发现','罕见的预测功能缺失变异与较低 BMI 和较低肥胖风险相关。',[1]],['作用位置','小鼠研究把神经元初级纤毛中的 GPR75 与摄食调节联系起来。',[3,9]],['未决问题','20-HETE 和 CCL5 在不同实验中的结果不一致，均按候选配体处理。',[2,13,14,16]],['原厂数据','两份数据表提供蛋白表达和基础发光图，未给出配体浓度响应曲线。',['93-0363C2A','93-0363E2A']]],
    map:'遗传学与药理学分别回答什么问题？',flow:['研究对象','两类证据','可回答的问题',['GPR75','与体重调节相关的孤儿受体'],['人群变异与小鼠模型','比较功能缺失和摄食表型'],['细胞表达与偶联','复核基础信号与候选配体'],['功能减弱与体重有何关联？','分析组织和发育因素'],['分子的作用依赖受体吗？','另需直接结合与功能验证']],caption:'两条证据回答不同问题。人群关联为干预方向提供线索，候选分子还需要独立的药理证据。',mapRefs:[1,6,17,18],
    bio:[['遗传学','为什么减重研究关注 GPR75？','在人群中，携带某些预测会削弱 GPR75 功能的罕见变异者，平均 BMI 较低。',[1,8],'这种关联提示可以研究降低受体功能的作用。','药物能否复现长期遗传效应，还取决于作用位置和干预时机。',[18],[1,2,3]],['神经元','初级纤毛和摄食有什么关系？','初级纤毛是细胞表面感知信号的小突起。小鼠研究发现，部分神经元的 GPR75 集中在这里。',[3,7],'神经元中缺少 GPR75 可影响特定饮食条件下的体重增长。','谷氨酸能神经元的研究进一步缩小了可能参与的细胞范围。',[9,10,11],[4,5]],['配体','为什么还不能选定统一的参照激动剂？','有研究报告 20-HETE 或 CCL5 可引起响应，也有研究发现 CCL5 会减弱 20-HETE 的作用。',[12,13,14],'一项预印本在所测体系中未观察到两种分子的明确激活。','比较结果时要同时看宿主、受体表达和检测通路。',[16],[6,7,8]],['结构','常规配体口袋容易接近吗？','已报道的冷冻电镜结构中，受体胞外区域遮挡了常见的正构结合口袋。',[17],'结构提示寻找结合位点时需要检验不同假设。','某些体系在未加配体时也有基础偶联，需分别记录基础值和刺激增量。',[15],[9]]],
    notes:[['证据层级','人群关联不能直接量化药物疗效。',[1]],['定位','总表达量不能说明受体进入了纤毛。',[3]],['配体归属','细胞出现钙信号后仍要排查其他受体。',[13,14]],['原厂图','加入 EA 是检测标签表达的步骤。',['93-0363C2A']]],
    molecules:[['hete','20-HETE','花生四烯酸代谢物','候选脂质配体','部分血管与细胞研究报告 GPR75 相关信号，其他体系未能复现。','排查载体影响，复核 Gq 响应与直接结合。','研究与预印本',[2,14,16]],['ccl5','CCL5','RANTES','候选趋化因子配体','有激活、负调节和未检出响应的不同报告。','分别测试单独作用和对 20-HETE 的影响。','研究与预印本',[13,14,16]],['lof','预测功能缺失变异','人群遗传学','天然变异','为降低受体功能这一方向提供依据。','逐一确认变异对蛋白表达与定位的影响。','外显子组研究',[1]],['neuronal','神经元 GPR75 缺失','动物研究','遗传干预','研究中枢受体对摄食和体重的贡献。','比较神经元类型和干预时间。','小鼠模型',[9,11,18]]]};
}

function make(id,series={}){
  const docs=series.docs??defaultDocs;
  const t=db.targets.find(v=>v.id===id),title=t.name;
  const records=[],indexes={},byUrl=new Map(),plotData={},used=new Set();
  const categories={bio:'生物学与机制',drug:id==='gpr75'?'候选配体研究':'药物与研究案例',vendor:'厂商与手册',sheet:'原厂数据表'};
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
    const vendor=(series.vendors??{crhr:[1,2,4],ccr4:[2],sstr5:[4],gpr75:[4]}[id]).includes(n);
    const drug=(series.drugs??{crhr:[3,27],ccr4:[1,20],sstr5:[2,3,23],gpr75:[2,13,14]}[id]).includes(n);
    add(n,s.id,vendor?'vendor':drug?'drug':'bio',s.title,s.url,s.org);
  });
  if(id==='sstr5'){
    add(24,'cyclic','bio','Structural insights into somatostatin receptor 5 bound with cyclic peptides','https://pubmed.ncbi.nlm.nih.gov/38926478/','PubMed · 2024');
    add(25,'sco240','drug','SCO-240 选择性 SSTR5 拮抗剂的首次人体研究','https://pubmed.ncbi.nlm.nih.gov/42097580/','PubMed · 2026');
  }
  if(id==='ccr4')add(21,'rpt193','drug','Zelnecirnon（RPT193）选择性 CCR4 拮抗剂研究','https://pubmed.ncbi.nlm.nih.gov/41576212/','PubMed · 2026');
  for(const source of series.sources??[])add(...source);
  const cite=(...keys)=>keys.filter((k,i)=>keys.findIndex(v=>indexes[v]===indexes[k])===i).map(k=>{
    const r=indexes[k];if(!r)throw Error('Missing source '+k);
    used.add(r.n);
    return `<a class="pb-cite" href="#ref-${r.anchor}" aria-label="来源 ${r.n}">[${r.n}]</a>`;
  }).join('');
  const methods=new Map(),rows=[],groups=[],products=new Set();
  const question=q=>groups.push([q,[]]);
  function product([sku,label,desc]){
    if(docs[sku]){
      const [name,note,plot,meta={}]=docs[sku],url='documents/'+sku+'.pdf';
      if(!fs.existsSync(path.join(root,'targets',id,url))) throw Error(url);
      if(!indexes[sku])add(sku,sku,'sheet',name+' · '+sku,url,(meta.vendor??(sku.endsWith('RTA')?'Ready-to-Assay':sku.startsWith('HTS')?'ChemiScreen':'Eurofins DiscoverX'))+' · '+note);
      if(plot&&!Array.isArray(plot))plotData[sku]={source:sku,title:name,...plot};
      else if(plot){
        const [ec,sb,time,ligand,host,setup]=plot;
        plotData[sku]=[sku.startsWith('93-0402')?host+' · '+name:name,ec,sb,time,'EC₅₀',ligand,host,'nM',setup];
      }
      const brand=sku.startsWith('92-')?'DiscoverX':sku.endsWith('RTA')?'Ready-to-Assay':sku.startsWith('HTS')?'ChemiScreen':sku.startsWith('95')?'cAMP Hunter':'PathHunter';
      return card(meta.anchor??sku,label,meta.vendor??brand,meta.code??sku,name,note+'。'+(desc||'')+cite(sku),url,meta.download??'数据表 PDF');
    }
    const p=t.products.find(x=>x.id===id+'-'+sku);
    if(!p)throw Error(sku);
    const source=t.sources.findIndex(s=>s.id===p.ref)+1;
    const code=series.codes?.[sku]??({'crhr-resource-01':'62AM4PEC','crhr-resource-02':'K1736','ccr4-resource-01':'G7010 / G7018'}[p.id]||(p.sku.includes('待确认')?'GPCR 检测平台':p.sku));
    return card(p.id,label,p.vendor,code,p.name,desc+cite(source),indexes[source].url,'厂商资料');
  }
  function card(key,label,vendor,sku,name,desc,url,link){
    const first=!products.has(key);
    products.add(key);
    return `<article class="pb-prod-card"${first?` id="product-${key}"`:''} style="scroll-margin-top:75px"><div class="pb-prod-top"><span class="pb-fit-tag pb-fit-direct">${label}</span><span class="pb-prod-vendor">${esc(vendor)}</span></div><h4>${esc(name)}</h4><p>${desc}</p><div class="pb-prod-foot"><span>${esc(sku)}</span><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${link} ↗</a></div></article>`;
  }
  function method(anchor,short,name,solution,config,system,control,readout,meaning,boundary,refs,items=[]){
    const n=rows.length+1;
    groups.at(-1)[1].push(n);
    const cards=items.map(product);
    const plots=[];
    for(const [sku] of items){
      if(id==='gpr75' && docs[sku]){
        const blot=anchor==='evaluation-01',key=sku+(blot?'-expression':'');
        plotData[key]={source:sku,title:docs[sku][0]+(blot?' · 图 1':' · 图 2'),
          alt:blot?'GPR75 融合蛋白去糖基化前后的免疫印迹':'亲本细胞与 GPR75 细胞补充 EA 前后的发光读数',
          caption:blot?'泳道 1 为分子量标准，2 和 3 分别为未处理和经 PNGase F 处理的样品。':'比较未添加和添加外源酶受体片段（EA）时的信号。'};
        plots.push(key);
      }else if(plotData[sku])plots.push(sku);
    }
    rows.push([short,readout,meaning,boundary,plots]);
    methods.set(n,{anchor:'method-'+anchor,solution,config,system,control,title:name,
      products:cards.length?`<div class="pb-prod-list">${cards.join('\n')}</div>`:'',
      meta:`<div class="pb-assay-meta-foot">研究与方法依据　${cite(...refs)}</div>`});
  }
  const info=(series.content??{crhr,sstr5,ccr4,gpr75}[id])(question,method);
  const assayGuide={rows,methods,groups,plotData,extLabel:info.ext,lastLabel:info.last,figureLabel:info.figureLabel,credit:series.credit};
  const notes=([label,txt,ns])=>`<div class="pb-snap-card"><div class="pb-snap-label">${label}</div><p>${txt}${cite(...ns)}</p></div>`;
  const snapshot=`<section id="snapshot" class="pb-block"><div class="pb-hero">
<div class="pb-kicker"><span class="pb-pill pb-pill-brand">${series.family??(id==='crhr'?'Class B1':'Class A')} GPCR · Target Playbook</span><span class="pb-pill">${info.scope}</span></div>
<div class="pb-title-row"><h1>${title}</h1><span class="pb-gene">${info.gene}</span></div>
<p class="pb-sub">${info.sub}</p><div class="pb-thesis"><strong>一句话研发核心</strong>　${info.core}</div>
<div class="pb-snapshot-grid">${info.snap.map(notes).join('\n')}</div>
<div class="pb-hero-meta"><span>${series.signalLabel??'信号'} <strong>${info.signal}</strong></span><span>研发问题 <strong>${groups.length} 个</strong></span><span>实验方案 <strong>${rows.length} 项</strong></span><span>${info.figureLabel||'原厂曲线'} <strong>${Object.keys(plotData).length} 张</strong></span><span>资料与文献 <strong>${records.length} 条</strong></span></div></div></section>`;
  const oldGroups=['foundation','function','context','regulation'];
  const bio=info.bio.map(([tag,q,a,ns,b,c,other,old],i)=>`<article class="pb-bio-card"><div class="pb-bio-card-top"><span class="pb-bio-idx">${alias('bio-group-'+oldGroups[i])}${old.map(n=>alias('bio-topic-'+n)).join('')}BIO ${num(i+1)}</span><span class="pb-pill">${tag}</span></div><h3>${q}</h3><p>${a}${cite(...ns)}</p><ul><li>${b}</li><li>${c}${cite(...other)}</li></ul></article>`).join('\n');
  const diagram=`<div class="pb-diagram-card" id="bio-mechanism"><div class="pb-diagram-head"><h3 id="bio-map-title">${info.map}</h3><span>${info.signal}</span></div>
<div class="pb-svg-wrap" tabindex="0" role="region" aria-label="${info.map}">${draw(info)}</div>
<p class="pb-diagram-note">${info.caption}${cite(...info.mapRefs)}</p></div>`;
  const biology=section('biology',1,'靶点生物学与成药机制',info.scope,diagram+`<div class="pb-bio-grid">${bio}</div>
<div class="pb-pitfall-box"><div class="pb-pitfall-title">解读 ${title} 实验时容易混淆的四件事</div><ul class="pb-pitfall-grid">${info.notes.map(([tag,txt,ns])=>`<li><strong>${tag}</strong>　${txt}${cite(...ns)}</li>`).join('')}</ul></div>`);
  const drugs=section('drugs',2,id==='gpr75'?'研究分子与干预方式':'代表药物与分子设计逻辑','按作用位置与分子形式比较',
    `<div class="pb-table-wrap" tabindex="0" role="region" aria-label="${title} 代表分子"><table class="pb-table"><thead><tr>${[id==='gpr75'?'分子 / 策略':'代表分子','类型','作用与设计','研发评价重点','资料来源'].map(s=>`<th scope="col">${s}</th>`).join('')}</tr></thead><tbody>${info.molecules.map(([key,name,en,kind,action,read,source,ns])=>`<tr id="drug-${key}" style="scroll-margin-top:72px"><td><span class="pb-drug-name">${name}</span><small class="pb-drug-en">${en}</small></td><td>${kind}</td><td>${action}</td><td>${read}</td><td>${source}${cite(...ns)}</td></tr>`).join('\n')}</tbody></table></div>`);
  const chips=Object.entries({all:'全部',...categories}).map(([k,v])=>`<button class="pb-chip${k==='all'?' active':''}" data-rcat="${k}">${v} ${records.filter(r=>k==='all'||k===r.cat).length}</button>`).join('');
  const references=section('references',4,'资料与文献','点击正文角标可定位来源，原厂数据表可直接打开',alias('resources')+`<div class="pb-toolbar"><div class="pb-filter-chips" id="refFilters">${chips}</div></div>
<ol class="pb-ref-list" id="refList">${records.map(r=>`<li class="pb-ref-item" id="ref-${r.anchor}" data-rcat="${r.cat}">${r.aliases.map(a=>alias('ref-'+a)).join('')}<span class="pb-ref-n">${num(r.n)}</span><div><a class="pb-ref-title" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.name)} ↗</a><div class="pb-ref-meta"><span class="pb-ref-cat">${categories[r.cat]}</span>${esc(r.note)}</div></div></li>`).join('\n')}</ol>
<p class="pb-gaps"><strong>资料范围</strong>　原厂图仅展示对应产品在标注条件下的结果。研究分子的用途按引用资料描述。</p>`);
  const result=buildPlaybookPage(id,{description:info.description,mainInnerHtml:[snapshot,biology,drugs,'<section id="assays"></section>',references].join('\n'),assayGuide});
  const page=fs.readFileSync(result.file,'utf8');
  const html=(id==='gpr75'?page.replace('药物与分子设计</a>','研究分子与干预</a>'):page).replace(/(assets\/)(playbook\.(?:css|js))(?:\?v=[a-f0-9]+)?"/g,(_,prefix,name)=>{
    const content=fs.readFileSync(path.join(root,'assets',name),'utf8').replace(/\r\n/g,'\n');
    return `${prefix}${name}?v=${crypto.createHash('sha256').update(content).digest('hex').slice(0,12)}"`;
  });
  fs.writeFileSync(result.file,html);
  console.log(id,rows.length,'methods',products.size,'products',records.length,'references','unused',records.filter(r=>!used.has(r.n)).map(r=>r.anchor));
}

module.exports={make};
if(require.main===module)for(const id of ['crhr','sstr5','ccr4','gpr75'])make(id);
