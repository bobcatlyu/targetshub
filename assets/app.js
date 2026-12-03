'use strict';
const DB=globalThis.TARGET_ATLAS_DATA||JSON.parse(document.getElementById('database').textContent);
const SITE=JSON.parse(document.getElementById('site-config')?.textContent||'{}');
const SUBTITLE='Target Biology & Functional Assays';
function publicLinks(){if(SITE.mode!=='website')return;document.querySelectorAll('a[href^="#"]').forEach(a=>{const h=a.getAttribute('href');if(h.startsWith('#target/')){const [,id,section]=h.slice(1).split('/');a.setAttribute('href',`${SITE.root}targets/${id}/${section?'#'+section:''}`);}else if(h==='#index'||h==='#saved')a.setAttribute('href',SITE.root+(h==='#saved'?'#saved':''));});}
const NAV_COLLATOR=new Intl.Collator('en',{numeric:true,sensitivity:'base'});
const NAV_TARGETS=[...DB.targets].sort((a,b)=>NAV_COLLATOR.compare(/^[a-z]/i.test(a.name)?a.name:a.id,/^[a-z]/i.test(b.name)?b.name:b.id));
const DRUGS=new Map(DB.drugCatalog.map(d=>[d.id,d]));
DB.targets.forEach(t=>{t.drugs=t.drugLinks.map(link=>({...DRUGS.get(link.drugId),...link}));});
const $=s=>document.querySelector(s);
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=(name,size=16)=>{const p={grid:'<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="3" width="6" height="6" rx="1"/><rect x="3" y="15" width="6" height="6" rx="1"/><rect x="15" y="15" width="6" height="6" rx="1"/>',list:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1"/>',book:'<path d="M4 3h12a3 3 0 013 3v15H7a3 3 0 010-6h12M4 3v15M7 15V3"/>',star:'<path d="m12 3 2.8 5.7 6.3.9-4.6 4.5 1.1 6.3-5.6-3-5.6 3 1.1-6.3L3 9.6l6.2-.9z"/>',search:'<circle cx="10.7" cy="10.7" r="6.7"/><path d="m16 16 5 5"/>',arrow:'<path d="M4 12h15m-5-5 5 5-5 5"/>',back:'<path d="M20 12H5m5-5-5 5 5 5"/>',chevron:'<path d="m6 9 6 6 6-6"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',external:'<path d="M14 3h7v7m0-7L11 13M10 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-5"/>',flask:'<path d="M9 3h6m-5 0v6l-6 10a1.4 1.4 0 001.2 2h13.6a1.4 1.4 0 001.2-2L14 9V3M8 14h8"/>',file:'<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6M8 12h8M8 16h6"/>',menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',link:'<path d="m10 13 4-4M8 15l-2 2a3.5 3.5 0 005 5l5-5a3.5 3.5 0 000-5M16 9l2-2a3.5 3.5 0 00-5-5L8 7a3.5 3.5 0 000 5"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 1v4M23 12h-4M12 23v-4M1 12h4"/>',check:'<path d="m5 12 4 4L19 6"/>'};return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p[name]||p.target}</svg>`;};
const tone=t=>({teal:'#386c60',blue:'#456e97',orange:'#b26739'}[t.color]);
let saved=[];try{const v=JSON.parse(localStorage.getItem('target-atlas-favorites')||'[]');saved=Array.isArray(v)?v.filter(id=>DB.targets.some(t=>t.id===id)):[];}catch{}
const state={q:'',filters:{type:[],domains:[],actions:[],tasks:[],modalities:[],resourceKinds:[]},more:false,view:'grid',sort:'curated',saved,page:1,pageSize:12,expandedFilters:[]};
let currentTarget=null,observer=null,toastTimer;
const graphic=id=>{
 const common='<g opacity=".13" fill="currentColor"><circle cx="35" cy="16" r="3"/><circle cx="164" cy="21" r="2"/><circle cx="142" cy="100" r="3"/><circle cx="25" cy="93" r="2"/></g>';
 const contents={
 pd1:'<path d="M14 34q80-23 157 3M12 43q80-23 161 3M12 84q80 23 161-3M14 93q80 23 157-3" stroke="currentColor" opacity=".2"/><g fill="currentColor" opacity=".12"><ellipse cx="86" cy="33" rx="15" ry="12"/><ellipse cx="86" cy="86" rx="15" ry="12"/></g><path d="M86 29v21m-8-6 8 8 8-8M86 94V74m-8 6 8-8 8 8" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="86" cy="63" r="7" fill="none" stroke="currentColor" stroke-dasharray="2 3"/><path d="m128 48-10 10-10-10m10 10v15" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="m101 62-6 0" stroke="currentColor" stroke-width="1" stroke-dasharray="2 2"/>',
 vegf:'<path d="M28 112V81q0-15 17-28l22-17M45 62 26 41M56 47 78 14M45 73 82 62M32 96 13 80M131 112V81q0-15-17-28L92 36M114 62l19-21M104 47 82 14M114 73 77 62M127 96l19-16" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" opacity=".17"/><path d="M28 112V81q0-15 17-28l22-17M45 62 26 41M56 47 78 14M45 73 82 62M131 112V81q0-15-17-28L92 36M114 62l19-21M104 47 82 14M114 73 77 62" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".65"/><circle cx="155" cy="39" r="7" fill="currentColor" opacity=".2"/><circle cx="158" cy="63" r="4" fill="currentColor" opacity=".4"/>',
 glp1:'<path d="M10 59h165M10 77h165" stroke="currentColor" stroke-width="1" opacity=".15"/><path d="M57 59V43q0-9 7-9t7 9v45q0 9 7 9t7-9V43q0-9 7-9t7 9v45q0 9 7 9t7-9V43q0-9 7-9t7 9v16" fill="none" stroke="currentColor" stroke-width="4" opacity=".6" stroke-linecap="round"/><path d="M63 19q10-15 22-5t19-4" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-dasharray="1 6"/><circle cx="144" cy="92" r="3" fill="currentColor" opacity=".4"/><circle cx="156" cy="104" r="2" fill="currentColor" opacity=".3"/><circle cx="133" cy="108" r="2" fill="currentColor" opacity=".3"/>'};
 if(contents[id])return `<svg class="mini-graphic" data-concept="${id}" viewBox="0 0 190 120" fill="none" aria-hidden="true">${common}${contents[id]}</svg>`;
 const concept=TARGET_CONCEPTS[id];
 if(!concept)return `<svg class="mini-graphic" data-concept="unassigned" viewBox="0 0 190 120" fill="none" aria-hidden="true">${common}<circle cx="95" cy="57" r="28" stroke="currentColor" opacity=".25"/></svg>`;
 const [kind,label,description,detail='']=concept;
 return `<svg class="mini-graphic" data-concept="${kind}" viewBox="0 0 190 120" fill="none" role="img" aria-label="${e(description)}"><title>${e(description)}（概念示意，非结构或定量模型）</title>${common}${conceptDrawing(kind,label,detail)}</svg>`;
};

// Compact visual concepts use the existing page biology as their scope. Shapes
// indicate recognition, location or process, never atomic structure/stoichiometry.
// Every published target is assigned explicitly, so unrelated proteins do not
// silently inherit a receptor or signaling diagram from their category.
const TARGET_CONCEPTS={
 cxcr4:['gpcr','CXCR4','CXCL12 识别与 CXCR4 膜受体','fragment'],
 p2x3:['ligandChannel','P2X3','胞外 ATP 与 P2X3 配体门控离子通道'],
 nlrp3:['inflammasome','NLRP3','胞内 NLRP3 与 ASC 相关复合物组装'],
 cdh6:['adhesionAntigen','CDH6','CDH6 黏附抗原的识别与细胞接触'],
 sez6:['internalization','SEZ6','SEZ6 表面识别及内化运输'],
 'integrin-avb6':['integrin','αvβ6','整合素 αvβ6 与局部配体识别'],
 steap1:['sixPassAntigen','STEAP1','STEAP1 六跨膜抗原的表面识别'],
 tyk2:['intracellularKinase','TYK2','胞内 TYK2 的结合与信号调控'],
 kit:['kinase','KIT','SCF 与 KIT 受体信号','SCF'],
 il33:['cytokine','IL-33 / ST2','IL-33 与 ST2 受体复合物','2'],
 il31:['cytokine','IL-31','IL-31 与 IL31RA／OSMR 受体复合物','2'],
 dpp1:['lysosomalProtease','DPP1','DPP1 的细胞内蛋白加工'],
 fxi:['coagulationCascade','FXI / FXIa','FXI 激活与下游凝血因子作用'],
 apj:['gpcr','APJ','apelin／ELA 与 APJ 跨膜受体','peptide'],
 c5ar1:['gpcr','C5aR1','补体片段 C5a 与髓系细胞跨膜受体','fragment'],
 'calcr-amy3':['gpcrAccessory','CALCR','CALCR 与 RAMP3 辅助蛋白','RAMP3'],
 crhr:['gpcrPair','CRHR1 / 2','CRH／UCN 与两个受体亚型','peptide'],
 fcrn:['recycling','FcRn','FcRn 与 IgG 的内体回收','IgG'],
 gpr75:['gpcr','GPR75','GPR75 的膜定位与功能研究','orphan'],
 il13:['cytokine','IL-13','IL-13 与双链受体复合物','2'],
 'cd47-sirpa':['phagocytosis','CD47 / SIRPα','靶细胞与髓系细胞的识别界面'],
 sstr5:['gpcr','SSTR5','生长抑素与 SSTR5 受体','ring'],
 tie2:['kinase','Tie2','配体作用与 Tie2 受体组织','Ang'],
 trop2:['internalization','TROP2','TROP2 表面识别与胞内运输'],
 bcma:['immuneBridge','BCMA','BCMA 表面识别与免疫效应细胞接触'],
 cd19:['immuneBridge','CD19','CD19 阳性细胞与免疫效应细胞接触'],
 cd20:['tetraspan','CD20','CD20 多跨膜抗原的表面识别'],
 cd38:['membraneEnzyme','CD38','CD38 膜表面酶与底物作用'],
 cldn182:['junction','CLDN18.2','CLDN18.2 多跨膜蛋白与细胞接触界面'],
 egfr:['kinase','EGFR','EGFR 受体配对及胞内信号','EGF'],
 her2:['kinase','HER2','HER2 的受体伙伴与胞内作用','partner'],
 il10:['cytokine','IL-10','IL-10 配体与受体信号','dimer'],
 tnf:['trimer','TNF-α','TNF 配体与受体聚集'],
 ccr4:['gpcr','CCR4','趋化因子识别与 CCR4 膜受体','fragment'],
 cgrp:['gpcrAccessory','CGRP','CGRP 受体与 RAMP1 辅助蛋白','RAMP1'],
 drd2:['gpcr','DRD2','多巴胺与 DRD2 跨膜受体','small'],
 gcgr:['gpcr','GCGR','胰高血糖素与 GCGR 受体','peptide'],
 gipr:['gpcr','GIPR','GIP 配体与 GIPR 受体','peptide'],
 gprc5d:['gpcrAntigen','GPRC5D','GPRC5D 膜抗原的表面识别'],
 sstr2:['gpcr','SSTR2','生长抑素与 SSTR2 受体','ring'],
 b7h4:['antigen','B7-H4','B7-H4 膜抗原的表面识别','2'],
 b7h6:['cellContact','B7-H6 / NKp30','靶细胞 B7-H6 与 NK 受体识别','activate'],
 'btla-hvem':['cellContact','BTLA / HVEM','BTLA 与 HVEM 的细胞接触界面','inhibit'],
 cd137:['costimulation','4-1BB','CD137 受体聚集与共刺激'],
 cd27:['costimulation','CD27 / CD70','CD27 与 CD70 介导的细胞接触'],
 cd28:['costimulation','CD28','CD28 与 CD80／CD86 的共刺激界面'],
 cd3:['tcr','CD3','TCR／CD3 复合体与 T 细胞激活'],
 cd40:['costimulation','CD40 / CD40L','CD40 与 CD40L 介导的细胞接触'],
 ctla4:['checkpointRecycle','CTLA-4','CTLA-4 细胞接触与膜运输'],
 gitr:['costimulation','GITR','GITR 受体聚集与共刺激'],
 icos:['cellContact','ICOS / ICOSL','ICOS 与 ICOSL 的共刺激界面','activate'],
 lag3:['cellContact','LAG-3','LAG-3 的细胞接触与免疫调节','inhibit'],
 lilrb1:['phagocytosis','LILRB1','髓系 LILRB1 与靶细胞识别界面'],
 lilrb2:['myeloid','LILRB2','髓系细胞表面 LILRB2 与免疫调节'],
 lilrb4:['myeloid','LILRB4','单核样细胞表面 LILRB4 识别'],
 ox40:['costimulation','OX40','活化 T 细胞 OX40 的受体聚集'],
 pdl1:['cellContact','PD-L1 / PD-1','PD-L1 与 PD-1 的抑制性接触','inhibit'],
 pdl2:['cellContact','PD-L2 / PD-1','PD-L2 与 PD-1 的识别界面','inhibit'],
 siglec7:['glycoReceptor','Siglec-7','Siglec-7 与唾液酸化糖链的识别'],
 siglec9:['glycoReceptor','Siglec-9','Siglec-9 与唾液酸化糖链的识别'],
 tigit:['balance','TIGIT','TIGIT 相关受体竞争与免疫平衡'],
 tim3:['cellContact','TIM-3','TIM-3 的情境相关免疫识别','context'],
 'tmigd2-hhla2':['balance','HHLA2','HHLA2 相关受体的免疫调节分流'],
 vista:['cellContact','VISTA','VISTA 与局部环境相关的免疫界面','pH'],
 'gdf15-gfral':['receptorComplex','GDF15','GDF15 与 GFRAL／RET 受体复合体','RET'],
 il4ra:['cytokine','IL-4Rα','IL-4Rα 参与的共享受体复合物','2'],
 'integrin-a4':['integrin','α4','整合素 α4 亚基与细胞黏附界面'],
 'integrin-a4b7':['integrin','α4β7','整合素 α4β7 与组织黏附界面'],
 'fixa-fx':['coagulationBridge','FIXa / FX','凝血因子的桥接与空间靠近'],
 thrombin:['protease','Thrombin','凝血酶活性位点与纤维蛋白相关作用'],
 abeta:['amyloid','Aβ','Aβ 从可溶性形式到聚集纤维'],
 c5:['complement','C5','补体 C5 裂解与分支作用'],
 ige:['ige','IgE','IgE 与细胞受体及抗原交联'],
 lpa:['lipoprotein','Lp(a)','脂蛋白颗粒与连接的 apo(a) 结构','apoa'],
 pcsk9:['ldlr','PCSK9','PCSK9、LDL 受体与细胞内运输'],
 sost:['bone','SOST','骨组织与 SOST 相关信号调节'],
 ar:['nuclear','AR','配体与核内 AR 转录调控'],
 'ikzf1-3':['degradation','IKZF1 / 3','IKZF 蛋白的泛素标记与蛋白酶体降解'],
 actrii:['receptorComplex','ActRII','TGF-β 家族配体与 I／II 型受体','SMAD'],
 her3:['kinase','HER3','HER3 与受体伙伴的复合关系','partner'],
 insr:['insulin','INSR','胰岛素与预组装受体的构象作用'],
 met:['kinase','MET','HGF 与 MET 受体的信号联系','HGF'],
 'calcium-channels':['channel','CaV','电压门控钙通道与离子通量','Ca²⁺'],
 baff:['trimer','BAFF','BAFF 配体与受体组织'],
 'il12-il23':['sharedSubunit','IL-12 / IL-23','IL-12 与 IL-23 的共享亚基与不同组合'],
 il15:['transPresentation','IL-15','IL-15 的跨细胞呈递与受体识别'],
 il17:['cytokine','IL-17A','IL-17A 与受体复合物','dimer'],
 il1:['cytokine','IL-1','IL-1 配体与信号受体组装','2'],
 il2:['cytokine','IL-2','IL-2 与多链受体组装','3'],
 il5:['cytokine','IL-5','IL-5 配体与受体复合物','dimer'],
 il6:['cytokine','IL-6','IL-6 与受体及 gp130 组装','3'],
 rankl:['trimer','RANKL','RANKL 配体与受体组织'],
 tl1a:['trimer','TL1A','TL1A 配体与 DR3 受体组织'],
 b7h3:['antigen','B7-H3','B7-H3 膜抗原的表面识别','4'],
 cd22:['glycoReceptor','CD22','CD22 膜受体与糖链相关识别'],
 cd30:['antigen','CD30','CD30 膜表面抗原识别','3'],
 cd33:['glycoReceptor','CD33','CD33 膜抗原与糖链相关识别'],
 cd79b:['bcr','CD79b','BCR 与 CD79 相关信号复合体'],
 dll3:['antigen','DLL3','DLL3 膜表面识别','3'],
 folr1:['gpiAntigen','FRα','FRα 的膜表面锚定与识别'],
 gd2:['glycolipid','GD2','GD2 糖链与膜脂锚定'],
 gp100:['peptideMhc','gp100 / HLA','HLA 呈递的 gp100 肽与 TCR 识别'],
 msln:['gpiAntigen','MSLN','Mesothelin 的膜表面锚定与识别'],
 muc1:['mucin','MUC1','MUC1 伸展糖链与膜表面抗原'],
 nectin4:['adhesionAntigen','Nectin-4','Nectin-4 的细胞黏附与抗原识别'],
 psma:['membraneEnzyme','PSMA','PSMA 膜表面酶的识别与作用位点'],
 slamf7:['homotypic','SLAMF7','SLAMF7 的同源细胞接触'],
 tf:['tissueFactor','TF','组织因子与膜表面凝血复合关系'],
 btk:['intracellularKinase','BTK','胞内 BTK 激酶与信号传递'],
 kras:['smallGtpase','KRAS','膜相关 KRAS 的核苷酸状态切换'],
 top2:['dnaEnzyme','TOP2','DNA 双链与拓扑异构酶作用'],
 wrn:['helicase','WRN','WRN 与 DNA 解旋和复制叉'],
 tslp:['cytokine','TSLP','TSLP 与 TSLPR／IL-7Rα 受体组装','2'],
 fgf21:['receptorComplex','FGF21','FGF21 与 β-Klotho／FGFR 复合体','β-Klotho'],
 thrb:['nuclear','THRβ','THRβ 配体与核内转录调控'],
 nav18:['channel','NaV1.8','电压门控 NaV1.8 与钠离子通量','Na⁺'],
 ttr:['tetramer','TTR','TTR 四聚体与解离、聚集路径'],
 apoc3:['lipoprotein','ApoC-III','脂蛋白表面的 ApoC-III 与脂质代谢','apoc3'],
 angptl3:['lipaseRegulator','ANGPTL3','ANGPTL3 与脂肪酶相关调节'],
 inhbe:['hepatokine','Activin E','肝源 Activin E 与受体相关组织通信'],
 alk7:['receptorComplex','ALK7','ALK7 与 II 型受体及 SMAD 信号','SMAD'],
 cldn6:['junction','CLDN6','CLDN6 多跨膜抗原与细胞接触界面']
};

function conceptDrawing(kind,label,detail){
 const p=(d,opacity=.62,width=2)=>`<path d="${d}" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"/>`;
 const circle=(x,y,r,fill=.12,stroke=.45)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="currentColor" fill-opacity="${fill}" stroke="currentColor" stroke-opacity="${stroke}" stroke-width="1.5"/>`;
 const ellipse=(x,y,rx,ry,fill=.12)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="currentColor" fill-opacity="${fill}" stroke="currentColor" stroke-opacity=".5" stroke-width="1.5"/>`;
 const text=(x,y,value,size=8,opacity=.8)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="${size}" font-weight="600" fill="currentColor" opacity="${opacity}">${e(value)}</text>`;
 const membrane=(y=63)=>p(`M19 ${y}H171M19 ${y+8}H171`,.16,1.3);
 const arrow=(x,y,vertical=false)=>p(vertical?`M${x} ${y}v15m-4-4 4 4 4-4`:`M${x} ${y}h17m-4-4 4 4-4 4`,.4,1.5);
 const antibody=(x,y,scale=1)=>`<g transform="translate(${x} ${y}) scale(${scale})">${p('M-12-13-6-7 0-1 6-7 12-13M0-1V12M-12-7-6-1M12-7 6-1',.72,2.6)}</g>`;
 const glycan=(x,y)=>p(`M${x} ${y}v-11l-8-8m8 8 8-8`,.5,1.5)+circle(x-8,y-19,3,.3)+`<path d="m${x+8} ${y-23} 4 4-4 4-4-4Z" fill="currentColor" fill-opacity=".35"/>`;
 const receptor=(x,y=59,domains=2)=>p(`M${x} ${y+20}V${y-8}`, .68,3)+Array.from({length:domains},(_,i)=>ellipse(x,y-13-i*12,5.5,7,.12)).join('');
 const paired=()=>membrane()+receptor(78)+receptor(112)+p('M78 80 87 88M112 80l-9 8',.42)+circle(95,94,4,.25);
 const dna=(x=93,y=87,w=45)=>p(`M${x-w/2} ${y-7}q${w/4} 16 ${w/2} 0t${w/2} 0M${x-w/2} ${y+7}q${w/4}-16 ${w/2} 0t${w/2} 0`,.4,1.6)+[0,1,2,3,4].map(i=>p(`M${x-w/2+i*w/4} ${y-5}v10`,.22,1)).join('');
 const gpcr=(shift=0,compact=false)=>`<g transform="translate(${shift} 0)">${p('M51 65V52q0-8 6-8t6 8v23q0 8 6 8t6-8V52q0-8 6-8t6 8v23q0 8 6 8t6-8V52q0-8 6-8t6 8v23q0 8 6 8t6-8V52q0-8 6-8t6 8v13',.66,compact?2.4:3)}${compact?'':circle(96,96,5,.2)+circle(111,99,3,.15)+circle(120,96,2,.2)}</g>`;
 const peptide=(x=87,y=24)=>p(`M${x-18} ${y+2}q7-13 16-3t18-4`,.68,3)+[0,1,2].map(i=>circle(x-12+i*12,y-2,2,.3,0)).join('');
 const contact=()=>p('M25 29q70-18 140 0M25 36q70-18 140 0M25 88q70 18 140 0M25 95q70 18 140 0',.18,1.3);
 const surface=domains=>membrane(78)+receptor(87,76,domains)+antibody(120,28,.9)+p('M110 38 98 44',.28,1.2);
 const name=text(95,115,label,label.length>13?7:8);
 let drawing='';
 switch(kind){
  case 'gpcr':
  case 'gpcrAccessory':
  case 'gpcrPair':
  case 'gpcrAntigen':{
   drawing=membrane(58)+gpcr(kind==='gpcrAccessory'?-9:0);
   if(kind==='gpcrAntigen')drawing+=antibody(96,23,.8);
   else if(detail==='small')drawing+=circle(81,23,5,.3)+p('M85 19l8-4 6 6-3 7',.55,1.6);
   else if(detail==='ring')drawing+=ellipse(86,22,13,7,.2)+p('M73 21q11-12 25-1',.4,2);
   else if(detail==='fragment')drawing+=p('M72 27 78 15 89 19 99 14 105 25 92 30Z',.6,2);
   else if(detail==='orphan')drawing+=circle(87,23,11,0,.2)+text(87,27,'?',11,.5);
   else drawing+=peptide();
   if(kind==='gpcrAccessory')drawing+=p('M139 81V40',.62,3)+ellipse(139,33,7,13,.16)+text(148,97,detail,6.5);
   if(kind==='gpcrPair')drawing+=`<g transform="translate(113 12) scale(.42)">${gpcr(0,true)}</g>`+text(157,71,'1 / 2',7,.5);
   break;
  }
  case 'cytokine':{
   drawing=membrane(66)+receptor(76,65)+receptor(114,65)+p('M76 85h9m29 0h-9',.4)+arrow(95,83,true);
   drawing+=detail==='dimer'?ellipse(88,23,10,7,.22)+ellipse(102,23,10,7,.22):ellipse(95,24,16,10,.22);
   if(detail==='3')drawing+=receptor(95,65,1);
   drawing+=p('M85 33 79 39M105 33l6 6',.28,1.2);
   break;
  }
  case 'trimer':
   drawing=membrane(68)+[66,95,124].map(x=>receptor(x,67,2)).join('')+circle(86,24,9,.2)+circle(104,24,9,.2)+circle(95,36,9,.2)+p('M66 87q29 14 58 0',.3)+circle(95,98,3,.3);
   break;
  case 'sharedSubunit':
   drawing=ellipse(48,41,16,12,.25)+ellipse(73,41,16,12,.1)+ellipse(117,41,16,12,.25)+ellipse(142,41,16,12,.1)+p('M48 61v13h94V61',.28,1.4)+text(48,44,'p40',7)+text(73,44,'p35',7)+text(117,44,'p40',7)+text(142,44,'p19',7)+text(60,92,'IL-12',9)+text(130,92,'IL-23',9);
   break;
  case 'transPresentation':
   drawing=contact()+p('M59 31v21m0-7h17M118 92V62m13 29V62',.6,3)+ellipse(83,50,11,9,.25)+ellipse(112,55,5,8)+ellipse(133,55,5,8)+p('M95 51h7',.3)+arrow(124,75,true);
   break;
  case 'kinase':
   drawing=paired()+ellipse(78,82,7,9,.18)+ellipse(112,82,7,9,.18)+[64,126].map(x=>circle(x,83,3,.35)).join('');
   if(detail==='partner')drawing+=p('M79 28q17-13 34 0',.3,1.4)+circle(96,19,3,.12);
   else drawing+=peptide(95,20)+text(149,31,detail,7,.55);
   break;
  case 'insulin':
   drawing=membrane()+p('M61 82V39q0-12 15-12h38q15 0 15 12v43M76 27v33m38-33v33M76 60h38',.63,3)+ellipse(95,23,10,6,.3)+ellipse(61,85,8,10,.15)+ellipse(129,85,8,10,.15)+p('M73 90q22 14 44 0',.3);
   break;
  case 'receptorComplex':
   drawing=membrane(65)+receptor(76,64,2)+receptor(112,64,3)+ellipse(90,20,14,8,.25)+p('M76 84l9 8m27-8-9 8',.4)+circle(95,96,5,.22)+text(146,89,detail,6.5,.6);
   break;
  case 'ligandChannel':
   drawing=membrane(60)+[69,95,121].map(x=>ellipse(x,61,10,22,.14)).join('')+text(95,19,'ATP',9)+p('M95 24v10m-4-4 4 4 4-4',.45,1.5)+circle(95,42,3,.3)+arrow(95,76,true)+text(153,51,'Na⁺ / Ca²⁺',7,.6);
   break;
  case 'inflammasome':
   drawing=ellipse(45,53,20,16,.12)+text(45,56,'NLRP3',7)+arrow(70,53)+[0,1,2,3,4,5].map(i=>{const angle=i*Math.PI/3;return circle(120+Math.cos(angle)*15,53+Math.sin(angle)*15,7,.16);}).join('')+circle(120,53,5,.28)+p('M136 55l15 9 8 11',.45,2)+circle(151,64,4,.2)+circle(159,75,4,.2)+text(120,23,'ASC',7)+text(148,96,'caspase-1',7,.6);
   break;
  case 'channel':
   drawing=membrane(57)+[55,75,107,127].map(x=>`<rect x="${x}" y="36" width="13" height="49" rx="6" fill="currentColor" fill-opacity=".12" stroke="currentColor" stroke-opacity=".55" stroke-width="1.8"/>`).join('')+circle(98,17,3,.25)+circle(98,31,3,.25)+circle(98,91,3,.25)+arrow(98,52,true)+text(157,34,detail,9,.6);
   break;
  case 'hepatokine':
   drawing=p('M21 42q3-17 25-18l24 7-4 26-32 7-13-9Z',.45,1.7)+p('M33 33v20m11-22v24m11-21v15',.15,1)+circle(82,45,5,.24)+circle(92,45,5,.24)+arrow(101,45)+`<g transform="translate(56 0)">${receptor(80,69,2)+receptor(108,69,2)}</g>`+p('M126 75h39M126 82h39',.15,1.2);
   break;
  case 'cellContact':
  case 'checkpointRecycle':
  case 'homotypic':{
   drawing=contact()+p('M79 26v17m0 32v18',.6,3)+ellipse(79,48,7,10,.18)+ellipse(79,69,7,10,.18);
   drawing+=kind==='homotypic'?p('M108 27v16m0 32v18',.55,3)+ellipse(108,48,7,10,.18)+ellipse(108,69,7,10,.18):p('M109 27v17m0 31v18',.55,3)+ellipse(109,49,8,9,.1)+ellipse(109,68,8,9,.1);
   drawing+=p('M87 58h14',.3,1.4);
   if(detail==='activate')drawing+=p('M139 64v12m-6-6h12',.6,2);
   if(detail==='inhibit')drawing+=p('M134 70h12',.6,2);
   if(detail==='pH')drawing+=text(142,65,'pH',10,.55);
   if(kind==='checkpointRecycle')drawing+=p('M133 77a14 14 0 1 1-1 18m-4-6 4 6 5-4',.4,1.5);
   break;
  }
  case 'costimulation':
   drawing=contact()+[73,95,117].map(x=>p(`M${x} 93V72`,.6,2.5)+ellipse(x,64,5,8,.15)).join('')+circle(85,44,8,.25)+circle(105,44,8,.25)+circle(95,31,8,.25)+p('M73 83q22 15 44 0',.3)+p('M141 64v14m-7-7h14',.55,2);
   break;
  case 'tcr':
   drawing=membrane(62)+p('M78 82V46m31 36V46',.6,3)+ellipse(79,37,7,12,.15)+ellipse(108,37,7,12,.15)+[64,123].map(x=>p(`M${x} 77V50`,.5,2)+ellipse(x,47,4,7,.2)).join('')+p('M85 26h17M64 83l7 7m52-7-7 7',.4,1.5)+circle(94,96,5,.25);
   break;
  case 'balance':
   drawing=contact()+ellipse(95,39,12,8,.23)+receptor(67,83,1)+receptor(123,83,1)+p('M88 47 70 60M102 47l18 13',.3,1.4)+p('M48 81h10M139 77v10m-5-5h10',.6,1.8);
   break;
  case 'myeloid':
   drawing=p('M37 50q2-29 33-29h46q34 6 35 37t-36 40H70q-38-3-33-48Z',.28,1.8)+p('M65 54q7-12 19-1t8 20q-6 11-17-1t-10-18Z',.35,1.5)+receptor(127,46,2)+circle(107,76,4,.15)+circle(120,83,3,.15);
   break;
  case 'phagocytosis':
   drawing=p('M116 23q45 2 43 41t-49 33q-30-6-39-23m43-39q-25 1-33 18',.4,2.2)+circle(64,56,24,.08,.4)+ellipse(64,57,8,11,.15)+p('M86 54h22m-6-6v12',.55,1.8)+p('M124 55q-9 5-2 14t16-2',.3,1.4);
   break;
  case 'glycoReceptor':
   drawing=membrane(78)+receptor(85,77,3)+glycan(117,51)+glycan(144,53)+p('M93 38 105 34',.3,1.4);
   break;
  case 'integrin':
   drawing=membrane(79)+p('M78 93V69L65 50l13-14m32 57V66L96 46l8-12',.66,3)+ellipse(89,28,15,9,.18)+p('M30 17h130M30 11h130',.18,1.3)+p('M89 18v-6',.6,3)+p('M54 98h70',.16,1);
   break;
  case 'antigen':drawing=surface(Number(detail)||2);break;
  case 'gpiAntigen':
   drawing=membrane(77)+ellipse(88,42,13,18,.15)+p('M88 60v10m-5 3 5-3 5 3m-5 0v10',.55,2)+antibody(128,26,.8)+p('M117 36 102 42',.3,1.2);
   break;
  case 'internalization':
   drawing=surface(2)+p('M54 82q9 21 30 17m-4-4 4 4-5 2',.32,1.4)+circle(121,93,12,.05,.3)+circle(121,93,4,.25)+p('M120 82v-4',.3,2);
   break;
  case 'immuneBridge':
   drawing=p('M24 82q-8-41 25-54m85 0q32 16 28 54',.22,2)+p('M59 77V54m72 23V54',.6,3)+ellipse(59,44,7,12,.15)+ellipse(131,44,7,12,.15)+p('M69 44h10m32 0h10',.3,1.3)+antibody(95,42,1)+circle(45,82,9,.1)+circle(144,82,9,.1);
   break;
  case 'sixPassAntigen':
   drawing=membrane(62)+p('M55 75V49q0-9 6-9t6 9v25q0 9 6 9t6-9V49q0-9 6-9t6 9v25q0 9 6 9t6-9V49q0-9 6-9t6 9v26',.62,3)+antibody(91,22,.8);
   break;
  case 'lysosomalProtease':
   drawing=circle(90,57,37,.03,.3)+p('M84 36a19 19 0 1 0 14 25l-14-9V36Z',.55,2)+[120,131,142,153].map(x=>circle(x,42,3,.2)).join('')+p('M122 53h19m-4-4 4 4-4 4',.35,1.4)+circle(148,69,3,.2)+circle(157,69,3,.2);
   break;
  case 'coagulationCascade':
   drawing=ellipse(42,48,16,22,.12)+text(42,51,'XI',9)+arrow(67,48)+ellipse(109,48,16,22,.2)+text(109,51,'XIa',9)+p('M131 54h16m-4-4 4 4-4 4',.35,1.4)+circle(154,81,10,.1,.4)+text(154,84,'IX',8)+p('M112 78q9 15 26 12m-4-4 4 4-5 2',.3,1.3);
   break;
  case 'tetraspan':
   drawing=membrane(62)+p('M67 75V49q0-10 8-10t8 10v24q0 10 8 10t8-10V49q0-10 8-10t8 10v26',.62,3)+antibody(93,23,.8)+circle(142,88,4,.2);
   break;
  case 'junction':
   drawing=p('M24 37h142M24 45h142M24 79h142M24 87h142',.16,1.3)+p('M55 30v20q0 8 6 8t6-8V29m16 1v20q0 8 6 8t6-8V29M72 94V74q0-8 6-8t6 8v20m16 0V74q0-8 6-8t6 8v20',.6,2.7)+p('M61 58 78 66m11-8 17 8',.4,1.5)+antibody(138,22,.7);
   break;
  case 'bcr':
   drawing=membrane(70)+antibody(95,37,1.35)+p('M79 83V58m32 25V58',.55,3)+ellipse(79,55,5,7,.16)+ellipse(111,55,5,7,.16)+p('M79 85l8 9m24-9-8 9',.4)+circle(95,99,3,.3);
   break;
  case 'glycolipid':
   drawing=membrane(77)+[63,94,125].map(x=>p(`M${x-3} 84V70m6 14V70m-3 0V57`,.5,2)+glycan(x,57)+circle(x,24,4,.2)).join('');
   break;
  case 'mucin':
   drawing=membrane(82)+p('M91 91V23',.6,3)+[32,46,60,74].map((y,i)=>glycan(91+(i%2?10:-10),y+7)+p(`M91 ${y}h${i%2?10:-10}`, .4,1.4)).join('')+antibody(139,32,.8);
   break;
  case 'peptideMhc':
   drawing=membrane(80)+p('M87 90V66m-22-22q22 31 44 0M66 43q20 14 43 0',.62,3)+p('M75 44q12-11 26 0',.7,3)+ellipse(116,61,5,9,.14)+p('M80 16 86 28m20-12-6 12',.6,3)+text(95,10,'TCR',7,.55);
   break;
  case 'adhesionAntigen':
   drawing=contact()+p('M76 29v16m36 31v16',.6,3)+[44,55].map(y=>ellipse(76,y,6,8,.15)).join('')+[66,77].map(y=>ellipse(112,y,6,8,.15)).join('')+p('M82 56 106 66',.45,2)+antibody(145,43,.7);
   break;
  case 'membraneEnzyme':
   drawing=membrane(78)+p('M88 91V67',.6,3)+p('M101 31a22 22 0 1 0 9 18l-16-1 7-17Z',.56,2)+circle(117,32,5,.3)+arrow(132,54)+circle(154,54,3,.2)+circle(164,49,2,.2);
   break;
  case 'tissueFactor':
   drawing=membrane(76)+receptor(75,75,2)+ellipse(102,38,11,16,.18)+p('M82 42h8',.4)+arrow(125,48)+circle(153,48,8,.16)+text(153,51,'X',8,.65)+p('M110 61 122 72',.3);
   break;
  case 'recycling':
   drawing=membrane(25)+circle(94,71,27,.03,.28)+p('M68 67q5-17 19-20m-4-4 4 4-5 3M116 79q-2 17-16 20m4 4-4-4 5-2',.45,1.6)+antibody(96,63,.75)+p('M96 83v10',.6,2.5)+text(37,73,'pH',8,.5)+antibody(137,16,.65)+arrow(137,40,true);
   break;
  case 'ldlr':
   drawing=membrane(63)+p('M86 84V48l-9-10',.6,3)+[29,38,47].map(y=>circle(74,y,4,.17)).join('')+circle(54,26,13,.08,.4)+circle(109,36,8,.25)+p('M124 47q23 13 9 37m-3-5 3 5 5-2',.36,1.5)+circle(129,94,11,.07,.3)+p('m124 89 10 10m-9 0 9-10',.3,1.5);
   break;
  case 'lipoprotein':{
   drawing=circle(80,57,31,.06,.35)+circle(80,57,22,.05,.15)+[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>circle(80+Math.cos(i*Math.PI/6)*31,57+Math.sin(i*Math.PI/6)*31,2.8,.23,0)).join('');
   drawing+=[[-10,-7],[7,-10],[-4,10],[12,7]].map(([x,y])=>p(`M${80+x} ${57+y}h7`,.2,2)).join('');
   if(detail==='apoa')drawing+=p('M106 44q17-32 32-17t-3 20 2 19-12 20',.6,3)+[25,40,55,70,85].map(y=>ellipse(137,y,7,5,.1)).join('')+p('M111 51h16',.35,1.5);
   else drawing+=ellipse(112,52,6,10,.36)+text(148,48,'III',11,.6)+p('M122 57h20m-5 8v13',.35,1.5);
   break;
  }
  case 'lipaseRegulator':
   drawing=ellipse(59,30,21,9,.15)+p('M42 36 52 48m24-12-8 12',.4)+p('M110 49a22 22 0 1 0 13 12l-17-2 4-10Z',.5,2)+p('M75 49h15m-2-5v10',.55,1.6)+circle(145,36,11,.1,.3)+circle(160,77,4,.2)+circle(145,83,3,.2);
   break;
  case 'complement':
   drawing=ellipse(58,57,22,26,.12)+p('M54 30q14 26 0 54',.35,1.5)+arrow(87,56)+circle(134,31,9,.23)+p('M109 52 126 37M109 62l17 16',.35,1.5)+p('M128 88a21 21 0 0 1 38 0m-34 0a17 17 0 0 1 30 0',.5,3)+text(150,105,'C5a / C5b',7,.65);
   break;
  case 'ige':
   drawing=membrane(80)+[72,119].map(x=>p(`M${x} 89V70`,.55,3)+antibody(x,53,.8)).join('')+ellipse(95,28,18,8,.25)+p('M82 32v9m25-9v9',.4,1.5)+[62,86,109,132].map(x=>circle(x,99,2,.2)).join('');
   break;
  case 'coagulationBridge':
   drawing=ellipse(55,49,15,19,.16)+ellipse(135,49,15,19,.16)+antibody(95,48,1.4)+p('M68 42h9m36 0h9',.3,1.5)+text(55,52,'IXa',9)+text(135,52,'X',9)+p('M45 84h99',.18,1.2)+arrow(85,84)+circle(154,84,5,.2);
   break;
  case 'protease':
   drawing=p('M82 26a29 29 0 1 0 8 40L69 54l13-28Z',.55,2)+`<path d="m91 39 7 7-7 7-7-7Z" fill="currentColor" fill-opacity=".3"/>`+p('M113 72l14-12 15 12 15-12m-44 24 14-12 15 12 15-12m-30-12v36m15-24v24',.3,1.5);
   break;
  case 'bone':
   drawing=p('M30 28q-13-10-15 1t11 14l17 29q-5 16 7 16t10-14L43 44q9-16-2-19t-11 3Z',.4,1.8)+ellipse(102,40,16,10,.2)+p('M121 40h15m-1-6v12',.6,1.8)+p('M137 88V61q0-12 11-12m10 39V61q0-12-10-12',.5,2.5)+text(107,77,'Wnt',9,.6);
   break;
  case 'nuclear':
   drawing=circle(112,61,37,.03,.28)+ellipse(107,52,11,15,.2)+ellipse(123,52,8,12,.1)+dna(113,84,44)+circle(39,39,6,.25)+arrow(51,39)+p('M89 45h9',.3,1.4);
   break;
  case 'degradation':
   drawing=ellipse(48,54,14,21,.14)+[0,1,2].map(i=>circle(51+i*10,28-i*3,4,.2)).join('')+arrow(73,55)+p('M113 32h27q12 24 0 48h-27q-12-24 0-48Z',.5,2)+[40,49,58,67,76].map(y=>p(`M111 ${y}h31`,.2,1.3)).join('')+p('M151 54l9 3 4-5m-11 16 7 4',.45,2);
   break;
  case 'intracellularKinase':
   drawing=membrane(21)+p('M74 59a24 24 0 1 0 20-25l-3 20-17 5Z',.5,2)+circle(91,45,5,.25)+[120,132,144].map(x=>circle(x,64,3,.2)).join('')+arrow(116,84)+circle(150,84,6,.18)+text(39,42,'ATP',7,.5);
   break;
  case 'smallGtpase':
   drawing=membrane(26)+p('M94 30v13',.55,3)+ellipse(94,61,20,17,.16)+text(94,64,'KRAS',8)+p('M56 51q-14 14-1 28m-5-1 5 1 2-5M135 80q14-15-1-30m5 1-5-1-1 5',.4,1.5)+text(45,44,'GTP',7,.6)+text(148,95,'GDP',7,.6);
   break;
  case 'dnaEnzyme':
   drawing=dna(95,35,125)+dna(95,86,125)+ellipse(95,60,19,25,.09)+p('M85 39v42m20-42v42',.4,3)+p('M88 60h14m-4-4 4 4-4 4',.5,1.5);
   break;
  case 'helicase':
   drawing=p('M23 46h57l61-27M23 57h57l61 27M23 46l8 11m4-11 8 11m4-11 8 11m4-11 8 11',.4,1.6)+ellipse(91,50,17,23,.12)+ellipse(91,50,8,13,.02)+p('M119 41l26-12M119 61l26 12',.35,1.6)+arrow(121,99);
   break;
  case 'amyloid':
   drawing=peptide(43,41)+circle(65,74,5,.2)+circle(77,67,5,.2)+circle(79,80,5,.2)+arrow(90,57)+[0,1,2,3,4].map(i=>p(`M126 ${33+i*11}l12 7 12-7 12 7`,.35+i*.06,2.3)).join('');
   break;
  case 'tetramer':
   drawing=[[54,42],[74,42],[54,64],[74,64]].map(([x,y])=>ellipse(x,y,11,13,.16)).join('')+p('M49 42h30m-30 22h30M64 33v40',.2,1.2)+arrow(92,54)+ellipse(125,54,9,12,.16)+p('M140 54h14m-4-4 4 4-4 4',.3,1.3)+[35,47,59,71].map(y=>p(`M162 ${y}l9 6`,.45,2.3)).join('');
   break;
  default:throw Error('Missing concept drawing: '+kind);
 }
 return drawing+name;
}
function header(target){const favoriteView=location.hash==='#saved';return `<div class="shell"><button class="mobile-shade" data-action="menu-close" aria-label="关闭导航"></button><aside class="sidebar" aria-label="主导航"><a class="brand" href="#index"><span class="brand-mark">${icon('target',23)}</span><span><strong>Targets Hub</strong><small class="brand-subtitle">Target Biology &amp; Functional Assays</small></span></a><div class="nav-caption">EXPLORE</div><nav><a class="nav-item ${!target&&!favoriteView?'active':''}" href="#index">${icon('grid',17)}<span>靶点索引</span><span class="nav-count">${DB.targets.length}</span></a><a class="nav-item ${favoriteView?'active':''}" href="#saved">${icon('star',17)}<span>我的收藏</span><span class="nav-count" id="saved-count">${state.saved.length}</span></a><button class="nav-item" data-action="about">${icon('book',17)}<span>关于本库</span></button></nav><div class="sidebar-rule"></div><div class="nav-caption">TARGETS</div><nav class="target-nav" aria-label="全部靶点">${NAV_TARGETS.map(t=>`<a href="#target/${t.id}" class="target-mini ${target?.id===t.id?'selected':''}" ${target?.id===t.id?'aria-current="page"':''}><span class="dot" style="--tone:${tone(t)}"></span>${e(t.name)}<small style="margin-left:auto;font-size:9px">${t.symbol.split(' / ')[0]}</small></a>`).join('')}</nav><div class="sidebar-bottom"><b>从生物学到实验评价</b>机制 · 药物 · 检测 · 资料<br><span style="display:block;margin-top:13px;font-size:9px;letter-spacing:1px">BIOLOGY · ASSAYS · EVIDENCE</span></div></aside><div class="app-body"><header class="topbar"><button class="mobile-menu" data-action="menu" aria-label="打开导航" aria-expanded="false">${icon('menu',19)}</button><div class="breadcrumb"><a href="#index">Targets Hub</a>${target || favoriteView ? `<span>/</span><strong>${target ? e(target.name) : '我的收藏'}</strong>` : '<strong class="site-name">靶点汇</strong>'}</div><div class="top-actions"><button class="icon-btn" data-action="about" aria-label="查看数据说明">${icon('info',16)}</button></div></header><main id="main" class="main ${target?'detail-main':''}">`;}
const directory=()=>`<details class="target-directory"><summary>浏览全部 ${DB.targets.length} 个靶点主题</summary><div>${DB.targets.map(t=>`<a href="#target/${t.id}">${e(t.name)}</a>`).join('')}</div></details>`;
const shellEnd='</main></div></div>';
function metrics(){return `<div class="summary-strip" aria-label="本版收录概况">${[[DB.targets.length,'靶点主题'],[DB.drugCatalog.length,'收录药物'],[DB.targets.reduce((n,t)=>n+t.assays.length,0),'实验任务'],[DB.targets.reduce((n,t)=>n+t.products.length,0),'技术资源']].map(([n,l])=>`<div class="metric"><b>${String(n).padStart(2,'0')}</b><span>${l}</span></div>`).join('')}</div>`;}
function renderIndex(){observer?.disconnect();currentTarget=null;const favoriteView=location.hash==='#saved';document.title=favoriteView?'我的收藏 · Targets Hub':`Targets Hub | ${SUBTITLE}`;$('#app').innerHTML=header()+`<section class="hero"><div><div class="eyebrow">Target Biology &amp; Functional Assays</div><h1>${favoriteView?'收藏的靶点':'理解靶点，'} ${favoriteView?'':'<em>连接研发。</em>'}</h1><p>${favoriteView?'将关心的靶点放在一起，随时回到机制、药物与实验资料。':'从靶点生物学出发，串联药物作用机制与实验评价。<br>一个入口，连接机制理解、方法选择与可追溯的技术资料。'}</p></div><svg class="hero-art" viewBox="0 0 183 120" fill="none" aria-hidden="true"><circle cx="91" cy="60" r="49" stroke="#dbe3d2"/><circle cx="91" cy="60" r="33" stroke="#dbe3d2" stroke-dasharray="2 5"/><path d="M30 82 91 26l62 59-64 13L30 82Z" stroke="#a8b99e" stroke-width="1"/><path d="m91 26-2 72m-59-16 83-30 40 33" stroke="#ccd5c2"/><circle cx="91" cy="26" r="8" fill="#cbd9be"/><circle cx="30" cy="82" r="6" fill="#cbd9be"/><circle cx="153" cy="85" r="7" fill="#dfb89c"/><circle cx="89" cy="98" r="5" fill="#a8b99e"/><circle cx="113" cy="52" r="11" fill="#f7f8f3" stroke="#7c9871"/><circle cx="113" cy="52" r="4" fill="#7c9871"/></svg></section>${metrics()}<div class="search-wrap">${icon('search',19)}<input id="search" type="search" autocomplete="off" aria-label="搜索靶点、基因、药物或货号" placeholder="搜索靶点、基因、药物或货号…" value="${e(state.q)}"><button class="search-clear" data-action="search-clear" aria-label="清除搜索" ${state.q?'':'hidden'}>×</button><span class="key-hint">/ 搜索</span></div><div id="filter-panel" class="filter-panel"></div><div id="active-filters"></div><div class="results-bar"><div class="results-title">${favoriteView?'已收藏':'全部靶点'}<span id="result-count" role="status" aria-live="polite"></span></div><div class="results-tools"><select class="sort" id="sort" aria-label="靶点排序"><option value="curated">默认排序</option><option value="name">名称 A → Z</option><option value="products">资源数量优先</option></select><div class="view-switch" aria-label="展示方式"><button data-action="view" data-value="grid" aria-label="卡片视图" aria-pressed="${state.view==='grid'}" class="${state.view==='grid'?'active':''}">${icon('grid',13)}</button><button data-action="view" data-value="list" aria-label="列表视图" aria-pressed="${state.view==='list'}" class="${state.view==='list'?'active':''}">${icon('list',13)}</button></div></div></div><div id="results"></div><div class="footnote">${icon('info',13)}<span>本版收录 ${DB.targets.length} 个靶点／通路主题，涵盖靶点生物学、药物机制、核心及拓展实验方法。药物与产品为代表性条目；请结合逐项来源日期和适用边界阅读。</span></div>${directory()}<footer class="index-footer"><span>Targets Hub · Target Biology &amp; Functional Assays<br>内容整理日期 · ${e(DB.updatedOn||DB.reviewDate)}</span><button data-action="about">查看收录与数据说明 ${icon('arrow',12)}</button></footer>`+shellEnd;$('#sort').value=state.sort;renderResults();}
const filterDefs=[['type','靶点类别'],['domains','疾病领域'],['actions','干预方式'],['tasks','检测需求'],['modalities','药物模态'],['resourceKinds','资源类型']];
const vals=(t,k)=>k==='type'?[t.category||t.type]:(Array.isArray(t[k])?t[k]:[t[k]]);
function filterHTML(){return filterDefs.filter(([k])=>state.more||!['actions','modalities','resourceKinds'].includes(k)).map(([k,l])=>{const options=[...new Set(DB.targets.flatMap(t=>vals(t,k)))];return `<div class="filter-row"><span class="filter-label">${l}</span><div class="filter-options" role="group" aria-label="${l}"><button class="filter-opt ${!state.filters[k].length?'active':''}" data-action="filter-all" data-key="${k}" aria-pressed="${!state.filters[k].length}">全部</button>${options.filter((v,i)=>i<8||state.expandedFilters.includes(k)||state.filters[k].includes(v)).map(v=>`<button class="filter-opt ${state.filters[k].includes(v)?'active':''}" data-action="filter" data-key="${k}" data-value="${e(v)}" aria-pressed="${state.filters[k].includes(v)}" title="库内共 ${DB.targets.filter(t=>vals(t,k).includes(v)).length} 个主题；同组多选为或"><span>${e(v)}</span><small>${DB.targets.filter(t=>vals(t,k).includes(v)).length}</small></button>`).join('')}${options.length>8?`<button class="filter-opt filter-expand" data-action="filter-expand" data-key="${k}" aria-expanded="${state.expandedFilters.includes(k)}">${state.expandedFilters.includes(k)?'收起':`展开 ${options.length} 项`}</button>`:''}</div></div>`;}).join('')+`<button class="filter-more" data-action="more" aria-expanded="${state.more}">${state.more?'收起更多筛选':'更多筛选 · 干预方式 / 药物模态 / 资源类型'} ${icon('chevron',12)}</button>`;}
const normalized=s=>String(s).toLocaleLowerCase().replace(/[\s\-‐‑–—]/g,'');
function matches(t){const query=state.q.trim().split(/\s+/).filter(Boolean).map(normalized);const hay=normalized([t.name,t.subtitle,t.symbol,t.english,t.type,...t.domains,...t.aliases,...t.drugs.flatMap(d=>[d.name,d.en,d.brand,d.modality,d.target]),...t.assays.flatMap(a=>[a.title,a.tag]),...t.products.flatMap(p=>[p.vendor,p.name,p.sku,p.kind])].join(' '));return query.every(q=>hay.includes(q))&&filterDefs.every(([k])=>!state.filters[k].length||state.filters[k].some(v=>vals(t,k).includes(v)));}
function renderResults(){const favoriteView=location.hash==='#saved';let results=DB.targets.filter(t=>matches(t)&&(!favoriteView||state.saved.includes(t.id)));if(state.sort==='name')results.sort((a,b)=>a.name.localeCompare(b.name,'en'));if(state.sort==='products')results.sort((a,b)=>b.products.length-a.products.length);const total=results.length;const pages=Math.max(1,Math.ceil(total/state.pageSize));state.page=Math.min(state.page,pages);results=results.slice((state.page-1)*state.pageSize,state.page*state.pageSize);$('#filter-panel').innerHTML=filterHTML();$('#result-count').textContent=`${total} 个主题`;$('.search-clear').hidden=!state.q;const chips=filterDefs.flatMap(([k])=>state.filters[k].map(v=>`<button class="filter-chip" data-action="filter" data-key="${k}" data-value="${e(v)}" aria-label="移除筛选 ${e(v)}">${e(v)} ×</button>`));if(state.q)chips.unshift(`<button class="filter-chip" data-action="search-clear">搜索：${e(state.q)} ×</button>`);$('#active-filters').innerHTML=chips.length?`<div class="active-filters">${chips.join('')}<button class="reset-link" data-action="reset">清除全部</button></div>`:'';if(!results.length){$('#results').innerHTML=`<div class="empty">${icon(favoriteView?'star':'search',26)}<h3>${favoriteView&&!state.saved.length?'还没有收藏的靶点':'没有找到匹配的靶点'}</h3><p>${favoriteView&&!state.saved.length?'点击靶点卡片上的星标，建立自己的阅读清单。':'试试减少筛选条件，或使用靶点名、药物英文名及货号搜索。'}</p>${favoriteView&&!state.saved.length?'<a class="primary-btn" href="#index">浏览全部靶点</a>':'<button class="primary-btn" data-action="reset">清除搜索与筛选</button>'}</div>`;}else if(state.view==='list'){$('#results').innerHTML=`<div class="table-wrap"><table class="index-table"><thead><tr><th scope="col">靶点</th><th scope="col">类别</th><th scope="col">疾病领域</th><th scope="col">干预方式</th><th scope="col">内容</th><th scope="col">收藏</th></tr></thead><tbody>${results.map(t=>`<tr><td><a href="#target/${t.id}">${e(t.name)}<small>${e(t.subtitle)}</small></a></td><td>${e(t.type)}</td><td>${e(t.domains.join(' · '))}</td><td>${e(t.actions.join(' · '))}</td><td>${t.drugs.length} 药物 · ${t.assays.length} 实验任务</td><td>${saveButton(t)}</td></tr>`).join('')}</tbody></table></div>`;}else{$('#results').innerHTML=`<div class="card-grid">${results.map(card).join('')}</div>`;}if(total>state.pageSize)$('#results').insertAdjacentHTML('beforeend',`<nav class="pagination" aria-label="索引分页"><button data-action="page" data-value="${state.page-1}" ${state.page===1?'disabled':''}>上一页</button><span>第 ${state.page} / ${pages} 页 · 每页 ${state.pageSize} 项</span><button data-action="page" data-value="${state.page+1}" ${state.page===pages?'disabled':''}>下一页</button></nav>`);document.querySelectorAll('[data-action="view"]').forEach(b=>{b.classList.toggle('active',b.dataset.value===state.view);b.setAttribute('aria-pressed',String(b.dataset.value===state.view));});publicLinks();}
function saveButton(t){const on=state.saved.includes(t.id);return `<button class="icon-btn ${on?'saved':''}" data-action="save" data-id="${t.id}" aria-label="${on?'取消收藏':'收藏'} ${e(t.name)}" aria-pressed="${on}">${icon('star',16)}</button>`;}
function card(t){const order=DB.targets.indexOf(t)+1;return `<article class="target-card color-${t.color}"><div class="card-art"><span class="topic-category">${e(t.type)}</span><span class="card-order">TARGET / ${String(order).padStart(2,'0')}</span>${graphic(t.id)}</div><div class="card-body"><div class="card-heading"><h2>${e(t.name)}</h2>${saveButton(t)}</div><div class="card-subtitle">${e(t.subtitle)} · ${e(t.symbol.split(' / ')[0])}</div><p class="card-desc">${e(t.summary)}</p><div class="tags">${[...t.domains,...t.actions].map(v=>`<span class="tag">${e(v)}</span>`).join('')}</div><div class="card-metadata"><span>${icon('file',12)}${t.drugs.length} 代表药物</span><span>${icon('flask',12)}${t.assays.length} 实验任务</span></div></div><div class="card-footer"><small>查看逐项来源与核对范围</small><a class="card-link" href="#target/${t.id}" aria-label="查看 ${e(t.name)} 靶点详情">查看靶点 ${icon('arrow',14)}</a></div></article>`;}
const refs=(t,ids)=>ids.map(id=>{const i=t.sources.findIndex(s=>s.id===id);return `<a class="citation" href="#target/${t.id}/ref-${id}" aria-label="来源 ${i+1}：${e(t.sources[i].title)}">[${i+1}]</a>`;}).join('');
const sectionHead=(n,title,small)=>`<div class="section-heading"><span class="section-no">${n}</span><h2>${title}</h2><small>${small}</small></div>`;
function drugSection(t){
 return `<section id="drugs" class="section">${sectionHead('二','药物与作用机制',`${t.drugs.length} 条关联药物`)}
 <p class="section-lead">直接靶向本页分子或通路的代表药物，也收录以其为作用端之一的双抗及多受体药物。每项分别注明地区与来源范围；同一药物可关联多个靶点页。</p>
 ${!t.drugs.length?'<div class="content-gap">本页暂未录入完成来源核对的代表药物；可先查阅生物学、实验方法及所列研究资料。药物表为空不代表该靶点没有药物或研发项目。</div>':''}<div class="table-wrap" ${!t.drugs.length?'hidden':''}><table class="drug-table"><thead><tr><th scope="col">药物 / 品牌</th><th scope="col">完整作用对象与模态</th><th scope="col">作用机制 / 本页重点</th><th scope="col">地区 / 状态</th></tr></thead><tbody>${t.drugs.map(d=>`<tr id="drug-${e(d.id)}" class="${d.relatedTargets.length>1?'shared-drug':''}"><td><b>${e(d.name)}</b><small>${e(d.en)}</small><small>${e(d.brand)}</small><small>${e(d.company)}</small></td><td><span class="drug-target">${e(d.target)}</span><div>${e(d.modality)}</div>${d.relatedTargets.length>1?'<small class="shared-label">跨靶点关联</small>':''}</td><td>${e(d.action)}${refs(t,[d.ref])}<small class="drug-context">${e(d.context)}</small>${d.approvalNote?`<small class="approval-note">${e(d.approvalNote)}</small>`:''}${d.relatedTargets.filter(id=>id!==t.id).map(id=>{const other=DB.targets.find(x=>x.id===id);return `<a class="drug-relation" href="#target/${id}/drug-${d.id}">另见 ${e(other.name)} 页中的同一药物 ${icon('arrow',12)}</a>`;}).join('')}</td><td><span class="status-label">${e(d.status)}</span><small>${e(d.region)}</small></td></tr>`).join('')}</tbody></table></div>
 ${t.id==='glp1'?'<p class="section-note">多受体肽类激动剂与双特异性抗体是不同模态。替尔泊肽同时作用 GIPR／GLP-1R，不归为“双抗”。</p>':''}</section>`;
}
function inlineProductConfiguration(t,p,primary){
 if(!t.inlineProductDetails||!primary)return '';
 return `<div class="inline-product-config"><dl><div><dt>形式 / 任务</dt><dd>${e(p.format)} · ${e(p.task)}</dd></div>${p.validation?`<div><dt>验证范围</dt><dd>${e(p.validation)}</dd></div>`:''}<div><dt>配置边界</dt><dd>${e(p.boundary)}${refs(t,[p.ref,...(p.relatedRefs||[])])}</dd></div></dl><small class="inline-product-status">${e(p.origin)} · ${e(p.status)}</small></div>`;
}
function assayResourceLinks(t,a){
 if(!t.methodResourcePilot)return '';
 return `<div class="assay-resources"><div class="assay-resources-heading"><h4>关联产品与方法资料</h4><span>按读数选择与配套</span></div>
 ${a.resourceLinks.map(link=>{const p=t.products.find(p=>p.id===link.productId),s=t.sources.find(s=>s.id===p.ref);const primary=t.resourcesMode==='literature'&&t.assays.find(method=>method.resourceLinks?.some(item=>item.productId===p.id))?.id===a.id;return `<article class="assay-resource"${primary?` id="product-${e(p.id)}"`:''}><div class="assay-resource-top"><span class="fit-badge ${link.fit}">${link.fit==='direct'?'对应读数':'需配套验证'}</span><span>${e(p.vendor)} · ${e(p.sku)}</span></div><h4>${e(p.name)}</h4><div class="assay-resource-readout">${e(p.kind)} · ${e(p.readout)}</div><dl>${t.resourcesMode==='literature'?`<div><dt>模型 / 配置</dt><dd>${e(p.model)}</dd></div>`:''}<div><dt>用于本方法</dt><dd>${e(link.use)}</dd></div><div><dt>还需配套</dt><dd>${e(link.needs)}</dd></div>${link.evidence?`<div><dt>公开验证</dt><dd>${e(link.evidence)}${link.evidenceRefs?.length?refs(t,link.evidenceRefs):''}</dd></div>`:''}${link.limit&&!(t.inlineProductDetails&&primary&&link.limit===p.boundary)?`<div><dt>适配边界</dt><dd>${e(link.limit)}</dd></div>`:''}</dl>${inlineProductConfiguration(t,p,primary)}<div class="assay-resource-actions">${t.resourcesMode==='literature'?'':`<a href="#target/${t.id}/product-${p.id}">查看产品配置 ${icon('arrow',12)}</a>`}<a href="${e(s.url)}" target="_blank" rel="noopener noreferrer">厂商资料 ${icon('external',11)}</a></div>${t.methodResourcePilot.version>=2?`<small class="association-review">${s.checkedOn?'产品来源核对 '+e(s.checkedOn):e(s.reviewState||'来源核对日期待确认')} · 关联整理 ${e(t.methodResourcePilot.date)}</small>`:''}</article>`;}).join('')}
 ${a.methodRefs.length?`<div class="method-references"><strong>方法资料</strong>${a.methodRefs.map(id=>{const s=t.sources.find(s=>s.id===id);return `<a href="#target/${t.id}/ref-${id}">${e(s.title)} ${icon('arrow',11)}</a>`;}).join('')}</div>`:''}
 ${a.resourceGap?`<p class="assay-resource-gap"><strong>尚待关联</strong>${e(a.resourceGap)}</p>`:''}</div>`;
}
function productMethodLinks(t,p){
 if(!t.methodResourcePilot)return '';
 const linked=t.assays.filter(a=>a.resourceLinks.some(link=>link.productId===p.id));
 return linked.length?`<div class="product-methods"><strong>关联实验方法</strong>${linked.map(a=>`<a href="#target/${t.id}/method-${a.id}">${e(a.title)} ${icon('arrow',11)}</a>`).join('')}</div>`:'';
}
function assaySection(t){
 let index=0;
 return `<section id="assays" class="section">${sectionHead('三','关键实验与评价方法',`${t.assays.length} 项评价任务`)}
 <p class="section-lead">${e(t.assayPolicy)}</p>
 ${t.methodResourcePilot?`<div class="assay-link-overview"><strong>实验方法 → 产品 → 技术资料</strong><span>${t.assays.length} 项方法 · ${t.products.length} 项产品／平台 · ${t.assays.reduce((n,a)=>n+a.resourceLinks.length,0)} 条关联</span><p>${t.resourcesMode==='literature'?'展开方法可查看关联产品／服务、检测读数、配套要求与适用边界；技术资料和文献集中见第四部分。':'展开方法可查看适用读数、配套组件与待补内容；产品配置中可返回相应实验。'}</p>${t.methodResourcePilot.version>=2?'<p class="association-legend"><b>对应读数</b>：覆盖所述检测事件。<b>需配套验证</b>：只覆盖方法的一部分，或需自建模型。两类均需确认项目适配与批次性能。</p>':''}</div>`:""}
 <div class="assay-toolbar"><div class="assay-group-links"><a href="#target/${t.id}/assay-core">常用核心 ${t.assays.filter(a=>a.group==='core').length}</a><a href="#target/${t.id}/assay-mechanism">机制拓展 ${t.assays.filter(a=>a.group==='mechanism').length}</a></div><div><button data-action="assay-expand" data-value="open">展开全部</button><span> / </span><button data-action="assay-expand" data-value="close">收起全部</button></div></div>
 ${[['core','常用核心评价','结合、主要功能与项目常用的细胞终点'],['mechanism','机制拓展评价','信号调节、运输、时间特征与多作用端机制']].map(([key,label,sub])=>`<div class="assay-group" id="assay-${key}"><h3 class="assay-group-heading">${label}<small>${sub}</small></h3><div class="assay-stack">${t.assays.filter(a=>a.group===key).map((a,i)=>{index++;const ev=Array.isArray(a.evidence)?a.evidence:[a.evidence];return `<details class="assay ${t.methodResourcePilot?'has-resource-links':''}" ${a.id?`id="method-${e(a.id)}"`:""} ${i===0?'open':''}><summary><span class="assay-number">${String(index).padStart(2,'0')}</span><h3>${e(a.title)}${t.methodResourcePilot?`<small class="assay-link-count">${a.resourceLinks.length?a.resourceLinks.length+" 项关联产品":"待匹配产品"}</small>`:""}</h3><span class="tag">${e(a.tag)}</span>${icon('chevron',14)}</summary><div class="assay-inner"><p class="assay-question">${e(a.question)}</p><dl class="assay-description"><div class="span-full"><dt>模型与方法</dt><dd>${e(a.model)}</dd></div><div><dt>检测读数</dt><dd>${e(a.readout)}</dd></div><div><dt>支持的判断</dt><dd>${e(a.decision)}</dd></div></dl><p class="assay-limit"><strong>解释边界</strong>　${e(a.limit)}</p>${a.example?`<p class="assay-example"><strong>研究／研发应用</strong>　${e(a.example)}</p>`:''}${assayResourceLinks(t,a)}<div class="evidence">${ev.map(label=>`<span class="evidence-pill ${label==='实验设计建议'?'suggestion':''}">${e(label)}</span>`).join('')}<span>依据 ${refs(t,a.refs)}</span></div></div></details>`;}).join('')}</div></div>`).join('')}</section>`;
}
function productCards(t){return t.products.length?t.products.map(p=>{const s=t.sources.find(s=>s.id===p.ref);return `<article class="product" ${p.id?`id="product-${e(p.id)}"`:""}><div class="product-head"><div><div class="product-vendor"><span class="resource-kind">${e(p.kind)}</span>${e(p.vendor)}</div><h3>${e(p.name)}</h3><div class="product-sku">${e(p.sku)}</div></div><a href="${e(s.url)}" target="_blank" rel="noopener noreferrer">来源资料 ${icon('external',12)}</a></div><div class="product-provenance"><span>${e(p.origin)} · ${s.checkedOn?"来源核对 "+e(s.checkedOn):e(s.reviewState||"原资料，未重访")}</span><span class="resource-status">${e(p.status)}</span></div><dl class="product-specs"><div><dt>形式 / 任务</dt><dd>${e(p.format)}<br>${e(p.task)}</dd></div><div><dt>模型 / 受体背景</dt><dd>${e(p.model)}</dd></div><div><dt>读数</dt><dd>${e(p.readout)}</dd></div></dl>${p.validation?`<div class="product-validation"><strong>公开验证范围</strong>${e(p.validation)}</div>`:''}<div class="product-boundary">${e(p.boundary)}${refs(t,[p.ref,...p.relatedRefs])}</div>${productMethodLinks(t,p)}</article>`;}).join(''):'<div class="content-gap">本页技术来源见下方原始研究和监管资料；具体商业产品及货号尚待逐项核验，暂不列为可采购产品。</div>';}

function biologyMechanismMap(t){
 const map=t.biologyMap;
 const textMap=`<div class="bio-map-root"><strong>${e(map.root.title)}</strong><span>${e(map.root.sub)}</span></div><div class="bio-map-branches">${map.branches.map(branch=>`<div class="bio-branch ${e(branch.tone||'activation')}"><h4>${e(branch.title)}</h4>${branch.nodes.map((node,i)=>`${i?`<span class="bio-map-arrow" aria-hidden="true">${branch.relation==='topics'?'·':'↓'}</span>`:''}<div class="bio-map-node"><strong>${e(node.title)}</strong><small>${e(node.sub)}</small></div>`).join('')}</div>`).join('')}</div><div class="bio-map-conclusion">${e(map.conclusion)}</div>`;
 const image=map.image;
 const imageUrl=image?`${SITE.root||''}${image.src}`:'';
 return `<figure class="bio-map${image?' bio-map-illustrated':''}" id="bio-mechanism" aria-labelledby="bio-map-title"><header><span class="eyebrow">MECHANISM MAP</span><h3 id="bio-map-title">${e(map.title)}</h3><p>${e(map.intro)}</p></header>${image?`<a class="bio-map-image-link" href="${e(imageUrl)}" target="_blank" rel="noopener noreferrer" aria-label="查看 ${e(t.name)} 机制图原图（在新标签页打开）"><img class="bio-map-image" src="${e(imageUrl)}" alt="${e(image.alt)}" width="${image.width}" height="${image.height}" decoding="async"></a><div class="bio-map-image-tools"><span>图内含中文机制注释</span><a href="${e(imageUrl)}" target="_blank" rel="noopener noreferrer">查看原图 ${icon('external',12)}</a><a href="${e(imageUrl)}" download="${e(t.id)}-mechanism-map.png">下载图片 ${icon('file',12)}</a></div><details class="bio-map-text"><summary>阅读文字版机制说明</summary>${textMap}</details>`:textMap}<figcaption>${image?e(image.caption||'原创机制示意 · 实线箭头表示作用方向，T 形线表示抑制，虚线表示依赖情境的联系；不代表定量强弱或完整分子网络。概念图不表示所有分支在同一细胞同时发生；机械感受分支依据特定心肌与压力负荷模型。'):'原创机制示意 · 箭头表示所列关系与作用方向，不代表定量强弱或完整分子网络。'+e(map.note)} 依据 ${refs(t,map.refs)}</figcaption></figure>`;
}
function biologySketch(kind){
 const paths={
  receptor:'<path d="M8 38h104M8 50h104" stroke="#a7c3b4" stroke-width="7"/><g fill="#dceade" stroke="#386c60">'+Array.from({length:7},(_,i)=>`<rect x="${27+i*10}" y="22" width="7" height="46" rx="3.5"/>`).join('')+'</g><path d="M37 22q1.5-11 3 0m7 0q1.5-11 3 0m7 0q1.5-11 3 0m7 0q1.5-11 3 0m7 0q1.5-11 3 0m7 0q1.5-11 3 0"/>',
  bone:'<path d="M37 17c-10-11-23 2-15 12-8 10 5 23 15 12l45 32c10 11 23-2 15-12 8-10-5-23-15-12Z" fill="#eee0c5"/><path d="m42 32 29 21m-24-14 21 16"/>',
  gut:'<path d="M24 19c-11 0-16 14-8 21-4 11 12 18 19 9 12 3 19-10 12-17 2-11-14-18-23-13Z" fill="#dfe9da"/><path d="M72 15v22c-14-7-24 5-20 20 5 21 35 21 43 3 9-20-8-35-16-24V15" fill="#efdbd2"/><path d="M40 55q8 20 27 20M24 26v11m-5-6h11"/>',
  heart:'<path d="M59 76C32 61 19 43 28 29c8-12 23-9 31 2 8-11 23-14 31-2 9 14-4 32-31 47Z" fill="#f1d4c8"/><path d="m18 49 20 0 7-11 9 24 9-20 7 7h31"/>',
  water:'<path d="M38 20c-12 1-20 12-19 25s12 23 23 19c9-3 8-13 0-16-8-4-8-9-2-14 6-5 6-13-2-14Zm44 0c12 1 20 12 19 25S89 68 78 64c-9-3-8-13 0-16 8-4 8-9 2-14-6-5-6-13 2-14Z" fill="#dce8ef"/><path d="M49 59v15m22-15v15M60 15v30m-5-7 5 7 5-7"/>',
  muscle:'<path d="M18 37c17 0 19-18 42-18s25 18 42 18v18c-17 0-19 18-42 18S35 55 18 55Z" fill="#f2dfca"/><path d="M24 43c18 0 21-15 36-15s18 15 36 15M24 49c18 0 21 15 36 15s18-15 36-15M31 46h58M42 34v24m18-28v32m18-28v24"/>',
  traffic:'<path d="M12 22h32q0 25 16 25t16-25h32" stroke="#88aabd" stroke-width="6"/><circle cx="60" cy="68" r="13" fill="#e3edf2"/><path d="M34 41c-17 22-8 36 7 35m-5-5 5 5-6 3M82 69c24-6 22-21 13-27m1 7-1-7 7 1"/>'
 };
 return `<svg class="bio-sketch" viewBox="0 0 120 90" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[kind]||paths.receptor}</svg>`;
}
function calcrBiologyVisual(group){
 if(group.visual==='calcr-assembly')return `<div class="bio-cell-diagram"><div class="bio-signal-panel bio-receptor-family"><span class="bio-diagram-kicker">CALCR 核心</span><div class="bio-family-core">${biologySketch('receptor')}<strong>CALCR / CTR</strong><small>七跨膜 B1 类受体 · 可独立响应降钙素</small></div><div class="bio-combination-grid"><span>＋ RAMP1</span><strong>AMY1</strong><span>＋ RAMP2</span><strong>AMY2</strong><span>＋ RAMP3</span><strong>AMY3</strong></div><small class="bio-diagram-note">RAMP 为单跨膜辅助蛋白；剪接体与组装比例影响实际受体群。</small></div><div class="bio-traffic-panel bio-receptor-family"><span class="bio-diagram-kicker">CALCRL 核心 · 另一受体</span><div class="bio-family-core">${biologySketch('receptor')}<strong>CALCRL / CLR</strong><small>与 CALCR 使用不同的受体核心</small></div><div class="bio-combination-grid"><span>＋ RAMP1</span><strong>CGRP 受体</strong><span>＋ RAMP2</span><strong>AM1</strong><span>＋ RAMP3</span><strong>AM2</strong></div><small class="bio-diagram-note">AM2 ≠ AMY3；辅助蛋白相同，不能合并功能解释。</small></div></div><div class="bio-diagram-takeaway">两类肽家族，共享相关受体谱 <span>降钙素主要来自甲状腺 C 细胞；胰淀素来自胰岛 β 细胞。鲑降钙素并非 AMY3 专属工具。</span></div>`;
 if(group.visual==='calcr-signals')return `<div class="bio-cell-diagram"><div class="bio-signal-panel"><span class="bio-diagram-kicker">主要功能入口</span><div class="bio-signaling-chain"><strong>CALCR / AMYR</strong><span aria-hidden="true">→</span><strong>Gs</strong><span aria-hidden="true">→</span><strong>腺苷酸环化酶</strong></div><div class="bio-readout"><span aria-hidden="true">↑</span> cAMP 升高</div><div class="bio-optional-output"><span>ERK、Gq / PLC / Ca²⁺ 等输出依赖情境</span><span>RAMP3 可改变胞外结构到信号输出的传递</span></div><small>重构细胞中的耦联能力，需与原生组织的主导机制区分。</small></div><div class="bio-traffic-panel"><span class="bio-diagram-kicker">构建与时间共同影响反应</span><div class="bio-traffic-story">${biologySketch('traffic')}<div><strong>膜定位 · 内化 · 再次响应</strong><span>具体运输与持续信号按模型验证</span></div></div><div class="bio-process-distinction"><span><b>CT(a) / CT(b)</b>16 aa 插入可改变功能与内化</span><span><b>β-arrestin 招募</b>与受体内化是不同读数</span></div><small class="bio-diagram-note">人 CT(a) 的持续信号证据，不能直接迁移到所有 AMYR。</small></div></div>`;
 if(group.visual==='calcr-organs')return `<div class="bio-organ-cards bio-organ-pair"><div class="bio-organ-card">${biologySketch('bone')}<h5>骨与钙调节</h5><p>破骨细胞响应＋骨重塑耦联</p><small>CALCR 缺失及破骨细胞特异小鼠模型</small><span>区分基础钙稳态、应激与药理效应；不自动归为 AMY3 专属作用。</span></div><div class="bio-organ-card">${biologySketch('gut')}<h5>胰岛—后脑—胃功能</h5><p>饱腹、胃排空与餐后调节</p><small>动物局部 Calcr 干预＋人体普兰林肽药效</small><span>区域 CALCR 轴与整体胰淀素效应需要分别解释，尚未拆分全部 AMY 亚型贡献。</span></div></div>`;
 if(group.visual==='calcr-attribution')return `<div class="bio-stimulus-compare"><div class="bio-stimulus-card"><span class="bio-diagram-kicker">受体层面的证据</span><strong>结构与细胞药理谱</strong><span class="bio-connector" aria-hidden="true">↓</span><span class="bio-mini-receptor">CALCR · AMY1 · AMY2 · AMY3</span><p>在明确构建中比较识别、Gs 招募、cAMP 与信号持续性。</p></div><div class="bio-stimulus-card bio-stretch-card"><span class="bio-diagram-kicker">整体作用的证据</span><strong>暴露与组织反应</strong><span class="bio-connector" aria-hidden="true">↓</span><span class="bio-mini-receptor">时程 · 可到达组织 · 功能终点</span><p>独立评价组织与人体结果，再解析各受体可能的贡献。</p></div></div><div class="bio-diagram-takeaway">AMYR 相对选择性 ≠ AMY3 特异性 <span>Cagrilintide 与鲑降钙素具有跨受体作用，单条 AMY3 曲线不能完成整体效应归因。</span></div>`;
 return '';
}
function biologyReadingVisual(group,t){
 if(!group.visual)return '';
 const sourceIds=group.refs.map(n=>typeof n==='number'?`apj-bio-20261030-${n}`:n);
 let content=calcrBiologyVisual(group);
 if(group.visual==='apj-inputs')content=`<div class="bio-inputs-diagram"><div class="bio-ligand-family"><span class="bio-diagram-kicker">APLN 基因</span><strong>Apelin 前体 · 77 aa</strong><span class="bio-connector" aria-hidden="true">↓</span><div class="bio-peptide-parent">proapelin</div><div class="bio-peptide-fan"><span>apelin-36</span><span>apelin-17</span><span>apelin-13</span></div><small>不同加工产物；并非必须逐级剪短</small><small class="bio-diagram-note">PCSK3 可直接生成 apelin-13（体外）</small></div><div class="bio-receptor-hub">${biologySketch('receptor')}<strong>APJ / APLNR</strong><span>两类内源性肽配体汇入同一受体</span><small>七跨膜 GPCR</small></div><div class="bio-ligand-family bio-ela-family"><span class="bio-diagram-kicker">APELA 基因</span><strong>ELA / Elabela / Toddler</strong><span class="bio-connector" aria-hidden="true">↓</span><div class="bio-peptide-parent">独立的肽配体家族</div><small>与 Apelin 具有不同的基因来源</small><small class="bio-diagram-note">早期发育遗传证据＋哺乳动物细胞药理</small></div></div>`;
 if(group.visual==='apj-signaling')content=`<div class="bio-cell-diagram"><div class="bio-signal-panel"><span class="bio-diagram-kicker">信号选择</span><div class="bio-signaling-chain"><strong>APJ</strong><span aria-hidden="true">→</span><strong>Gi/o</strong><span class="bio-inhibit" aria-label="抑制">⊣</span><strong>腺苷酸环化酶</strong></div><div class="bio-readout"><span aria-hidden="true">↓</span> cAMP 生成下降</div><div class="bio-optional-output"><span>可连接 ERK / Akt</span><span>Gq、β-arrestin 相关输出依赖情境</span></div><small>配体形式、受体伙伴和细胞背景共同影响输出</small></div><div class="bio-traffic-panel"><span class="bio-diagram-kicker">受体位置与信号适应</span><div class="bio-traffic-story">${biologySketch('traffic')}<div><strong>膜表面 ⇄ 内部区室</strong><span>内吞与恢复 · 路径随模型变化</span></div></div><div class="bio-process-distinction"><span><b>内吞</b>受体位置变化</span><span><b>脱敏</b>信号反应减弱</span></div><small class="bio-diagram-note">两者可分离；β-arrestin1 并非所有内吞模型的必需因子</small></div></div>`;
 if(group.visual==='apj-organs')content=`<div class="bio-organ-cards"><div class="bio-organ-card">${biologySketch('heart')}<h5>心肌与血管</h5><p>心肌收缩＋血管反应</p><small>人体急性研究与离体人组织</small><span>净效应依赖内皮状态与血管床。</span></div><div class="bio-organ-card">${biologySketch('water')}<h5>水分平衡</h5><p>下丘脑—AVP—排水调节</p><small>啮齿动物中枢干预与基因缺失</small><span>放回水合状态与完整回路理解。</span></div><div class="bio-organ-card">${biologySketch('muscle')}<h5>代谢与肌肉</h5><p>糖利用＋肌肉适应</p><small>动物干预与人体观察</small><span>分开理解人体关联和动物获益。</span></div></div>`;
 if(group.visual==='apj-stimuli')content=`<div class="bio-stimulus-compare"><div class="bio-stimulus-card"><span class="bio-diagram-kicker">肽配体输入</span><strong>Apelin</strong><span class="bio-connector" aria-hidden="true">↓</span><span class="bio-mini-receptor">APJ</span><span class="bio-connector" aria-hidden="true">↓</span><b>Gi 相关输出</b><p>药理浓度 Apelin 可对抗模型中的牵张肥厚反应。</p></div><div class="bio-stimulus-card bio-stretch-card"><span class="bio-diagram-kicker">机械输入</span><strong>机械牵张</strong><span class="bio-connector" aria-hidden="true">↓</span><span class="bio-mini-receptor">APJ</span><span class="bio-connector" aria-hidden="true">↓</span><b>β-arrestin 相关输出</b><p>特定心肌与压力负荷模型中，与肥厚反应相关。</p></div></div><div class="bio-diagram-takeaway">受体缺失 ≠ 配体缺失 <span>同一模型中的干预结果需要分别解读。</span></div>`;
 return `<figure class="bio-reading-figure bio-visual-${e(group.id)}"><div class="bio-figure-heading"><span>图解</span><h4>${e(group.visualTitle||{'apj-inputs':'两类配体，汇入同一受体','apj-signaling':'信号如何改变，受体如何调整','apj-organs':'三个功能场景，三种证据背景','apj-stimuli':'同一受体，两种输入方式'}[group.visual])}</h4></div>${content}<figcaption>概念示意 · ${e(group.note||(group.visual==='apj-stimuli'?'限于所列心肌与压力负荷模型。':group.visual==='apj-organs'?'并列展示功能场景，不表示固定串联通路。':'所列联系需结合具体配体与模型理解。'))} 依据 ${refs(t,sourceIds)}</figcaption></figure>`;
}
function biologyReadingTopics(t){
 const reading=t.biologyReading;
 return `<div class="bio-reading-groups">${reading.groups.map(group=>`<section class="bio-reading-group" aria-labelledby="bio-group-${e(group.id)}"><header class="bio-group-heading"><div><span class="bio-diagram-kicker">${e(group.level)}</span><h3 id="bio-group-${e(group.id)}">${e(group.title)}</h3><p>${e(group.question)}</p></div></header>${biologyReadingVisual(group,t)}<div class="bio-topics">${group.topics.map(i=>{const b=t.biology[i],topic=reading.topics[i];return `<article class="bio-topic bio-topic-layered" id="bio-topic-${i+1}"><header><span>${String(i+1).padStart(2,'0')}</span><h3>${e(b.title)}</h3></header><div class="bio-topic-body">${(b.paragraphs||[{text:b.text,refs:b.refs}]).map(p=>`<p>${e(p.text)}${refs(t,p.refs||b.refs)}</p>`).join('')}</div><ul class="bio-evidence-list" aria-label="研究证据与适用背景">${topic.evidence.map(([kind,note,sourceIds])=>`<li><span class="bio-evidence-kind">${e(kind)}</span><span>${e(note)}${sourceIds?.length?refs(t,sourceIds):''}</span></li>`).join('')}</ul></article>`;}).join('')}</div></section>`).join('')}</div>`;
}
function biologyContent(t){
 if(!t.biologyExpanded)return `<div class="biology-copy">${t.biology.map(b=>`<h3>${e(b.title)}</h3><p>${e(b.text)}${refs(t,b.refs)}</p>`).join('')}</div><div class="mechanism"><div class="mechanism-header"><span>从分子事件到作用结果</span><small>概念示意 · 非实验数据</small></div><div class="flow">${t.flow.map(f=>`<div class="flow-step"><strong>${e(f.title)}</strong><small>${e(f.sub)}</small></div>`).join('')}</div></div>`;
 return `<div class="biology-expanded${t.biologyExpanded.layout==='concise'?' biology-concise':''}"><div class="bio-context"><p>${e(t.biologyIntro)}</p><small>生物学内容更新 ${e(t.biologyExpanded.date)} · 机制研究与一手来源整合</small></div>
 <nav class="bio-outline" aria-label="生物学小节导航"><a href="#target/${t.id}/bio-mechanism">机制总览</a>${t.biology.map((b,i)=>`<a href="#target/${t.id}/${e(b.id||'bio-topic-'+(i+1))}"><span>${String(i+1).padStart(2,'0')}</span>${e(b.shortTitle||b.title.split('：')[0])}</a>`).join('')}</nav>
 ${biologyMechanismMap(t)}
 
 ${t.biologyReading?biologyReadingTopics(t):`<div class="bio-topics">${t.biology.map((b,i)=>`<article class="bio-topic" id="${e(b.id||'bio-topic-'+(i+1))}">${(b.anchors||[]).map(id=>`<span class="bio-anchor-alias" id="${e(id)}" aria-hidden="true"></span>`).join('')}<header><span>${String(i+1).padStart(2,'0')}</span><h3>${e(b.title)}</h3></header><div class="bio-topic-body">${(b.paragraphs||[{text:b.text,refs:b.refs}]).map(p=>`<p>${e(p.text)}${refs(t,p.refs||b.refs)}</p>`).join('')}</div></article>`).join('')}</div>`}
 <div class="bio-reading-bridge"><strong>继续阅读实验评价</strong><p>${e(t.biologyBridge)}</p><a href="#target/${t.id}/assays">查看对应的实验问题与读数 ${icon('arrow',12)}</a></div></div>`;
}
function resourceSection(t){
 const literatureOnly=t.resourcesMode==='literature';
 return `<section id="resources" class="section">${sectionHead('四',literatureOnly?'资料与文献':'可用产品与技术资料','RESOURCES')}${literatureOnly?'<p class="section-lead">汇总本页引用的原始研究、技术手册、厂商方法资料与监管来源。编号与正文引用对应，可直接查看原始资料。</p>':`<p class="section-lead">按检测体系、材料、平台／服务与技术文档分别标注。货号、模型、读数及适用边界见每项说明；具体包装、供货和项目适配需以厂商确认为准。</p><div class="resource-review"><div><strong>本页资源范围</strong><span>${t.resourceKinds.map(k=>`<span class="resource-kind">${e(k)}</span>`).join("")}</span></div><p>${e(t.resourceReview.note)}</p><small>资源整理日期 ${e(t.resourceReview.date)} · 每项具体配置及核对状态见下方</small></div><div class="product-list">${productCards(t)}</div>`}<h3 class="resources-title">${literatureOnly?'技术资料与参考文献':'来源与进一步阅读'} <span style="font-weight:400;color:var(--muted);font-size:10px">/ ${t.sources.length} 项</span></h3><ol class="sources">${t.sources.map((s,i)=>`<li class="source" id="ref-${s.id}"><span class="ref-num">${String(i+1).padStart(2,'0')}</span><div><a class="source-title" href="${e(s.url)}" target="_blank" rel="noopener noreferrer">${e(s.title)} ${icon('external',11)}</a><small>${e(s.org)} · ${s.checkedOn?'来源核对 '+e(s.checkedOn):e(s.reviewState||'原资料引用，未重访')}<br>${e(s.supports)}</small></div></li>`).join('')}</ol><p class="gaps"><strong>本页收录边界</strong>　${e(t.gaps)}</p></section>`;
}
function detail(t){observer?.disconnect();currentTarget=t.id;document.title=`${t.name} · Targets Hub`;$('#app').innerHTML=header(t)+`<a class="back" href="#index">${icon('back',13)}返回靶点索引</a><div class="color-${t.color}"><section class="detail-hero"><div class="detail-intro"><div class="eyebrow"><span class="dot"></span>${e(t.type)} / TARGET PROFILE</div><div class="detail-title-line"><h1>${e(t.name)}</h1><span class="tag">${e(t.symbol)}</span></div><h2>${e(t.subtitle)}</h2><p>${e(t.scope)}</p><div class="detail-controls"><button class="secondary-btn" data-action="save" data-id="${t.id}" aria-pressed="${state.saved.includes(t.id)}">${icon('star',13)}<span>${state.saved.includes(t.id)?'已收藏':'收藏靶点'}</span></button><button class="secondary-btn" data-action="copy-link">${icon('link',13)}复制页面链接</button></div></div><div class="detail-graphic">${graphic(t.id)}<small>CONCEPTUAL ILLUSTRATION · 机制意象</small></div></section><div class="detail-layout"><nav class="toc" aria-label="页面目录"><div class="eyebrow">ON THIS PAGE</div>${[['biology','一','靶点生物学'],['drugs','二','药物与机制'],['assays','三','实验评价'],['resources','四',t.resourcesMode==='literature'?'资料与文献':'产品与资料']].map(([id,n,l])=>`<a href="#target/${t.id}/${id}" data-section="${id}"><span>${n}</span>${l}</a>`).join('')}<div class="toc-meta">资料整理日期<br>${e(t.profileDate||DB.reviewDate)}<br><br>代表性内容<br>非完整药物／产品目录</div></nav><div class="detail-content"><div class="reading-note">${e(t.takeaway)}</div><section id="biology" class="section">${sectionHead('一','靶点生物学','BIOLOGY')}<dl class="identity">${t.identity.map(([k,v])=>`<div><dt>${e(k)}</dt><dd>${e(v)}</dd></div>`).join('')}</dl>${biologyContent(t)}<div class="distinction">${icon('info',14)}<span>${e(t.distinction)}</span></div></section>${drugSection(t)}${assaySection(t)}${resourceSection(t)}<div class="detail-bottom">${DB.targets.filter(x=>x.id!==t.id).sort((a,b)=>b.domains.filter(d=>t.domains.includes(d)).length-a.domains.filter(d=>t.domains.includes(d)).length).slice(0,4).map(x=>`<a class="related-link" href="#target/${x.id}"><span class="dot" style="--tone:${tone(x)}"></span><b>${e(x.name)}</b><small>${e(x.type)}</small>${icon('arrow',13)}</a>`).join('')}</div><footer class="detail-footer">Targets Hub · ${e(t.name)}<span>资料库 v${DB.version} · 来源范围见逐项说明</span></footer></div></div></div>`+shellEnd;let scrollFrame=0;const updateSection=()=>{scrollFrame=0;let active='biology';for(const s of document.querySelectorAll('.section'))if(s.getBoundingClientRect().top<=110)active=s.id;document.querySelectorAll('.toc a').forEach(a=>{const selected=a.dataset.section===active;a.classList.toggle('active',selected);if(selected)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});};const onScroll=()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(updateSection);};window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',onScroll);observer={disconnect(){window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',onScroll);if(scrollFrame)cancelAnimationFrame(scrollFrame);}};updateSection();const selectedNav=document.querySelector('.target-nav .selected');if(selectedNav)selectedNav.scrollIntoView({block:'nearest'});publicLinks();}
function renderAbout(){const d=$('#about');$('#about-content').innerHTML=`<div class="dialog-head"><h2 id="about-title">关于 Targets Hub</h2><button class="icon-btn" data-action="about-close" aria-label="关闭说明">${icon('close',16)}</button></div><div class="dialog-body"><p class="about-subtitle">Target Biology &amp; Functional Assays</p><p>以靶点为入口，连接生物学、药物机制、功能实验与技术资源，帮助读者从机制问题找到可用于评价的模型、读数和依据。</p><h3>收录范围</h3><p>${DB.targets.length} 个靶点／通路主题，包含 ${DB.drugCatalog.length} 个独立药物、${DB.targets.reduce((n,t)=>n+t.drugs.length,0)} 条靶点—药物关联、${DB.targets.reduce((n,t)=>n+t.assays.length,0)} 项实验任务和 ${DB.targets.reduce((n,t)=>n+t.products.length,0)} 项技术资源。数字指本库收录量，并非市场总量。同一双抗或多靶点药物可关联多个页面。</p><h3>来源与编写原则</h3><p>内容依据监管标签、原始研究及厂商公开技术资料整理；事实、实验设计建议与适用边界分别标注。机制图为原创概念示意，不是实验结果；未补造实验曲线。每项来源保留链接、核对日期或未重访状态，便于核实具体论述。</p><p>实验方法不以上市药物使用过为收录门槛；核心评价与机制拓展用于组织阅读。产品条目分别说明模型、读数及配套要求，收录不代表性能保证或厂商推荐。产品名称及商标归相应权利人。</p><h3>时效与使用边界</h3><p>全库内容整理日期为 ${e(DB.reviewDate)}，不代表所有条目在该日重新核验。药物状态按所列地区与来源日期理解；完整适应症、最新批准状态和供货配置应查阅监管或厂商原始资料。本库供科研学习与方法比较，不替代临床诊疗建议，也不构成已验证的实验操作方案。</p><h3>检索与命名</h3><p>搜索覆盖靶点、基因、药物及已收录产品。筛选同组多选取并集，不同组之间取交集；筛选数量是全库覆盖数。VEGF 入口区分配体与受体，GLP-1 的受体实体为 GLP1R。</p><h3>收藏与浏览数据</h3><p>无需注册账号。收藏存储在当前浏览器的本地存储中，不会发送至服务器，也不会跨浏览器自动同步。本站页面未集成第三方分析或广告脚本；外部资料链接将打开相应网站。离线版的站内内容、搜索及筛选可离线使用，外部来源仍需联网。</p><div class="note">Targets Hub · v${DB.version}<br>Target Biology &amp; Functional Assays</div></div>`;if(!d.open)d.showModal();}
function toast(text){$('#toast').textContent=text;$('#toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),2500);}
function toggleSaved(id){const on=state.saved.includes(id);state.saved=on?state.saved.filter(x=>x!==id):[...state.saved,id];let persisted=true;try{localStorage.setItem('target-atlas-favorites',JSON.stringify(state.saved));}catch{persisted=false;}$('#saved-count').textContent=state.saved.length;if(currentTarget){document.querySelectorAll(`[data-action="save"][data-id="${id}"]`).forEach(b=>{b.setAttribute('aria-pressed',String(!on));b.classList.toggle('saved',!on);if(b.querySelector('span'))b.querySelector('span').textContent=!on?'已收藏':'收藏靶点';});}else renderResults();toast(persisted?(!on?'已加入收藏':'已取消收藏'):'已更新本次收藏；浏览器未允许持久保存');}
document.addEventListener('click',async ev=>{const pageLink=ev.target.closest('a[href^="#target/"]');if(pageLink&&pageLink.getAttribute('href')===location.hash){ev.preventDefault();route();return;}if(ev.target.closest('.skip')){ev.preventDefault();const m=$('#main');m.tabIndex=-1;m.focus();return;}const b=ev.target.closest('[data-action]');if(!b)return;const action=b.dataset.action;if(['filter','filter-all','reset','search-clear'].includes(action))state.page=1;if(action==='filter-expand'){const k=b.dataset.key;state.expandedFilters=state.expandedFilters.includes(k)?state.expandedFilters.filter(x=>x!==k):[...state.expandedFilters,k];renderResults();}if(action==='page'){state.page=Number(b.dataset.value);renderResults();$('.results-bar').scrollIntoView({block:'start',behavior:'instant'});}if(action==='assay-expand'){document.querySelectorAll('#assays details').forEach(d=>{d.open=b.dataset.value==='open';});}if(action==='about')renderAbout();if(action==='about-close')$('#about').close();if(action==='save')toggleSaved(b.dataset.id);if(action==='filter'){const {key,value}=b.dataset;state.filters[key]=state.filters[key].includes(value)?state.filters[key].filter(v=>v!==value):[...state.filters[key],value];renderResults();}if(action==='filter-all'){state.filters[b.dataset.key]=[];renderResults();}if(action==='more'){state.more=!state.more;renderResults();}if(action==='view'){state.view=b.dataset.value;renderResults();}if(action==='reset'){state.q='';Object.keys(state.filters).forEach(k=>state.filters[k]=[]);$('#search').value='';renderResults();}if(action==='search-clear'){state.q='';$('#search').value='';renderResults();$('#search').focus();}if(action==='menu'){document.body.classList.toggle('menu-open');b.setAttribute('aria-expanded',String(document.body.classList.contains('menu-open')));}if(action==='menu-close'){document.body.classList.remove('menu-open');document.querySelector('.mobile-menu')?.setAttribute('aria-expanded','false');}if(action==='copy-link'){try{await navigator.clipboard.writeText(location.href);toast('页面链接已复制');}catch{toast('请从浏览器地址栏复制当前链接');}}});
document.addEventListener('input',ev=>{if(ev.target.id==='search'){state.q=ev.target.value;state.page=1;renderResults();}});
document.addEventListener('change',ev=>{if(ev.target.id==='sort'){state.sort=ev.target.value;state.page=1;renderResults();}});
document.addEventListener('keydown',ev=>{if(ev.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)&&!$('#about').open){const s=$('#search');if(s){ev.preventDefault();s.focus();}}if(ev.key==='Escape'){document.body.classList.remove('menu-open');$('.mobile-menu')?.setAttribute('aria-expanded','false');}});
$('#about').addEventListener('click',ev=>{if(ev.target===$('#about')){const r=ev.target.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)ev.target.close();}});
function route(){document.body.classList.remove('menu-open');document.querySelector('.mobile-menu')?.setAttribute('aria-expanded','false');const fragment=location.hash.slice(1);const parts=fragment.startsWith('target/')?fragment.split('/'):(SITE.target?['target',SITE.target,fragment]:fragment.split('/'));const t=parts[0]==='target'?DB.targets.find(t=>t.id===parts[1]):null;const prior=currentTarget;if(t){if(currentTarget!==t.id)detail(t);const section=parts[2];requestAnimationFrame(()=>{const el=section&&document.getElementById(section);document.querySelectorAll('.source,.drug-table tbody tr,.product,.assay,.bio-topic').forEach(s=>s.classList.toggle('highlight',s===el));if(el){if(el.matches('details'))el.open=true;let parent=el.closest('details');while(parent){parent.open=true;parent=parent.parentElement?.closest('details');}el.scrollIntoView({block:'start',behavior:'instant'});}else window.scrollTo(0,0);});}else{renderIndex();window.scrollTo(0,0);}if(prior!==(t?.id||null)){const h=$('h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}}}
window.addEventListener('hashchange',route);
window.addEventListener('beforeprint',()=>{document.querySelectorAll('#assays details').forEach(d=>{d.dataset.printOpen=String(d.open);d.open=true;});});
window.addEventListener('afterprint',()=>{document.querySelectorAll('#assays details').forEach(d=>{if(d.dataset.printOpen!==undefined){d.open=d.dataset.printOpen==='true';delete d.dataset.printOpen;}});});
route();
