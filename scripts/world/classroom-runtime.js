// Learning tools share the atlas chronology; the comparison frame is created
// only on demand and destroyed on close. No student response leaves this browser.
(()=>{
 const C=ChronographClassroom,origin=location.origin,embedded=stateParams.get('atlasEmbed')==='compare'&&parent!==window;
 const view=()=>({scale:mapState.scale,tx:mapState.tx,ty:mapState.ty}),viewKey=v=>[v.scale.toFixed(4),v.tx.toFixed(2),v.ty.toFixed(2)].join(',');
 const zoomBy=f=>{const r=svg.getBoundingClientRect();zoomAt(r.left+r.width/2,r.top+r.height/2,f);};
 const date=y=>ancientCalendar.format(y,language),make=(tag,cls,text)=>we(tag,cls,text),button=(text,fn,cls='')=>{const b=make('button',cls,text);b.type='button';b.onclick=fn;return b;};
 function shapes(){
  const rows=[];for(const p of svg.querySelectorAll('.empire-path[data-empire],[data-world-area]>path[role=button],[data-ancient-territory]')){
   const hidden=p.closest('[aria-hidden=true]');
   if((hidden&&hidden!==svg)||p.closest('.hidden-layer')||getComputedStyle(p).display==='none')continue;
   const key=p.dataset.empire?'empire:'+p.dataset.empire:p.dataset.ancientTerritory?'ancient:'+p.dataset.ancientTerritory:'world:'+p.parentElement.dataset.worldArea;
   const paths=p.matches('path')?[p]:[...p.querySelectorAll('path')];if(!paths.length)continue;
   rows.push({key,node:p,hash:C.fingerprint(paths.map(x=>(x.getAttribute('d')||'')+'|'+(x.getAttribute('fill')||'')).join('|'))});
  }return rows;
 }
 function snapshot(){const result={};for(const r of shapes())result[r.key]=(result[r.key]||'')+r.hash;return result;}
 function highlight(keys){const set=new Set(keys);for(const r of shapes()){const targets=r.node.matches('path')?[r.node]:r.node.querySelectorAll('path');for(const p of targets)p.classList.toggle('classroom-change-path',set.has(r.key));}}
 if(embedded){
  document.body.classList.add('classroom-embedded');let lastView='',timer=0,reportedYear=null;
  const post=data=>parent.postMessage({channel:'chronograph-compare',...data},origin);
  function report(){clearTimeout(timer);timer=setTimeout(()=>{const v=view(),key=viewKey(v);if(key!==lastView){lastView=key;post({type:'view',view:v});}if(reportedYear!==year){reportedYear=year;post({type:'map',year,shapes:snapshot()});}},80);}
  addEventListener('message',event=>{const m=event.data;if(event.origin!==origin||event.source!==parent||m?.channel!=='chronograph-compare')return;
   if(m.type==='state'){
    if(C.validView(m.view)&&viewKey(m.view)!==viewKey(view())){lastView=viewKey(m.view);Object.assign(mapState,m.view);setViewport();}
    if(supportedLanguages.includes(m.language)&&m.language!==language){localeSelect.value=m.language;localeSelect.dispatchEvent(new Event('change'));}
    if(C.validYear(m.year)&&m.year!==year){reportedYear=null;renderYear(m.year);}else if(m.refresh){reportedYear=null;report();}
   }else if(m.type==='highlight'&&Array.isArray(m.keys)&&m.keys.length<5000)highlight(m.keys.filter(k=>typeof k==='string'));
  });
  new MutationObserver(report).observe(viewport,{attributes:true,attributeFilter:['transform']});new MutationObserver(report).observe($('timelineYear'),{childList:true,subtree:true,characterData:true});
  post({type:'ready'});report();return;
 }
 const words={
  open:['Учиться','Learn','Үйрөнүү'],title:['Изучаем атлас','Explore the atlas','Атласты изилдейбиз'],close:['Закрыть учебную панель','Close learning panel','Окуу панелин жабуу'],compare:['До / после','Before / after','Мурун / кийин'],visible:['В кадре','In view','Көрүнгөн аймак'],lesson:['Урок','Lesson','Сабак'],before:['До','Before','Мурун'],after:['После · общая шкала','After · common timeline','Кийин · жалпы убакыт тилкеси'],apply:['Сравнить карты','Compare maps','Карталарды салыштыруу'],singleMap:['Одна карта','One map','Бир карта'],hint:['Для дат до нашей эры используйте знак −. Нулевого года нет.','Use − for BCE dates. There is no year zero.','Биздин заманга чейинки даталар үчүн − белгисин колдонуңуз. Нөлүнчү жыл жок.'],invalid:['Введите годы от −350000 до 2026: «до» должно быть раньше «после». Нулевого года нет.','Enter years from −350000 to 2026: before must precede after. There is no year zero.','−350000ден 2026га чейинки жылдарды киргизиңиз: мурунку жыл кийинкиден эрте болушу керек. Нөлүнчү жыл жок.'],changed:['Выделить изменившиеся контуры','Highlight changed outlines','Өзгөргөн контурларды бөлүп көрсөтүү'],compareHint:['Перемещайте любую карту: масштаб и положение связаны. Общая шкала меняет правую карту.','Pan either map: position and zoom stay linked. The common timeline changes the right map.','Каалаган картаны жылдырыңыз: масштаб менен орун бирге өзгөрөт. Жалпы убакыт тилкеси оң картаны өзгөртөт.'],compareMobile:['Верхняя карта — «до», нижняя — «после».','Top: before. Bottom: after.','Жогорку карта — мурун, төмөнкү — кийин.'],loading:['Загрузка второй карты…','Loading the second map…','Экинчи карта жүктөлүүдө…'],changedCount:['Изменившихся контуров: ','Changed outlines: ','Өзгөргөн контурлар: '],retry:['Повторить загрузку','Retry loading','Кайра жүктөө'],span:['Период событий','Event period','Окуялар мезгили'],thisYear:['Выбранный год','Selected year','Тандалган жыл'],nearby:['±25 лет','±25 years','±25 жыл'],inView:['События видимого участка','Events in the visible area','Көрүнгөн аймактагы окуялар'],found:['Найдено: ','Found: ','Табылды: '],noEvents:['В этом участке и периоде нет записей. Отдалите карту или выберите ±25 лет.','No records in this area and period. Zoom out or choose ±25 years.','Бул аймакта жана мезгилде жазуулар жок. Картаны алыстатыңыз же ±25 жылды тандаңыз.'],more:['Показать ещё','Show more','Дагы көрсөтүү'],read:['Открыть событие','Open event','Окуяны ачуу'],sources:['Источники','Sources','Булактар'],start:['Открыть шаг на карте','Open step on map','Кадамды картадан ачуу'],previous:['← Назад','← Previous','← Артка'],next:['Далее →','Next →','Кийинки →'],done:['Шаг изучен','Step completed','Кадам үйрөнүлдү'],answer:['Мой ответ и наблюдения','My answer and observations','Жообум жана байкоолорум'],saved:['Прогресс и ответы сохранены в этом браузере.','Progress and answers are saved in this browser.','Жүрүш жана жооптор ушул браузерде сакталды.'],noStorage:['Сохранение в браузере недоступно. Ответы сохранятся в распечатке.','Browser storage is unavailable. Answers can be kept in the printout.','Браузерде сактоо жеткиликсиз. Жоопторду басып чыгарып сактаңыз.'],print:['Распечатать урок','Print lesson','Сабакты басып чыгаруу'],share:['Скопировать ссылку на урок','Copy lesson link','Сабактын шилтемесин көчүрүү'],copied:['Ссылка скопирована — без ваших ответов.','Link copied, without your answers.','Шилтеме жоопторуңузсуз көчүрүлдү.'],reset:['Начать урок заново','Restart lesson','Сабакты кайра баштоо'],resetConfirm:['Очистить ответы и прогресс этого урока?','Clear this lesson’s answers and progress?','Бул сабактын жоопторун жана жүрүшүн тазалоо керекпи?'],step:['Шаг','Step','Кадам'],task:['Задание по карте','Map task','Карта боюнча тапшырма'],generic:['Найдите места события. Назовите исходный район, конечный пункт и дату. Сравните с событиями того же года в мире.','Locate the event. Name the departure region, destination and date. Compare with world events in the same year.','Окуя болгон жерлерди табыңыз. Чыккан аймакты, акыркы жерди жана датаны атаңыз. Ошол жылдагы дүйнө окуялары менен салыштырыңыз.'],lessonSelect:['Выберите учебный маршрут','Choose a learning route','Окуу багытын тандаңыз'],returnStep:['Вернуться к году урока','Return to the lesson year','Сабактын жылына кайтуу'],route:['Маршрут и конечные пункты','Route and destinations','Жол жана акыркы жерлер'],printTitle:['Рабочий лист · Хронограф','Worksheet · Chronograph','Иш барагы · Хронограф']
 };
 Object.assign(words,{places:['Места события','Event locations','Окуя болгон жерлер'],departure:['Начало показанного пути','Start of mapped route','Көрсөтүлгөн жолдун башталышы'],destination:['Конец показанного пути','End of mapped route','Көрсөтүлгөн жолдун аягы'],stop:['Промежуточный пункт','Intermediate place','Аралык жер'],place:['Место на карте','Place on map','Картадагы жер'],branch:['Направление','Direction','Багыт'],otherPlaces:['Другие места события','Other event locations','Окуянын башка жерлери']});
 Object.assign(words,{world:['Мир в год этого шага','The world in this step’s year','Бул кадамдын жылындагы дүйнө'],onMap:['Найти на карте','Locate on map','Картадан табуу'],selfCheck:['Проверьте вывод','Check your conclusion','Жыйынтыкты текшериңиз'],reading:['Событие и источники','Event and sources','Окуя жана булактар']});
 const t=key=>wl(words[key]),course=createKyrgyzStudy(KYRGYZ_STUDY),chapters=KYRGYZ_STUDY.chapters.filter(c=>c.guided||c.id==='migration-atlas');
 const storageKey='chronograph-classroom-v1';let saved=C.progress(null,KYRGYZ_STUDY),storageOK=true;
 try{saved=C.progress(JSON.parse(localStorage.getItem(storageKey)||'null'),KYRGYZ_STUDY);}catch{storageOK=false;}
 const state={open:['events','compare','lesson'].includes(stateParams.get('learn')),tab:stateParams.get('learn')||'events',span:0,limit:16,detail:null,lesson:chapters.some(c=>c.id===stateParams.get('lesson'))?stateParams.get('lesson'):saved.activeLesson||chapters[0]?.id,before:C.validYear(Number(stateParams.get('before')))?Number(stateParams.get('before')):C.previousYear(year),comparing:false,highlight:true};
 if(stateParams.has('step')&&Number.isInteger(Number(stateParams.get('step')))){const c=chapters.find(c=>c.id===state.lesson);const p=progress(c);p.step=clamp(Number(stateParams.get('step')),0,c.lessons.length-1);}
 const opener=button(t('open'),()=>open('events'),'btn');opener.id='classroomBtn';opener.dataset.localeOwned='true';$('layersBtn').after(opener);
 const panel=make('section','classroom-tools');panel.id='classroomTools';panel.dataset.localeOwned='true';panel.hidden=!state.open;$('panel-compare').prepend(panel);
 const header=make('header','classroom-head'),heading=make('h3','',t('title')),close=button('×',()=>{state.open=false;panel.hidden=true;stopComparison();queueLocationSave();opener.focus();});close.setAttribute('aria-label',t('close'));header.append(heading,close);
 const tabs=make('nav','classroom-tabs'),content=make('div','classroom-content');tabs.setAttribute('aria-label',t('title'));panel.append(header,tabs,content);
 let frame=null,frameReady=false,frameShapes={},frameYear=null,compareStatus=null,compareHeader=null,frameTimer=0,viewTimer=0,eventsTimer=0,yearTimer=0,cacheKey='',candidates=[],lastView='',lastSnapshotYear=null;
 const post=m=>{if(frame?.contentWindow)frame.contentWindow.postMessage({channel:'chronograph-compare',...m},origin);};
 function syncFrame(refresh=false){if(frameReady)post({type:'state',view:view(),year:state.before,language,refresh});}
 function progress(c){return saved.lessons[c.id]||(saved.lessons[c.id]={step:0,answers:{},completed:[]});}
 function persist(){saved.activeLesson=state.lesson;try{localStorage.setItem(storageKey,JSON.stringify(saved));storageOK=true;}catch{storageOK=false;}}
 function open(tab){state.open=true;state.tab=tab;panel.hidden=false;switchPanel('compare');render();$('panel-compare').scrollTop=0;queueLocationSave();}
 function updateComparison(){if(!state.comparing)return;compareHeader.children[0].textContent=t('before')+' · '+date(state.before);compareHeader.children[1].textContent=t('after')+' · '+date(year);if(frameYear!==state.before){if(compareStatus)compareStatus.textContent=t('loading');highlight([]);return;}const changes=C.changed(snapshot(),frameShapes);highlight(state.highlight?changes:[]);post({type:'highlight',keys:state.highlight?changes:[]});if(compareStatus)compareStatus.textContent=t('changedCount')+changes.length;}
 function startComparison(){
  if(state.comparing){frameYear=null;syncFrame(true);updateComparison();return;}stopPlay();state.comparing=true;document.body.classList.add('classroom-comparing');
  compareHeader=make('div','classroom-map-controls');compareHeader.id='classroomMapControls';compareHeader.append(make('span'),make('span'),button('−',()=>zoomBy(.8)),button('+',()=>zoomBy(1.25)),button('×',()=>{stopComparison();render();queueLocationSave();}));$('mapCard').append(compareHeader);
  frame=make('iframe');frame.id='classroomBeforeFrame';frame.title=t('before');frame.loading='eager';const url=new URL(location.pathname,origin);url.search=new URLSearchParams({lang:language,year:String(state.before),view:viewKey(view()),atlasEmbed:'compare',tab:'compare'});frame.src=url.href;$('mapCard').append(frame);frameReady=false;frameYear=null;
  frameTimer=setTimeout(()=>{if(!frameReady&&compareStatus){compareStatus.replaceChildren(make('span','',t('loading')),button(t('retry'),()=>{stopComparison();startComparison();}));}},45000);updateComparison();queueLocationSave();
 }
 function stopComparison(){if(!state.comparing&&!frame)return;state.comparing=false;clearTimeout(frameTimer);frame?.remove();frame=null;frameReady=false;frameShapes={};frameYear=null;compareHeader?.remove();compareHeader=null;document.body.classList.remove('classroom-comparing');highlight([]);queueLocationSave();}
 addEventListener('message',event=>{const m=event.data;if(!frame||event.source!==frame.contentWindow||event.origin!==origin||m?.channel!=='chronograph-compare')return;
  if(m.type==='ready'){frameReady=true;clearTimeout(frameTimer);syncFrame(true);}else if(m.type==='view'&&C.validView(m.view)){if(viewKey(m.view)!==viewKey(view())){lastView=viewKey(m.view);Object.assign(mapState,m.view);setViewport();queueLocationSave();}}else if(m.type==='map'&&m.year===state.before&&m.shapes&&typeof m.shapes==='object'&&Object.keys(m.shapes).length<5000){frameShapes=m.shapes;frameYear=m.year;updateComparison();}
 });
 function render(){
  opener.textContent=t('open');heading.textContent=t('title');close.setAttribute('aria-label',t('close'));tabs.setAttribute('aria-label',t('title'));tabs.replaceChildren();content.replaceChildren();compareStatus=null;
  for(const [id,key]of [['compare','compare'],['events','visible'],['lesson','lesson']]){const b=button(t(key),()=>{state.tab=id;render();queueLocationSave();});b.dataset.classroomTab=id;b.setAttribute('aria-pressed',String(state.tab===id));tabs.append(b);}
  if(state.tab==='compare')renderCompare();else if(state.tab==='lesson')renderLesson();else renderVisible();
 }
 function renderCompare(){
  content.append(make('p','',t('compareHint')),make('p','classroom-view-caption classroom-mobile-caption',t('compareMobile')));const form=make('form','classroom-form');
  for(const [id,key,value]of [['classroomBefore','before',state.before],['classroomAfter','after',year===-350000?-300000:year]]){const label=make('label','',t(key)),input=make('input');input.id=id;input.type='number';input.min=-350000;input.max=2026;input.step=1;input.required=true;input.value=value;label.append(input);form.append(label);}
  const submit=make('button','',t('apply'));submit.type='submit';form.append(submit,make('p','classroom-view-caption',t('hint')));content.append(form);
  const error=make('p','classroom-status classroom-error');error.setAttribute('role','alert');content.append(error);
  form.onsubmit=event=>{event.preventDefault();const a=Number($('classroomBefore').value),b=Number($('classroomAfter').value);if(!C.validYear(a)||!C.validYear(b)||a>=b){error.textContent=t('invalid');return;}error.textContent='';state.before=a;renderYear(b);startComparison();};
  const check=make('label','classroom-check'),input=make('input');input.type='checkbox';input.checked=state.highlight;input.onchange=()=>{state.highlight=input.checked;updateComparison();};check.append(input,make('span','',t('changed')));content.append(check);
  compareStatus=make('p','classroom-status');compareStatus.setAttribute('role','status');content.append(compareStatus);if(state.comparing)content.append(button(t('singleMap'),()=>{stopComparison();render();}));updateComparison();
 }
 function bounds(){const rect=svg.getBoundingClientRect(),a=screenPoint(rect.left,rect.top),b=screenPoint(rect.right,rect.bottom);return [(a.x-mapState.tx)/mapState.scale,(a.y-mapState.ty)/mapState.scale,(b.x-mapState.tx)/mapState.scale,(b.y-mapState.ty)/mapState.scale];}
 function eventDate(e){return e.periodLabel?wl(e.periodLabel):(e.approx?wl(['ок. ','c. ','болж. ']):'')+date(e.from)+(e.to!==e.from?' — '+date(e.to):'');}
 function renderVisible(){
  content.append(make('h4','',t('inView')));const label=make('label','classroom-check',t('span')),select=make('select');select.id='classroomSpan';for(const [value,key]of [[0,'thisYear'],[25,'nearby']])select.append(new Option(t(key),value));select.value=state.span;select.onchange=()=>{state.span=Number(select.value);state.limit=16;state.detail=null;renderVisibleList();};label.append(select);content.append(label,make('p','classroom-view-caption',date(year)));
  const status=make('p','classroom-status');status.id='classroomVisibleCount';status.setAttribute('role','status');content.append(status);const list=make('div','classroom-events');list.id='classroomVisibleList';content.append(list);const detail=make('section','classroom-event-detail');detail.id='classroomEventDetail';detail.hidden=true;content.append(detail);renderVisibleList();
 }
 function renderVisibleList(){
  if(!state.open||state.tab!=='events'||!$('classroomVisibleList'))return;const themed=document.body.classList.contains('kyrgyz-study-mode'),key=year+'|'+state.span+'|'+themed;
  if(key!==cacheKey){cacheKey=key;
   // Omit optional lessons before deduplication, so a shared world event is
   // still available in the general atlas under its ordinary world record.
   candidates=C.candidates(WORLD_HISTORY,ANCIENT_PREVIEW,themed?KYRGYZ_STUDY:{lessons:[]},year,state.span).filter(e=>themed||(e.source!=='kyrgyz'&&ChronographKyrgyzTheme.eventVisible(e,false)&&ChronographKyrgyzTheme.ancientVisible(e,false)));
  }
  const rows=candidates.filter(e=>C.inView(e,bounds(),project)),list=$('classroomVisibleList');list.replaceChildren();$('classroomVisibleCount').textContent=t('found')+rows.length+' · '+date(year);
  if(!rows.length)list.append(make('p','classroom-empty',t('noEvents')));
  for(const e of rows.slice(0,state.limit)){const b=button(wl(e.title),()=>showDetail(e));b.dataset.visibleEvent=e.sourceKey;b.append(make('small','',eventDate(e)));list.append(b);}
  if(rows.length>state.limit)list.append(button(t('more'),()=>{state.limit+=16;renderVisibleList();}));
  if(state.detail&&!rows.some(e=>e.sourceKey===state.detail)){$('classroomEventDetail').hidden=true;state.detail=null;}
 }
 function showDetail(e){
  state.detail=e.sourceKey;const box=$('classroomEventDetail');box.hidden=false;box.replaceChildren(make('h4','',wl(e.title)),make('small','',eventDate(e)),make('p','',wl(e.text||e.desc||['','',''])));
  const sources=e.source==='kyrgyz'?e.sources:(e.sources||[]).map(id=>(e.source==='ancient'?ANCIENT_PREVIEW:WORLD_HISTORY).sources[id]?.title).filter(Boolean);const details=make('details'),summary=make('summary','',t('sources')),ul=make('ul');for(const source of new Set(sources))ul.append(make('li','',source));details.append(summary,ul);box.append(details);
  box.append(button(t('read'),()=>{if(e.source==='kyrgyz')document.dispatchEvent(new CustomEvent('kyrgyz-open-episode',{detail:{id:e.id,navigate:true}}));else if(e.source==='ancient')document.dispatchEvent(new CustomEvent('chronograph:open-ancient',{detail:e.id}));else worldChooseEvent(e.id);if(e.coord&&!e.route&&!e.routes)focusLonLat(...e.coord,8);}));
 }
 function lesson(){return chapters.find(c=>c.id===state.lesson)||chapters[0];}
 function goStep(move=true){const c=lesson(),p=progress(c),e=course.record(c.lessons[p.step]);document.dispatchEvent(new CustomEvent('kyrgyz-open-episode',{detail:{id:e.id,navigate:true,focus:move!==false}}));state.open=true;panel.hidden=false;switchPanel('compare');render();$('panel-compare').scrollTop=0;saveLocation();}
 function renderPlaces(e){
  if(!e.mapPlaces?.length&&!e.route&&!e.routes)return;
  const data=C.routeStops(e),box=make('details','classroom-route');box.open=true;
  box.append(make('summary','',t(data.groups.length?'route':'places')));
  const stopButton=stop=>{const b=button(stop.label?wl(stop.label):t(stop.role),()=>{if(!course.activeAt(e.id,year))return;focusLonLat(...stop.coord,Math.max(24,Math.min(mapState.scale,40)));queueLocationSave();});b.dataset.lessonPlace=stop.coord.join(',');b.disabled=!course.activeAt(e.id,year);b.append(make('small','',t(stop.role)));return b;};
  for(const [i,stops]of data.groups.entries()){const section=make('section');if(data.groups.length>1)section.append(make('strong','',t('branch')+' '+(i+1)));const ol=make('ol');for(const stop of stops){const li=make('li');li.append(stopButton(stop));ol.append(li);}section.append(ol);box.append(section);}
  if(data.places.length){if(data.groups.length)box.append(make('strong','',t('otherPlaces')));const ul=make('ul');for(const stop of data.places){const li=make('li');li.append(stopButton(stop));ul.append(li);}box.append(ul);}
  content.append(box);
 }
 function renderLesson(){
  const c=lesson();if(!c)return;const p=progress(c),e=course.record(c.lessons[p.step]),select=make('select');select.id='classroomLesson';select.setAttribute('aria-label',t('lessonSelect'));for(const c of chapters)select.append(new Option(wl(c.title),c.id));select.value=c.id;select.onchange=()=>{state.lesson=select.value;persist();goStep();};content.append(select,make('p','',wl(c.intro)));
  const bar=make('progress');bar.max=c.lessons.length;bar.value=p.completed.length;bar.setAttribute('aria-label',t('done'));content.append(bar,make('p','classroom-status',p.completed.length+' / '+c.lessons.length+' · '+t('done')));
  const pager=make('div','classroom-pager'),prev=button(t('previous'),()=>{p.step--;persist();goStep();}),next=button(t('next'),()=>{p.step++;persist();goStep();});prev.disabled=p.step===0;next.disabled=p.step===c.lessons.length-1;pager.append(prev,make('span','',t('step')+' '+(p.step+1)+' / '+c.lessons.length),next);content.append(pager,make('h4','',wl(e.title)),make('p','classroom-view-caption',eventDate(e)));
  content.append(button(year>=e.from&&year<=e.to?t('start'):t('returnStep'),goStep));
  const task=make('section','classroom-task');task.append(make('strong','',t('task')),make('p','',wl(c.prompts?.[p.step]||e.question||words.generic)));content.append(task);
  renderPlaces(e);
  const reading=make('details','classroom-reading');reading.append(make('summary','',t('reading')),make('p','',wl(e.text)));if(e.geographyNote)reading.append(make('p','classroom-view-caption',wl(e.geographyNote)));const bibliography=make('ul');for(const source of new Set(e.sources))bibliography.append(make('li','',source));reading.append(bibliography);content.append(reading);
  const contexts=createKyrgyzStudy.contextCandidates(WORLD_HISTORY,ANCIENT_PREVIEW,e.year,{localEventIds:KYRGYZ_STUDY.lessons.flatMap(r=>[r.id,r.eventId]).filter(Boolean)}),parallels=C.parallel(WORLD_HISTORY,KYRGYZ_STUDY,e.year,3,contexts);
  if(parallels.length){const world=make('details','classroom-parallel');world.id='classroomParallel';world.append(make('summary','',t('world')+' · '+date(e.year)));for(const other of parallels){const row=make('section');row.append(make('h5','',wl(other.title)));if(other.contextType!=='event')row.append(make('small','classroom-view-caption',wl(['Исторический период','Historical period','Тарыхый мезгил'])+' · '+date(other.from??other.year)+' — '+date(other.contextTo)));row.append(make('p','',wl(other.text)),make('small','',other.sourceTitles.join('; ')));const locate=button(t('onMap'),()=>{if(year!==e.year)renderYear(e.year);focusLonLat(...other.coord,6);queueLocationSave();});locate.dataset.parallelEvent=other.id;row.append(locate);world.append(row);}content.append(world);}
  const label=make('label','',t('answer')),answer=make('textarea');answer.id='classroomAnswer';answer.maxLength=6000;answer.value=p.answers[e.id]||'';answer.oninput=()=>{p.answers[e.id]=answer.value;persist();const status=$('classroomSaveStatus');if(status)status.textContent=t(storageOK?'saved':'noStorage');};label.append(answer);content.append(label);
  const check=make('label','classroom-check'),done=make('input');done.id='classroomCompleted';done.type='checkbox';done.checked=p.completed.includes(e.id);done.onchange=()=>{p.completed=p.completed.filter(id=>id!==e.id);if(done.checked)p.completed.push(e.id);persist();renderLessonRefresh();};check.append(done,make('span','',t('done')));content.append(check);
  if(p.step===c.lessons.length-1&&c.question&&c.answer){const conclusion=make('details','classroom-conclusion');conclusion.append(make('summary','',t('selfCheck')),make('strong','',wl(c.question)),make('p','',wl(c.answer)));content.append(conclusion);}
  const actions=make('div','classroom-actions');actions.append(button(t('print'),printLesson),button(t('share'),copyLesson),button(t('reset'),()=>{if(!confirm(t('resetConfirm')))return;saved.lessons[c.id]={step:0,answers:{},completed:[]};persist();goStep();}));content.append(actions);
  const status=make('p','classroom-status',t(storageOK?'saved':'noStorage'));status.id='classroomSaveStatus';status.setAttribute('role','status');content.append(status);
 }
 function renderLessonRefresh(){content.replaceChildren();renderLesson();queueLocationSave();}
 async function copyLesson(){const c=lesson(),p=progress(c),url=new URL(location.href);url.searchParams.set('learn','lesson');url.searchParams.set('lesson',c.id);url.searchParams.set('step',p.step);url.searchParams.set('kstudy',c.id==='migration-atlas'?'all':c.id);url.searchParams.set('kepisode',c.lessons[p.step]);url.searchParams.set('year',course.record(c.lessons[p.step]).year);try{await navigator.clipboard.writeText(url.href);$('classroomSaveStatus').textContent=t('copied');}catch{const input=make('input');input.readOnly=true;input.value=url.href;content.append(input);input.select();}}
 function printLesson(){
  document.querySelector('.classroom-print-sheet')?.remove();const c=lesson(),p=progress(c),sheet=make('article','classroom-print-sheet');sheet.append(make('small','',t('printTitle')),make('h1','',wl(c.title)),make('p','',wl(c.intro)),make('small','','chronographatlas.com'));
  c.lessons.forEach((id,i)=>{const e=course.record(id),section=make('section');section.append(make('h2','',(i+1)+'. '+wl(e.title)),make('p','',eventDate(e)),make('p','',wl(c.prompts?.[i]||e.question||words.generic)));if(e.mapPlaces?.length)section.append(make('p','',e.mapPlaces.map(p=>wl(p[1])).join(' · ')));if(p.answers[id])section.append(make('p','',p.answers[id]));else section.append(make('div','answer-space'));section.append(make('small','',t('sources')+': '+[...new Set(e.sources)].join('; ')));sheet.append(section);});
  document.body.append(sheet);window.print();
 }
 const oldLocation=worldLocationHook;worldLocationHook=url=>{oldLocation?.(url);for(const key of ['learn','lesson','step','before'])url.searchParams.delete(key);if(state.open){url.searchParams.set('learn',state.tab);if(state.tab==='lesson'){const c=lesson();url.searchParams.set('lesson',c.id);url.searchParams.set('step',progress(c).step);}}if(state.comparing)url.searchParams.set('before',state.before);};
 function onView(){clearTimeout(eventsTimer);eventsTimer=setTimeout(renderVisibleList,140);if(state.comparing){clearTimeout(viewTimer);viewTimer=setTimeout(()=>{const key=viewKey(view());if(key!==lastView){lastView=key;syncFrame();}},35);}}
 new MutationObserver(onView).observe(viewport,{attributes:true,attributeFilter:['transform']});new ResizeObserver(onView).observe(svg);
 document.addEventListener('kyrgyz-context-change',renderVisibleList);
 new MutationObserver(()=>{clearTimeout(yearTimer);yearTimer=setTimeout(()=>{state.detail=null;state.limit=16;if(state.comparing&&year<=state.before){if(year===-350000)stopComparison();else{state.before=C.previousYear(year);frameYear=null;}}if(state.open&&document.activeElement?.tagName!=='TEXTAREA')render();if(state.comparing){lastSnapshotYear=year;syncFrame();updateComparison();}},90);}).observe($('timelineYear'),{childList:true,subtree:true,characterData:true});
 new MutationObserver(()=>{if(document.body.classList.contains('future-mode')){stopComparison();panel.hidden=true;}else panel.hidden=!state.open;}).observe(document.body,{attributes:true,attributeFilter:['class']});
 localeSelect.addEventListener('change',()=>{render();syncFrame(true);if(frame)frame.title=t('before');updateComparison();});
 render();if(state.open){switchPanel('compare');if(state.tab==='lesson'&&stateParams.has('lesson'))goStep(!stateParams.has('view'));}if(stateParams.has('before')&&C.validYear(state.before)&&state.before<year)startComparison();
})();
