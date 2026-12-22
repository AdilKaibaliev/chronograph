// Self-localized world comparison; historical polities and future-event data stay independent.
const worldHistory=createWorldHistory(WORLD_HISTORY);
worldPlaybackYears=[...new Set([...worldHistory.changes(),...WORLD_HISTORY.events.map(e=>e.from),...(typeof LEGACY_CARTOGRAPHY==='undefined'?[]:Object.values(LEGACY_CARTOGRAPHY.frames).flatMap(f=>f.map(x=>x[0]))),...(typeof EMPIRES==='undefined'?[]:EMPIRES.flatMap(e=>[e.from,e.to+1]))].filter(y=>y>=610&&y<=TIMELINE_MAX))].sort((a,b)=>a-b);
const worldText={
 title:['Параллельная история мира','Parallel world history','Дүйнөнүн параллелдүү тарыхы'],
 explore:['Мир','World','Дүйнө'],all:['Все регионы','All regions','Бардык аймактар'],
 regionLabel:['Регион','Region','Аймак'],eurasiaShort:['Евразия','Eurasia','Евразия'],sync:['Исламская история и современники','Islamic history and contemporaries','Ислам тарыхы жана замандаштар'],
 year:['Год нашей эры','Year CE','Биздин замандын жылы'],apply:['Показать','Show','Көрсөтүү'],
 era:['н. э.','CE','б. з.'],active:['Центры и культуры','Centres and cultures','Борборлор жана маданияттар'],
 show:['Показать на карте','Show on map','Картадан көрсөтүү'],sources:['Источники','Sources','Булактар'],
 phases:['Этапы истории','Historical phases','Тарыхый этаптар'],
 eurasia:['Евразия · исламская история и современники','Eurasia · Islamic history and contemporaries','Евразия · ислам тарыхы жана замандаштар'],
 legend:['● Город / центр   ◇ Культура   ○ Ландшафт / область','● City / centre   ◇ Culture   ○ Landscape / region','● Шаар / борбор   ◇ Маданият   ○ Ландшафт / аймак'],
 empty:['В этой подборке нет центров для выбранного года.','No centres in this selection for the chosen year.','Бул топтомдо тандалган жылга тиешелүү борборлор жок.'],
 range:['610–2026 · годы нашей эры','610–2026 · Common Era','610–2026 · биздин заман'],
 dating:['Даты этапов округлены там, где хронология приблизительна.','Phase dates are rounded where the chronology is approximate.','Хронология болжолдуу болгон жерлерде этаптардын даталары тегеректелген.'],
 geography:['Обозначены города и культурные ландшафты.','Symbols locate cities and cultural landscapes.','Белгилер шаарларды жана маданий ландшафттарды көрсөтөт.'],
 invalid:['Введите год от 610 до 2026.','Enter a year from 610 to 2026.','610–2026 аралыгындагы жылды киргизиңиз.'],
 mapName:['Карта исторических государств, городов и культурных ландшафтов','Map of historical states, cities and cultural landscapes','Тарыхый мамлекеттердин, шаарлардын жана маданий ландшафттардын картасы'],
 city:['Город / центр','City / centre','Шаар / борбор'],community:['Поселения','Settlements','Конуштар'],culture:['Археологическая культура','Archaeological culture','Археологиялык маданият'],region:['Региональный ориентир','Regional reference point','Аймактык багыт белгиси'],landscape:['Культурный ландшафт','Cultural landscape','Маданий ландшафт']
};
Object.assign(worldText,{
 state:['Государство / политический центр','State / political centre','Мамлекет / саясий борбор'],uninhabited:['Нет подтверждённых поселений','No confirmed settlements','Ырасталган конуштар жок'],
 overview:['Государства и общества','States and societies','Мамлекеттер жана коомдор'],chronology:['Хронология','Chronology','Хронология'],
 active:['Центры и общества','Centres and societies','Борборлор жана коомдор'],
 legend:['Цвет — владения · пунктир — влияние · контрастная штриховка — оккупация или отдельный контроль · светлая — культуры и расселение','Colour: domains · dashed: influence · strong hatching: occupation or separate control · light hatching: cultures and settlement','Түс — ээликтер · пунктир — таасир · коюу штрих — оккупация же өзүнчө көзөмөл · ачык штрих — маданияттар жана конуштар'],
 geography:['Контуры передают приблизительные области для указанного периода.','Outlines represent approximate areas for the stated period.','Контурлар көрсөтүлгөн мезгилдеги болжолдуу аймактарды берет.'],
 dating:['Точные даты и приблизительные периоды обозначены раздельно.','Exact dates and approximate periods are labelled separately.','Так даталар менен болжолдуу мезгилдер өзүнчө белгиленет.'],
 search:['Событие, государство, место или год…','Event, state, place or year…','Окуя, мамлекет, жер же жыл…'],filters:['Поиск и фильтры','Search and filters','Издөө жана чыпкалар'],
 nature:['Природа и бедствия','Nature and disasters','Жаратылыш жана кырсыктар'],
 allTypes:['Все темы','All topics','Бардык темалар'],allTime:['Все века','All centuries','Бардык кылымдар'],
 war:['Войны и завоевания','Wars and conquests','Согуштар жана басып алуулар'],politics:['Государства и власть','States and power','Мамлекеттер жана бийлик'],diplomacy:['Договоры','Agreements','Келишимдер'],migration:['Переселения','Migrations','Көчүүлөр'],economy:['Экономика и торговля','Economy and trade','Экономика жана соода'],period:['Исторические этапы','Historical phases','Тарыхый этаптар'],
 exact:['Датированное событие','Dated event','Даталанган окуя'],approx:['Приблизительный период','Approximate period','Болжолдуу мезгил'],
 polities:['Государства и области на карте','States and regions on the map','Картадагы мамлекеттер жана аймактар'],active:['Исторические записи','Historical records','Тарыхый жазуулар'],
 previous:['Предыдущее событие','Previous event','Мурунку окуя'],next:['Следующее событие','Next event','Кийинки окуя'],close:['Закрыть событие','Close event','Окуяны жабуу'],
 results:['Найдено','Results','Табылды'],noResults:['Для этих фильтров записей нет.','No records match these filters.','Бул чыпкаларга туура келген жазуулар жок.'],
 core:['Ядро государства / центр власти','State core / seat of power','Мамлекеттин өзөгү / бийлик борбору'],cultural:['Культурная область','Cultural area','Маданий аймак'],settlement:['Зона поселений','Settlement area','Конуш аймагы'],
 current:['В выбранном году','In the selected year','Тандалган жылда'],baseSources:['Источники основного атласа','Sources of the main atlas','Негизги атластын булактары'],route:['Направление на карте','Direction on the map','Картадагы багыт'],
 territory:['Изменения территорий','Territorial changes','Аймактардын өзгөрүшү'],territories:['Территории и области','Territories and regions','Ээликтер жана аймактар'],polity:['Политические владения','Political domains','Саясий ээликтер'],influence:['Область влияния','Sphere of influence','Таасир аймагы'],
 territoryPrevious:['Предыдущее изменение карты','Previous map change','Картанын мурунку өзгөрүшү'],territoryNext:['Следующее изменение карты','Next map change','Картанын кийинки өзгөрүшү'],
 continuity:['В этом интервале показана длительная преемственность.','This interval shows long-term continuity.','Бул аралыкта узакка созулган уланмалуулук көрсөтүлгөн.'],
 closeArea:['Закрыть область','Close region','Аймакты жабуу'],areaStages:['Этапы на карте','Map stages','Картадагы этаптар'],
 study:['Общество','Society','Коом'],cultureEvents:['Культура и технологии','Culture and technology','Маданият жана технология'],learning:['Как было устроено общество','How society worked','Коом кандай түзүлгөн'],
 government:['Власть и организация','Power and organisation','Бийлик жана уюшуу'],economy:['Хозяйство и обмен','Economy and exchange','Чарба жана алмашуу'],society:['Поселения и жизнь людей','Settlements and daily life','Конуштар жана күнүмдүк жашоо'],
 studySearch:['Найти общество или занятие…','Find a society or activity…','Коомду же кесипти издөө…'],studyHint:['Выберите год и регион: как люди управляли, трудились и жили.','Choose a year and region to explore how people governed, worked and lived.','Жыл менен аймакты тандаңыз: адамдар кантип башкарып, эмгектенип, жашаганын билиңиз.']
});
const wl=values=>(NARRATIVE_EDITS[values[0]]||values)[supportedLanguages.indexOf(language)],wt=key=>wl(worldText[key]);
const worldState={region:WORLD_HISTORY.regions.some(r=>r.id===stateParams.get('world'))?stateParams.get('world'):'all',selected:stateParams.get('wplace')||'',area:stateParams.get('wterritory')||'',mode:['timeline','study'].includes(stateParams.get('wview'))?stateParams.get('wview'):'overview',event:stateParams.get('wevent')||'',type:'all',century:'all',search:'',studySearch:'',filters:!stateParams.has('wevent')};
const we=(tag,className,text)=>{const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node;};
const worldExplorer=we('section','world-explorer');worldExplorer.id='worldExplorer';worldExplorer.dataset.localeOwned='true';
worldExplorer.innerHTML='<header class="world-header"><div class="world-heading"><h3 id="worldHeading"></h3><span id="worldCurrentYear"></span></div><form id="worldYearForm"><label class="world-sr" for="worldRegionSelect" id="worldRegionLabel"></label><select id="worldRegionSelect"></select><label class="world-sr" for="worldYearInput" id="worldYearLabel"></label><input id="worldYearInput" type="number" min="610" max="2026" step="1" required><button id="worldYearApply" type="submit"></button></form><p id="worldScope"></p></header><div class="world-legend" id="worldLegend"></div><div id="worldCards"></div><p class="world-dating" id="worldDating"></p>';
$('bottomGrid').prepend(worldExplorer);
const worldModes=we('div','world-modes');worldModes.setAttribute('role','group');
for(const [value,key] of [['overview','overview'],['timeline','chronology'],['study','study']]){const b=we('button');b.type='button';b.dataset.worldMode=value;b.dataset.worldLabel=key;b.onclick=()=>{worldState.mode=value;worldState.area='';worldState.event='';renderWorldHistory();$('panel-compare').scrollTop=0;queueLocationSave();};worldModes.append(b);}worldExplorer.querySelector('header').append(worldModes);
const worldStudyTools=we('div','world-study-tools');worldStudyTools.innerHTML='<p id="worldStudyHint"></p><input id="worldStudySearch" type="search">';$('worldCards').before(worldStudyTools);
const worldLessonSelect=we('select','world-lesson-select');worldLessonSelect.id='worldLessonSelect';worldStudyTools.prepend(worldLessonSelect);
worldLessonSelect.onchange=()=>{if(worldLessonSelect.value)worldChooseEvent(worldLessonSelect.value);};
$('worldStudySearch').oninput=e=>{worldState.studySearch=e.target.value;renderWorldCards();};
const worldFilters=we('div','world-filters');worldFilters.innerHTML='<input id="worldSearch" type="search"><div><select id="worldCentury"></select><select id="worldType"></select></div>';worldExplorer.querySelector('header').append(worldFilters);
const worldFilterToggle=we('button','world-filter-toggle');worldFilterToggle.type='button';worldFilterToggle.id='worldFilterToggle';worldFilterToggle.setAttribute('aria-controls','worldSearch');worldFilters.before(worldFilterToggle);worldFilterToggle.onclick=()=>{worldState.filters=!worldState.filters;renderWorldControls();};
const worldEventDetail=we('section','world-event-detail');worldEventDetail.id='worldEventDetail';$('worldLegend').before(worldEventDetail);
const worldAreaDetail=we('section','world-event-detail world-area-detail');worldAreaDetail.id='worldAreaDetail';$('worldLegend').before(worldAreaDetail);
const worldMapSteps=we('div','world-map-steps');worldMapSteps.id='worldMapSteps';worldModes.before(worldMapSteps);
const worldChronology=we('div','world-chronology');worldChronology.id='worldChronology';$('worldCards').after(worldChronology);
const worldEurasia=we('details','world-eurasia');worldEurasia.id='worldEurasia';
const eurasiaSummary=we('summary');eurasiaSummary.dataset.localeOwned='true';worldEurasia.append(eurasiaSummary);
const originalComparison=$('compareIslam').closest('.bottom-card');originalComparison.querySelector('.bottom-title').remove();worldEurasia.append(originalComparison);$('bottomGrid').append(worldEurasia);
const worldSources=we('section','source-group');worldSources.id='worldSources';worldSources.dataset.localeOwned='true';$('panel-sources').append(worldSources);
const worldMapLegend=we('section','world-map-legend');worldMapLegend.id='worldMapLegend';worldMapLegend.dataset.localeOwned='true';$('legendItems').after(worldMapLegend);
const worldButton=we('button','btn');worldButton.type='button';worldButton.id='worldExploreBtn';worldButton.dataset.localeOwned='true';$('layersBtn').before(worldButton);
const worldLayer=document.createElementNS(svg.namespaceURI,'g');worldLayer.id='worldHistoryLayer';worldLayer.dataset.localeOwned='true';viewport.append(worldLayer);
const worldTerritoryLayer=document.createElementNS(svg.namespaceURI,'g');worldTerritoryLayer.id='worldTerritoryLayer';worldTerritoryLayer.dataset.localeOwned='true';viewport.insertBefore(worldTerritoryLayer,empireLabelLayer);
const worldTerritoryLabels=document.createElementNS(svg.namespaceURI,'g');worldTerritoryLabels.id='worldTerritoryLabels';worldTerritoryLabels.dataset.localeOwned='true';viewport.insertBefore(worldTerritoryLabels,worldLayer);
const worldDefs=document.createElementNS(svg.namespaceURI,'defs'),worldLandClip=document.createElementNS(svg.namespaceURI,'clipPath');worldLandClip.id='worldLandClip';worldLandClip.setAttribute('clipPathUnits','userSpaceOnUse');
const physicalLandPath=polygonPath(WORLD_HISTORY.displayCartography.land);
const physicalLand=document.createElementNS(svg.namespaceURI,'path');physicalLand.id='worldPhysicalLand';physicalLand.setAttribute('d',physicalLandPath);physicalLand.setAttribute('fill','#d8cfbc');physicalLand.setAttribute('fill-rule','nonzero');physicalLand.style.pointerEvents='none';viewport.insertBefore(physicalLand,countryLayer);
const landMask=document.createElementNS(svg.namespaceURI,'path');landMask.setAttribute('d',physicalLandPath);landMask.setAttribute('clip-rule','nonzero');worldLandClip.append(landMask);worldDefs.append(worldLandClip);countryLayer.setAttribute('clip-path','url(#worldLandClip)');
const worldPattern=document.createElementNS(svg.namespaceURI,'pattern');worldPattern.id='worldRegionHatch';worldPattern.setAttribute('width',7);worldPattern.setAttribute('height',7);worldPattern.setAttribute('patternUnits','userSpaceOnUse');worldPattern.setAttribute('patternTransform','rotate(30)');const worldHatchLine=document.createElementNS(svg.namespaceURI,'path');worldHatchLine.setAttribute('d','M0 0V7');worldHatchLine.setAttribute('stroke','#51492e');worldHatchLine.setAttribute('stroke-width',1);worldHatchLine.setAttribute('stroke-opacity',.2);worldPattern.append(worldHatchLine);worldDefs.append(worldPattern);viewport.prepend(worldDefs);
const worldOccupationPattern=document.createElementNS(svg.namespaceURI,'pattern');worldOccupationPattern.id='worldOccupationHatch';worldOccupationPattern.setAttribute('patternUnits','userSpaceOnUse');worldOccupationPattern.setAttribute('width',9);worldOccupationPattern.setAttribute('height',9);worldOccupationPattern.setAttribute('patternTransform','rotate(45)');const worldOccupationLine=document.createElementNS(svg.namespaceURI,'path');worldOccupationLine.setAttribute('d','M0 0V9');worldOccupationLine.setAttribute('stroke','#55323d');worldOccupationLine.setAttribute('stroke-width',1);worldOccupationLine.setAttribute('stroke-opacity',.62);worldOccupationPattern.append(worldOccupationLine);worldDefs.append(worldOccupationPattern);
initializeBoundaryPaint();
const worldWarKey=we('button','world-war-key');worldWarKey.type='button';worldWarKey.id='worldWarKey';worldWarKey.dataset.localeOwned='true';svg.closest('.map-card').append(worldWarKey);worldWarKey.onclick=()=>worldChooseTerritory('late-hre');
const worldEraStrip=we('div','world-era-strip');worldEraStrip.id='worldEraStrip';worldEraStrip.dataset.localeOwned='true';$('eraStrip').after(worldEraStrip);
// Playback also stops at milestones introduced by the world chronology.
for(const e of worldHistory.timeline())for(const y of [e.from,e.year,e.to+1])if(y>=610&&y<=TIMELINE_MAX&&!KEY_YEARS.includes(y))KEY_YEARS.push(y);KEY_YEARS.sort((a,b)=>a-b);
function worldCamera(region=worldState.region){
 if(region==='oceania'){animateCamera({scale:1,tx:0,ty:0});return;}
 if(region==='antarctica'){focusLonLat(0,-75,1);return;}
 const r=WORLD_HISTORY.regions.find(r=>r.id===region);
 if(r)focusLonLat(...r.view);else animateCamera(region==='eurasia'?{...DEFAULT_WORLD_VIEW}:{scale:1,tx:0,ty:0});
}
function worldChooseRegion(region,focus=true){
 stopPlay();worldShowLocations();worldState.region=region;worldState.selected='';worldState.area='';worldState.event='';worldState.search='';worldState.studySearch='';worldState.type='all';worldState.century='all';renderWorldHistory();
 if(focus)worldCamera();$('panel-compare').scrollTop=0;queueLocationSave();
}
function worldChoosePlace(id,scroll=false){
 const item=worldHistory.get(id,year);if(!item)return;
 const keepSearch=worldState.mode==='study'&&Boolean($('world-card-'+id));
 stopPlay();worldShowLocations();worldState.selected=id;worldState.area='';worldState.event='';if(worldState.mode!=='study')worldState.mode='overview';if(!keepSearch)worldState.studySearch='';worldState.region=item.entry.region;switchPanel('compare');renderWorldHistory();
 focusLonLat(...item.coord,item.entry.kind==='landscape'?3.2:4.3);
 const card=$('world-card-'+id);card.querySelector('button').focus({preventScroll:true});
 if(scroll){const panel=$('panel-compare'),header=worldExplorer.querySelector('header'),sticky=getComputedStyle(header).position==='sticky';panel.scrollTop=Math.max(0,card.getBoundingClientRect().top-panel.getBoundingClientRect().top+panel.scrollTop-(sticky?header.offsetHeight:0)-10);}
 queueLocationSave();
}
function worldShowLocations(){layerState.places=true;layerState.empires=true;$('togglePlaces').checked=true;$('toggleEmpires').checked=true;applyLayerState();worldLayer.classList.remove('hidden-layer');worldTerritoryLayer.classList.remove('hidden-layer');worldTerritoryLabels.classList.remove('hidden-layer');}
worldButton.onclick=()=>{switchPanel('compare');worldChooseRegion('all');};
$('togglePlaces').addEventListener('change',()=>worldLayer.classList.toggle('hidden-layer',!layerState.places));
$('toggleEmpires').addEventListener('change',()=>{worldTerritoryLayer.classList.toggle('hidden-layer',!layerState.empires);worldTerritoryLabels.classList.toggle('hidden-layer',!layerState.empires);renderWorldAreaControls();updateWorldMarkerScale();});
$('opacityRange').addEventListener('input',()=>worldTerritoryLayer.style.setProperty('--area-opacity',worldAreaOpacity()));
$('worldRegionSelect').onchange=e=>worldChooseRegion(e.target.value);
$('worldYearForm').onsubmit=e=>{e.preventDefault();const value=$('worldYearInput').valueAsNumber;if(!Number.isInteger(value)||value<610||value>TIMELINE_MAX){$('worldYearInput').setCustomValidity(wt('invalid'));$('worldYearInput').reportValidity();return;}stopPlay();renderYear(value);queueLocationSave();};
$('worldYearInput').oninput=()=>{$('worldYearInput').setCustomValidity('');};
$('worldYearInput').onfocus=stopPlay;
$('worldSearch').oninput=e=>{worldState.search=e.target.value;renderWorldChronology();};
$('worldCentury').onchange=e=>{worldState.century=e.target.value;renderWorldChronology();};
$('worldType').onchange=e=>{worldState.type=e.target.value;renderWorldChronology();};
function worldEventDate(e){if(e.periodLabel)return wl(e.periodLabel);if(e.date){const [y,m,d]=e.date.split('-');return language==='en'?m+'/'+d+'/'+y:d+'.'+m+'.'+y;}return e.record==='period'?wl(e.period):(e.approx?wl(['ок. ','c. ','болж. ']):'')+e.from+(e.to!==e.from?'–'+e.to:'')+' '+wt('era');}
const worldSearchText=new Map();
function worldRecords(){const q=worldState.search.trim().toLocaleLowerCase();return worldHistory.timeline(worldState.region).filter(e=>{
 const century=+worldState.century;
 if(worldState.type!=='all'&&e.kind!==worldState.type||worldState.century!=='all'&&(e.from>century*100||e.to<(century-1)*100+1))return false;
 if(!q||/^\d{3,4}$/.test(q)&&+q>=e.from&&+q<=e.to)return true;
 if(!worldSearchText.has(e.id))worldSearchText.set(e.id,[...e.title,...e.text,...(e.name||[]),...(worldHistory.entry(e.entry)?.name||[])].join(' ').toLocaleLowerCase());
 return worldSearchText.get(e.id).includes(q);
});}
function worldChooseEvent(id){
 const e=worldHistory.record(id);if(!e)return;
 if(e.record==='territory'){stopPlay();renderYear(e.year);worldChooseTerritory(e.entry);return;}
 if(ChronographKyrgyzTheme.detailEvent(e)&&!document.body.classList.contains('kyrgyz-study-mode'))document.dispatchEvent(new Event('kyrgyz-open-theme'));
 stopPlay();worldShowLocations();worldState.area='';worldState.event=id;worldState.selected=e.entry||'';worldState.mode='timeline';worldState.filters=false;
 if(worldState.region!=='all'&&worldState.region!==e.region&&!WORLD_HISTORY.eventRegions?.[id]?.includes(worldState.region))worldState.region=e.region;
 switchPanel('compare');renderYear(e.periodLabel&&year>=e.from&&year<=e.to?year:e.year);
 const lesson=WORLD_HISTORY.mapComparisons?.[id],focusPoints=lesson?lesson.places.map(p=>p[0]):[...(e.routes||[e.route]).filter(Boolean).flat(),...(e.mapPlaces||[]).map(p=>p[0])];
 if(focusPoints?.length){const pts=focusPoints.map(project),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2,s=Math.min(lesson?.scale||e.mapScale||(e.mapPlaces?.length===1?4.2:24),SVG_W*.72/Math.max(14,Math.max(...xs)-Math.min(...xs)),SVG_H*.65/Math.max(14,Math.max(...ys)-Math.min(...ys)));animateCamera({scale:s,tx:SVG_W/2-cx*s,ty:SVG_H/2-cy*s});}else focusLonLat(...e.coord,e.region==='antarctica'?1.3:4.2);
 $('panel-compare').scrollTop=0;$('worldEventTitle')?.focus({preventScroll:true});queueLocationSave();
}
let worldControlsKey='';
function renderWorldControls(){
 worldWarKey.hidden=year<1939||year>1945;worldWarKey.textContent=wl(['1939–1945 · Вторая мировая','1939–1945 · World War II','1939–1945 · Экинчи дүйнөлүк согуш']);
 svg.setAttribute('role','group');svg.setAttribute('aria-label',wt('mapName'));
 document.body.classList.toggle('world-regional',!['all','eurasia'].includes(worldState.region));
 $('worldHeading').textContent=wt('title');$('worldCurrentYear').textContent=year+' '+wt('era');
 $('worldYearLabel').textContent=wt('year');$('worldYearInput').value=year;$('worldYearInput').setCustomValidity('');$('worldYearApply').textContent=wt('apply');
 const region=WORLD_HISTORY.regions.find(r=>r.id===worldState.region);
 const count=worldHistory.at(year,worldState.region).length+worldBasePolities().length;
 $('worldScope').textContent=(region?wl(region.scope):wt('range'))+' · '+wt('active')+': '+count;
 const key=$('worldLegend');if(key.dataset.language!==language){key.replaceChildren(createTerritoryKey());key.dataset.language=language;}$('worldDating').textContent=wt('dating')+' '+wt('geography');
 worldButton.textContent=wt('explore');worldButton.title=wt('title');worldButton.setAttribute('aria-controls','panel-compare');
 eurasiaSummary.textContent=year>=1300?wl(['Евразия · события и мировой контекст','Eurasia · events and world context','Евразия · окуялар жана дүйнөлүк контекст']):wt('eurasia');
 worldEurasia.hidden=!['all','eurasia'].includes(worldState.region);if(worldState.region==='eurasia')worldEurasia.open=true;
 $('worldLegend').hidden=false;$('worldDating').hidden=false;
 const geographicEvent=worldHistory.record(worldState.event);
 document.body.classList.toggle('world-selected-geography',Boolean(geographicEvent?.mapPlaces?.length||geographicEvent?.route?.length));
 const controlsKey=[language,worldState.region,worldState.mode,worldState.filters,Boolean(worldState.event),worldState.search,worldState.studySearch,worldState.century,worldState.type,worldEpochForYear(year)].join('|');
 if(worldControlsKey===controlsKey){updateWorldCaption();renderWorldAreaControls();return;}worldControlsKey=controlsKey;
 $('worldRegionLabel').textContent=wt('regionLabel');const nav=$('worldRegionSelect');nav.replaceChildren();
 for(const r of [{id:'all',name:worldText.all},...WORLD_HISTORY.regions]){
  const option=we('option','',wl(r.name));option.value=r.id;nav.append(option);
 }
 nav.value=worldState.region;
 for(const b of worldModes.children){b.textContent=wt(b.dataset.worldLabel);b.setAttribute('aria-pressed',String(b.dataset.worldMode===worldState.mode));}
 worldModes.setAttribute('aria-label',wt('title'));worldFilters.hidden=worldState.mode!=='timeline'||!worldState.filters;worldFilterToggle.hidden=worldState.mode!=='timeline';worldFilterToggle.textContent=wt('filters')+(worldState.filters?' ▴':' ▾');worldFilterToggle.setAttribute('aria-expanded',String(worldState.filters));
 worldExplorer.classList.toggle('filters-expanded',worldState.mode==='timeline'&&worldState.filters);
 worldExplorer.classList.toggle('has-event',Boolean(worldState.event));worldExplorer.classList.toggle('studying',worldState.mode==='study');
 $('worldSearch').value=worldState.search;$('worldSearch').placeholder=wt('search');$('worldSearch').setAttribute('aria-label',wt('search'));
 for(const [id,items,value] of [['worldCentury',[['all',wt('allTime')],...[7,8,9,10,11,12,13,14,15,16,17,18,19,20,21].map(n=>[String(n),['VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX','XXI'][n-7]+wl([' век',' century',' кылым'])])],worldState.century],['worldType',[['all',wt('allTypes')],...['war','politics','diplomacy','migration','economy','culture','nature','territory','period'].map(k=>[k,wt(k==='culture'?'cultureEvents':k)])],worldState.type]]){const s=$(id);s.replaceChildren();s.setAttribute('aria-label',id==='worldType'?wt('allTypes'):wt('allTime'));for(const [v,t] of items){const o=we('option','',t);o.value=v;s.append(o);}s.value=value;}
 $('worldCards').hidden=worldState.mode==='timeline';worldChronology.hidden=worldState.mode!=='timeline';
 worldStudyTools.hidden=worldState.mode!=='study';$('worldStudyHint').textContent=wt('studyHint');$('worldStudySearch').placeholder=wt('studySearch');$('worldStudySearch').setAttribute('aria-label',wt('studySearch'));$('worldStudySearch').value=worldState.studySearch;
 const lessonLabel=wl(['Сравнить карты разных лет','Compare maps across years','Ар кайсы жылдардагы карталарды салыштыруу']);
 worldLessonSelect.setAttribute('aria-label',lessonLabel);worldLessonSelect.replaceChildren(new Option(lessonLabel,''));
 for(const id of Object.keys(WORLD_HISTORY.mapComparisons||{})){
  const event=worldHistory.record(id);if(event&&(worldState.region==='all'||worldState.region===event.region))worldLessonSelect.append(new Option(event.year+' · '+wl(event.title),id));
 }
 worldLessonSelect.hidden=worldLessonSelect.length<2;
 worldEraStrip.replaceChildren();
 const preferred=worldState.region==='all'?(year>=2011?null:year>=2001?['2010-event-bonn','2010-event-timor','2010-event-au','2010-event-iraq-invasion','2010-event-indian-ocean','2010-event-sudan-cpa','2010-event-montenegro','2010-event-finance','2010-event-greenland','2010-event-kyrgyz-referendum']:year>=1992?['2000-event-bosnia','2000-event-som','2000-event-eritrea','2000-event-south-africa','2000-event-rwanda','2000-event-dayton','2000-event-hongkong','2000-event-congo-war','2000-event-kosovo','2000-event-nunavut','2000-event-timor','2000-event-batken']:year>=1961?['1991-event-berlin-wall','1991-event-cuban-crisis','1991-event-algeria','1991-event-six-day','1991-event-pakistan','1991-event-afghanistan','1991-event-germany','1991-event-yemen','1991-event-kyrgyz','1991-event-ussr']:year>=1946?['1960-event-partition','1960-event-germany','1960-event-china','1960-event-korea','1960-event-kyrgyz-academy','1960-event-bandung','1960-event-suez','1960-event-cuba','1960-event-brasilia','1960-event-nigeria']:year>=1940?['1945-event-pearl-harbor','1945-event-alamein','1945-event-singapore','1945-event-kohima','1945-event-surrender-japan','1945-event-un']:year>=1919?['1939-event-versailles','1939-event-ussr','1939-event-turkey','1939-event-kyrgyz','1939-event-depression','1939-event-mukden','1939-event-chaco','1939-event-ethiopia','1939-event-china-war','1939-event-poland']:year>=1915?['1918-event-gallipoli','1918-event-urkun','1918-event-arab-revolt','1918-event-mexico','1918-event-abdication','1918-event-us-entry','1918-event-armistice','1918-event-samoa']:year>=1849?['1914-event-india','1914-event-civil-war','1914-event-meiji','1914-event-germany','1914-event-kokand','1914-event-adwa','1914-event-australia','1914-event-china','1914-event-ww1']:year>=1816?['1848-event-tucuman','1848-event-brazil','1848-event-algiers','1848-event-pishpek','1848-event-waitangi','1848-event-nanjing','1848-event-guadalupe','1848-event-france-1848']:year>=1790?['1815-event-republic','1815-event-haiti','1815-event-sokoto','1815-event-louisiana','1815-event-hawaii','1815-event-mexico','1815-event-vienna','1815-event-bathurst','1815-event-tambora']:year>=1601?['1789-jamestown-1607','1789-gondar','1789-qing-beijing','1789-westphalia','1789-mbwila','1789-mombasa-oman','1789-asante-union','1789-plassey','1789-independence-1776','1789-sydney-1788','1789-bastille']:year>=1454?['early-timbuktu-1468','early-guanahani-1492','early-safavid-1501','early-cairo-1517','early-tenochtitlan-1521','early-panipat-1526','early-cusco-1533','early-kazan-1552','early-tondibi-1591','early-sekigahara-1600']:year>=1300?['late-musa-hajj','tenochtitlan-foundation','late-ilkhan-1335','late-ming-1368','late-timur-1370','late-ankara-1402','late-ceuta-capture','triple-alliance','pachacuti-accession','late-constantinople-1453']:['palenque-611','nubia-baqt','quirigua-738','greenland-norse','vinland-1021','hastings','chimu-expansion','maori-arrival','late-ming-1368','late-constantinople-1453']):null;
 const records=worldHistory.timeline(worldState.region);
 let milestones=preferred?records.filter(e=>preferred.includes(e.id)):worldRegionalMilestones(year>=2011?records.filter(e=>!e.referenceOnly):records,year);if(!milestones.length)milestones=records;
 milestones=milestones.filter((e,i,items)=>items.findIndex(x=>x.year===e.year&&wl(x.title)===wl(e.title))===i);
 if(milestones.length>10)milestones=Array.from({length:10},(_,i)=>milestones[Math.round(i*(milestones.length-1)/9)]);
 for(const e of milestones){const b=we('button','',e.year+' · '+wl(e.title));b.type='button';b.title=worldEventDate(e);b.onclick=()=>worldChooseEvent(e.id);worldEraStrip.append(b);}
 updateWorldCaption();
 renderWorldAreaControls();
}
function updateWorldCaption(){
 if(!$('panel-compare').hidden&&!document.body.classList.contains('future-mode')){const e=worldHistory.record(worldState.event),r=WORLD_HISTORY.regions.find(r=>r.id===worldState.region),ah=e&&year===e.year?(Number.isInteger(e.hijriYear)?e.hijriYear+' '+wl(['г. х.','AH','х. ж.']):worldEventDate(e)):translate(activeEvent(year).ah,language);$('timelineAh').textContent=ah;$('mapAh').textContent=ah+' · '+(e?(year===e.year?wl(e.title):wl(WORLD_HISTORY.mapComparisons?.[e.id]?.question||e.title)):r?wl(r.name):wt('title'));}
 else {const e=activeEvent(year);$('mapAh').textContent=translate(`${e.ah} · ${e.title}`,language);if(!document.body.classList.contains('future-mode'))$('timelineAh').textContent=translate(e.ah,language);}
}
function appendWorldSources(parent,ids,base=false){
 const details=we('details','world-source');details.append(we('summary','',wt('sources')));
 const list=we('ol','');for(const title of new Set(ids.map(id=>WORLD_HISTORY.sources[id].title)))list.append(we('li','',title));details.append(list);
 if(base){const b=we('button','world-source-button',wt('baseSources'));b.type='button';b.onclick=()=>switchPanel('sources');details.append(b);}parent.append(details);
}
const worldCardPage={},worldChronologyPage={};
function appendWorldPager(parent,window,state,render){
 if(window.pages<2)return;
 const nav=we('nav','world-pager');nav.setAttribute('aria-label',wl(['Страницы подборки','Selection pages','Топтомдун барактары']));
 for(const [delta,label] of [[-1,wl(['Предыдущая страница','Previous page','Мурунку барак'])],[1,wl(['Следующая страница','Next page','Кийинки барак'])]]){
  const b=we('button','',delta<0?'←':'→');b.type='button';b.setAttribute('aria-label',label);b.title=label;b.disabled=delta<0?window.page===0:window.page===window.pages-1;
  b.onclick=()=>{state.page+=delta;render();const next=parent.querySelector('.world-pager');next?.scrollIntoView({block:'start'});next?.querySelector(delta<0?'button:first-child':'button:last-child')?.focus({preventScroll:true});};
  nav.append(b);if(delta<0){const count=we('span','',`${window.from+1}–${window.to} / ${window.total}`);count.setAttribute('aria-live','polite');nav.append(count);}
 }parent.append(nav);
}
function populateWorldDetails(details,build){
 let populated=false;const fill=()=>{if(details.open&&!populated){populated=true;build();}};
 details.addEventListener('toggle',fill);fill();
}
function renderWorldChronology(){
 worldChronology.replaceChildren();if(worldState.mode!=='timeline')return;
 const records=worldRecords();worldChronology.append(we('p','world-count',wt('results')+': '+records.length));
 const window=worldPageWindow(records,worldChronologyPage,[language,worldState.region,worldState.type,worldState.century,worldState.search].join('|'),worldState.event,60);
 appendWorldPager(worldChronology,window,worldChronologyPage,renderWorldChronology);
 for(const e of window.items){
  const item=we('article','world-timeline-item');item.dataset.worldEvent=e.id;item.classList.toggle('selected',e.id===worldState.event);item.classList.toggle('current',year>=e.from&&year<=e.to);
  const b=we('button','world-timeline-button');b.type='button';b.append(we('span','world-period',worldEventDate(e)),we('strong','',wl(e.title)));
  const regionNames=[...(WORLD_HISTORY.eventRegions?.[e.id]||[]),e.region].map(id=>wl(WORLD_HISTORY.regions.find(r=>r.id===id).name));
  b.append(we('span','world-card-meta',(e.name?wl(e.name)+' · ':'')+regionNames.join(' · ')+' · '+wt(e.kind==='culture'?'cultureEvents':e.kind)));
  b.onclick=()=>worldChooseEvent(e.id);item.append(b);worldChronology.append(item);
 }
 if(!records.length)worldChronology.append(we('p','world-empty',wt('noResults')));
}
function renderWorldComparison(event){
 const lesson=WORLD_HISTORY.mapComparisons?.[event.id];if(!lesson)return;
 const group=we('fieldset','world-date-comparison'),buttons=we('div','world-comparison-years');
 group.append(we('legend','',wl(['Сравнить карту','Compare the map','Картаны салыштыруу'])),we('p','',wl(lesson.question)),buttons);
 for(const [frameYear,description] of lesson.frames){
  const button=we('button','',String(frameYear));button.type='button';button.dataset.frameYear=frameYear;
  button.setAttribute('aria-pressed',String(frameYear===year));button.onclick=()=>{
   stopPlay();renderYear(frameYear);queueLocationSave();
   worldEventDetail.querySelector('[data-frame-year="'+frameYear+'"]')?.focus({preventScroll:true});
  };buttons.append(button);
  if(frameYear===year){const answer=we('p','world-comparison-answer',wl(description));answer.setAttribute('aria-live','polite');group.append(answer);}
 }
 worldEventDetail.append(group);
}
function renderWorldEvent(){
 const e=worldHistory.record(worldState.event);worldEventDetail.replaceChildren();worldEventDetail.hidden=!e;if(!e)return;
 const dismiss=()=>{worldState.event='';renderWorldHistory();$('panel-compare').scrollTop=0;queueLocationSave();};
 const dismissButton=we('button','world-event-close','×');dismissButton.type='button';dismissButton.title=wt('close');dismissButton.setAttribute('aria-label',wt('close'));dismissButton.onclick=dismiss;worldEventDetail.append(dismissButton);
 const title=we('h4','',wl(e.title));title.id='worldEventTitle';title.tabIndex=-1;
 worldEventDetail.append(we('p','world-card-meta',worldEventDate(e)+' · '+wt(e.approx?'approx':'exact')),title,we('p','world-description',wl(e.text)));
 const military=ChronographMilitary.style(e);if(military)worldEventDetail.insertBefore(we('p','world-military-kind',wl(military.label)),title);
 if(e.routeApprox)worldEventDetail.append(we('p','world-card-meta',wl(['Схема переселения · места отправления и прибытия','Migration schematic · origins and destinations','Көчүүнүн схемасы · жөнөгөн жана келген жерлер'])));
  if(e.routeNote)worldEventDetail.append(we('p','world-card-meta',wl(e.routeNote)));
  if(e.routeStops?.length)worldEventDetail.append(we('p','world-route-stops',e.routeStops.map(p=>wl(p[1])).join(' → ')));
  if(e.geographyNote)worldEventDetail.append(we('p','world-card-meta',wl(e.geographyNote)));
  // Named places can include independent destinations outside the route.
  // Their list must not assert an itinerary between every displayed marker.
  if(e.mapPlaces?.length)worldEventDetail.append(we('p','world-card-meta',e.mapPlaces.map(p=>wl(p[1])).join(' · ')));
 appendWorldSources(worldEventDetail,e.sources,e.base);
 renderWorldComparison(e);
 const actions=we('div','world-event-actions'),records=worldRecords(),i=records.findIndex(r=>r.id===e.id);
 for(const [label,delta] of [['previous',-1],['next',1]]){const b=we('button','',delta<0?'←':'→');b.type='button';b.setAttribute('aria-label',wt(label));b.title=wt(label);const target=i>=0?records[i+delta]:null;b.disabled=!target;b.onclick=()=>worldChooseEvent(target.id);actions.append(b);}
 const close=we('button','',wt('close'));close.type='button';close.onclick=dismiss;actions.append(close);worldEventDetail.append(actions);
}
function appendWorldLearning(parent,phase,id,expanded=false){
 if(!phase.learning)return;
 const details=we('details','world-learning');details.id='world-learning-'+id;details.open=expanded;details.append(we('summary','',wt('learning')));
 populateWorldDetails(details,()=>{const list=we('dl');for(const key of ['government','economy','society'])if(phase.learning[key]){list.append(we('dt','',wt(key)),we('dd','',wl(phase.learning[key])));}details.append(list);});parent.append(details);
}
let worldCardOpenIds=new Set();
function renderWorldCards(){
 const container=$('worldCards'),studying=worldState.mode==='study',query=studying?worldState.studySearch.trim().toLocaleLowerCase():'';
 if(container.children.length)worldCardOpenIds=new Set([...container.querySelectorAll('details[open]')].map(d=>d.id));
 if(worldState.mode==='timeline'){container.replaceChildren();return;}
 const areas=worldHistory.mapAreasAt(year,worldState.region);
 const items=worldReadingOrder(worldHistory.at(year,worldState.region),areas,year).filter(({entry,phase})=>!query||[wl(entry.name),worldPolityName(entry),wl(phase.title),wl(phase.text),...Object.values(phase.learning||{}).map(wl)].join(' ').toLocaleLowerCase().includes(query));
 const openIds=worldCardOpenIds;
 container.replaceChildren();
 if(areas.length&&!studying){
  const group=we('details','world-territory-index');group.id='world-territory-index';group.open=openIds.has(group.id);group.append(we('summary','',wt('territories')+' · '+areas.length));
  populateWorldDetails(group,()=>{const list=we('div','world-territory-list');for(const a of areas){const b=we('button','world-territory-chip');b.type='button';b.dataset.territory=a.entry;b.style.setProperty('--territory-color',a.color);b.setAttribute('aria-pressed',String(worldState.area===a.entry));b.append(we('strong','',worldPolityName(a)),we('small','',territoryStatus(a)));b.onclick=()=>worldChooseTerritory(a.entry);list.append(b);}group.append(list);});container.append(group);
 }
 const states=worldBasePolities().filter(s=>!query||translate(s.name,language).toLocaleLowerCase().includes(query)),showStates=states.length&&(!studying||worldState.region==='eurasia'||query);
 if(studying)container.append(we('p','world-count',wt('results')+': '+(items.length+(showStates?states.length:0))));
 if(showStates){const details=we('details','world-polities');details.id='world-polities';details.open=Boolean(query)||worldState.region==='eurasia'||openIds.has(details.id);details.append(we('summary','',wt('polities')+' · '+states.length));const list=we('div');for(const state of states){const b=we('button','',translate(state.name,language));b.type='button';b.onclick=()=>{stopPlay();worldState.event='';layerState.empires=true;$('toggleEmpires').checked=true;applyLayerState();selectEmpire(state.id,true,true);};list.append(b);}details.append(list);container.append(details);}
 const window=worldPageWindow(items,worldCardPage,[language,worldState.region,worldState.mode,query,items.map(i=>i.entry.id).join(',')].join('|'),worldState.selected,24,item=>item.entry.id);
 appendWorldPager(container,window,worldCardPage,renderWorldCards);
 for(const {entry,phase} of window.items){
  const region=WORLD_HISTORY.regions.find(r=>r.id===entry.region);
  const article=we('article','world-card');article.id='world-card-'+entry.id;article.dataset.worldEntry=entry.id;article.classList.toggle('selected',entry.id===worldState.selected);
  const top=we('div','world-card-meta',wl(region.name)+' · '+wt(entry.kind));article.append(top);
  const title=we('h4');const button=we('button','world-card-title',worldPolityName(entry));button.type='button';button.onclick=()=>worldChoosePlace(entry.id,true);title.append(button);article.append(title);
  article.append(we('span','world-period',wl(phase.period)),we('h5','',wl(phase.title)),we('p','world-description',wl(phase.text)));
  appendWorldLearning(article,phase,entry.id,studying||entry.id===worldState.selected||openIds.has('world-learning-'+entry.id));
  const actions=we('div','world-card-actions');const show=we('button','',wt('show'));show.type='button';show.onclick=()=>worldChoosePlace(entry.id,true);actions.append(show);article.append(actions);
  const history=we('button','',wt('chronology'));history.type='button';history.onclick=()=>{worldState.search=worldPolityName(entry).split(' · ')[0];worldState.mode='timeline';worldState.type='all';worldState.century='all';worldState.event='';worldState.filters=true;renderWorldHistory();$('panel-compare').scrollTop=0;queueLocationSave();};actions.append(history);
  if(entry.phases.length>1){
   const details=we('details','world-phases');details.id='world-phases-'+entry.id;details.open=openIds.has(details.id);details.append(we('summary','',wt('phases')));
   populateWorldDetails(details,()=>{for(const p of entry.phases){const b=we('button','',wl(p.period)+' · '+wl(p.title));b.type='button';b.setAttribute('aria-current',String(p===phase));b.onclick=()=>{stopPlay();worldState.selected=entry.id;renderYear(clamp(p.from,TIMELINE_MIN,TIMELINE_MAX));queueLocationSave();};details.append(b);}});article.append(details);
  }
  const details=we('details','world-source');details.id='world-source-'+entry.id;details.open=openIds.has(details.id);details.append(we('summary','',wt('sources')));
  populateWorldDetails(details,()=>{for(const id of phase.sources)details.append(we('p','',WORLD_HISTORY.sources[id].title));});article.append(details);container.append(article);
 }
 if(!items.length&&!showStates)container.append(we('p','world-empty',wt(query?'noResults':'empty')));
}
function worldBasePolities(){const african=new Set(['aksum','fatimid','ayyubid','mamluk']);return displayEmpiresForYear(year).filter(e=>e.type!=='reference'&&(worldState.region==='all'||worldState.region==='eurasia'&&!african.has(e.id)||worldState.region==='africa'&&african.has(e.id)));}
const militaryYears=ChronographMilitary.index(WORLD_HISTORY.events);
function renderMilitaryMarkers(metrics){
 for(const n of worldLayer.querySelectorAll('.world-military-marker'))n.remove();
 const kyrgyzTheme=document.body.classList.contains('kyrgyz-study-mode'),visible=e=>ChronographKyrgyzTheme.eventVisible(e,kyrgyzTheme);
 const selectedRecord=worldHistory.record(worldState.event),selected=visible(selectedRecord)?selectedRecord:null,records=(militaryYears.get(year)||[]).filter(visible);
 const selectedInYear=selected&&(selected.dateAlternatives?selected.dateAlternatives.includes(year):selected.from<=year&&year<=selected.to),comparisonYear=selected&&WORLD_HISTORY.mapComparisons?.[selected.id]?.frames.some(f=>f[0]===year);
 if(selected&&ChronographMilitary.style(selected)&&(selectedInYear||comparisonYear)&&!records.some(e=>e.id===selected.id))records.push(selected);
 const sn=(name,attrs={})=>{const n=document.createElementNS(svg.namespaceURI,name);for(const[k,v]of Object.entries(attrs))n.setAttribute(k,v);return n;};
 const point=coord=>metrics.point(...project(coord)),groups=ChronographMilitary.groups(records,point);
 function choose(group,id){worldChooseEvent(id);if(group.events.length<2)return;const list=we('fieldset','world-military-group');list.append(we('legend','',wl(['События рядом','Nearby events','Жакын жердеги окуялар'])));for(const e of group.events){const b=we('button','',worldEventDate(e)+' · '+wl(e.title));b.type='button';b.setAttribute('aria-pressed',String(e.id===id));b.onclick=()=>choose(group,e.id);list.append(b);}worldEventDetail.append(list);}
 for(const group of groups){
  const e=group.events.find(e=>e.id===worldState.event)||group.events[0],symbol=ChronographMilitary.style(e),[x,y]=project(e.coord),g=sn('g',{class:'world-marker world-military-marker'+(e.id===worldState.event?' selected':''),transform:'translate('+x+' '+y+')','data-px':x,'data-py':y,'data-military-event':e.id,'data-military-symbol':ChronographMilitary.type(e),role:'button',tabindex:0});
  const label=wl(symbol.label)+' · '+wl(e.title)+(group.events.length>1?' · '+wl(['Событий: ','Events: ','Окуялар: '])+group.events.length:'');g.setAttribute('aria-label',label);
  const inner=sn('g',{class:'world-marker-inner'}),title=sn('title'),name=sn('text');title.textContent=group.events.map(e=>worldEventDate(e)+' · '+wl(e.title)).join('\n');name.textContent=wl(e.title);
  inner.append(sn('rect',{x:-12,y:-12,width:24,height:24,rx:5,class:'world-military-badge'}),sn('path',{d:symbol.path,class:'world-military-symbol'}),name);
  if(group.events.length>1){const count=sn('text',{x:11,y:-9,class:'world-military-count'});count.textContent=group.events.length;inner.append(count);}
  g.append(inner,title);g.onpointerdown=event=>event.stopPropagation();g.onclick=event=>{event?.stopPropagation();choose(group,e.id);};g.onkeydown=event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();event.stopPropagation();g.onclick();}};worldLayer.append(g);
 }
}
function renderWorldMap(){
 const previous=new Map(Array.from(worldLayer.children).filter(n=>n.dataset.worldPlace).map(n=>[n.dataset.worldPlace,n]));
 worldLayer.classList.toggle('hidden-layer',!layerState.places);
 const kyrgyzTheme=document.body.classList.contains('kyrgyz-study-mode');
 const sn=(name,attrs)=>{const n=document.createElementNS(svg.namespaceURI,name);for(const [k,v] of Object.entries(attrs||{}))n.setAttribute(k,v);return n;};
 const defs=sn('defs'),pattern=sn('pattern',{id:'worldCoreHatch',width:6,height:6,patternUnits:'userSpaceOnUse',patternTransform:'rotate(30)'});pattern.append(sn('path',{d:'M0 0V6',stroke:'#765629','stroke-width':1,'stroke-opacity':.38}));defs.append(pattern);
 const arrow=sn('marker',{id:'worldRouteArrow',viewBox:'0 0 10 10',refX:8,refY:5,markerWidth:5,markerHeight:5,orient:'auto-start-reverse'});arrow.append(sn('path',{d:'M0 0L10 5L0 10Z',fill:'#9a351e'}));defs.append(arrow);
 const markers=[defs];
 renderWorldTerritories();
 // The region selector scopes the reading panel, never the world's geography.
 for(const {entry,phase,coord} of worldHistory.at(year)){
  if(!ChronographKyrgyzTheme.markerVisible(entry,kyrgyzTheme))continue;
  const [x,y]=project(coord),key=JSON.stringify([x,y,entry.kind,worldPolityName(entry),wl(phase.period),wl(phase.title),worldState.selected===entry.id]);
  const existing=previous.get(entry.id);
  if(existing?.chronographMarkerKey===key){markers.push(existing);continue;}
  const g=document.createElementNS(svg.namespaceURI,'g'),inner=document.createElementNS(svg.namespaceURI,'g');
  g.chronographMarkerKey=key;
  g.setAttribute('class','world-marker'+(worldState.selected===entry.id?' selected':''));g.dataset.worldPlace=entry.id;g.dataset.px=x;g.dataset.py=y;
  g.setAttribute('transform',`translate(${x} ${y})`);g.setAttribute('role','button');g.setAttribute('tabindex','0');g.setAttribute('aria-label',worldPolityName(entry)+' · '+wl(phase.period));
  inner.setAttribute('class','world-marker-inner');
  const shape=document.createElementNS(svg.namespaceURI,entry.kind==='culture'?'path':'circle');
  if(entry.kind==='culture')shape.setAttribute('d','M0 -5 L5 0 L0 5 L-5 0 Z');else shape.setAttribute('r',entry.kind==='landscape'||entry.kind==='region'?'6':'4');
  shape.setAttribute('class','world-marker-core '+entry.kind);
  const target=document.createElementNS(svg.namespaceURI,'circle');target.setAttribute('r','14');target.setAttribute('class','world-marker-hit');inner.append(target,shape);
  const label=document.createElementNS(svg.namespaceURI,'text');label.textContent=worldPolityName(entry).split(' · ')[0];inner.append(label);g.append(inner);
  const title=document.createElementNS(svg.namespaceURI,'title');title.textContent=worldPolityName(entry)+' · '+wl(phase.title);g.append(title);
  g.addEventListener('pointerdown',e=>e.stopPropagation());g.onclick=()=>worldChoosePlace(entry.id,true);
  g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();worldChoosePlace(entry.id,true);}};
  markers.push(g);
 }
 syncWorldChildren(worldLayer,markers);
 const selectedEvent=worldHistory.record(worldState.event),event=ChronographKyrgyzTheme.eventVisible(selectedEvent,kyrgyzTheme)?selectedEvent:null;
 const lesson=event&&WORLD_HISTORY.mapComparisons?.[event.id];
 for(const [coord,name] of lesson?.places||event?.routeStops||event?.mapPlaces||[]){
  const [x,y]=project(coord),group=sn('g',{class:'world-marker world-comparison-place',transform:'translate('+x+' '+y+')','data-px':x,'data-py':y}),inner=sn('g',{class:'world-marker-inner'}),label=sn('text'),title=sn('title');
  label.textContent=wl(name);title.textContent=wl(name);inner.append(sn('circle',{r:4.5,class:'world-comparison-dot'}),label);group.append(inner,title);worldLayer.append(group);
 }
 if(event&&!lesson){
  for(const points of (event.routes||[event.route]).filter(r=>r?.length>1&&year>=(event.movementFrom??event.from)&&year<=(event.movementTo??event.to))){const d=points.map((p,i)=>(i?'L':'M')+project(p).join(' ')).join(' ');const route=sn('path',{d,class:'world-event-route','marker-end':'url(#worldRouteArrow)'});route.append(sn('title'));route.firstChild.textContent=wt('route');worldLayer.append(route);}
 }
 if(event&&!lesson&&!ChronographMilitary.style(event)){
  const [x,y]=project(event.coord),g=sn('g',{class:'world-marker world-event-marker selected',transform:`translate(${x} ${y})`,'data-px':x,'data-py':y,role:'button',tabindex:0,'aria-label':wl(event.title)}),inner=sn('g',{class:'world-marker-inner'});
  inner.append(sn('circle',{r:12,class:'world-event-ring'}),sn('circle',{r:4,class:'world-event-dot'}));if(!event.mapPlaces?.length){const label=sn('text');label.textContent=wl(event.title);inner.append(label);}g.append(inner);g.onclick=()=>{switchPanel('compare');$('panel-compare').scrollTop=0;};g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();g.onclick();}};g.addEventListener('pointerdown',e=>e.stopPropagation());worldLayer.append(g);
 }
 updateWorldMarkerScale();
}
// This cartographic period label does not change the source names in the catalogue.
function worldPolityName(record,short=false) {
 const raw=wl((short&&record.short)||record.name);
 if((record.entry||record.id)!=='late-ottoman'||year<1517||year>=1922)return raw;
 const suffix=!short&&raw.includes(' · ')?raw.slice(raw.indexOf(' · ')):'';
 return wl(['Османский халифат','Ottoman Caliphate','Осмон халифаты'])+suffix;
}
// Keep live nodes in paint order. Reattaching an unchanged SVG subtree
// invalidates the globe's projected copy, its styles and its hit targets.
function syncWorldChildren(parent,nodes){
 if(!parent.firstChild||!parent.insertBefore){parent.replaceChildren(...nodes);return;}
 const keep=new Set(nodes);
 for(const child of Array.from(parent.children))if(!keep.has(child))parent.removeChild(child);
 let cursor=parent.firstChild;
 for(const node of nodes){
  if(node===cursor)cursor=cursor.nextSibling;
  else parent.insertBefore(node,cursor);
 }
}
let worldGlobeLayoutKey='';
function globeLayoutKey(){return [mapState.scale,svg.clientWidth,svg.clientHeight].join('|');}
function updateWorldMarkerScale(){
 worldGlobeLayoutKey=globeLayoutKey();
 const metrics=worldLabelMetrics(),{ratio,scale,detail,width:mapWidth,height:mapHeight}=metrics;
 renderMilitaryMarkers(metrics);
 // The legacy city and campaign layers use SVG circles directly in the
 // zoomed viewport. Cap their visible radius in screen pixels.
 svg.style.setProperty('--atlas-city-radius',Math.min(3.2,4/scale)+'px');
 svg.style.setProperty('--atlas-campaign-radius',Math.min(3.3,4/scale)+'px');
 // Orthographic projection does its own label layout. Running the flat
 // collision pass here also invalidates every retained marker on a year step.
 if(svg.parentElement?.classList.contains('globe-active')){
  for(const marker of worldLayer.querySelectorAll('.world-military-marker .world-marker-inner'))marker.setAttribute('transform','scale('+(1/scale)+')');
  return;
 }
 const priority=g=>g.classList.contains('world-event-marker')||g.classList.contains('world-comparison-place')||g.classList.contains('world-military-marker')?2:Number(g.dataset.worldPlace===worldState.selected);
 const markers=[...worldLayer.querySelectorAll('.world-marker')].sort((a,b)=>priority(b)-priority(a));
 let occupied=[];
 function layoutMarker(g,entries){
  const important=priority(g)>0,font=important?12:Math.min(11,8+2*Math.log2(Math.max(1,detail)));
  g.querySelector('.world-marker-inner').setAttribute('transform',`scale(${Math.min(1,.55+detail*.18)/scale})`);
  if(g.classList.contains('world-military-marker'))g.querySelector('.world-marker-inner').setAttribute('transform',`scale(${1/scale})`);
  g.style.display=!important&&detail<1.15?'none':'';
  const label=g.querySelector('text');if(!label)return;
  const [x,y]=metrics.point(+g.dataset.px,+g.dataset.py);
  label.style.display='none';if(entries.has(g.dataset.worldPlace)||x<0||y<0||x>mapWidth||y>mapHeight)return;
  if(!important&&detail<2.4)return;
  // Text and collision boxes use the same screen size even as marker symbols shrink.
  const markerScale=g.classList.contains('world-military-marker')?1:Math.min(1,.55+detail*.18);
  label.style.fontSize=font/markerScale+'px';label.style.strokeWidth=2/markerScale+'px';
  const width=worldLabelWidth(label.textContent,font)+6;
  for(const [dx,dy,anchor] of [[11,4,'start'],[11,-10,'start'],[-11,4,'end'],[11,19,'start'],[-11,-10,'end'],[-11,19,'end'],[11,-24,'start'],[11,33,'start']]){
   const left=x+dx-(anchor==='end'?width:0),rect=[left,y+dy-11,left+width,y+dy+3];
   if(rect[0]<4||rect[2]>mapWidth-4||rect[1]<4||rect[3]>mapHeight-4)continue;
   if(occupied.some(r=>rect[0]<r[2]+4&&rect[2]>r[0]-4&&rect[1]<r[3]+3&&rect[3]>r[1]-3))continue;
   label.setAttribute('x',dx/markerScale);label.setAttribute('y',dy/markerScale);label.setAttribute('text-anchor',anchor);label.style.display='';occupied.push(rect);break;
  }
 }
 // The named places of the selected event must survive collisions with
 // political and city labels. Reserve their space before laying out the context.
 const landmarks=markers.filter(g=>g.classList.contains('world-comparison-place'));
 for(const g of landmarks)layoutMarker(g,new Set());
 const territoryLabels=updateWorldTerritoryLabels(metrics,occupied);occupied=[...territoryLabels.occupied];
 updateAtlasPlaceLabels(metrics,occupied);
 for(const g of markers)if(!g.classList.contains('world-comparison-place'))layoutMarker(g,territoryLabels.entries);
}
function createTerritoryKey(){
 const key=we('details','territory-reading-key');key.append(we('summary','',wl(['Обозначения территорий','Territory symbols','Аймактардын белгилери'])));
 const rows=[
 ['domain',['Владения','Domains','Ээликтер'],['Политическая власть; статус указан в карточке.','Political authority; the card identifies its status.','Саясий бийлик; макамы карточкада көрсөтүлгөн.']],
 ['influence',['Влияние','Influence','Таасир'],['Область влияния или зависимости.','An area of influence or dependency.','Таасир же көз карандылык аймагы.']],
 ['occupation',['Оккупация и отдельный контроль','Occupation and separate control','Оккупация жана өзүнчө көзөмөл'],['Фактический контроль в указанный период; статус территории указан в карточке.','Effective control during the stated period; the card identifies the territory’s status.','Көрсөтүлгөн мезгилдеги иш жүзүндөгү көзөмөл; аймактын макамы карточкада жазылган.']],
 ['settlement',['Культура и расселение','Culture and settlement','Маданият жана жайгашуу'],['Район проживания или культурная область; не государственная граница.','Settlement or cultural region; not a state border.','Жашоо же маданий аймак; мамлекеттик чек ара эмес.']],
 ['overlap',['Пересечение реконструкций','Overlapping reconstructions','Реконструкциялардын кесилиши'],['Точечный участок открывает сведения об обоих контурах.','The dotted area opens information about both outlines.','Чекиттүү аймак эки контур тууралуу маалыматты ачат.']]
 ];
 const list=we('ul','');for(const [kind,title,text]of rows){const li=we('li',''),swatch=we('span','territory-key-swatch '+kind);swatch.setAttribute('aria-hidden','true');const words=we('span','');words.append(we('strong','',wl(title)),we('small','',wl(text)));li.append(swatch,words);list.append(li);}key.append(list);
 const military=we('ul','world-military-legend');for(const symbol of Object.values(ChronographMilitary.symbols)){const li=we('li'),icon=document.createElementNS(svg.namespaceURI,'svg'),path=document.createElementNS(svg.namespaceURI,'path');icon.setAttribute('viewBox','-13 -13 26 26');icon.setAttribute('width','23');icon.setAttribute('height','23');icon.setAttribute('aria-hidden','true');path.setAttribute('d',symbol.path);path.setAttribute('class','world-military-symbol');icon.append(path);li.append(icon,we('span','',wl(symbol.label)));military.append(li);}key.append(military);return key;
}
function renderWorldSources(){
 worldSources.replaceChildren(we('h4','',wt('title')));
 for(const s of Object.values(WORLD_HISTORY.sources))worldSources.append(we('p','world-source-title',s.title));
}
function renderWorldLegend(){
 worldMapLegend.replaceChildren(createTerritoryKey());
 const areas=worldHistory.mapAreasAt(year);
 const regions=[...WORLD_HISTORY.regions].sort((a,b)=>Number(b.id===worldState.region)-Number(a.id===worldState.region));
 for(const region of regions){
  const items=areas.filter(a=>worldHistory.entry(a.entry).region===region.id);if(!items.length)continue;
  const section=we('div','world-legend-region');section.append(we('h4','',wl(region.name)));
  for(const a of items){const b=we('button','legend-item');b.type='button';b.dataset.legendTerritory=a.entry;const swatch=we('span','swatch');swatch.style.background=a.color;b.append(swatch,we('span','',worldPolityName(a).split(' · ')[0]));b.title=territoryStatus(a);b.onclick=()=>{worldMapLegend.closest('details').open=false;worldChooseTerritory(a.entry);};section.append(b);}
  worldMapLegend.append(section);
 }
}
const worldRenderCache={};
const worldLegendDisclosure=worldMapLegend.closest('details');
let worldLegendPending='';
function refreshWorldLegend(){if(worldLegendDisclosure.open&&worldRenderCache.legend!==worldLegendPending){renderWorldLegend();worldRenderCache.legend=worldLegendPending;}}
worldLegendDisclosure.addEventListener('toggle',refreshWorldLegend);
function renderWorldHistory(){
 if(!worldHistory.get(worldState.selected,year))worldState.selected='';
 if(!worldHistory.mapAreasAt(year).some(a=>a.entry===worldState.area))worldState.area='';
 const selected=worldHistory.record(worldState.event),lesson=selected&&WORLD_HISTORY.mapComparisons?.[selected.id];
 if(selected&&(year<selected.from||year>selected.to)&&!lesson?.frames.some(([y])=>y===year))worldState.event='';
 const areas=worldHistory.mapAreasAt(year),items=worldHistory.at(year);
 const snapshot=language+'|'+areas.map(a=>a.id).join(',')+'|'+items.map(i=>i.entry.id+':'+i.phase.from).join(',');
 const mapKey=[snapshot,year<1300||lesson?year:'',year>=1517&&year<1922,worldState.area,worldState.selected,worldState.event,layerState.empires,layerState.places,overlayOpacity,showMongolUluses,document.body.classList.contains('kyrgyz-study-mode')].join('|');
 // Map updates do not need a complete, invisible catalogue. Rebuild the
 // latest reading state synchronously when its drawer is opened.
 worldRenderCache.deferred=document.body.classList.contains('orb-atlas')&&!document.body.classList.contains('orb-reading')&&!worldState.selected&&!worldState.area&&!worldState.event;
 if(!worldRenderCache.deferred){
 const cardKey=[snapshot,year>=1517&&year<1922,worldState.region,worldState.mode,worldState.studySearch,worldState.selected,worldState.area,worldBasePolities().map(p=>p.id+':'+p.name).join(',')].join('|');
 const chronologyKey=[language,worldState.region,worldState.mode,worldState.type,worldState.century,worldState.search,worldState.event].join('|');
 renderWorldControls();
 if(worldRenderCache.cards!==cardKey){renderWorldCards();worldRenderCache.cards=cardKey;}
 if(worldRenderCache.chronology!==chronologyKey){renderWorldChronology();worldRenderCache.chronology=chronologyKey;}
 else if(worldState.mode==='timeline'){
  const current=new Set(worldRecords().filter(e=>year>=e.from&&year<=e.to).map(e=>e.id));
  for(const item of worldChronology.querySelectorAll('[data-world-event]'))item.classList.toggle('current',current.has(item.dataset.worldEvent));
 }
 renderWorldEvent();renderWorldAreaDetail();
 }
 if(worldRenderCache.map!==mapKey){renderWorldMap();worldRenderCache.map=mapKey;}
 // renderPlaces recreates the city nodes even when political geometry is cached.
 // Scale and declutter those fresh labels on every render, including 1300+.
 else updateWorldMarkerScale();
 worldLegendPending=snapshot+'|'+worldState.region;refreshWorldLegend();
 if(year>=1300)$('mongolScope').hidden=!worldHistory.mapAreasAt(year).some(a=>a.mongolUnion);
}
let worldLabelFrame=0;
function scheduleWorldLabels(){if(!worldLabelFrame)worldLabelFrame=requestAnimationFrame(()=>{worldLabelFrame=0;updateWorldMarkerScale();});}
// A viewport transform must receive its inverse label scale before paint.
// Scheduling a second animation frame showed oversized labels during large zooms.
function updateWorldLabelsBeforePaint(){
 if(worldLabelFrame){cancelAnimationFrame(worldLabelFrame);worldLabelFrame=0;}
 // Rotation does not change marker spacing or screen-sized glyphs. The globe
 // positions and declutters its own labels; rebuilding hidden flat-map event
 // nodes here invalidates the entire spherical map after every drag.
 if(svg.parentElement?.classList.contains('globe-active')&&worldGlobeLayoutKey===globeLayoutKey())return;
 updateWorldMarkerScale();
}
new MutationObserver(updateWorldLabelsBeforePaint).observe(viewport,{attributes:true,attributeFilter:['transform']});
new ResizeObserver(scheduleWorldLabels).observe(svg);
const worldComparisonLayout=()=>{document.body.classList.toggle('world-comparison',!$('panel-compare').hidden);updateWorldCaption();};
new MutationObserver(worldComparisonLayout).observe($('panel-compare'),{attributes:true,attributeFilter:['hidden']});worldComparisonLayout();
localeSelect.addEventListener('change',()=>{worldState.studySearch='';renderWorldHistory();renderWorldSources();});
worldHistoryHook=renderWorldHistory;
worldLocationHook=url=>{for(const [key,value] of [['world',worldState.region==='all'?'':worldState.region],['wplace',worldState.selected],['wview',worldState.mode==='overview'?'':worldState.mode],['wevent',worldState.event],['wterritory',worldState.area]]){if(value)url.searchParams.set(key,value);else url.searchParams.delete(key);}};
// TERRITORIES_RUNTIME
renderWorldHistory();renderWorldSources();
if(stateParams.get('tab')==='compare'&&stateParams.has('world')&&!stateParams.has('view')&&stateParams.get('mode')!=='future')worldCamera();
