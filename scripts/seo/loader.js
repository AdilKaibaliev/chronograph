// Date-aware geometry loading. Metadata stays available to searches and lessons.
(function startAtlas(manifest,runtimes,expand,assemble){
 const arrays=Array.from({length:manifest.count},()=>[]),loaded=new Set(),pending=new Map(),started=Date.now();let intent=0,dataReady=false,pendingYear=null;
 function hydrate(v,strings,lists){
  if(!v||typeof v!=='object')return v;
  if(Array.isArray(v)){for(let i=0;i<v.length;i++){const child=v[i];if(child&&typeof child==='object')v[i]=hydrate(child,strings,lists);}return v;}
  if(Number.isInteger(v.$atlasString)){const s=strings?.[v.$atlasString];if(typeof s!=='string')throw Error('Invalid atlas text');return s;}
  if(Number.isInteger(v.$atlasList))return lists[v.$atlasList].slice();
  if(Number.isInteger(v.$atlasGeometry))return arrays[v.$atlasGeometry];
  for(const k in v)if(Object.prototype.hasOwnProperty.call(v,k)){
   const child=v[k];if(child&&typeof child==='object')v[k]=hydrate(child,strings,lists);
  }
  return v;
 }
 const lang=new URLSearchParams(location.search).get('lang')||document.documentElement.lang;
 const labels=lang==='ru'?['Загрузка карты…','Не удалось загрузить карту. Повторить']:lang==='ky'?['Карта жүктөлүүдө…','Карта жүктөлгөн жок. Кайра аракет кылуу']:['Loading the map…','Unable to load the map. Retry'];
 const status=document.createElement('button');status.id='atlasLoadStatus';status.type='button';status.setAttribute('role','status');status.style.cssText='position:fixed;z-index:10000;left:50%;top:50%;transform:translate(-50%,-50%);max-width:calc(100vw - 40px);padding:14px 22px;border:1px solid #c5a76c;border-radius:8px;background:#25221b;color:#f2dfaf;font:16px system-ui';status.hidden=true;document.body.append(status);
 const needed=y=>manifest.chunks.filter(c=>c.ids.length&&c.ranges.some(r=>r[0]<=y&&y<r[1]));
 function load(c){if(loaded.has(c.url))return Promise.resolve();if(pending.has(c.url))return pending.get(c.url);
  const p=readBundle(c.urls,c.fallback).then(bundle=>{
   const rows=Array.isArray(bundle)?bundle:expand(bundle);
   if(rows.length!==c.ids.length||rows.some(([id,value],i)=>id!==c.ids[i]||!Array.isArray(value)))throw Error('Unexpected map data');
   for(const [id,value]of rows){const target=arrays[id];target.length=0;for(const item of value)target.push(item);}loaded.add(c.url);
  }).finally(()=>{if(pending.get(c.url)===p)pending.delete(c.url);});pending.set(c.url,p);return p;
 }
 async function ensure(y){const list=needed(y);let next=0;await Promise.all(Array.from({length:Math.min(6,list.length)},async()=>{while(next<list.length)await load(list[next++]);}));}
 function busy(){status.hidden=false;status.disabled=true;status.textContent=labels[0];document.body.setAttribute('aria-busy','true');}
 function done(){status.hidden=true;document.body.removeAttribute('aria-busy');}
 function fail(retry){status.disabled=false;status.textContent=labels[1];status.onclick=retry;document.body.removeAttribute('aria-busy');}
 // Use the same syntax and calendar limits as the shared timeline.
 const rawYear=(new URLSearchParams(location.search).get('year')||'').trim();
 const parsed=/^-?\d{1,6}$/.test(rawYear)?Number(rawYear):0;
 const initialYear=parsed&&parsed>=-350000&&parsed<=2026?parsed:-350000;
 const api={
  initialYear,
  get starting(){return booting;},
  get pendingYear(){return pendingYear;},
  preview(y){++intent;pendingYear=Number(y);if(!booting)prioritize(pendingYear);done();},
  show(y,render){
   const token=++intent;y=Number(y);
   const selected=needed(y),ready=selected.every(c=>loaded.has(c.url));
   if(!booting)prioritize(y,selected,ready);
   if(ready){pendingYear=null;done();return true;}
   pendingYear=y;busy();ensure(y).then(()=>{
    if(token!==intent)return;
    pendingYear=null;done();render(y);
   }).catch(()=>{if(token===intent)fail(()=>api.show(y,render));});
   return false;
  }
 };
 window.CHRONOGRAPH_LOADER=api;
 const scripts=new Map();
 function script(src){if(scripts.has(src))return scripts.get(src);const p=new Promise((resolve,reject)=>{const s=document.createElement('script');let settled=false;const timer=setTimeout(()=>finish(Error('Map script timed out')),45000);function finish(error){if(settled)return;settled=true;clearTimeout(timer);s.onload=s.onerror=null;if(error){scripts.delete(src);s.remove();reject(error);}else resolve();}s.src=src;s.onload=()=>finish();s.onerror=()=>finish(Error('Map script unavailable'));document.body.append(s);});scripts.set(src,p);return p;}
 // DecompressionStream is available in browsers that predate AbortSignal.timeout.
 // Include the response body in the deadline, and clear timers after every request.
 const requests=new Map(),received=new Map(),queue=[];let inflight=0,booting=true;
 const obsolete=()=>Object.assign(Error('Superseded map request'),{name:'AbortError'});
 function slot(entry){return new Promise((resolve,reject)=>{entry.resolve=resolve;entry.reject=reject;if(inflight<4){inflight++;entry.active=true;resolve();}else queue.push(entry);});}
 function release(){while(queue.length){const entry=queue.shift();if(entry.obsolete)continue;entry.active=true;entry.resolve();return;}inflight--;}
 // Warm one adjacent period in the direction of playback or manual steps.
 // Never hydrate future shapes into the current map or fetch on slider previews.
 let warmUrl='',lastReadyYear=null,step=0;
 function nextFile(year,selected){
  if(year!==lastReadyYear){
   const delta=year-lastReadyYear;
   step=lastReadyYear!==null&&Math.abs(delta)===1?delta:0;
   lastReadyYear=year;
  }
  const net=window.navigator?.connection;
  if(document.hidden||net?.saveData||/2g/.test(net?.effectiveType)||typeof DecompressionStream!=='function')return '';
  const direction=document.getElementById('playBtn')?.getAttribute('aria-pressed')==='true'?1:step;
  if(!direction)return '';
  for(const [from,to] of selected.flatMap(c=>c.ranges)){
   if(year<from||year>=to)continue;
   const edge=direction===1?to:from-1;
   if(Math.abs(year-edge)>3||edge>2026||edge< -350000)continue;
   const next=needed(edge).find(c=>!loaded.has(c.url)&&!pending.has(c.url)&&c.urls.length===1);
   if(next)return next.url;
  }
  return '';
 }
 function prioritize(year,selected=needed(year),ready=false){
  const chunkUrls=new Set(selected.map(c=>c.url)),urls=new Set(selected.flatMap(c=>typeof DecompressionStream==='function'?c.urls:c.fallback));
  const warm=ready?nextFile(year,selected):'';
  if(warm)urls.add(warm);
  if(warmUrl&&!urls.has(warmUrl))received.delete(warmUrl);
  warmUrl=warm;
  // A new date must not wait behind downloads for abandoned slider positions.
  // Keep shared chunks and completed parts; cancel only no-longer-needed work.
  for(const [url,entry]of requests)if(!urls.has(url)){entry.obsolete=true;entry.controller?.abort();if(!entry.active)entry.reject(obsolete());if(requests.get(url)===entry)requests.delete(url);}
  for(const url of pending.keys())if(!chunkUrls.has(url))pending.delete(url);
  if(warm&&!received.has(warm)&&!requests.has(warm))read(warm,'arrayBuffer','low').catch(()=>{});
 }
 function read(url,format,priority='auto'){
  if(received.has(url))return Promise.resolve(received.get(url));if(requests.has(url))return requests.get(url).promise;
  const entry={obsolete:false,active:false};
  const p=(async()=>{await slot(entry);try{for(let attempt=0;attempt<2;attempt++){
   if(entry.obsolete)throw obsolete();
   const controller=entry.controller=new AbortController(),timer=setTimeout(()=>controller.abort(),attempt?60000:45000);
   try{const r=await fetch(url,{signal:controller.signal,priority});if(!r.ok){const error=Error('Map data '+r.status);error.retryable=r.status===408||r.status===429||r.status>=500;throw error;}const value=await r[format]();if(entry.obsolete)throw obsolete();received.set(url,value);return value;}
   catch(error){if(entry.obsolete||attempt||error.retryable===false)throw error;}
   finally{clearTimeout(timer);}
  }}finally{release();if(requests.get(url)===entry)requests.delete(url);}})();entry.promise=p;requests.set(url,entry);return p;
 }
 function inflate(parts){
  return new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))).json();
 }
 // Each catalogue section is a complete gzip member. Parse on arrival,
 // retaining successful sections across a retry, including pending siblings.
 const sections=new Map();
 function section(url){
  if(sections.has(url))return sections.get(url);
  const task=read(url,'arrayBuffer').then(value=>{
   received.delete(url);
   return inflate([value]);
  }).catch(error=>{sections.delete(url);throw error;});
  sections.set(url,task);
  return task;
 }
 async function catalogue(){
  if(manifest.catalogue!=='parallel-v1')return readBundle(manifest.startup,[]);
  const values=await Promise.all(manifest.startup.map(section));
  sections.clear();
  return assemble(values);
 }
 async function readBundle(urls,fallback){
  const compressed=typeof DecompressionStream==='function',parts=compressed?urls:fallback;
  // Keep successful parts after a network failure, so Retry requests only missing parts.
  const values=await Promise.all(parts.map(url=>read(url,compressed?'arrayBuffer':'json',booting?'auto':'high')));
  try{return compressed?await inflate(values):values.flat();}
  finally{for(const url of parts)received.delete(url);}
 }
 function regionalReady(){
  const valid=l=>['ru','en','ky'].includes(l);let saved=null;try{saved=localStorage.getItem('chronograph.language');}catch{}
  const node=document.getElementById('atlasLocale');
  if(valid(new URLSearchParams(location.search).get('lang'))||valid(saved)||valid(window.chronographRegionalLanguage)||!node)return Promise.resolve();
  return new Promise(resolve=>{const finish=()=>{clearTimeout(timer);node.removeEventListener('load',finish);node.removeEventListener('error',finish);resolve();};const timer=setTimeout(finish,2000);node.addEventListener('load',finish,{once:true});node.addEventListener('error',finish,{once:true});});
 }
 async function startTransfers(){
  const template=document.getElementById('atlasPreloads');
  if(!template?.content)return;
  const first=window.CHRONOGRAPH_SPLASH?.firstTexture;
  if(first){
   let deadline;
   try{await Promise.race([first,new Promise(resolve=>{deadline=setTimeout(resolve,300);})]);}
   finally{clearTimeout(deadline);}
  }
  // Browsers using the plain script fallback should never download gzip as well.
  if(typeof DecompressionStream!=='function')for(const link of template.content.querySelectorAll('link[as="fetch"]'))link.remove();
  document.head.append(template.content);
  template.remove();
 }
 async function boot(){busy();try{
  const regional=regionalReady();
  const year=initialYear;
  // Modern bundles paint only the requested year. Older runtimes initialise
  // the 610 band before installing the shared timeline.
  const direct=manifest.directYear;
  const base=direct?null:ensure(610).then(()=>null,error=>error);
  await startTransfers();
  const current=direct?ensure(year).then(()=>null,error=>error):null;
  const metadata=(async()=>{if(!dataReady){
   if(typeof DecompressionStream==='function'){
    const bundle=await catalogue();
    const data=bundle.format==='atlas-strings-v1'?hydrate(bundle.data,bundle.strings,hydrate(bundle.lists,bundle.strings)):hydrate(bundle);
    if(bundle.coast)data.WORLD_HISTORY.displayCartography.land=expand(bundle.coast);
    window.CHRONOGRAPH_DATA=data;
   }
   else for(const src of manifest.fallback)await script(src);
   if(typeof DecompressionStream!=='function')hydrate(window.CHRONOGRAPH_DATA);dataReady=true;
  }})();
  const geometry=current||ensure(year).then(()=>null,error=>error);
  await metadata;
  const baseError=await base,geometryError=await geometry;if(baseError||geometryError)throw baseError||geometryError;
  await regional;
  for(const src of runtimes)await script(src);lastReadyYear=year;booting=false;done();document.body.dataset.atlasReady='true';document.body.dataset.atlasLoadMs=String(Date.now()-started);
 }catch(error){console.error('Atlas initialization',error);fail(boot);}}
 api.ready=boot();
})
