const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..');
function read(file){const c={};vm.runInNewContext(fs.readFileSync(path.join(root,file),'utf8'),c);return JSON.parse(JSON.stringify(c.TARGET_ATLAS_DATA));}
const db=read('assets/data.js'),before=read('output/backups/before-targets-11-20/data.js');
before.targets.forEach(t=>assert.deepEqual(db.targets.find(x=>x.id===t.id),t,t.id+': preserved'));
before.drugCatalog.forEach(d=>assert.deepEqual(db.drugCatalog.find(x=>x.id===d.id),d,d.id+': preserved'));
const added=db.targets.filter(t=>!before.targets.some(x=>x.id===t.id));assert.equal(added.length,10);assert.equal(db.targets.length,122);
const unique=xs=>assert.equal(new Set(xs).size,xs.length);unique(db.targets.map(t=>t.id));unique(db.drugCatalog.map(d=>d.id));
const collator=new Intl.Collator('en',{numeric:true,sensitivity:'base'}),sorted=[...db.targets].sort((a,b)=>collator.compare(/^[a-z]/i.test(a.name)?a.name:a.id,/^[a-z]/i.test(b.name)?b.name:b.id)).map(t=>t.id);
for(const file of ['index.html',...db.targets.map(t=>'targets/'+t.id+'/index.html')]){
 const html=fs.readFileSync(path.join(root,file),'utf8'),nav=html.match(/<nav class="target-nav"[\s\S]*?<\/nav>/)[0];
 assert.deepEqual([...nav.matchAll(/href="[^"#]*targets\/([^/]+)\//g)].map(m=>m[1]),sorted,file+': nav');
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);unique(ids);
 for(const [,href]of html.matchAll(/href="([^"]+)"/g)){if(!href.startsWith('../../targets/'))continue;const [relative,hash]=href.split('#');const dest=path.join(path.resolve(path.dirname(path.join(root,file)),relative),'index.html');assert(fs.existsSync(dest),href);if(hash)assert(fs.readFileSync(dest,'utf8').includes('id="'+hash+'"'),href);}
}
for(const t of added){
 const refs=new Set(t.sources.map(s=>s.id));const check=ids=>(ids||[]).forEach(id=>assert(refs.has(id),t.id+': '+id));
 t.biology.forEach(b=>check(b.refs));check(t.biologyMap.refs);assert(!t.biologyMap.image);assert.equal(t.biology.length,9);assert.equal(t.assays.length,6);
 t.biologyReading.topics.forEach(b=>{assert.equal(b.evidence.length,2);b.evidence.forEach(e=>check(e[2]));});
 t.products.forEach(p=>{check([p.ref]);assert(t.assays.some(a=>a.resourceLinks.some(l=>l.productId===p.id)));});
 t.assays.forEach(a=>{check(a.refs);check(a.methodRefs);a.resourceLinks.forEach(l=>assert(t.products.some(p=>p.id===l.productId)));});
 const html=fs.readFileSync(path.join(root,'targets',t.id,'index.html'),'utf8');assert.equal((html.match(/class="bio-topic-body"/g)||[]).length,9);assert(!html.includes('bio-keypoint'));assert.equal((html.match(/class="bio-topic-body">[\s\S]*?<\/div><ul class="bio-evidence-list"/g)||[]).length,9);
 assert(html.includes('四</span>资料与文献'));assert(!html.includes('class="product-list"'));t.drugLinks.forEach(l=>{check([l.ref]);assert(db.drugCatalog.some(d=>d.id===l.drugId));});
}
const result={totalTargets:122,newTargets:added.map(t=>t.name),topics:90,methods:60,products:added.reduce((n,t)=>n+t.products.length,0),old112TargetsPreserved:true,staticNavigationAndLocalAnchors:true};
fs.writeFileSync(path.join(root,'output/qa/targets-11-20.json'),JSON.stringify(result,null,2)+'\n');console.log(result);
