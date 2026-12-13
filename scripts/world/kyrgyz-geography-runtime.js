// Geography follows the common year and camera, without entering a separate mode.
(()=>{
 const history=createKyrgyzStudy(KYRGYZ_STUDY),node=(tag,cls,text)=>we(tag,cls,text);
 const layer=document.createElementNS(svg.namespaceURI,'g');layer.id='kyrgyzLocalMap';viewport.insertBefore(layer,$('kyrgyzStudyMap'));
 const contextLayer=document.createElementNS(svg.namespaceURI,'g');contextLayer.id='kyrgyzConcurrentMap';contextLayer.setAttribute('pointer-events','none');viewport.append(contextLayer);
 let contextSignature='',contextHost=null,contextSelected='',contextRows=[],contextRegion='all',contextLimit=4;
 const localEventIds=KYRGYZ_STUDY.lessons.map(e=>e.eventId).filter(Boolean);
 const panel=node('section','kyrgyz-local');panel.id='kyrgyzLocalHistory';panel.hidden=true;panel.dataset.localeOwned='true';$('panel-events').prepend(panel);
 const labels={local:['На этом участке карты','In this part of the map','Картанын бул бөлүгүндө'],same:['Мир в это время','Elsewhere at the same time','Ошол учурдагы дүйнө'],world:['Обзор мира','World overview','Дүйнөгө сереп'],places:['Места и события','Places and events','Жерлер жана окуялар'],regional:['Район события','Event region','Окуянын аймагы']};
 const t=k=>wl(labels[k]);
 let frame=0,timer=0,lastSignature='',lastGroups=[],lastYear=null;
 const open=id=>document.dispatchEvent(new CustomEvent('kyrgyz-open-episode',{detail:{id}}));
 const button=(text,fn)=>{const b=node('button','',text);b.type='button';b.onclick=fn;return b;};
 function date(e){return createKyrgyzStudy.eventDate(e,language)||(e.approx?wl(['Около ','Around ','Болжол менен ']):'')+(e.from===e.to?ancientCalendar.format(e.year,language):ancientCalendar.format(e.from,language)+' — '+ancientCalendar.format(e.to,language));}
 function groups(){if(lastYear!==year){lastYear=year;lastGroups=history.placesAt(year);}return lastGroups;}
 function visibleGroups(){const m=worldLabelMetrics();if(!document.body.classList.contains('kyrgyz-study-mode')||layerState.places===false||mapState.scale<3||document.body.classList.contains('future-mode'))return [];
  const selected=new Set($('panel-compare').hidden?[]:[...$('kyrgyzStudyMap').querySelectorAll('[data-study-pin]')].map(p=>p.dataset.px+','+p.dataset.py));
  return groups().filter(g=>{const point=project(g.coord);if(selected.has(point.join(',')))return false;const [x,y]=m.point(...point);return x>12&&y>12&&x<m.width-12&&y<m.height-12;});
 }
 function draw(){
  frame=0;const m=worldLabelMetrics(),visible=visibleGroups(),signature=year+'|'+language+'|'+visible.map(g=>g.coord.join(',')).join(';');
  for(const pin of contextLayer.children)pin.firstElementChild.setAttribute('transform','scale('+1/m.scale+')');
  // Keep the existing Silk Road caption legible when zooming to local history.
  for(const label of $('tradeLayer')?.querySelectorAll('text')||[])label.style.fontSize=(12/m.scale)+'px';
  if(signature!==lastSignature){
   lastSignature=signature;layer.replaceChildren();
   for(const g of visible){
    const [x,y]=project(g.coord),pin=document.createElementNS(svg.namespaceURI,'g'),inner=document.createElementNS(svg.namespaceURI,'g');pin.classList.add('kyrgyz-local-pin');pin.setAttribute('transform','translate('+x+' '+y+')');pin.dataset.px=x;pin.dataset.py=y;pin.dataset.localEpisodes=g.lessons.map(e=>e.id).join(' ');pin.setAttribute('role','button');pin.setAttribute('tabindex','0');
    const first=g.lessons[0],symbol=createKyrgyzStudy.markerStyle(first),name=wl(g.label),title=document.createElementNS(svg.namespaceURI,'title');title.textContent=name+' · '+wl(symbol.label)+' · '+g.lessons.map(e=>date(e)+': '+wl(e.title)).join('; ');pin.setAttribute('aria-label',title.textContent);pin.dataset.eventSymbol=symbol.type;
    const badge=document.createElementNS(svg.namespaceURI,'rect');for(const[k,v]of Object.entries({x:-11,y:-11,width:22,height:22,rx:5,class:'kyrgyz-marker-badge'}))badge.setAttribute(k,v);
    const label=document.createElementNS(svg.namespaceURI,'text');label.classList.add('kyrgyz-local-place-name');label.textContent=name.split(' · ')[0];label.setAttribute('x','15');label.setAttribute('y','4');
    const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',symbol.path);path.setAttribute('class','kyrgyz-event-icon');inner.append(badge,path,label);
    pin.append(inner,title);pin.onpointerdown=e=>e.stopPropagation();pin.onclick=()=>open(first.id);pin.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();open(first.id);}};layer.append(pin);
   }
  }
  // At world scale or outside Kyrgyz historical places there are no local labels.
  // Avoid forcing layout for every SVG label on each camera-animation frame.
  if(!layer.children.length)return;
  const base=svg.getBoundingClientRect(),occupied=[];
  for(const text of viewport.querySelectorAll('text')){if(layer.contains(text))continue;const r=text.getBoundingClientRect();if(r.width&&r.height&&r.right>base.left&&r.left<base.right&&r.bottom>base.top&&r.top<base.bottom)occupied.push([r.left-base.left,r.top-base.top,r.right-base.left,r.bottom-base.top]);}
  for(const pin of layer.children){
   pin.firstElementChild.setAttribute('transform','scale('+1/m.scale+')');const label=pin.querySelector('text'),[x,y]=m.point(+pin.dataset.px,+pin.dataset.py),w=worldLabelWidth(label.textContent,11)+10;label.style.display='none';
   if(mapState.scale<6)continue;
   const offset=pin.dataset.eventSymbol?15:9;
   for(const [dx,dy,anchor]of [[offset,4,'start'],[offset,-14,'start'],[-offset,4,'end'],[offset,24,'start'],[-offset,-14,'end']]){const left=x+dx-(anchor==='end'?w:0),rect=[left,y+dy-11,left+w,y+dy+4];if(rect[0]<6||rect[2]>m.width-6||rect[1]<6||rect[3]>m.height-6||occupied.some(a=>rect[0]<a[2]+3&&rect[2]>a[0]-3&&rect[1]<a[3]+2&&rect[3]>a[1]-2))continue;label.setAttribute('x',dx);label.setAttribute('y',dy);label.setAttribute('text-anchor',anchor);label.style.display='';occupied.push(rect);break;}
  }
 }
 function concurrent(){
  const host=$('kyrgyzConcurrent');if(!host||!document.body.classList.contains('kyrgyz-study-mode')||document.body.classList.contains('future-mode')){contextLayer.replaceChildren();contextHost=null;return;}
  const signature=year+'|'+language+'|'+contextRegion;
  if(signature===contextSignature&&host===contextHost)return;
  contextSignature=signature;contextHost=host;contextSelected='';contextLayer.replaceChildren();
  contextLimit=4;
  contextRows=createKyrgyzStudy.contextCandidates(WORLD_HISTORY,ANCIENT_PREVIEW,year,{region:contextRegion,localEventIds});
  host.replaceChildren(node('h4','',t('same')),node('p','kyrgyz-local-date',ancientCalendar.format(year,language)));
  const filter=node('select','kyrgyz-context-region');filter.setAttribute('aria-label',wl(['Регион для сравнения','Comparison region','Салыштыруу аймагы']));
  for(const r of [{id:'all',name:['Весь мир','All regions','Бүт дүйнө']},...WORLD_HISTORY.regions]){const option=node('option','',wl(r.name));option.value=r.id;option.selected=r.id===contextRegion;filter.append(option);}
  filter.onchange=()=>{contextRegion=filter.value;contextSignature='';concurrent();host.querySelector('select').focus({preventScroll:true});};host.append(filter);
  const list=node('div','kyrgyz-context-list'),detail=node('div','kyrgyz-context-detail');detail.hidden=true;detail.id='kyrgyzContextDetail';
  const contextTitle=e=>e.placeTitle&&!wl(e.title).toLocaleLowerCase().includes(wl(e.placeTitle).toLocaleLowerCase())?wl(e.placeTitle)+' · '+wl(e.title):wl(e.title);
  const contextDate=e=>e.periodLabel?wl(e.periodLabel):(e.contextType==='event'&&createKyrgyzStudy.fullDate(e.date,language))||((e.approx?wl(['Около ','Around ','Болжол менен ']):'')+(e.contextType==='event'?ancientCalendar.format(e.year,language):e.from===e.contextTo?ancientCalendar.format(e.from,language):ancientCalendar.format(e.from,language)+' — '+ancientCalendar.format(e.contextTo,language)));
  const show=e=>{
   stopPlay();contextSelected=e.id;contextLayer.replaceChildren();detail.hidden=false;
   const heading=node('h5','',contextTitle(e));heading.tabIndex=-1;detail.replaceChildren(heading,node('p','kyrgyz-local-date',contextDate(e)),node('p','',wl(e.text)));
   const sources=node('details','kyrgyz-study-sources'),books=node('ol','');sources.append(node('summary','',wl(['Источники','Sources','Булактар'])));for(const s of e.sources)books.append(node('li','',s));sources.append(books);detail.append(sources);
   for(const b of list.children)b.setAttribute('aria-pressed',String(b.dataset.contextEvent===contextSelected));
   const ns=svg.namespaceURI,[x,y]=project(e.coord),pin=document.createElementNS(ns,'g'),inner=document.createElementNS(ns,'g'),ring=document.createElementNS(ns,'circle'),title=document.createElementNS(ns,'title');
   pin.setAttribute('transform','translate('+x+' '+y+')');inner.setAttribute('transform','scale('+1/worldLabelMetrics().scale+')');ring.setAttribute('r','13');ring.setAttribute('class','kyrgyz-context-ring');title.textContent=wl(e.title);inner.append(ring);pin.append(inner,title);contextLayer.append(pin);
   focusLonLat(...e.coord,5);queueLocationSave();detail.style.scrollMarginTop=($('kyrgyzStudy').querySelector('.kyrgyz-study-header').getBoundingClientRect().height+12)+'px';detail.scrollIntoView({block:'start'});heading.focus({preventScroll:true});
  };
  const count=node('p','kyrgyz-context-count');count.setAttribute('role','status');
  const more=button(wl(['Ещё события и периоды','More events and periods','Дагы окуялар жана мезгилдер']),()=>{contextLimit+=4;renderChoices();});more.className='kyrgyz-context-more';
  function renderChoices(){
   list.replaceChildren();
   for(const e of contextRows.slice(0,contextLimit)){const b=button(contextTitle(e),()=>show(e));b.dataset.contextEvent=e.id;b.setAttribute('aria-pressed',String(e.id===contextSelected));b.setAttribute('aria-controls',detail.id);const region=WORLD_HISTORY.regions.find(r=>r.id===e.region);b.append(node('small','',(region?wl(region.name)+' · ':'')+wl(e.contextType==='event'?['Событие','Event','Окуя']:['Период','Period','Мезгил'])+' · '+contextDate(e)));list.append(b);}
   count.textContent=Math.min(contextLimit,contextRows.length)+' / '+contextRows.length;more.hidden=contextRows.length<=4;more.disabled=contextLimit>=contextRows.length;
  }
  renderChoices();
  if(!contextRows.length)host.append(node('p','',wl(['Для этого года в подборке нет других записей.','There are no other records for this year in this selection.','Бул жыл үчүн тандоодо башка маалымат жок.'])));
  host.append(count,list,more,detail);
  const clearSelection=()=>{contextLayer.replaceChildren();contextSelected='';detail.hidden=true;for(const b of list.children)b.setAttribute('aria-pressed','false');};
  const actions=node('div','kyrgyz-context-actions');actions.append(button(t('world'),()=>{stopPlay();clearSelection();animateCamera({scale:1,tx:0,ty:0});queueLocationSave();}));
  if($('kyrgyzStudyMap').children.length)actions.append(button(wl(['К местам эпизода','Back to episode places','Окуянын жерлерине кайтуу']),()=>{clearSelection();document.dispatchEvent(new Event('kyrgyz-return-to-episode'));}));host.append(actions);
 }
 function render(){
  const visible=visibleGroups(),ids=new Set(visible.flatMap(g=>g.lessons.map(e=>e.id))),items=history.at(year).filter(e=>ids.has(e.id));
  panel.hidden=!items.length;panel.replaceChildren();
  if(items.length){panel.append(node('h3','',t('local')),node('p','kyrgyz-local-date',ancientCalendar.format(year,language)));const list=node('div','kyrgyz-local-list');for(const e of items){const b=button(wl(e.title),()=>open(e.id)),symbol=createKyrgyzStudy.eventStyle(e.eventSymbol);b.dataset.localEpisode=e.id;b.append(node('small','',(symbol?wl(symbol.label)+' · ':'')+date(e)));list.append(b);}panel.append(list);}
  concurrent();queueLocationSave();
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(draw);clearTimeout(timer);timer=setTimeout(render,120);}
 new MutationObserver(schedule).observe(viewport,{attributes:true,attributeFilter:['transform']});
 new MutationObserver(()=>{lastYear=null;lastSignature='';schedule();}).observe($('timelineYear'),{childList:true,subtree:true,characterData:true});
 new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:['class']});
 new MutationObserver(schedule).observe(placeLayer,{attributes:true,attributeFilter:['class']});
 new ResizeObserver(schedule).observe(svg);localeSelect.addEventListener('change',()=>{lastSignature='';schedule();});
 document.addEventListener('kyrgyz-context-change',schedule);schedule();
})();
