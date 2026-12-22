// The same range, navigation, history panels and form handlers serve every date.
function mountAtlasPanorama(){
 const by=id=>document.getElementById(id),q=s=>document.querySelector(s),body=document.body,app=q('.app'),bar=q('.topbar'),side=q('.side-card'),toolbar=q('.toolbar-block'),tools=q('.top-actions'),timeline=by('timelineCard'),range=by('yearRange'),track=range.closest('.timeline-input');
 if(!bar||!side||!toolbar||!tools||body.classList.contains('classroom-embedded'))return {connect(){}};
 const make=(tag,name,host)=>{const el=document.createElement(tag);el.className=name;el.dataset.localeOwned='true';if(host)host.append(el);return el;};
 const words={
  topics:['Темы','Topics','Темалар'],world:['Мир','World','Дүйнө'],layers:['Слои','Layers','Катмарлар'],events:['События','Events','Окуялар'],
  menu:['Меню','Menu','Меню'],close:['Закрыть','Close','Жабуу'],go:['Выбрать год','Choose year','Жылды тандоо'],speed:['Скорость','Speed','Ылдамдык'],
  prior:['Предыдущий год','Previous year','Мурунку жыл'],next:['Следующий год','Next year','Кийинки жыл'],whole:['Вся Земля','Whole Earth','Бүтүндөй Жер'],
  hide:['Развернуть карту','Expand map','Картаны кеңейтүү'],show:['Вернуть панели','Show controls','Башкарууну көрсөтүү'],previous:['до н. э.','BCE','б. з. ч.'],current:['н. э.','CE','б. з.'],
  time:['Шкала времени','Timeline','Убакыт шкаласы'],map:['Карта','Map','Карта'],places:['Государства и области','Polities and regions','Мамлекеттер жана аймактар'],
  fullYear:['Год','Year','Жыл'],scale:['Интервалы шкалы различаются. Стрелки меняют дату на год.','Intervals vary. The arrows move one year at a time.','Аралыктар ар башка. Жебелер жылды бирден өзгөртөт.'],
  labels:['Обозначения','Map key','Шарттуу белгилер'],back:['К истории','Back to history','Тарыхка кайтуу']
 };
 const tr=k=>words[k][language==='ky'?2:language==='ru'?0:1];
 const glyph={
  topics:'M3 5q5-2 9 1 4-3 9-1v15q-4-2-9 0-4-2-9 0ZM12 6v14',
  events:'M3 5q5-2 9 1 4-3 9-1v15q-4-2-9 0-4-2-9 0ZM12 6v14',
  world:'M21.5 12a9.5 9.5 0 1 0-19 0 9.5 9.5 0 0 0 19 0M3 12h18M12 2.5c-6 4-6 15 0 19 6-4 6-15 0-19Z',
  layers:'m2 8 10-5 10 5-10 5Zm0 5 10 5 10-5M2 18l10 5 10-5',menu:'M3 5h18M3 12h18M3 19h18',
  prior:'m15 5-7 7 7 7',next:'m9 5 7 7-7 7',close:'M5 5l14 14M19 5 5 19',
  hide:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',show:'M9 3v6H3m12-6v6h6m-6 12v-6h6M9 21v-6H3',
  go:'m6 10 6 6 6-6',back:'M20 12H4m7-7-7 7 7 7'
 };
 const bound=[];
 function button(host,key,show=true,symbol=key){
  const b=make('button','orb-button orb-'+key,host);b.type='button';
  if(glyph[symbol])b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+glyph[symbol]+'"/></svg>';
  const label=show?make('span','orb-caption',b):null;bound.push([b,key,label]);return b;
 }
 const nav=make('nav','orb-nav',bar),actions=make('div','orb-actions',bar);
 const world=button(nav,'world'),topics=button(nav,'topics'),layers=button(nav,'layers'),events=button(actions,'events');
 const locale=by('languageSelect'),languageWrap=make('div','orb-lang',actions),languageName=make('span','',languageWrap);
 languageWrap.append(locale);
 const more=button(actions,'menu',false),returnBtn=button(bar,'back');
 const popups=new Map();
 const makePopup=(key,trigger)=>{
  const sheet=make('div','orb-popup orb-p-'+key,app);sheet.id='orbit-'+key;sheet.hidden=true;
  trigger.setAttribute('aria-controls',sheet.id);trigger.setAttribute('aria-expanded','false');
  const h=make('div','orb-popup-top',sheet),title=make('strong','',h);
  bound.push([sheet,key,title]);button(h,'close',false).onclick=()=>dismiss(true);
  popups.set(trigger,sheet);trigger.onclick=()=>toggle(trigger);return sheet;
 };
 let current=null;
 function dismiss(refocus=false){
  if(!current)return;
  const old=current;current=null;old.setAttribute('aria-expanded','false');
  popups.get(old).hidden=true;
  if(old===layers){by('layerPanel').hidden=true;by('layersBtn').setAttribute('aria-expanded','false');}
  if(refocus)old.focus({preventScroll:true});
 }
 function toggle(trigger){
  const same=current===trigger;dismiss();if(same)return;
  current=trigger;const box=popups.get(trigger);box.hidden=false;trigger.setAttribute('aria-expanded','true');
  if(trigger===layers){by('layerPanel').hidden=false;by('layersBtn').setAttribute('aria-expanded','true');}
  if(trigger===date){by('ancientYear')?.focus({preventScroll:true});by('ancientYear')?.select();}
 }
 const worldBox=makePopup('world',world),topicBox=makePopup('topics',topics),menu=makePopup('menu',more),layerBox=makePopup('layers',layers);
 function move(box,ids){for(const id of ids){const el=by(id);if(el)box.append(el);}}
 move(worldBox,['worldExploreBtn','compareBtn','centralAsiaBtn']);
 const legend=q('.map-legend');worldBox.append(legend);
 move(topicBox,['kyrgyzHistoryBtn','kyrgyzParallel','originsBtn','chinaHistoryBtn','classroomBtn','futureBtn']);
 move(menu,['atlasBtn','aboutBtn']);
 for(const b of [...tools.children])menu.append(b);
 const layerPanel=by('layerPanel');layerBox.append(layerPanel);move(layerBox,['paleoMapKey']);
 const toolbarBox=make('nav','orb-zoom',app);
 move(toolbarBox,['zoomIn','zoomOut']);
 const whole=button(toolbarBox,'whole',false,'world'),hide=button(toolbarBox,'hide',false);
 const show=button(app,'show');show.hidden=true;
 move(worldBox,['resetView']);
 for(const b of [...toolbar.children])if(b.id!=='layersBtn')topicBox.append(b);
 const aside=q('.side-card');aside.id=aside.id||'atlasReading';events.setAttribute('aria-controls',aside.id);
 const strip=make('div','orb-drawer-top'),stripDate=make('strong','',strip);
 const closeDrawer=button(strip,'close',false);aside.prepend(strip);
 function drawer(open,restore=false){
  if(open)document.body.classList.remove('orb-focus');
  show.hidden=!body.classList.contains('orb-focus');body.classList.toggle('orb-reading',open);
  events.setAttribute('aria-expanded',String(open));aside.inert=!open;
  if(open&&worldRenderCache.deferred&&year>=610)renderWorldHistory();
  if(restore)events.focus({preventScroll:true});
 }
 const future=()=>body.classList.contains('future-mode');
 events.onclick=()=>{dismiss();if(future()){body.classList.toggle('orb-future-collapsed');return;}
  const open=!body.classList.contains('orb-reading');drawer(open);
  if(open&&by('tab-selection')?.getAttribute('aria-selected')==='true'&&!by('selectionEmpty')?.hidden)switchPanel('events');
 };
 closeDrawer.onclick=()=>drawer(false,true);
 const query=new URLSearchParams(location.search);
 drawer((query.has('tab')&&query.get('tab')!=='events')||['wterritory','wevent','wplace','ancient','kyrgyz','lesson','empire','wview'].some(k=>query.has(k)));
 const previousSwitch=switchPanel;
 switchPanel=function(id,...args){if(!future()&&!inRender)drawer(true);return previousSwitch(id,...args);};
 let inRender=false;
 const drawYear=renderYear;renderYear=function(...args){inRender=true;try{return drawYear(...args);}finally{inRender=false;}};
 returnBtn.onclick=()=>by('futureBtn').click();
 by('futureBtn').addEventListener('click',()=>{body.classList.remove('orb-future-collapsed');dismiss();});
 const futureStrip=make('div','orb-drawer-top'),futureTitle=make('strong','',futureStrip);
 bound.push([futureStrip,'events',futureTitle]);by('futurePanel').prepend(futureStrip);
 const extraClose=button(futureStrip,'close',false);
 extraClose.onclick=()=>body.classList.add('orb-future-collapsed');
 for(const box of [topicBox,menu,worldBox]){
  box.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b||b.closest('.orb-popup-top'))return;
   dismiss();
   if(['classroomBtn','chinaHistoryBtn','kyrgyzHistoryBtn','compareBtn','worldExploreBtn'].includes(b.id)&&!future()&&!q('.modal.show'))drawer(true);
   if(b.id==='atlasBtn')drawer(false);
  });
 }
 // Give the native timeline a vertical axis. Its original handlers still own
 // BCE/CE conversion, keyboard increments, geometry loading and URL history.
 const now=q('.year-now'),transport=make('div','orb-transport');
 const prior=button(transport,'prior',false);transport.append(by('playBtn'));const next=button(transport,'next',false);
 q('.timeline-row').prepend(transport);
 const date=button(now,'go',false),yearSign=make('span','orb-era',now);
 const entry=makePopup('go',date);entry.append(by('timelineJump'));
 const scaleNote=make('small','orb-help',entry);bound.push([scaleNote,'scale',scaleNote]);
 move(entry,['eraStrip','worldEraStrip']);
 entry.addEventListener('click',e=>{if(e.target.closest('#eraStrip button,#worldEraStrip button'))dismiss();});
 prior.onclick=()=>by('previousYear')?.click();next.onclick=()=>by('nextYear')?.click();
 entry.addEventListener('submit',e=>{if(!e.defaultPrevented||!entry.querySelector('.ancient-error')?.textContent)dismiss(true);});
 const speedBox=q('.speed'),speed=button(q('.timeline-row'),'speed',true,'go'),speedPopup=makePopup('speed',speed);speedPopup.append(speedBox);
 function pace(){speed.querySelector('span').textContent=speedBox.querySelector('.active')?.textContent||'1×';}
 speedBox.addEventListener('click',()=>{pace();dismiss(true)});
 const ruler=make('div','orb-ticks',track);range.setAttribute('aria-orientation','vertical');
 // Arrow navigation follows the vertical order without a year zero.
 track.addEventListener('keydown',e=>{
  if(e.target!==range||!['ArrowDown','ArrowUp'].includes(e.key))return;
  e.preventDefault();e.stopPropagation();
  const dir=e.key==='ArrowDown'?1:-1;
  range.value=String(ancientTimeScale.toPosition(ancientCalendar.add(Number(range.dataset.year)||year,dir)));
  range.dispatchEvent(new Event('input',{bubbles:true}));
 },true);
 const f=n=>Math.abs(n)<10000?String(Math.abs(n)):String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'\u2009');
 function ticks(){
  ruler.replaceChildren();
  for(const y of [-350000,-100000,-20000,-7000,1,610,1300,2026]){
   const item=make('button','orb-mark',ruler);item.type='button';item.dataset.year=String(y);
   item.title=tr('go')+' · '+f(y)+' '+tr(y<0?'previous':'current');
   item.onclick=()=>{
    range.value=String(ancientTimeScale.toPosition(y));
    range.dispatchEvent(new Event('input',{bubbles:true}));
    range.dispatchEvent(new Event('change',{bubbles:true}));
   };
   item.style.top=(ancientTimeScale.toPosition(y)/100000)+'%';
   const number=make('span','',item);number.textContent=f(y);
   const era=make('small','',item);era.textContent=tr(y<0?'previous':'current');
  }
 }
 function syncDate(){
  const n=Number(range.dataset.year)||year;const sign=tr(n<0?'previous':'current');
  const caption=f(n)+' '+sign;
  yearSign.textContent=sign;stripDate.textContent=caption;date.title=tr('go')+' · '+caption;
  const large=by('timelineYear');if(large.textContent!==f(n))large.textContent=f(n);
  now.classList.toggle('orb-long-year',Math.abs(n)>9999);
  date.setAttribute('aria-label',date.title);prior.disabled=n<=-350000;next.disabled=n>=2026;
  for(const item of ruler.children){
   const active=Number(item.dataset.year)===n;item.classList.toggle('orb-selected',active);
   item.setAttribute('aria-current',active?'date':'false');
  }
 }
 function labels(){
  for(const [b,k,s] of bound){b.setAttribute('aria-label',tr(k));if(b.tagName==='BUTTON')b.title=tr(k);if(s)s.textContent=tr(k);}
  languageName.textContent=language.toUpperCase();nav.setAttribute('aria-label',tr('map'));
  timeline.setAttribute('aria-label',tr('time'));toolbarBox.setAttribute('aria-label',tr('map'));
  ticks();syncDate();pace();
 }
 new MutationObserver(syncDate).observe(range,{attributes:true,attributeFilter:['data-year']});
 let activeLanguage=language;
 // Translation also writes <html lang> during ordinary map updates.
 // Only re-create the legend when the actual language changes.
 new MutationObserver(()=>{if(language!==activeLanguage){activeLanguage=language;labels();}}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 // Re-parented native controls still use the atlas translation dictionary.
 for(const box of [...popups.values(),toolbarBox,transport])delete box.dataset.localeOwned;
 labels();
 function focusMap(on){dismiss();if(on)drawer(false);body.classList.toggle('orb-focus',on);show.hidden=!on;(on?show:hide).focus({preventScroll:true});}
 hide.onclick=()=>focusMap(true);show.onclick=()=>focusMap(false);
 document.addEventListener('pointerdown',e=>{if(current&&!current.contains(e.target)&&!popups.get(current).contains(e.target))dismiss();},true);
 document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||q('.modal.show'))return;
  if(current){e.stopImmediatePropagation();e.preventDefault();dismiss(true);}
  else if(!show.hidden)focusMap(false);
  else if(body.classList.contains('orb-reading')&&!future())drawer(false,true);
 },true);
 body.classList.add('orb-atlas');
 // A small, deterministic sky avoids downloading a second star photograph.
 const sky=document.createElement('canvas');sky.width=sky.height=512;const ink=sky.getContext('2d');
 if(ink){let seed=326;const rand=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  for(let i=0;i<715;i++){ink.fillStyle='rgba(184,213,246,'+(.12+rand()*.59)+')';ink.beginPath();ink.arc(rand()*512,rand()*512,i%23===0?1.1:.27+rand()*.49,0,Math.PI*2);ink.fill();}
  by('mapCard').style.setProperty('--orb-stars','url('+sky.toDataURL()+')');
 }
 return {connect(adapter){
  move(layerBox,['atlasProjectionToggle','atlasCityLights']);
  by('atlasProjectionToggle')?.addEventListener('click',()=>{
   if(adapter?.getState().mode==='flat')updateWorldMarkerScale();
   dismiss();
  });
  const home=by('resetView');whole.onclick=()=>{if(!adapter?.zoomBy(0))home.click();};
  for(const [id,factor] of [['zoomIn',Math.SQRT2],['zoomOut',Math.SQRT1_2]]){
   const b=by(id);b.addEventListener('click',e=>{if(adapter?.zoomBy(factor)){e.preventDefault();e.stopImmediatePropagation();}},true);
  }
  const watch=()=>{const globe=adapter?.getState();by('zoomOut').disabled=globe?.mode==='globe'&&globe.zoom<=1.001;};
  const stage=by('atlasGlobeStage');if(stage)new MutationObserver(watch).observe(stage,{attributes:true,attributeFilter:['data-zoom','hidden']});watch();
  const source=by('worldMap');
  function reveal(e){
   if(future()||!e.target.closest?.('[role="button"],[data-world-area],.empire-path,.ancient-marker'))return;
   requestAnimationFrame(()=>{if(!q('.modal.show'))drawer(true);});
  }
  source.addEventListener('click',reveal);source.addEventListener('keydown',e=>{if(e.key==='Enter')reveal(e);});
 }};
}
