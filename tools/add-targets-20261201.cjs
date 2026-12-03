const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),file=path.join(root,'assets/data.js');
const {date,drafts,buildTarget}=require('./new-targets-20261201.cjs');
const c={};vm.runInNewContext(fs.readFileSync(file,'utf8'),c);
const db=JSON.parse(JSON.stringify(c.TARGET_ATLAS_DATA));
const backup=path.join(root,'output/backups/before-new-targets-20261201');
fs.mkdirSync(backup,{recursive:true});
if(!fs.existsSync(path.join(backup,'data.js')))fs.copyFileSync(file,path.join(backup,'data.js'));
for(const draft of drafts){
 const {target,drugs}=buildTarget(draft);
 assert.equal(target.biology.length,9);assert.equal(target.assays.length,6);
 assert(target.biologyIntro.length>=180&&target.biologyIntro.length<=260,`${target.id}: intro ${target.biologyIntro.length}`);
 const index=db.targets.findIndex(t=>t.id===target.id);
 if(index<0)db.targets.push(target);else db.targets[index]=target;
 for(const drug of drugs){
  const existing=db.drugCatalog.find(d=>d.id===drug.id);
  if(existing){
   // This batch owns only these new entries. Refuse an unrelated catalog ID
   // collision while allowing later edits to refresh this batch on rerun.
   assert(existing.relatedTargets.every(id=>id===target.id),`Drug ID belongs to another profile: ${drug.id}`);
   Object.assign(existing,drug);
  }else db.drugCatalog.push(drug);
 }
}
assert.equal(new Set(db.targets.map(t=>t.id)).size,db.targets.length);
assert.equal(new Set(db.drugCatalog.map(d=>d.id)).size,db.drugCatalog.length);
db.updatedOn=date;
fs.writeFileSync(file,'globalThis.TARGET_ATLAS_DATA='+JSON.stringify(db)+';\n');
console.log(JSON.stringify({added:drafts.map(t=>t.id),total:db.targets.length,intros:drafts.map(d=>[d.id,d.biologyIntro.length])},null,2));
