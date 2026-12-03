const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),baseline='output/backups/before-il13-concise-20261202';
const read=file=>{const c={};vm.runInNewContext(fs.readFileSync(path.join(root,file),'utf8'),c);return JSON.parse(JSON.stringify(c.TARGET_ATLAS_DATA));};
const db=read('assets/data.js'),before=read(baseline+'/assets/data.js');
const target=db.targets.find(t=>t.id==='il13'),old=before.targets.find(t=>t.id==='il13');
assert.equal(db.targets.length,before.targets.length);assert.deepEqual(db.drugCatalog,before.drugCatalog);
for(const t of before.targets)if(t.id!=='il13')assert.deepEqual(db.targets.find(x=>x.id===t.id),t,t.id+': content preserved');
for(const key of ['assays','products','sources','drugLinks','tasks','category','domains','modalities'])assert.deepEqual(target[key],old[key],'IL-13 '+key+' preserved');
assert.equal(target.biology.length,4);assert.equal(target.biologyExpanded.sections,4);
assert(target.biology.reduce((n,b)=>n+b.text.length,0)<old.biology.reduce((n,b)=>n+b.text.length,0)*.5);
const refs=new Set(target.sources.map(s=>s.id));
target.biology.forEach(b=>{b.refs.forEach(id=>assert(refs.has(id)));b.paragraphs.forEach(p=>p.refs.forEach(id=>assert(refs.has(id))));});
target.biologyMap.refs.forEach(id=>assert(refs.has(id)));
const app=fs.readFileSync(path.join(root,'assets/app.js'),'utf8'),data=fs.readFileSync(path.join(root,'assets/data.js'),'utf8');
const c={document:{getElementById:name=>name==='site-config'?{textContent:JSON.stringify({mode:'website',root:'../../'})}:null}};
vm.createContext(c);vm.runInContext(data,c);vm.runInContext(app.slice(0,app.indexOf('function detail(')),c);
const cache=new Map(),idsCache=new Map();
const htmlOf=file=>{if(!cache.has(file))cache.set(file,fs.readFileSync(file,'utf8'));return cache.get(file);};
const idsOf=file=>{if(!idsCache.has(file)){const ids=[...htmlOf(file).matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(ids.length,new Set(ids).size,file+': duplicate IDs');idsCache.set(file,new Set(ids));}return idsCache.get(file);};
let checkedLinks=0;
for(const t of db.targets){
 const file=path.join(root,'targets',t.id,'index.html'),html=htmlOf(file);
 c.target=c.TARGET_ATLAS_DATA.targets.find(x=>x.id===t.id);
 const actual=html.slice(html.indexOf('<div class="biology-expanded'),html.indexOf('<div class="distinction">'));
 const expected=vm.runInContext('biologyContent(target)',c).replace(/href="#target\/([^/]+)\/([^"]+)"/g,'href="../../targets/$1/#$2"');
 assert.equal(actual.trim(),expected.trim(),t.id+': static/dynamic biology');
 for(const [,href] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
  if(/^(?:https?:|mailto:|data:)/.test(href))continue;
  const [url,hash]=href.split('#'),relative=url.split('?')[0];
  let dest=relative?path.resolve(path.dirname(file),decodeURIComponent(relative)):file;
  if(fs.existsSync(dest)&&fs.statSync(dest).isDirectory())dest=path.join(dest,'index.html');
  assert(fs.existsSync(dest),t.id+': missing local file '+href);
  if(hash&&hash!=='saved')assert(idsOf(dest).has(hash),t.id+': missing anchor '+href);
  checkedLinks++;
 }
}
const pageFile=path.join(root,'targets/il13/index.html'),page=htmlOf(pageFile),oldPage=fs.readFileSync(path.join(root,baseline,'targets/il13/index.html'),'utf8');
for(const [,id] of oldPage.matchAll(/\bid="([^"]+)"/g))assert(idsOf(pageFile).has(id),'Existing IL-13 deep link '+id);
assert.equal((page.match(/class="bio-topic"/g)||[]).length,4);
assert(!page.includes('bio-evidence-list')&&!page.includes('解读边界'));
assert(page.includes(target.summary));
const home=fs.readFileSync(path.join(root,'index.html'),'utf8');assert(home.includes(target.summary)&&home.includes(target.subtitle));
const result={date:'2026-12-02',target:'il13',oldTopics:old.biology.length,newTopics:target.biology.length,oldBodyChars:old.biology.reduce((n,b)=>n+b.text.length,0),newBodyChars:target.biology.reduce((n,b)=>n+b.text.length,0),allOtherTargetDataPreserved:true,drugsMethodsProductsSourcesPreserved:true,oldDeepLinksPreserved:true,staticDynamicParityPages:db.targets.length,localLinksChecked:checkedLinks};
fs.writeFileSync(path.join(root,'output/qa/il13-concise-20261202.json'),JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result,null,2));
