const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..');
const read=file=>{const c={};vm.runInNewContext(fs.readFileSync(path.join(root,file),'utf8'),c);return JSON.parse(JSON.stringify(c.TARGET_ATLAS_DATA));};
const db=read('assets/data.js'),before=read('output/backups/before-new-targets-20261201/data.js');
const {date,drafts,buildTarget}=require('./new-targets-20261201.cjs');
assert.equal(before.targets.length,122);assert.equal(db.targets.length,125);
assert.deepEqual(db.targets.slice(0,before.targets.length),before.targets,'Existing target data and ordering');
for(const drug of before.drugCatalog)assert.deepEqual(db.drugCatalog.find(d=>d.id===drug.id),drug,'Existing drug '+drug.id);
assert.equal(new Set(db.targets.map(t=>t.id)).size,db.targets.length);
assert.equal(new Set(db.drugCatalog.map(d=>d.id)).size,db.drugCatalog.length);
assert.equal(db.updatedOn,date);
const app=fs.readFileSync(path.join(root,'assets/app.js'),'utf8');
const c={document:{getElementById:()=>null}};vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(root,'assets/data.js'),'utf8'),c);vm.runInContext(app.slice(0,app.indexOf('function detail(')),c);
const collator=new Intl.Collator('en',{numeric:true,sensitivity:'base'});
const sorted=[...db.targets].sort((a,b)=>collator.compare(/^[a-z]/i.test(a.name)?a.name:a.id,/^[a-z]/i.test(b.name)?b.name:b.id)).map(t=>t.id);
const pages=['index.html','about/index.html',...db.targets.map(t=>`targets/${t.id}/index.html`)];
const htmlCache=new Map(),idsCache=new Map();
const htmlOf=file=>{if(!htmlCache.has(file))htmlCache.set(file,fs.readFileSync(file,'utf8'));return htmlCache.get(file);};
const idsOf=file=>{if(!idsCache.has(file)){const ids=[...htmlOf(file).matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,file+': duplicate IDs');idsCache.set(file,new Set(ids));}return idsCache.get(file);};
let links=0;
for(const relative of pages){
 const file=path.join(root,relative),html=htmlOf(file);
 if(relative!=='about/index.html'){
  const nav=html.match(/<nav class="target-nav"[\s\S]*?<\/nav>/)[0];
  assert.deepEqual([...nav.matchAll(/href="[^"#]*targets\/([^/]+)\//g)].map(m=>m[1]),sorted,relative+': navigation');
  assert(html.includes('class="nav-count">125</span>'));
 }
 assert(!html.includes('href="#target/'),relative+': unresolved application link');
 idsOf(file);
 for(const [,href] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
  if(/^(?:https?:|mailto:|data:)/.test(href))continue;
  const [relativePath,hash]=href.split('#'),pathname=relativePath.split('?')[0];
  let resolved=pathname?path.resolve(path.dirname(file),decodeURIComponent(pathname)):file;
  if(fs.existsSync(resolved)&&fs.statSync(resolved).isDirectory())resolved=path.join(resolved,'index.html');
  assert(fs.existsSync(resolved),`${relative}: missing ${href}`);
  if(hash&&hash!=='saved')assert(idsOf(resolved).has(hash),`${relative}: missing anchor ${href}`);
  links++;
 }
}
for(const draft of drafts){
 const t=db.targets.find(t=>t.id===draft.id),authored=buildTarget(draft);
 assert.deepEqual(t,authored.target,draft.id+': generated data');
 assert.equal(t.biology.length,9);assert.equal(t.assays.length,6);assert.equal(t.biologyReading.topics.length,9);
 assert(t.biologyIntro.length>=180&&t.biologyIntro.length<=260);
 for(const key of ['category','domains','actions','tasks','modalities','resourceKinds']){
  const allowed=new Set(before.targets.flatMap(t=>Array.isArray(t[key])?t[key]:[t[key]]));
  for(const value of Array.isArray(t[key])?t[key]:[t[key]])assert(allowed.has(value),`${t.id}: new ${key} taxonomy ${value}`);
 }
 const refs=new Set(t.sources.map(s=>s.id));assert.equal(refs.size,t.sources.length);
 const verify=value=>{if(Array.isArray(value))value.forEach(verify);else if(value&&typeof value==='object')for(const [key,v] of Object.entries(value)){if(['refs','methodRefs','relatedRefs','evidenceRefs'].includes(key))v.forEach(r=>assert(refs.has(r),`${t.id}: reference ${r}`));else if(key==='ref')assert(refs.has(v),`${t.id}: reference ${v}`);else verify(v);}};verify(t);
 const html=htmlOf(path.join(root,'targets',t.id,'index.html'));
 const sectionPositions=['biology','drugs','assays','resources'].map(id=>html.indexOf(`<section id="${id}"`));
 assert(sectionPositions.every((p,i)=>p>=0&&(!i||p>sectionPositions[i-1])),t.id+': section order');
 for(let i=1;i<=9;i++){
  const start=html.indexOf(`id="bio-topic-${i}"`),section=html.slice(start,html.indexOf('</article>',start));
  assert(section.indexOf('class="bio-topic-body"')<section.indexOf('class="bio-evidence-list"'));
  assert(section.includes('文献背景')&&section.includes('解读边界'));
 }
 for(const p of t.products)assert(t.assays.some(a=>a.resourceLinks.some(l=>l.productId===p.id)),t.id+': unassociated product '+p.id);
 for(const a of t.assays)for(const l of a.resourceLinks)assert(t.products.some(p=>p.id===l.productId));
 for(const l of t.drugLinks)assert(db.drugCatalog.find(d=>d.id===l.drugId)?.relatedTargets.includes(t.id));
 c.target=c.TARGET_ATLAS_DATA.targets.find(x=>x.id===t.id);c.id=t.id;
 const render=expr=>vm.runInContext(expr,c).replace(/href="#target\/([^/]+)\/([^"]+)"/g,'href="../../targets/$1/#$2"');
 const normalize=s=>s.replace(/>\s+</g,'><').trim();
 const bio=html.slice(html.indexOf('<div class="biology-expanded">'),html.indexOf('<div class="distinction">'));
 assert.equal(normalize(bio),normalize(render('biologyContent(target)')),t.id+': static/dynamic biology');
 const start=html.indexOf('<section id="assays"'),resource=html.indexOf('<section id="resources"',start),end=html.indexOf('</section>',resource)+10;
 assert.equal(normalize(html.slice(start,end)),normalize(render('assaySection(target)+resourceSection(target)')),t.id+': static/dynamic resources');
 assert(!t.biologyMap.image&&!html.includes('bio-map-image'));
 assert(html.includes('<div class="detail-graphic">'+vm.runInContext('graphic(id)',c)),t.id+': illustration parity');
 assert(!/unassigned|undefined|NaN/.test(html),t.id+': invalid rendered value');
}
const added=db.targets.filter(t=>drafts.some(d=>d.id===t.id));
const result={date,totalTargets:db.targets.length,added:drafts.map(d=>d.id),newTopics:added.reduce((n,t)=>n+t.biology.length,0),newMethods:added.reduce((n,t)=>n+t.assays.length,0),newProducts:added.reduce((n,t)=>n+t.products.length,0),newSources:added.reduce((n,t)=>n+t.sources.length,0),newDrugAssociations:added.reduce((n,t)=>n+t.drugLinks.length,0),oldTargetsUnchanged:true,oldDrugsUnchanged:true,localLinksChecked:links,staticDynamicParity:true,existingTaxonomiesPreserved:true};
fs.writeFileSync(path.join(root,'output/qa/new-targets-20261201.json'),JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result,null,2));
