'use strict';
// Cache only pure catalogue exports, never test results or delivered HTML.
// Each isolated test process receives its own deserialized object graph.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),v8=require('node:v8');
const names=['scripts/world/catalog.cjs','scripts/world/published-catalog.cjs'];
const sha=data=>crypto.createHash('sha256').update(data).digest('hex');
function fingerprint(root){
 const hash=crypto.createHash('sha256').update('release-catalog-v1\0'+process.versions.node+'\0'+process.versions.v8);
 function walk(dir){
  if(!fs.existsSync(dir))return;
  for(const d of fs.readdirSync(dir,{withFileTypes:true}).sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0)){
   const file=path.join(dir,d.name);
   // Generated after the snapshot on a fresh CI checkout. Tests read this
   // translation output independently; neither catalogue imports it.
   if(path.relative(root,file).split(path.sep).join('/')==='scripts/i18n/compiled-messages.json')continue;
   if(['scripts/world/classroom-runtime.js','scripts/world/classroom-style.css'].includes(path.relative(root,file).split(path.sep).join('/')))continue;
   // The globe consumes the delivered atlas; neither pure catalogue imports
   // it. Visual iterations must not recompile unchanged historical sources in
   // every isolated test. All other source/data files remain fingerprinted.
   if(d.isDirectory()&&path.relative(root,file).split(path.sep).join('/')==='scripts/globe')continue;
   if(d.isDirectory())walk(file);
   else if(d.isFile())hash.update(path.relative(root,file).split(path.sep).join('/')+'\0').update(fs.readFileSync(file));
  }
 }
 for(const dir of ['scripts','src'])walk(path.join(root,dir));
 for(const file of ['package.json','package-lock.json'])if(fs.existsSync(path.join(root,file)))hash.update(file+'\0').update(fs.readFileSync(path.join(root,file)));
 return hash.digest('hex');
}
function save(root,exportsByName){
 const dir=path.join(root,'.local-checks/release-catalog-cache');fs.mkdirSync(dir,{recursive:true});
 const manifest={key:fingerprint(root),files:[]};
 for(const [i,name]of names.entries()){
  if(!Object.hasOwn(exportsByName,name))throw Error('Missing catalogue snapshot '+name);
  const bytes=v8.serialize(exportsByName[name]),file=i+'.bin';
  fs.writeFileSync(path.join(dir,file),bytes);manifest.files.push({name,file,sha256:sha(bytes)});
 }
 // Publish the manifest last. A partial write cannot validate old bytes.
 fs.writeFileSync(path.join(dir,'manifest.json'),JSON.stringify(manifest));
 return manifest;
}
function read(root){
 try{
  const dir=path.join(root,'.local-checks/release-catalog-cache'),manifest=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json'),'utf8'));
  if(manifest.key!==fingerprint(root)||manifest.files.length!==names.length)return null;
  const out={};
  for(const [i,name]of names.entries()){
   const f=manifest.files[i];if(f.name!==name||f.file!==i+'.bin')return null;
   const bytes=fs.readFileSync(path.join(dir,f.file));if(sha(bytes)!==f.sha256)return null;
   out[name]=v8.deserialize(bytes);
  }
  return out;
 }catch{return null;}
}
module.exports={save,read,fingerprint,names};
