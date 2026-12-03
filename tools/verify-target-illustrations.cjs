// Verify explicit coverage and actual geometry, then create a visual QA sheet.
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict'),crypto=require('crypto'),cp=require('child_process');
const root=path.resolve(__dirname,'..');
const data=fs.readFileSync(path.join(root,'assets/data.js'),'utf8');
const app=fs.readFileSync(path.join(root,'assets/app.js'),'utf8');
const c={document:{getElementById:()=>null}};vm.createContext(c);vm.runInContext(data,c);vm.runInContext(app.slice(0,app.indexOf('function detail(')),c);
const results=c.TARGET_ATLAS_DATA.targets.map(t=>{
 c.id=t.id;const svg=vm.runInContext('graphic(id)',c);
 assert(!svg.includes('unassigned'),t.id+': missing explicit concept');
 const geometry=svg.replace(/<g opacity=".13"[^>]*>[\s\S]*?<\/g>/,'').replace(/<(title|text)\b[^>]*>[\s\S]*?<\/\1>/g,'');
 assert(/<(path|circle|ellipse|rect)\b/.test(geometry),t.id+': label without an illustration');
 if(!['pd1','vegf','glp1'].includes(t.id))assert(svg.includes('role="img"')&&svg.includes('aria-label='),t.id+': accessible description');
 const html=fs.readFileSync(path.join(root,'targets',t.id,'index.html'),'utf8');
 assert(html.includes('<div class="detail-graphic">'+svg),t.id+': static/dynamic illustration mismatch');
 return {id:t.id,name:t.name,color:t.color,svg,concept:svg.match(/data-concept="([^"]+)"/)[1]};
});
assert.equal(new Set(results.map(t=>t.svg)).size,results.length);
const old=cp.execFileSync('git',['show','HEAD:assets/app.js'],{cwd:root,encoding:'utf8'});
const start=old.indexOf('const graphic='),end=old.indexOf('function header(',start),original={};
vm.createContext(original);vm.runInContext(old.slice(start,end),original);
const withoutConcept=svg=>svg.replace(/ data-concept="[^"]+"/,'');
for(const id of ['pd1','vegf','glp1'])assert.equal(withoutConcept(results.find(t=>t.id===id).svg),withoutConcept(vm.runInContext(`graphic('${id}')`,original)),id+': original drawing changed');
const qa=path.join(root,'output/qa');fs.mkdirSync(qa,{recursive:true});
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
fs.writeFileSync(path.join(qa,'concept-illustrations-20261120.html'),'<!doctype html><html lang="zh-CN"><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>靶点概念插图检查</title><style>body{margin:24px;background:#f7f8f3;color:#203332;font:14px system-ui,sans-serif}h1{font-size:22px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px}figure{margin:0;border:1px solid #dce3d8;background:#f0f4eb;border-radius:8px;padding:12px;text-align:center}svg{display:block;width:100%;height:132px}figcaption{font-weight:700;margin-top:4px}small{font-size:10px;color:#68786b}</style><h1>'+results.length+' 个靶点 · 页首概念插图</h1><div class="grid">'+results.map(t=>`<figure style="color:${{teal:'#386c60',blue:'#456e97',orange:'#b26739'}[t.color]}">${t.svg}<figcaption>${escape(t.name)}</figcaption><small>${t.concept}</small></figure>`).join('')+'</div></html>');
const summary={targets:results.length,originalDrawingsPreserved:3,newDrawings:results.length-3,unassigned:0,uniqueSvgOutputs:results.length,dataHash:crypto.createHash('sha256').update(data.replace(/\r\n/g,'\n')).digest('hex').slice(0,12),concepts:Object.fromEntries(results.map(t=>[t.id,t.concept]))};
fs.writeFileSync(path.join(qa,'concept-illustrations-20261120.json'),JSON.stringify(summary,null,2)+'\n');
fs.writeFileSync(path.join(qa,'concept-illustrations-svg-20261120.json'),JSON.stringify(results.map(t=>({id:t.id,svg:t.svg}))));
console.log({targets:results.length,new:results.length-3,concepts:new Set(results.map(t=>t.concept)).size,originalsPreserved:3,staticParity:true});
