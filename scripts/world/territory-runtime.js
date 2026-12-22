// This cartographic period label does not change the source names in the catalogue.
function worldPolityName(record,short=false) {
 const raw=wl((short&&record.short)||record.name);
 if((record.entry||record.id)!=='late-ottoman'||year<1517||year>=1922)return raw;
 const suffix=!short&&raw.includes(' · ')?raw.slice(raw.indexOf(' · ')):'';
 return wl(['Османский халифат','Ottoman Caliphate','Осмон халифаты'])+suffix;
}
// The projection is fixed; camera movement changes the viewport transform only.
// Reuse path strings for masks as well as features, with bounded retention.
const worldPolygonPaths=new Map();
function worldPolygonPath(rings){if(!rings?.length)return '';if(worldPolygonPaths.has(rings)){const d=worldPolygonPaths.get(rings);worldPolygonPaths.delete(rings);worldPolygonPaths.set(rings,d);return d;}const d=polygonPath(rings);if(worldPolygonPaths.size>=512)worldPolygonPaths.delete(worldPolygonPaths.keys().next().value);worldPolygonPaths.set(rings,d);return d;}
function territoryStatus(area){ return area.statusLabel ? wl(area.statusLabel) : wt(area.kind); }
function worldAreaDate(a){const from=Math.max(610,a.from),to=Math.min(TIMELINE_MAX,a.to-1);return (a.approx?wl(['ок. ','c. ','болж. ']):'')+from+(from===to?'':'–'+to)+' '+wt('era');}
function worldAreaCamera(a){
 if(a.worldFocus){animateCamera({scale:1,tx:0,ty:0});return;}
 const related=a.entry==='late-hre'&&year>=1939&&year<1945?worldHistory.mapAreasAt(year).filter(p=>p.overlord===a.entry).flatMap(p=>p.polygons):[];
 const pts=[...a.polygons,...related].flat().map(project),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 const scale=Math.min(24,Math.max(1,Math.min(SVG_W*.7/Math.max(14,x1-x0),SVG_H*.62/Math.max(14,y1-y0))));
 animateCamera({scale,tx:SVG_W/2-(x0+x1)/2*scale,ty:SVG_H/2-(y0+y1)/2*scale});
}
function worldChooseTerritory(id,focus=true){
 const a=worldHistory.mapAreasAt(year).find(a=>a.entry===id);
 // An early polity can be the overlord of a world-history profile. Resolve
 // that parent in the original chronology instead of leaving a dead button.
 if(!a){if(year<1300&&empireStatesForYear(year).some(e=>e.id===id)){stopPlay();selectEmpire(id);}return;}
 
 stopPlay();worldShowLocations();worldState.area=id;worldState.selected=id;worldState.event='';worldState.mode='overview';worldState.filters=false;
 worldState.region=worldHistory.entry(id).region;switchPanel('compare');renderWorldHistory();
 if(focus)worldAreaCamera(a);$('panel-compare').scrollTop=0;$('worldAreaTitle')?.focus({preventScroll:true});queueLocationSave();
}
function renderWorldAreaControls(){
 worldMapSteps.replaceChildren();
 const label=we('label','world-territories-toggle'),input=we('input');input.type='checkbox';input.checked=layerState.empires;input.id='worldTerritoriesToggle';
 input.onchange=()=>{layerState.empires=input.checked;$('toggleEmpires').checked=input.checked;applyLayerState();worldTerritoryLayer.classList.toggle('hidden-layer',!input.checked);worldTerritoryLabels.classList.toggle('hidden-layer',!input.checked);updateWorldMarkerScale();};label.append(input,we('span','',wt('territories')));worldMapSteps.append(label);
 const view=we('select','world-control-view');view.id='worldControlView';view.setAttribute('aria-label',wl(['Заливка территорий','Territory colouring','Аймактардын боёгу']));
 for(const [value,title]of [['effective',['Фактический контроль','Effective control','Иш жүзүндөгү көзөмөл']],['recognised',['Государственные границы','State boundaries','Мамлекеттик чек аралар']]]){const option=we('option','',wl(title));option.value=value;view.append(option);}view.value=worldState.controlView||'effective';
 view.onchange=()=>{worldState.controlView=view.value;renderWorldTerritories();updateWorldMarkerScale();renderWorldAreaControls();};worldMapSteps.append(view);
 const reference=we('label','world-territories-toggle'),check=we('input');check.type='checkbox';check.id='worldRecognisedOutline';check.checked=Boolean(worldState.recognisedOutline);check.onchange=()=>{worldState.recognisedOutline=check.checked;renderWorldTerritories();updateWorldMarkerScale();};reference.append(check,we('span','',wl(['Признанные границы','Recognised boundaries','Таанылган чек аралар'])));worldMapSteps.append(reference);
 const changes=[...new Set([...worldHistory.changes(worldState.region),...(['all','eurasia'].includes(worldState.region)?worldPlaybackYears.filter(y=>y<1300):[])])].sort((a,b)=>a-b),prev=changes.filter(y=>y<year).at(-1),next=changes.find(y=>y>year);
 for(const [id,key,value,arrow] of [['worldMapPrevious','territoryPrevious',prev,'←'],['worldMapNext','territoryNext',next,'→']]){
  const b=we('button','',arrow+(value?' '+value:''));b.type='button';b.id=id;b.title=wt(key);b.setAttribute('aria-label',wt(key)+(value?' · '+value:''));b.disabled=value===undefined;
  b.onclick=()=>{stopPlay();renderYear(value);$(id)?.focus({preventScroll:true});queueLocationSave();};worldMapSteps.append(b);
 }
 if(changes.length===1)worldMapSteps.title=wt('continuity');else worldMapSteps.title=wt('territory');
}
function renderWorldAreaDetail(){
 worldAreaDetail.replaceChildren();const a=worldHistory.mapAreasAt(year).find(a=>a.entry===worldState.area);worldAreaDetail.hidden=!a;
 worldExplorer.classList.toggle('has-area',Boolean(a));if(!a)return;
 worldAreaDetail.style.setProperty('--territory-color',a.color);
 const heading=we('h4','',worldPolityName(a));heading.id='worldAreaTitle';heading.tabIndex=-1;
 const close=we('button','world-area-close','×');close.type='button';close.setAttribute('aria-label',wt('closeArea'));close.title=wt('closeArea');close.onclick=()=>{worldState.area='';renderWorldHistory();queueLocationSave();};
 worldAreaDetail.append(close,we('p','world-card-meta',territoryStatus(a)+' · '+worldAreaDate(a)),heading,we('h5','',wl(a.title).replace(/^Османская держава(?= в начале XVII века)/,'Османский халифат')),we('p','world-description',wl(a.text)),we('p','world-dating',wt('geography')));
 if(a.entry==='late-ottoman'&&year>=1517&&year<1922){
  worldAreaDetail.append(we('p','world-dating',wl([
   'Султаны носили титул халифа и до завоевания Египта в 1517 году. В конституции 1876 года государство названо «Девлет-и Османие», а султан — халифом. Султанат упразднили в 1922 году, халифат — в 1924 году.',
   'Sultans used the title of caliph before the conquest of Egypt in 1517. The 1876 constitution calls the state Devlet-i Osmaniye and the sultan the caliph. The sultanate was abolished in 1922 and the caliphate in 1924.',
   'Султандар 1517-жылы Египетти алганга чейин эле халиф титулун колдонушкан. 1876-жылкы конституцияда мамлекет «Девлет-и Османие», султан халиф деп аталган. Султандык 1922-жылы, халифат 1924-жылы жоюлган.'
  ])),we('small','world-card-meta','Kânûn-ı Esâsî (1876), 1–4 · TDV İslâm Ansiklopedisi, «Hilâfet»'));
 }
 if(a.sovereign||a.overlord){const text=a.sovereign?['В составе: ','Part of: ','Курамында: ']:a.relationship==='administration'?['Под управлением: ','Administered by: ','Башкаруусунда: ']:a.relationship==='occupation'?['Военная оккупация: ','Military occupation: ','Аскердик оккупация: ']:a.relationship==='association'?['В союзе с: ','Associated with: ','Союздаш: ']:['Зависимость от: ','Dependent on: ','Көз каранды: '];const b=we('button','world-imperial-parent',wl(text)+worldPolityName({entry:a.sovereign||a.overlord,name:a.sovereignName}));b.type='button';b.onclick=()=>worldChooseTerritory(a.sovereign||a.overlord);heading.after(b);}
 if(a.entry==='late-hre'&&year>=1939&&year<=1945){
  const nav=we('div','world-war-years');nav.setAttribute('aria-label',wl(['Вторая мировая война по годам','World War II by year','Экинчи дүйнөлүк согуш жылдар боюнча']));
  const legend=we('p','world-war-note',wl(year===1945?['Германская оккупация завершена. Германия находится под управлением союзников.','German occupation has ended. Germany is under Allied administration.','Немис оккупациясы аяктады. Германия союздаштардын башкаруусунда.']:['Цвет — владения и контроль · косая штриховка — оккупация · пунктир — зависимые режимы','Colour: territory and control · diagonal hatching: occupation · dashed: dependent regimes','Түс — ээлик жана көзөмөл · кыйгач штрих — оккупация · пунктир — көз каранды режимдер']));
  for(let y=1939;y<=1945;y++){const b=we('button','',String(y));b.type='button';b.setAttribute('aria-pressed',String(y===year));b.onclick=()=>{stopPlay();renderYear(y);worldChooseTerritory('late-hre');};nav.append(b);}
  const fit=we('button','world-war-fit',wl(['Показать Европу','Show Europe','Европаны көрсөтүү']));fit.type='button';fit.onclick=()=>worldAreaCamera(a);nav.append(fit);heading.after(legend,nav);
 }
 const frames=worldHistory.mapFrameDates(a.entry);
 if(frames.length>1){const phases=we('div','world-area-stages');phases.setAttribute('role','group');phases.setAttribute('aria-label',wt('areaStages'));
  for(const [i,f]of frames.entries()){const b=we('button','',(f.approx?'≈ ':'')+Math.max(610,f.from));b.type='button';b.setAttribute('aria-pressed',String(f.from<=year&&year<(frames[i+1]?.from??Infinity)));b.title=wl(f.title);b.onclick=()=>{stopPlay();worldState.area=f.entry;renderYear(Math.max(610,f.from));};phases.append(b);}worldAreaDetail.append(phases);
 }
 const phase=worldHistory.get(a.entry,year)?.phase;
 if(a.controlStatus&&a.recognisedSovereign){
  const recognised=worldHistory.get(a.recognisedSovereign,year)?.entry;
  if(recognised){const b=we('button','world-imperial-parent',wl(['Международно признанная территория: ','Internationally recognised territory: ','Эл аралык таанылган аймак: '])+wl(recognised.name));b.type='button';b.onclick=()=>worldChooseTerritory(a.recognisedSovereign);heading.after(b);}
 }
 if(phase)appendWorldLearning(worldAreaDetail,phase,'area-'+a.entry,true);
 appendWorldSources(worldAreaDetail,[...new Set([...a.sources,...(phase?.sources||[])])]);
 
}
function worldAreaOpacity(){return Math.min(.9,Math.max(.16,overlayOpacity*1.35));}
// Reuse immutable dated features. Bound retention while readers scrub the timeline.
const worldTerritoryNodes=new Map();
let worldControlDefs;
function worldEffectiveArea(a){return a.controlStatus==='effective'||a.relationship==='occupation';}
function worldControllerColour(a,parents){return a.effectiveController&&parents.get(a.effectiveController)?.color||a.effectiveColour||a.color;}
// Keep documentary boundaries in the catalogue. In the control view, cut their
// fill away underneath a dated control polygon instead of mixing two colours.
function composeEffectiveControl(sn,areas){
 if(!worldControlDefs){worldControlDefs=sn('g',{'data-control-defs':'true'});worldDefs.append(worldControlDefs);}worldControlDefs.replaceChildren();
 if(worldState.controlView==='recognised')return;
 const controls=areas.filter(worldEffectiveArea);if(!controls.length)return;
 const coverage=sn('path',{id:'worldEffectiveCoverage',d:controls.map(a=>worldPolygonPath(a.polygons)).join(' '),'fill-rule':'nonzero'});worldControlDefs.append(coverage);
 const masks=new Map();
 for(const g of Array.from(worldTerritoryLayer.children)){
  if(g.getAttribute('data-effective-fill')==='true'||g.getAttribute('data-occupation-coverage'))continue;
  const previous=g.getAttribute('data-control-base-mask')||g.getAttribute('mask')||'';
  if(!g.getAttribute('data-control-base-mask'))g.setAttribute('data-control-base-mask',previous||'none');
  const base=previous==='none'?'':previous;
  if(!masks.has(base)){
   const id='worldControlCutout'+masks.size,mask=sn('mask',{id,maskUnits:'userSpaceOnUse',x:0,y:0,width:SVG_W,height:SVG_H,'mask-type':'luminance'}),content=sn('g',base?{mask:base}:{});
   content.append(sn('rect',{x:0,y:0,width:SVG_W,height:SVG_H,fill:'white'}),sn('use',{href:'#worldEffectiveCoverage',fill:'black'}));mask.append(content);worldControlDefs.append(mask);masks.set(base,id);
  }g.setAttribute('mask','url(#'+masks.get(base)+')');
 }
 if(worldState.recognisedOutline){const ids=new Set(controls.map(a=>a.recognisedSovereign).filter(Boolean));const g=sn('g',{'data-recognised-reference':'true','pointer-events':'none'});for(const a of areas.filter(a=>ids.has(a.entry)))g.append(sn('path',{d:worldPolygonPath(a.polygons),fill:'none',stroke:'#5b554a','stroke-width':.8,'stroke-dasharray':'2 3','vector-effect':'non-scaling-stroke'}));worldTerritoryLayer.append(g);}
}
let worldProvinceClips,worldContextMask,worldPoliticalCoverage;
let worldProvinceRemainderDefs,worldSupplementDefs;
// Retain at most one frame per compositor. Compare the actual ordered
// path strings, owners and paint, including any opacity or language change.
let previousRemainders,previousSupplements;
function samePaintInputs(cache,parts){
 return cache?.parts.length===parts.length&&parts.every((p,i)=>cache.parts[i]===p);
}
function provinceDisplayOwner(id,byEntry){const seen=new Set();while(byEntry.get(id)?.sovereign&&!seen.has(id)){seen.add(id);id=byEntry.get(id).sovereign;}return id;}
function renderProvinceRemainders(sn,areas){
 if(!worldProvinceRemainderDefs){worldProvinceRemainderDefs=sn('g',{'data-province-remainders-defs':'true'});worldDefs.append(worldProvinceRemainderDefs);}
 worldContextMask.append(sn('use',{href:'#worldRestoredCoverage',fill:'black'}));
 const ids=new Set(WORLD_HISTORY.provinceGaps?.frames.filter(f=>f[0]<=year).at(-1)?.[1]||[]),groups=new Map(),byEntry=new Map(areas.map(a=>[a.entry,a]));
 for(const a of areas){if(!ids.has(a.entry)||!a.sovereign||a.detachedProvince||!['polity','influence','settlement'].includes(a.kind))continue;const owner=provinceDisplayOwner(a.sovereign,byEntry);if(!groups.has(owner))groups.set(owner,[]);groups.get(owner).push(a);}
 const dependencies=areas.filter(a=>a.overlord&&!a.cartographicOverlay&&['polity','influence'].includes(a.kind));
 const parts=[worldAreaOpacity(),groups.size];
 if(groups.size){
  for(const [owner,rows]of groups){
   const parent=byEntry.get(owner);
   parts.push(owner,parent?.color||rows[0].color,parent?.kind,wl(parent?.name||rows[0].sovereignName),rows.length);
   for(const row of rows)parts.push(row.id,worldPolygonPath(row.polygons));
  }
  for(const a of dependencies)parts.push(worldPolygonPath(a.polygons));
 }
 if(samePaintInputs(previousRemainders,parts))return previousRemainders.layer;
 worldProvinceRemainderDefs.replaceChildren();
 const contextCoverage=sn('g',{id:'worldRestoredCoverage'});worldProvinceRemainderDefs.append(contextCoverage);
 previousRemainders={parts};
 if(!groups.size)return;
 // A single opacity group avoids dark seams where records of the same owner meet.
 // Existing sovereign land and already-marked uncertain borders are never repainted.
 const baseMask=sn('mask',{id:'worldProvinceUncovered',maskUnits:'userSpaceOnUse',x:0,y:0,width:SVG_W,height:SVG_H,'mask-type':'luminance'});baseMask.append(sn('rect',{x:0,y:0,width:SVG_W,height:SVG_H,fill:'white'}),sn('use',{href:'#worldPoliticalCoverage',fill:'black'}));worldProvinceRemainderDefs.append(baseMask);
 for(const a of dependencies)baseMask.append(sn('path',{d:worldPolygonPath(a.polygons),fill:'black','fill-rule':'nonzero'}));
 const layer=sn('g',{'data-province-remainders':'true',mask:'url(#worldProvinceUncovered)'}),paths=[];contextCoverage.setAttribute('mask','url(#worldProvinceUncovered)');
 for(const [owner,rows]of groups){const p=sn('path',{id:'province-remnant-'+owner,d:rows.map(a=>worldPolygonPath(a.polygons)).join(' '),'fill-rule':'nonzero'});worldProvinceRemainderDefs.append(p);paths.push({owner,rows,p});contextCoverage.append(sn('use',{href:'#province-remnant-'+owner,fill:'black'}));}
 const neutralMask=sn('mask',{id:'province-remnant-conflict',maskUnits:'userSpaceOnUse',x:0,y:0,width:SVG_W,height:SVG_H,'mask-type':'luminance'});neutralMask.append(sn('rect',{x:0,y:0,width:SVG_W,height:SVG_H,fill:'white'}));worldProvinceRemainderDefs.append(neutralMask);
 const neutral=sn('path',{d:paths.map(x=>x.p.getAttribute('d')).join(' '),fill:'#cfc6b4','fill-rule':'nonzero','pointer-events':'none',opacity:worldAreaOpacity(),mask:'url(#province-remnant-conflict)'});layer.append(neutral);
 for(const item of paths){const {owner,rows}=item,mask=sn('mask',{id:'province-remnant-mask-'+owner,maskUnits:'userSpaceOnUse',x:0,y:0,width:SVG_W,height:SVG_H,'mask-type':'luminance'});mask.append(sn('rect',{x:0,y:0,width:SVG_W,height:SVG_H,fill:'white'}));
  // Overlapping provincial reconstructions of different owners stay neutral.
  for(const other of paths)if(other.owner!==owner)mask.append(sn('use',{href:'#province-remnant-'+other.owner,fill:'black'}));worldProvinceRemainderDefs.append(mask);
  neutralMask.append(sn('use',{href:'#province-remnant-'+owner,fill:'black',mask:'url(#province-remnant-mask-'+owner+')'}));
  const p=sn('use',{href:'#province-remnant-'+owner,fill:byEntry.get(owner)?.color||rows[0].color,opacity:worldAreaOpacity()*(byEntry.get(owner)?.kind==='influence'?.82:1),mask:'url(#province-remnant-mask-'+owner+')',role:'button',tabindex:0,'aria-label':wl(byEntry.get(owner)?.name||rows[0].sovereignName),class:'world-province-remainder','data-sovereign':owner});
  const open=ev=>{if(!ev||ev.detail===0){worldChooseTerritory(owner);return;}const point=svg.createSVGPoint();point.x=ev.clientX;point.y=ev.clientY;const mapPoint=point.matrixTransform(viewport.getScreenCTM().inverse()),owners=paths.filter(x=>x.p.isPointInFill(mapPoint)).map(x=>x.owner);if(owners.length>1)openBoundaryNote(owners);else worldChooseTerritory(owner);};
  let down=null;p.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();e.stopPropagation();down={id:e.pointerId,x:e.clientX,y:e.clientY,tx:mapState.tx,ty:mapState.ty,moved:false};p.setPointerCapture(e.pointerId);};
  p.onpointermove=e=>{if(!down||down.id!==e.pointerId)return;e.stopPropagation();down.moved ||= Math.hypot(e.clientX-down.x,e.clientY-down.y)>5;if(down.moved){const a=screenPoint(e.clientX,e.clientY),b=screenPoint(down.x,down.y);mapState.tx=down.tx+a.x-b.x;mapState.ty=down.ty+a.y-b.y;setViewport();}};
  p.onpointerup=e=>{if(!down||down.id!==e.pointerId)return;e.stopPropagation();const moved=down.moved;down=null;if(p.hasPointerCapture(e.pointerId))p.releasePointerCapture(e.pointerId);if(moved)queueLocationSave();else open({...e,detail:1,clientX:e.clientX,clientY:e.clientY});};p.onpointercancel=()=>{down=null;};
  p.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();open();}};layer.append(p);
 }
 previousRemainders.layer=layer;
 return layer;
}
function worldFillOwner(id,byEntry){
 const seen=new Set();while(!seen.has(id)){seen.add(id);const a=byEntry.get(id),parent=a?.sovereign||(a?.relationship!=='occupation'&&a?.overlord);if(!parent)break;id=parent;}return id;
}
function renderWorldSupplementFills(sn,areas){
 if(!worldSupplementDefs){worldSupplementDefs=sn('g',{'data-supplement-defs':'true'});worldDefs.append(worldSupplementDefs);}
 const byEntry=new Map(areas.map(a=>[a.entry,a])),groups=new Map(),context=[];
 for(const a of areas){
  if(a.sovereign&&!a.detachedProvince||a.settlementMarkersOnly&&year<1919&&a.kind==='cultural')continue;
  if(a.overlord&&!a.cartographicOverlay){const owner=worldFillOwner(a.overlord,byEntry);if(!groups.has(owner))groups.set(owner,{owner,color:byEntry.get(owner)?.color||a.color,opacity:worldAreaOpacity()*(byEntry.get(owner)?.kind==='influence'?.82:1),paths:[]});groups.get(owner).paths.push(worldPolygonPath(a.polygons));}
  else if(a.cartographicOverlay||['cultural','settlement','landscape'].includes(a.kind))context.push(worldPolygonPath(a.polygons));
 }
 // Legacy dependencies use the same dated compositor as later provinces.
 // Keep their interactive original outlines, but never repaint political cores.
 if(year<1300)for(const p of empireLayer.querySelectorAll('.empire-dependency,.mongol-dependencies')){
  const owner=p.dataset?.empire||(p.classList?.contains('mongol-dependencies')?'mongolRealm':null);if(!owner)continue;
  // Allegiance must remain visually distinct from direct territorial control.
  // The compositor replaces the original fill, so preserve its intended opacity.
  const kind=p.getAttribute('data-dependency-kind');
  const opacity=kind==='campaign'?overlayOpacity*.48:kind==='allegiance'?Number(p.getAttribute('fill-opacity')):overlayOpacity;
  if(!groups.has(owner))groups.set(owner,{owner,color:p.getAttribute('fill'),opacity,paths:[]});groups.get(owner).paths.push(p.getAttribute('d'));
 }
 if(year<1300)for(const p of empireLayer.querySelectorAll('.empire-path[data-empire-type=influence],.empire-path[data-empire-type=reference],.empire-path[data-empire-type=context]'))context.push(p.getAttribute('d'));
 const parts=[worldAreaOpacity(),groups.size,context.length,...context];
 for(const r of groups.values())parts.push(r.owner,r.color,r.opacity,r.paths.length,...r.paths);
 if(samePaintInputs(previousSupplements,parts)){
  worldContextMask.append(sn('use',{href:'#worldDependentCoverage',fill:'black'}));
  return previousSupplements.layers;
 }
 worldSupplementDefs.replaceChildren();
 const outside=sn('mask',{id:'worldDependencyOutside',maskUnits:'userSpaceOnUse',x:0,y:0,width:SVG_W,height:SVG_H,'mask-type':'luminance'});
 outside.append(sn('rect',{x:0,y:0,width:SVG_W,height:SVG_H,fill:'white'}),sn('use',{href:'#worldPoliticalCoverage',fill:'black'}),sn('use',{href:'#worldRestoredCoverage',fill:'black'}));worldSupplementDefs.append(outside);
 const coverage=sn('g',{id:'worldDependentCoverage',mask:'url(#worldDependencyOutside)'});worldSupplementDefs.append(coverage);worldContextMask.append(sn('use',{href:'#worldDependentCoverage',fill:'black'}));
 const rows=[...groups.values()],layer=sn('g',{'data-dependent-fills':'true',mask:'url(#worldDependencyOutside)','pointer-events':'none'});
 // Paint neutral ONLY in conflicts, never underneath a translucent owner fill.
 const conflicts=sn('mask',{id:'worldDependentConflicts',maskUnits:'userSpaceOnUse',x:0,y:0,width:SVG_W,height:SVG_H,'mask-type':'luminance'});conflicts.append(sn('rect',{x:0,y:0,width:SVG_W,height:SVG_H,fill:'white'}));worldSupplementDefs.append(conflicts);
 if(rows.length)layer.append(sn('path',{d:rows.flatMap(r=>r.paths).join(' '),fill:'#cfc6b4','fill-rule':'nonzero',opacity:worldAreaOpacity(),mask:'url(#worldDependentConflicts)'}));
 for(const r of rows){
  const id='dependent-fill-'+r.owner,p=sn('path',{id,d:r.paths.join(' '),'fill-rule':'nonzero'});worldSupplementDefs.append(p);coverage.append(sn('use',{href:'#'+id,fill:'black'}));
  const mask=sn('mask',{id:id+'-mask',maskUnits:'userSpaceOnUse',x:0,y:0,width:SVG_W,height:SVG_H,'mask-type':'luminance'});mask.append(sn('rect',{x:0,y:0,width:SVG_W,height:SVG_H,fill:'white'}));
  for(const other of rows)if(other.owner!==r.owner)mask.append(sn('use',{href:'#dependent-fill-'+other.owner,fill:'black'}));worldSupplementDefs.append(mask);
  conflicts.append(sn('use',{href:'#'+id,fill:'black',mask:'url(#'+id+'-mask)'}));
  layer.append(sn('use',{href:'#'+id,fill:r.color,opacity:r.opacity,mask:'url(#'+id+'-mask)','data-fill-owner':r.owner}));
 }
 const layers=[layer];
 // Cultural/settlement regions are context, not competing sovereign colours.
 // One shared surface and hatch prevent arbitrary dark patches at their overlaps.
 if(context.length){const d=context.join(' '),g=sn('g',{'data-context-fills':'true',mask:'url(#worldContextFill)',opacity:worldAreaOpacity()*.55,'pointer-events':'none'});g.append(sn('path',{d,fill:'#b6b195','fill-rule':'nonzero'}),sn('path',{d,fill:'url(#worldRegionHatch)','fill-rule':'nonzero'}));layers.push(g);}
 previousSupplements={parts,layers};
 return layers;
}
function renderWorldTerritories(){
 const layers=[],labels=[];
 worldTerritoryLayer.classList.toggle('hidden-layer',!layerState.empires);worldTerritoryLabels.classList.toggle('hidden-layer',!layerState.empires);
 worldTerritoryLayer.style.setProperty('--area-opacity',worldAreaOpacity());
 const sn=(name,attrs)=>{const n=document.createElementNS(svg.namespaceURI,name);for(const [k,v] of Object.entries(attrs||{}))n.setAttribute(k,v);return n;};
 const frontier=renderBoundaryAreas(sn,year);
 if(frontier)layers.push(frontier);
 const rank={uninhabited:0,cultural:1,landscape:2,influence:3,settlement:4,polity:5};
 // Like the original Eurasian layer, every active territory remains on the map.
 // A selected region filters the cards and chronology only.
 const areas=worldHistory.mapAreasAt(year).sort((a,b)=>Number(a.relationship==='occupation'||a.controlStatus==='effective')-Number(b.relationship==='occupation'||b.controlStatus==='effective')||Number(a.entry===worldState.area)-Number(b.entry===worldState.area)||Number(Boolean(b.politicalOutline))-Number(Boolean(a.politicalOutline))||rank[a.kind]-rank[b.kind]);
 // A highlighted province is bounded by its dated sovereign outline. Keep the
 // clips outside the feature layer and replace them on every year change;
 // cached feature nodes therefore cannot retain an obsolete parent frontier.
 const parents=new Map(areas.map(a=>[a.entry,a]));
 // Contextual regions and associations may cross political borders, but must
 // not paint a second country colour on top. Their hatching and outlines stay
 // visible; their area tint appears only on land without a political fill.
 if(!worldContextMask){worldContextMask=sn('mask',{id:'worldContextFill',maskUnits:'userSpaceOnUse',x:0,y:0,width:SVG_W,height:SVG_H,'mask-type':'luminance'});worldDefs.append(worldContextMask);}
 if(!worldPoliticalCoverage){worldPoliticalCoverage=sn('g',{id:'worldPoliticalCoverage'});worldDefs.append(worldPoliticalCoverage);}
 worldContextMask.replaceChildren(sn('rect',{x:0,y:0,width:SVG_W,height:SVG_H,fill:'white'}),sn('use',{href:'#worldPoliticalCoverage',fill:'black'}));
 const covered=areas.filter(a=>(!a.sovereign||a.detachedProvince)&&!a.overlord&&!a.cartographicOverlay&&['polity','influence'].includes(a.kind));
 // Coverage paths contain no selection or period metadata. Share them only
 // when their geometry is identical, consuming duplicates one at a time.
 const prior=new Map(),coverage=[];
 for(const p of worldPoliticalCoverage.children){
  const d=p.getAttribute('d');
  if(!prior.has(d))prior.set(d,[]);
  prior.get(d).push(p);
 }
 const cover=d=>coverage.push(prior.get(d)?.pop()||sn('path',{d,fill:'black','fill-rule':'nonzero'}));
 for(const a of covered)cover(worldPolygonPath(a.polygons));
 for(const [, ,i]of boundaryFrame(year).zones)cover(worldPolygonPath(WORLD_HISTORY.boundaryEvidence.shapes[i]));
 if(year<1300)for(const p of empireLayer.querySelectorAll('.empire-path[data-empire-type=empire],.empire-path[data-empire-type=local],.empire-path[data-empire-type=fuzzy]'))cover(p.getAttribute('d'));
 syncWorldChildren(worldPoliticalCoverage,coverage);
 const remainders=renderProvinceRemainders(sn,areas);
 if(remainders)layers.push(remainders);
 layers.push(...renderWorldSupplementFills(sn,areas));
 if(!worldProvinceClips){worldProvinceClips=sn('g',{'data-province-clips':'true'});worldDefs.append(worldProvinceClips);}
 worldProvinceClips.replaceChildren();
 for(const id of new Set(areas.filter(a=>a.sovereign&&!a.detachedProvince&&a.entry===worldState.area).map(a=>a.sovereign))){
  const owner=parents.get(id);if(!owner)continue;
  const clip=sn('clipPath',{id:'province-boundary-'+id,clipPathUnits:'userSpaceOnUse'});
  clip.append(sn('path',{d:worldPolygonPath(owner.polygons),'clip-rule':'nonzero'}));worldProvinceClips.append(clip);
 }
 const unified=areas.some(a=>a.mongolUnion)&&!(typeof showMongolUluses!=='undefined'&&showMongolUluses);
 for(const a of areas){
  if(a.settlementMarkersOnly&&year<1919&&a.kind==='cultural')continue;
  const entry=worldHistory.entry(a.entry),selected=a.entry===worldState.area,grouped=unified&&a.mongolGroup;
  const paintId=grouped&&a.entry==='late-yuan'&&a.mongolUnion?'worldMongolRealm':a.entry;
  const effective=worldState.controlView!=='recognised'&&worldEffectiveArea(a),colour=effective?worldControllerColour(a,parents):a.color;
  const displayedName=worldPolityName(a);
  const cacheKey=[a.id,displayedName,wl(['ru','en','ky']),selected,Boolean(grouped),a.overlord===worldState.area,grouped?a.mongolUnionId:null,a.cartographicOverlay,overlayOpacity,boundaryFrame(year).paint[paintId],worldState.controlView||'effective',colour].join('|');
  const saved=worldTerritoryNodes.get(cacheKey);
  if(saved){worldTerritoryNodes.delete(cacheKey);worldTerritoryNodes.set(cacheKey,saved);const baseMask=saved.g.getAttribute('data-control-base-mask');if(baseMask)saved.g.setAttribute('mask',baseMask);layers.push(saved.g);labels.push(saved.guide,saved.text);continue;}
  const g=sn('g',{'data-world-area':a.entry,'data-territory-frame':a.id,'data-territory-kind':a.kind,class:'world-territory '+a.kind+(selected?' selected':'')});
  if(a.politicalOutline)g.classList.toggle('political-outline',true);
  if(a.dependencyOutline){g.classList.toggle('imperial-dependency',true);g.setAttribute('data-overlord',a.overlord);}
  if(a.relationship==='occupation')g.classList.toggle('military-occupation',true);
  if(a.controlStatus){g.classList.add('effective-control');g.setAttribute('data-recognised-sovereign',a.recognisedSovereign);}
  if(effective){g.classList.add('effective-fill');g.setAttribute('data-effective-fill','true');}
  if(a.cartographicOverlay)g.classList.add('context-'+a.cartographicOverlay);
  if(a.overlord===worldState.area)g.classList.toggle('related-selected',true);
  if(a.detachedProvince)g.classList.toggle('detached-province',true);
  if(a.sovereign){g.classList.toggle('sovereign-part',true);g.setAttribute('data-sovereign',a.sovereign);}
  if(grouped){g.classList.toggle('mongol-unified',true);if(a.entry!=='late-yuan'&&a.mongolUnion&&!selected){g.classList.toggle('mongol-unified-member',true);g.setAttribute('aria-hidden','true');}}
  // Tiny Pacific islands are below the base map's resolution: these outlines mark
  // their local settlement vicinity. They never connect islands into ocean empires.
  if(!a.coastClipped&&entry.region!=='oceania'&&entry.id!=='mabuyag')g.setAttribute('clip-path','url(#worldLandClip)');
  const path=sn('path',{d:worldPolygonPath(paintId==='worldMongolRealm'?a.mongolUnion:a.polygons),fill:grouped?'#785344':colour,stroke:grouped?'#61483a':colour,role:'button',tabindex:0,'aria-label':displayedName+(displayedName===wl(a.name)?'':' ('+wl(a.name)+')')+' · '+territoryStatus(a)+' · '+worldAreaDate(a)});
  clipPoliticalPath(path,paintId,year);
  const contextual=['cultural','landscape','settlement'].includes(a.kind)||Boolean(a.cartographicOverlay)||Boolean(a.overlord);
  if(contextual){
   g.classList.add('contextual-fill');
   path.classList.add('world-context-outline');
  }
  if(selected&&a.sovereign&&!a.detachedProvince&&parents.has(a.sovereign))g.setAttribute('clip-path','url(#province-boundary-'+a.sovereign+')');
  if(grouped&&a.entry!=='late-yuan'&&a.mongolUnion&&!selected)path.setAttribute('tabindex','-1');
  if(a.sovereign&&!a.detachedProvince&&!selected){g.setAttribute('aria-hidden','true');path.setAttribute('tabindex','-1');path.setAttribute('aria-hidden','true');}
  if(a.geometryYear!==undefined)path.style.setProperty('--area-opacity',String(overlayOpacity));
  const title=sn('title');title.textContent=worldPolityName(a)+' · '+wl(a.title).replace(/^Османская держава(?= в начале XVII века)/,'Османский халифат');path.append(title);g.append(path);
  let pointer=null;
  path.onpointerenter=hideTooltip;
  path.onpointerdown=e=>{if(e.button!==0)return;e.preventDefault();e.stopPropagation();hideTooltip();pointer={id:e.pointerId,x:e.clientX,y:e.clientY,tx:mapState.tx,ty:mapState.ty,moved:false};path.setPointerCapture(e.pointerId);};
  path.onpointermove=e=>{if(!pointer||pointer.id!==e.pointerId)return;e.stopPropagation();const p=screenPoint(e.clientX,e.clientY),q=screenPoint(pointer.x,pointer.y);pointer.moved ||= Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>5;if(pointer.moved){mapState.tx=pointer.tx+p.x-q.x;mapState.ty=pointer.ty+p.y-q.y;setViewport();}};
  path.onpointerup=e=>{if(!pointer||pointer.id!==e.pointerId)return;e.stopPropagation();const moved=pointer.moved;pointer=null;try{path.releasePointerCapture(e.pointerId);}catch{}if(!moved)worldChooseTerritory(a.entry);else queueLocationSave();};
  path.onpointercancel=()=>{pointer=null;};
  path.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();worldChooseTerritory(a.entry);}};
  layers.push(g);
  const ring=(a.polygons.length?a.polygons:[[[entry.coord[0]-.01,entry.coord[1]-.01],[entry.coord[0]+.01,entry.coord[1]+.01],[entry.coord[0]-.01,entry.coord[1]+.01]]]).reduce((best,r)=>{const bounds=p=>{const xs=p.map(v=>v[0]),ys=p.map(v=>v[1]);return (Math.max(...xs)-Math.min(...xs))*(Math.max(...ys)-Math.min(...ys));};return bounds(r)>bounds(best)?r:best;});
  const xs=ring.map(p=>p[0]),ys=ring.map(p=>p[1]),lon=(Math.min(...xs)+Math.max(...xs))/2,lat=(Math.min(...ys)+Math.max(...ys))/2,[x,y]=project(grouped&&a.entry==='late-yuan'?[89,49]:a.label||[lon,lat]);
  const guide=sn('line',{class:'world-territory-guide','data-guide':a.entry,x1:x,y1:y,x2:x,y2:y});
  const text=sn('text',{x,y,class:'world-territory-label'+(selected?' selected':''),'text-anchor':'middle','data-entry':a.entry,'data-kind':a.overviewLabel?'polity':a.kind,'data-width':a.labelWidth||(Math.max(...xs)-Math.min(...xs))/360*SVG_W});
  text.textContent=grouped&&a.entry==='late-yuan'?wl(['Монгольская империя и улусы','Mongol Empire and uluses','Монгол империясы жана улустар']):worldPolityName(a,true).split(' · ')[0];
  if(grouped&&a.entry!=='late-yuan'&&!selected)text.dataset.groupHidden='true';
  if(a.sovereign&&!a.overviewLabel)text.dataset.sovereign=a.sovereign;
  labels.push(guide,text);
  if(worldTerritoryNodes.size>=768)worldTerritoryNodes.delete(worldTerritoryNodes.keys().next().value);
  worldTerritoryNodes.set(cacheKey,{g,guide,text});
 }
 syncWorldChildren(worldTerritoryLayer,layers);
 syncWorldChildren(worldTerritoryLabels,labels);
 // Occupation records can overlap (a theatre and one of its provinces).
 // Paint their common hatch once rather than stacking semi-transparent strokes.
 const occupation=areas.filter(a=>a.relationship==='occupation'||a.cartographicOverlay==='resistance'||a.controlStatus==='effective');
 if(occupation.length)worldTerritoryLayer.append(sn('path',{'data-occupation-coverage':'true',d:occupation.map(a=>worldPolygonPath(a.polygons)).join(' '),fill:'url(#worldOccupationHatch)','fill-rule':'nonzero',stroke:'none','pointer-events':'none'}));
 composeEffectiveControl(sn,areas);
}
let worldLabelMeasureContext;
const worldLabelWidths=new Map();
function worldLabelWidth(text,font){
 const key=font+'|'+text;
 if(!worldLabelWidths.has(key)){
  worldLabelMeasureContext ||= document.createElement('canvas').getContext('2d');
  worldLabelMeasureContext.font='700 '+font+'px Georgia, serif';
  if(worldLabelWidths.size>2048)worldLabelWidths.clear();
  worldLabelWidths.set(key,Math.max(worldLabelMeasureContext.measureText(text).width,text.length*font*.48));
 }
 return worldLabelWidths.get(key);
}
function worldLabelMetrics(){
 const ratio=Math.max(.1,Math.min(svg.clientWidth/SVG_W,svg.clientHeight/SVG_H)),scale=mapState.scale*ratio;
 const offsetX=(svg.clientWidth-SVG_W*ratio)/2,offsetY=(svg.clientHeight-SVG_H*ratio)/2;
 return {ratio,scale,detail:Math.max(.75,scale),width:svg.clientWidth,height:svg.clientHeight,
  point:(x,y)=>[(x*mapState.scale+mapState.tx)*ratio+offsetX,(y*mapState.scale+mapState.ty)*ratio+offsetY]};
}
function updateAtlasReferenceLabels({scale,detail}){
 for(const label of empireLabelLayer.querySelectorAll('text')){
  const small=label.classList.contains('small'),font=Math.min(small?11.5:13.5,8+3*Math.log2(Math.max(1,detail)));
  label.style.setProperty('font-size',font/scale+'px','important');
  label.style.setProperty('stroke-width',2/scale+'px','important');
 }
}
function updateAtlasPlaceLabels(metrics,occupied){
 const {scale,detail,width,height}=metrics;
 for(const group of placeLayer.querySelectorAll('.place-dot')){
  const label=group.querySelector('text');if(!label)continue;
  const major=group.classList.contains('major'),medium=group.classList.contains('medium');
  label.style.setProperty('display','none','important');
  if(detail<(major?2.1:medium?3:4))continue;
  const match=group.getAttribute('transform').match(/translate\(([-.\d]+)[ ,]+([-.\d]+)\)/);if(!match)continue;
  const [x,y]=metrics.point(+match[1],+match[2]),font=Math.min(11.5,8+2*Math.log2(detail));
  const textWidth=worldLabelWidth(label.textContent,font)+8,rect=[x+8,y-font,x+8+textWidth,y+4];
  if(rect[0]<3||rect[2]>width-3||rect[1]<3||rect[3]>height-3||occupied.some(r=>rect[0]<r[2]+4&&rect[2]>r[0]-4&&rect[1]<r[3]+3&&rect[3]>r[1]-3))continue;
  label.style.setProperty('font-size',font/scale+'px','important');label.style.setProperty('stroke-width',2/scale+'px','important');
  label.setAttribute('x',8/scale);label.setAttribute('y',3/scale);label.style.setProperty('display','block','important');occupied.push(rect);
 }
}
function worldReferenceOccupied(referenceLabels,reserved){
 // Reset old collisions together before any geometry read. The globe performs
 // its own projected-label layout; measuring the hidden flat SVG is redundant.
 for(const label of referenceLabels)if(label.classList.contains('world-landmark-obscured'))label.classList.remove('world-landmark-obscured');
 const occupied=[...reserved];
 if(svg.parentElement?.classList.contains('globe-active')||!referenceLabels.length)return occupied;
 const mapRect=svg.getBoundingClientRect(),measured=[];
 for(const label of referenceLabels){
  if(getComputedStyle(label).display==='none')continue;
  const r=label.getBoundingClientRect(),rect=[r.left-mapRect.left,r.top-mapRect.top,r.right-mapRect.left,r.bottom-mapRect.top];
  if(rect[2]>rect[0]&&rect[3]>rect[1])measured.push({label,rect});
 }
 // All layout reads are complete before collision classes are written again.
 for(const {label,rect} of measured){
  if(reserved.some(p=>rect[0]<p[2]+4&&rect[2]>p[0]-4&&rect[1]<p[3]+3&&rect[3]>p[1]-3))label.classList.add('world-landmark-obscured');
  else occupied.push(rect);
 }
 return occupied;
}
function updateWorldTerritoryLabels(metrics=worldLabelMetrics(),reserved=[]){
 const {ratio,scale,detail,width:mapWidth,height:mapHeight}=metrics;
 updateAtlasReferenceLabels(metrics);
 // Selected geography takes priority over political and trade-route context.
 const referenceLabels=[...empireLabelLayer.querySelectorAll('text'),...(typeof tradeLayer!=='undefined'?tradeLayer.querySelectorAll('text'):[])];
 const occupied=worldReferenceOccupied(referenceLabels,reserved);
 const hatchStep=7/scale;worldPattern.setAttribute('width',hatchStep);worldPattern.setAttribute('height',hatchStep);worldHatchLine.setAttribute('d','M0 0V'+hatchStep);worldHatchLine.setAttribute('stroke-width',1/scale);
 if(typeof frontierReviewPattern!=='undefined'&&frontierReviewPattern)frontierReviewPattern.setAttribute('patternTransform','scale('+(1/scale)+')');
 if(typeof worldOccupationPattern!=='undefined'){worldOccupationPattern.setAttribute('width',9/scale);worldOccupationPattern.setAttribute('height',9/scale);worldOccupationLine.setAttribute('d','M0 0V'+9/scale);worldOccupationLine.setAttribute('stroke-width',1/scale);}
 const priority={polity:6,influence:5,cultural:3,settlement:2,landscape:1,uninhabited:0};
 const labels=[...worldTerritoryLabels.querySelectorAll('.world-territory-label')].sort((a,b)=>Number(b.dataset.entry===worldState.area)-Number(a.dataset.entry===worldState.area)||priority[b.dataset.kind]-priority[a.dataset.kind]||+b.dataset.width-+a.dataset.width);
 // Markers carry detailed site labels only when a territorial label cannot fit.
 const fit=new Set();
 for(const label of labels){
  const selected=label.dataset.entry===worldState.area,political=['polity','influence'].includes(label.dataset.kind);
  const font=selected?13:Math.min(political?13:11.5,8+3*Math.log2(Math.max(1,detail)));
  const px=+label.getAttribute('x'),py=+label.getAttribute('y'),[x,y]=metrics.point(px,py);
  const guide=worldTerritoryLabels.querySelector('[data-guide="'+label.dataset.entry+'"]');guide.style.display='none';label.style.display='none';
  if(label.dataset.groupHidden==='true'){fit.add(label.dataset.entry);continue;}
  if(label.dataset.sovereign&&!selected&&detail<3){fit.add(label.dataset.entry);continue;}
  label.style.fontSize=font/scale+'px';label.style.strokeWidth=2/scale+'px';
  if(x<0||y<0||x>mapWidth||y>mapHeight)continue;
  // Canvas metrics do not force layout of the whole SVG after every style write.
  const width=worldLabelWidth(label.textContent,font);
  // Overview labels stay near their territory. Small territories become readable on zoom.
  if(!selected&&(+label.dataset.width*scale<Math.max(12,width*.28)||(!political&&detail<1.8)))continue;
  const offsets=selected||detail>=3?[[0,-7],[0,-22],[0,18]]:[[0,-4]];
  for(const [dx,dy] of offsets){
   const rect=[x+dx-width/2,y+dy-font,x+dx+width/2,y+dy+3];
   if(rect[0]<3||rect[2]>mapWidth-3||rect[1]<3||rect[3]>mapHeight-3||occupied.some(r=>rect[0]<r[2]+4&&rect[2]>r[0]-4&&rect[1]<r[3]+3&&rect[3]>r[1]-3))continue;
   label.setAttribute('dx',dx/scale);label.setAttribute('dy',dy/scale);label.style.display='';fit.add(label.dataset.entry);occupied.push(rect);
   if(Math.abs(dy)>10){guide.setAttribute('x2',px+dx/scale);guide.setAttribute('y2',py+(dy-font/2)/scale);guide.style.display='';}
   break;
  }
 }
 return layerState.empires?{occupied,entries:fit}:{occupied:[...reserved],entries:new Set()};
}
