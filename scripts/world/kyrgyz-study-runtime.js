// A reading course on the common atlas timeline. It never replaces political
// geometries: regional symbols and schematic journeys belong to the selection.
(()=>{
 const course=createKyrgyzStudy(KYRGYZ_STUDY),state={open:false,chapter:'all',selected:'',query:'',expanded:false};
 function setTheme(active){
  state.open=active;showKyrgyzContext=active;
  document.body.classList.toggle('kyrgyz-study-mode',active);
  $('kyrgyzHistoryBtn').setAttribute('aria-pressed',String(active));
  $('kyrgyzHistoryBtn').setAttribute('aria-controls','kyrgyzStudy');
  if(!active)$('kyrgyzParallel').dataset.studyTitle='';
 }
 const labels={title:['История кыргызов','Kyrgyz history','Кыргыз тарыхы'],chapter:['Тема','Topic','Тема'],search:['Найти событие, племя или место','Find an event, tribe or place','Окуяны, урууну же жерди издөө'],close:['Вернуться к миру','Return to world history','Дүйнө тарыхына кайтуу'],contents:['Эпизоды темы','Episodes in this topic','Темадагы окуялар'],previous:['← Назад','← Previous','← Мурунку'],next:['Далее →','Next →','Кийинки →'],sources:['Источники','Sources','Булактар'],places:['Места на карте','Places on the map','Картадагы жерлер'],question:['Вопрос для обсуждения','Question to discuss','Талкуулоо үчүн суроо'],answer:['Показать ответ','Show answer','Жообун көрсөтүү'],empty:['Ничего не найдено. Измените поиск или выберите другую тему.','No matches. Change the search or choose another topic.','Эч нерсе табылган жок. Издөөнү өзгөртүңүз же башка теманы тандаңыз.'],different:['Выбран другой год. Откройте эпизод из списка, чтобы показать его места.','The year has changed. Choose an episode to show its places.','Башка жыл тандалды. Жерлерин көрүү үчүн тизмеден окуяны ачыңыз.'],fit:['Показать все места','Show all places','Бардык жерлерди көрсөтүү'],region:['Отметки · районы и места','Markers · regions and places','Белгилер · аймактар жана жерлер'],migration:['Пунктир · направление переселения','Dashes · direction of relocation','Үзүк сызык · көчүү багыты'],war:['Красный пунктир · направление похода','Red dashes · campaign direction','Кызыл үзүк сызык · жортуул багыты'],road:['Пунктир · дорога и связи','Dashes · roads and connections','Үзүк сызык · жолдор жана байланыштар'],flight:['Дуга · переселение самолётами','Arc · relocation by air','Жаа · учак менен көчүү'],noPlace:['Точное место не установлено источником.','The source does not establish an exact location.','Булакта так жер көрсөтүлгөн эмес.']};
 const kinds={war:['Сражения и походы','Battles and campaigns','Салгылаштар жана жортуулдар'],migration:['Переселение','Relocation','Көчүү'],diplomacy:['Дипломатия','Diplomacy','Дипломатия'],economy:['Хозяйство и связи','Livelihoods and connections','Чарба жана байланыштар'],culture:['Общество и культура','Society and culture','Коом жана маданият'],politics:['Политическая история','Political history','Саясий тарых']};
 const t=k=>wl(labels[k]),make=(tag,cls,text)=>we(tag,cls,text),button=(text,fn,cls='')=>{const b=make('button',cls,text);b.type='button';b.onclick=fn;return b;};
 const panel=make('section','kyrgyz-study');panel.id='kyrgyzStudy';panel.hidden=true;panel.dataset.localeOwned='true';$('panel-compare').prepend(panel);
 const map=document.createElementNS(svg.namespaceURI,'g');map.id='kyrgyzStudyMap';map.dataset.localeOwned='true';viewport.append(map);
 const key=make('div','kyrgyz-study-key');key.id='kyrgyzStudyKey';key.dataset.localeOwned='true';key.hidden=true;$('mapCard').append(key);
 // Stack the keys above the measured layers menu, including wrapped translations.
 const mapCard=$('mapCard'),scope=$('kyrgyzScope'),layers=mapCard.querySelector('.map-legend'),paleo=$('paleoMapKey');
 const stackKeys=()=>{
  const base=mapCard.getBoundingClientRect();let bottom=12;
  for(const item of [paleo,layers]){const r=item?.getBoundingClientRect();if(r?.height)bottom=Math.max(bottom,base.bottom-r.top+8);}
  mapCard.style.setProperty('--kyrgyz-scope-bottom',bottom+'px');
  const r=scope?.getBoundingClientRect();if(r?.height)bottom=Math.max(bottom,base.bottom-r.top+8);
  mapCard.style.setProperty('--kyrgyz-study-key-bottom',bottom+'px');
 };
 const keyResize=new ResizeObserver(stackKeys);for(const item of [mapCard,paleo,layers,scope])if(item)keyResize.observe(item);stackKeys();
 const date=e=>createKyrgyzStudy.eventDate(e,language)||(e.approx?wl(['Около ','Around ','Болжол менен ']):'')+(e.from===e.to?ancientCalendar.format(e.year,language):ancientCalendar.format(e.from,language)+' — '+ancientCalendar.format(e.to,language));
 const current=()=>state.open&&course.activeAt(state.selected,year)?course.record(state.selected):null;
 let resizing=0,renderedYear=null,pendingFocus=null;
 function scheduleLabels(){if(!resizing)resizing=requestAnimationFrame(()=>{resizing=0;layoutLabels();});}
 function layoutLabels(){
  if(!map.children.length)return;
  const m=worldLabelMetrics(),occupied=[],base=svg.getBoundingClientRect();
  // Reserve every place badge before placing text, including later route stops.
  for(const pin of map.querySelectorAll('[data-study-pin]')){const [x,y]=m.point(+pin.dataset.px,+pin.dataset.py);occupied.push([x-11,y-11,x+11,y+11]);}
  for(const text of viewport.querySelectorAll('text')){if(map.contains(text)||text.closest('#kyrgyzLocalMap'))continue;const r=text.getBoundingClientRect();if(r.width&&r.height&&r.right>base.left&&r.left<base.right&&r.bottom>base.top&&r.top<base.bottom)occupied.push([r.left-base.left,r.top-base.top,r.right-base.left,r.bottom-base.top]);}
  for(const g of map.querySelectorAll('[data-study-pin]')){
   const inner=g.firstElementChild,label=g.querySelector('.kyrgyz-study-place-name');inner.setAttribute('transform','scale('+1/m.scale+')');label.textContent=m.width<600?g.dataset.placeName.split(' · ')[0]:g.dataset.placeName;
   const [x,y]=m.point(+g.dataset.px,+g.dataset.py),w=worldLabelWidth(label.textContent,11)+6;label.style.display='none';
   for(const [dx,dy,anchor] of [[15,4,'start'],[15,-20,'start'],[-15,4,'end'],[-15,-20,'end'],[15,30,'start'],[-15,30,'end']]){
    const l=x+dx-(anchor==='end'?w:0),r=[l,y+dy-12,l+w,y+dy+4];
    if(r[0]<4||r[2]>m.width-4||r[1]<4||r[3]>m.height-4||occupied.some(a=>r[0]<a[2]+4&&r[2]>a[0]-4&&r[1]<a[3]+3&&r[3]>a[1]-3))continue;
    label.setAttribute('x',dx);label.setAttribute('y',dy);label.setAttribute('text-anchor',anchor);label.style.display='';occupied.push(r);break;
   }
  }
 }
 function focus(e){
  const points=[...(e.routes||[e.route]).filter(r=>r?.length>1).flat(),...e.mapPlaces.map(p=>p[0])];
  if(!points.length){focusLonLat(86,46,2.7);return;}
  const pts=points.map(project),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
  const minimumSpan=e.borderComparison ? .08 : 14;
  const s=Math.min(e.mapScale||15,SVG_W*.65/Math.max(minimumSpan,Math.max(...xs)-Math.min(...xs)),SVG_H*.55/Math.max(minimumSpan,Math.max(...ys)-Math.min(...ys)));
  animateCamera({scale:s,tx:SVG_W/2-cx*s,ty:SVG_H/2-cy*s});
 }
 function focusPlace(index){const e=current(),p=e?.mapPlaces[index];if(!p)return;focusLonLat(...p[0],Math.max(mapState.scale,24));panel.querySelectorAll('[data-study-place]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.studyPlace===index)));queueLocationSave();}
 function draw(){
  map.replaceChildren();const e=current(),visible=e&&!$('panel-compare').hidden&&!document.body.classList.contains('future-mode');key.hidden=!visible;
  if(!visible)return;
  const sn=(tag,attrs={})=>{const n=document.createElementNS(svg.namespaceURI,tag);for(const [k,v]of Object.entries(attrs))n.setAttribute(k,v);return n;};
  const symbol=createKyrgyzStudy.markerStyle(e),color=symbol.color;map.style.setProperty('--study-color',color);
  const symbolKey=make('span','kyrgyz-symbol-key',wl(symbol.label)+' · '+date(e)),keyIcon=sn('svg',{viewBox:'-12 -12 24 24','aria-hidden':'true',width:24,height:24});keyIcon.append(sn('rect',{x:-11,y:-11,width:22,height:22,rx:5,class:'kyrgyz-marker-badge'}),sn('path',{d:symbol.path,class:'kyrgyz-event-icon'}));symbolKey.prepend(keyIcon);key.replaceChildren(symbolKey);
  if(e.borderComparison)key.append(make('span','',wl(['Зелёный · Кыргызстан; песочный · Узбекистан','Green · Kyrgyzstan; sand · Uzbekistan','Жашыл · Кыргызстан; кум түстүү · Өзбекстан'])));
  const routes=course.routesAt(e,year);
  for(const outline of e.borderOutlines||[]){
   const d=outline.polygons.map(r=>r.map((p,i)=>(i?'L':'M')+project(p).join(' ')).join(' ')+'Z').join(' ');
   const path=sn('path',{d,fill:'none',stroke:'#5d3a12','stroke-width':2,'vector-effect':'non-scaling-stroke','pointer-events':'none'}),title=sn('title');title.textContent=wl(outline.title);path.append(title);map.append(path);
  }
  if(routes.length){
   const defs=sn('defs'),arrow=sn('marker',{id:'kyrgyzStudyArrow',viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:5,markerHeight:5,orient:'auto'});arrow.append(sn('path',{d:'M0 0L10 5L0 10Z',fill:color}));defs.append(arrow);map.append(defs);
   const routeLabel=t(e.transport==='flight'?'flight':e.kind==='war'?'war':e.kind==='migration'?'migration':'road');
   for(const route of routes){
   const pts=route.map(project);let d=pts.map((p,i)=>(i?'L':'M')+p.join(' ')).join(' ');
   if(e.transport==='flight'){const [a,b]=[pts[0],pts.at(-1)];d='M'+a.join(' ')+' Q'+[(a[0]+b[0])/2,Math.min(a[1],b[1])-Math.abs(a[0]-b[0])*.18].join(' ')+' '+b.join(' ');}
   const path=sn('path',{d,class:'kyrgyz-study-route','marker-end':'url(#kyrgyzStudyArrow)'}),title=sn('title');title.textContent=routeLabel;path.append(title);map.append(path);
   }
   key.append(make('span','',routeLabel));
  }
  e.mapPlaces.forEach(([coord,name],i)=>{
   const [x,y]=project(coord),g=sn('g',{class:'kyrgyz-study-pin',transform:'translate('+x+' '+y+')','data-study-pin':i,'data-px':x,'data-py':y,role:'button',tabindex:0,'aria-label':(i+1)+'. '+wl(name)}),inner=sn('g'),title=sn('title');
   g.dataset.placeName=wl(name);if(e.regional)inner.append(sn('circle',{r:20,class:'kyrgyz-study-region'}));
   const badge=sn('rect',{x:-11,y:-11,width:22,height:22,rx:5,class:'kyrgyz-marker-badge'}),label=sn('text',{class:'kyrgyz-study-place-name'});label.textContent=wl(name);title.textContent=wl(name)+' · '+wl(symbol.label)+' · '+date(e);inner.append(badge,sn('path',{d:symbol.path,class:'kyrgyz-event-icon'}),label);g.setAttribute('aria-label',title.textContent);g.dataset.eventSymbol=symbol.type;g.append(inner,title);
   g.addEventListener('pointerdown',ev=>ev.stopPropagation());g.onclick=()=>focusPlace(i);g.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();ev.stopPropagation();focusPlace(i);}};map.append(g);
  });
  if(!e.mapPlaces.length)key.replaceChildren(make('span','',t('noPlace')));layoutLabels();
 }
 function choose(id,move=true,keepYear=false){
  const e=course.record(id);if(!e)return;
  stopPlay();state.selected=id;setTheme(true);state.expanded=false;panel.hidden=false;
  worldState.event='';worldState.area='';worldState.selected='';
  if($('modal').classList.contains('show'))$('modalClose').click();
  pendingFocus=move?id:null;
  switchPanel('compare');renderYear(keepYear&&course.activeAt(id,year)?year:e.year);render();draw();if(move&&course.activeAt(id,year)&&window.CHRONOGRAPH_LOADER?.pendingYear==null){focus(e);pendingFocus=null;}queueLocationSave();
  $('panel-compare').scrollTop=matchMedia('(max-width:700px)').matches?Math.max(0,panel.querySelector('.kyrgyz-study-article').offsetTop-panel.offsetTop):0;panel.querySelector('.kyrgyz-study-article h3')?.focus({preventScroll:true});
 }
 function close(){stopPlay();setTheme(false);state.selected='';pendingFocus=null;panel.hidden=true;map.replaceChildren();key.hidden=true;if(ChronographKyrgyzTheme.detailEvent(worldHistory.record(worldState.event)))worldState.event='';if(typeof clearEventAccent==='function')clearEventAccent();renderYear(year);queueLocationSave();$('kyrgyzHistoryBtn').focus({preventScroll:true});document.dispatchEvent(new Event('kyrgyz-context-change'));}
 function render(){
  if(!state.open)return;renderedYear=year;panel.replaceChildren();
  const header=make('header','kyrgyz-study-header'),top=make('div','kyrgyz-study-top');top.append(make('h2','',t('title')),button('×',close,'kyrgyz-study-close'));top.lastChild.setAttribute('aria-label',t('close'));top.lastChild.title=t('close');header.append(top);
  const select=make('select','');select.id='kyrgyzStudyChapter';select.setAttribute('aria-label',t('chapter'));
  for(const c of KYRGYZ_STUDY.chapters){const option=make('option','',wl(c.title)+' · '+c.lessons.length);option.value=c.id;option.selected=c.id===state.chapter;select.append(option);}
  select.onchange=()=>{state.chapter=select.value;state.query='';state.expanded=false;const first=course.list(state.chapter)[0];if(first)choose(first.id);else render();};header.append(select);
  const chapter=course.chapter(state.chapter);
  const list=course.list(state.chapter,state.query),idx=list.findIndex(e=>e.id===state.selected),e=current();
  const line=$('kyrgyzParallel');line.dataset.studyTitle=e?wl(e.title):'';
  document.dispatchEvent(new Event('kyrgyz-caption-change'));
  const nav=make('nav','kyrgyz-study-nav');nav.setAttribute('aria-label',t('contents'));
  for(const [text,delta]of [[t('previous'),-1],[t('next'),1]]){const dest=course.neighbour(state.chapter,state.selected,delta,state.query),b=button(text,()=>{const target=course.neighbour(state.chapter,state.selected,delta,state.query);if(target)choose(target.id);});b.disabled=!dest;nav.append(b);}
  const progress=make('span','',idx>=0?(idx+1)+' / '+list.length:'— / '+list.length);progress.setAttribute('role','status');nav.insertBefore(progress,nav.lastChild);header.append(nav);panel.append(header);
  if(e?.borderComparison){const comparison=make('div','kyrgyz-border-comparison');for(const row of e.borderComparison){const b=button(wl(row.label),()=>choose(row.id,false));b.dataset.borderComparison=row.id;b.setAttribute('aria-pressed',String(row.id===e.id));comparison.append(b);}header.append(comparison);}
  const contents=make('details','kyrgyz-study-contents');contents.open=state.expanded;contents.append(make('summary','',t('contents')+' · '+list.length),make('p','kyrgyz-study-intro',wl(chapter.intro)));contents.ontoggle=()=>{if(contents.isConnected)state.expanded=contents.open;};
  const input=make('input','');input.type='search';input.id='kyrgyzStudySearch';input.placeholder=t('search');input.setAttribute('aria-label',t('search'));input.value=state.query;
  const items=make('ol','');function fill(){items.replaceChildren();const matches=course.list(state.chapter,state.query);for(const item of matches){const li=make('li',''),b=button('',()=>choose(item.id));b.dataset.studyEpisode=item.id;b.setAttribute('aria-current',String(item.id===state.selected));b.append(make('span','',wl(item.title)),make('small','',date(item)));li.append(b);items.append(li);}if(!matches.length)items.append(make('li','kyrgyz-study-empty',t('empty')));contents.querySelector('summary').textContent=t('contents')+' · '+matches.length;const pos=matches.findIndex(x=>x.id===state.selected);progress.textContent=(pos>=0?pos+1:'—')+' / '+matches.length;nav.firstChild.disabled=!course.neighbour(state.chapter,state.selected,-1,state.query);nav.lastChild.disabled=!course.neighbour(state.chapter,state.selected,1,state.query);}
  input.oninput=()=>{state.query=input.value;fill();};contents.append(input,items);fill();panel.append(contents);
  const article=make('article','kyrgyz-study-article');article.setAttribute('aria-live','polite');
  if(chapter.guided){const guide=make('section','kyrgyz-guided-intro');guide.append(make('small','',wl(['Учебный маршрут · около ','Learning route · about ','Окуу багыты · болжол менен '])+chapter.minutes+wl([' минут',' minutes',' мүнөт'])));panel.append(guide);}
  if(e){article.append(make('div','kyrgyz-study-meta',wl(createKyrgyzStudy.eventStyle(e.eventSymbol)?.label||kinds[e.kind]||kinds.culture)+' · '+date(e)));const title=make('h3','',wl(e.title));title.tabIndex=-1;article.append(title,make('p','',wl(e.text)));
   const prompt=chapter.prompts?.[chapter.lessons.indexOf(e.id)];if(prompt){const task=make('section','kyrgyz-guided-task');task.append(make('h4','',wl(['Исследуйте карту','Explore the map','Картаны изилдеңиз'])),make('p','',wl(prompt)));article.append(task);}
   if(e.geographyNote)article.append(make('p','kyrgyz-study-geography',wl(e.geographyNote)));
   if(e.relatedLessons?.length){const related=make('section','kyrgyz-study-places');related.append(make('h4','',wl(['Связанное переселение','Related relocation','Байланышкан көчүрүү'])));for(const id of e.relatedLessons){const target=course.record(id);if(!target)continue;const b=button(wl(target.title)+' · '+date(target)+' →',()=>{state.chapter='all';state.query='';choose(id);});b.dataset.relatedEpisode=id;related.append(b);}article.append(related);}
   const concurrent=make('section','kyrgyz-concurrent');concurrent.id='kyrgyzConcurrent';article.append(concurrent);
   const places=make('div','kyrgyz-study-places');places.append(make('h4','',t('places')));
   e.mapPlaces.forEach((p,i)=>{const b=button((i+1)+'. '+wl(p[1]),()=>focusPlace(i));b.dataset.studyPlace=i;b.setAttribute('aria-pressed','false');places.append(b);});
   if(!e.mapPlaces.length)places.append(make('p','',t('noPlace')));else places.append(button(t('fit'),()=>focus(e),'kyrgyz-study-fit'));article.append(places);
   const sources=make('details','kyrgyz-study-sources'),bibliography=make('ol','');sources.append(make('summary','',t('sources')));for(const s of new Set(e.sources))bibliography.append(make('li','',s));sources.append(bibliography);article.append(sources);
   if(e.question&&e.answer){const exercise=make('section','kyrgyz-study-question');exercise.dataset.episodeQuestion=e.id;exercise.append(make('h4','',t('question')),make('p','',wl(e.question)));const answer=make('details','');answer.append(make('summary','',t('answer')),make('p','',wl(e.answer)));exercise.append(answer);article.append(exercise);}
  }else article.append(make('h3','',wl(['Кыргызстан в выбранном году','Kyrgyzstan in the selected year','Тандалган жылдагы Кыргызстан'])));panel.append(article);
  const active=course.at(year).filter(x=>x.id!==state.selected&&x.mapPlaces.some(p=>p[0][0]>=69&&p[0][0]<=81&&p[0][1]>=39&&p[0][1]<=44));
  if(active.length){const nearby=make('section','kyrgyz-local');nearby.id='kyrgyzSameYear';nearby.append(make('h4','',wl(['Другие места и события этого года','Other places and events this year','Ушул жылдагы башка жерлер жана окуялар'])));const entries=make('div','kyrgyz-local-list');for(const item of active){const b=button(wl(item.title),()=>choose(item.id,false,true));b.dataset.sameYearEpisode=item.id;b.append(make('small','',date(item)));entries.append(b);}nearby.append(entries);panel.append(nearby);}
  if(!e){const concurrent=make('section','kyrgyz-concurrent');concurrent.id='kyrgyzConcurrent';article.append(concurrent);}document.dispatchEvent(new Event('kyrgyz-context-change'));
  if(chapter.question){const question=make('section','kyrgyz-study-question');question.append(make('h4','',t('question')),make('p','',wl(chapter.question)));const answer=make('details','');answer.append(make('summary','',t('answer')),make('p','',wl(chapter.answer)));question.append(answer);panel.append(question);}
 }
 function open(){stopPlay();setTheme(true);state.query='';state.selected='';worldState.event='';panel.hidden=false;switchPanel('compare');renderYear(year);render();draw();focusLonLat(75.2,41.65,24);queueLocationSave();}
 document.addEventListener('kyrgyz-open-episode',ev=>{const e=course.record(ev.detail?.id);if(e&&(ev.detail?.navigate===true||course.activeAt(e.id,year))){if(!course.list(state.chapter).some(item=>item.id===e.id))state.chapter='all';state.query='';choose(e.id,ev.detail?.focus===true,ev.detail?.navigate!==true);}});
 document.addEventListener('kyrgyz-return-to-episode',()=>{const e=current();if(e){focus(e);queueLocationSave();}});
 $('kyrgyzParallel').onclick=open;
 // Capture the single toggle before the older regional-button listener.
 $('kyrgyzHistoryBtn').addEventListener('click',event=>{event.preventDefault();event.stopImmediatePropagation();if(state.open)close();else open();},true);
 document.addEventListener('kyrgyz-open-theme',()=>{if(!state.open)open();});
 document.addEventListener('kyrgyz-close-theme',()=>{if(state.open)close();});
 for(const id of ['worldExploreBtn','compareBtn','atlasBtn','futureBtn'])$(id)?.addEventListener('click',()=>{if(state.open)close();},true);
 new MutationObserver(()=>{if(state.open&&renderedYear!==year){if(!course.activeAt(state.selected,year))state.selected='';render();draw();if(pendingFocus===state.selected){const e=current();if(e)focus(e);}pendingFocus=null;queueLocationSave();}}).observe($('timelineYear'),{childList:true,characterData:true,subtree:true});
 new MutationObserver(draw).observe($('panel-compare'),{attributes:true,attributeFilter:['hidden']});
 new MutationObserver(scheduleLabels).observe(viewport,{attributes:true,attributeFilter:['transform']});new ResizeObserver(scheduleLabels).observe(svg);
 localeSelect.addEventListener('change',()=>{if(state.open){render();draw();}});
 const baseLocation=worldLocationHook;worldLocationHook=url=>{baseLocation?.(url);for(const [k,v]of [['kstudy',state.open?state.chapter:''],['kepisode',state.open?state.selected:'']]){if(v)url.searchParams.set(k,v);else url.searchParams.delete(k);}};
 const requested=stateParams.get('kstudy'),episode=stateParams.get('kepisode');
 const directWorldEvent=worldHistory.record(stateParams.get('wevent'));
 const restoreWorldEvent=ChronographKyrgyzTheme.detailEvent(directWorldEvent)&&year>=directWorldEvent.from&&year<=directWorldEvent.to;
 const baseTopicRoute=renderRoute;renderRoute=function(e){if(!document.body.classList.contains('kyrgyz-study-mode')&&ChronographKyrgyzTheme.detailEvent('atlas-'+year)){routeLayer.replaceChildren();return;}baseTopicRoute(e);};
 setTheme(false);
 if(!requested&&restoreWorldEvent&&stateParams.get('mode')!=='future')requestAnimationFrame(()=>{setTheme(true);panel.hidden=false;switchPanel('compare');renderYear(year);render();draw();});
 if(requested&&stateParams.get('mode')!=='future'){state.chapter=course.chapter(requested).id;const chosen=course.list(state.chapter).find(e=>e.id===episode);requestAnimationFrame(()=>{if(chosen&&course.activeAt(chosen.id,year))choose(chosen.id,!stateParams.has('view'),true);else{setTheme(true);panel.hidden=false;switchPanel('compare');renderYear(year);render();draw();}});}
})();
