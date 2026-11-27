const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.resolve(__dirname,'..'),file=path.join(root,'assets/data.js');
const {drafts,complete}=require('./new-targets-11-20.cjs');
const order=['cdh6','sez6','integrin-avb6','steap1','tyk2','kit','il33','il31','dpp1','fxi'];
const c={};vm.runInNewContext(fs.readFileSync(file,'utf8'),c);const db=c.TARGET_ATLAS_DATA;
const backup=path.join(root,'output/backups/before-targets-11-20');fs.mkdirSync(backup,{recursive:true});
if(!fs.existsSync(path.join(backup,'data.js')))fs.copyFileSync(file,path.join(backup,'data.js'));
assert.equal(drafts.length,10);
for(const id of order){
 const draft=drafts.find(d=>d.id===id);assert(draft,id);const {target,drugs}=complete(draft);
 assert.equal(target.biology.length,9);assert.equal(target.assays.length,6);assert(target.biologyIntro.length>=180&&target.biologyIntro.length<=260);
 const existing=db.targets.findIndex(t=>t.id===id);if(existing<0)db.targets.push(target);else db.targets[existing]=target;
 for(const drug of drugs){const i=db.drugCatalog.findIndex(d=>d.id===drug.id);if(i<0)db.drugCatalog.push(drug);else db.drugCatalog[i]=drug;}
}
db.updatedOn='2026-11-20';fs.writeFileSync(file,'globalThis.TARGET_ATLAS_DATA='+JSON.stringify(db)+';\n');console.log({added:order,total:db.targets.length});
