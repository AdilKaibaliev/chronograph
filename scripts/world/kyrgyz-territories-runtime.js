// Uses the atlas year and camera; no independent playback clock or map mode.
(()=>{
 const model=createKyrgyzTerritories(KYRGYZ_TERRITORIES),ns=svg.namespaceURI;
 const sn=(tag,attrs={})=>{const n=document.createElementNS(ns,tag);for(const[k,v]of Object.entries(attrs))n.setAttribute(k,v);return n;},el=(tag,cls,text)=>we(tag,cls,text);
 const layer=sn('g',{id:'kyrgyzTerritoriesMap'});viewport.insertBefore(layer,empireLabelLayer);
 const defs=sn('defs'),pattern=sn('pattern',{id:'kyrgyzTerritoryHatch',width:7,height:7,patternUnits:'userSpaceOnUse',patternTransform:'rotate(30)'}),hatch=sn('path',{d:'M0 0V7',stroke:'#996b22','stroke-width':1,'stroke-opacity':.6});pattern.append(hatch);defs.append(pattern);layer.append(defs);const painted=sn('g'),references=sn('g');layer.append(painted,references);
 const hits=sn('g',{class:'kyrgyz-territory-targets'});layer.append(hits);
 const panel=el('details','kyrgyz-territories-panel');panel.id='kyrgyzTerritories';panel.dataset.localeOwned='true';
 const labels={title:['Территории кыргызов','Kyrgyz territories','Кыргыздардын аймактары'],core:['Владения / государство','Domains / state','Ээликтер / мамлекет'],administrative:['Автономия / союзная республика','Autonomy / union republic','Автономия / союздук республика'],community:['Районы проживания','Settlement regions','Жашаган аймактар'],influence:['Военно-политическое влияние','Military and political influence','Аскердик-саясий таасир'],reference:['Географические свидетельства','Geographic evidence','Географиялык маалыматтар'],sources:['Источники','Sources','Булактар'],previous:['← Предыдущая смена','← Previous change','← Мурунку өзгөрүү'],next:['Следующая смена →','Next change →','Кийинки өзгөрүү →'],approx:['Региональная реконструкция','Regional reconstruction','Аймактык реконструкция'],show:['Показать территорию','Show territory','Аймакты көрсөтүү']};
 const t=k=>wl(labels[k]),button=(text,fn)=>{const b=el('button','',text);b.type='button';b.onclick=fn;return b;};
 const meanings={core:['Территория политической власти в выбранный период.','Territory of political authority in the selected period.','Тандалган мезгилдеги саясий бийликтин аймагы.'],administrative:['Административная единица в составе более крупного государства.','An administrative unit within a larger state.','Ири мамлекеттин курамындагы административдик бирдик.'],community:['Район проживания кыргызских общин; не отдельное государство.','An area of Kyrgyz settlement, not a separate state.','Кыргыз жамааттары жашаган аймак; өзүнчө мамлекет эмес.'],influence:['Область военного или политического влияния; степень контроля менялась.','An area of military or political influence; the degree of control varied.','Аскердик же саясий таасир аймагы; көзөмөлдүн деңгээли өзгөрүп турган.'],reference:['Местность, связанная с письменным или географическим свидетельством.','A place associated with written or geographic evidence.','Жазма же географиялык маалымат менен байланышкан жер.']};
 Object.assign(labels,{now:['События в этом году','Events in this year','Ушул жылдагы окуялар'],earlier:['Ранее здесь','Earlier here','Бул жерде мурда'],later:['Позднее здесь','Later here','Бул жерде кийин'],explore:['Исследуй эту территорию','Explore this territory','Бул аймакты изилде']});
 let signature='',panelSignature='',scheduled=false,previousFrame=null,selected='',tipContext='';
 const safe=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const caption=r=>wl(r.title)+' · '+t(r.kind)+' · '+ancientCalendar.format(year,language);
 function updateSelection(){for(const n of hits.children){const active=n.dataset.kyrgyzTerritoryHit===selected;n.classList.toggle('selected',active);n.setAttribute('aria-pressed',String(active));}}
 const inStudy=()=>document.body.classList.contains('kyrgyz-study-mode')&&!document.body.classList.contains('ancient-mode');
 function choose(id,move=false){const r=model.at(year).rows.find(r=>r.id===id);if(!r)return;stopPlay();hideTooltip();selected=id;panel.open=true;switchPanel(inStudy()?'compare':'events');panelSignature='';renderPanel(model.at(year),true);updateSelection();if(move)focus(r);const card=panel.querySelector('.kyrgyz-territory-card');card?.querySelector('h3')?.focus({preventScroll:true});card?.scrollIntoView({block:'nearest'});queueLocationSave();}
 function bind(n,r){let press=null;
  n.setAttribute('role','button');n.setAttribute('tabindex','0');n.dataset.kyrgyzTerritoryHit=r.id;
  const title=sn('title');n.append(title);
  const hover=e=>{if(e.pointerType==='touch'||e.buttons||press)return;showTooltip(e,'<b>'+safe(wl(r.title))+'</b><small>'+safe(t(r.kind)+' · '+ancientCalendar.format(year,language))+'</small>');};
  n.onpointerenter=hover;n.onpointerleave=hideTooltip;n.onblur=hideTooltip;
  n.onpointerdown=e=>{if(e.button!==0||e.isPrimary===false)return;e.preventDefault();e.stopPropagation();hideTooltip();press={id:e.pointerId,x:e.clientX,y:e.clientY,tx:mapState.tx,ty:mapState.ty,moved:false};n.setPointerCapture(e.pointerId);};
  n.onpointermove=e=>{if(!press){hover(e);return;}if(press.id!==e.pointerId)return;e.stopPropagation();press.moved ||= Math.hypot(e.clientX-press.x,e.clientY-press.y)>5;if(press.moved){const p=screenPoint(e.clientX,e.clientY),q=screenPoint(press.x,press.y);mapState.tx=press.tx+p.x-q.x;mapState.ty=press.ty+p.y-q.y;setViewport();}};
  n.onpointerup=e=>{if(!press||press.id!==e.pointerId)return;e.stopPropagation();const moved=press.moved;press=null;if(n.hasPointerCapture(e.pointerId))n.releasePointerCapture(e.pointerId);if(moved)queueLocationSave();else choose(r.id);};
  n.onpointercancel=n.onlostpointercapture=()=>{press=null;hideTooltip();};
  n.onclick=e=>{e.preventDefault();e.stopPropagation();if(e.detail===0)choose(r.id);};
  n.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();choose(r.id);}};
 }
 function attach(){const host=inStudy()?$('kyrgyzStudy'):$('panel-events');if(host&&panel.parentNode!==host)host.prepend(panel);}
 function focus(r){if(Number.isInteger(r.shape))worldAreaCamera({polygons:KYRGYZ_TERRITORIES.shapes[r.shape]});else if(r.coord)focusLonLat(...r.coord,5);queueLocationSave();}
 function renderPanel(f,visible){attach();panel.hidden=!visible||!f.rows.length;panel.classList.toggle('has-selection',!!selected);const key=[f.from,year,language,selected].join('|');if(key===panelSignature)return;panelSignature=key;panel.replaceChildren();
  const summary=el('summary','',t('title'));summary.append(el('small','',ancientCalendar.format(year,language)));panel.append(summary);
  const legend=el('div','kyrgyz-territory-legend');for(const kind of [...new Set(f.rows.map(r=>r.kind))]){const item=el('span','',t(kind));item.dataset.kind=kind;item.title=wl(meanings[kind]);legend.append(item);}panel.append(legend);
  const nav=el('div','kyrgyz-territory-nav');for(const dir of [-1,1]){const dest=model.next(year,dir),b=button(t(dir<0?'previous':'next'),()=>{const y=model.next(year,dir);if(y===null)return;stopPlay();selected='';renderYear(y);queueLocationSave();});b.disabled=dest===null;b.dataset.territoryDirection=String(dir);nav.append(b);}panel.append(nav);
  const list=el('div','kyrgyz-territory-list');for(const r of f.rows){const b=button(wl(r.title),()=>choose(r.id,true));b.dataset.kyrgyzTerritory=r.id;b.setAttribute('aria-pressed',String(selected===r.id));b.append(el('small','',t(r.kind)));list.append(b);}panel.append(list);
  const r=f.rows.find(r=>r.id===selected);if(r){const card=el('article','kyrgyz-territory-card'),heading=el('h3','',wl(r.title));heading.tabIndex=-1;card.append(heading,el('small','kyrgyz-territory-card-kind',t(r.kind)),el('p','kyrgyz-territory-meaning',wl(meanings[r.kind])),el('p','',wl(r.text)));const info=el('details',''),books=el('ol','');info.append(el('summary','',t('sources')));for(const s of new Set(r.sources))books.append(el('li','',s));info.append(books);card.append(info);
   const linked=model.episodes(r,year,KYRGYZ_STUDY.lessons),explore=el('section','kyrgyz-territory-explore');
   if(linked.current.length||linked.previous||linked.next){explore.append(el('h4','',t('explore')));for(const [label,items]of [['now',linked.current],['earlier',linked.previous?[linked.previous]:[]],['later',linked.next?[linked.next]:[]]]){if(!items.length)continue;const group=el('div','kyrgyz-territory-episodes');group.append(el('small','',t(label)));for(const e of items){const date=e.periodLabel?wl(e.periodLabel):ancientCalendar.format(e.year,language),b=button(date+' · '+wl(e.title),()=>{panel.open=false;document.dispatchEvent(new CustomEvent('kyrgyz-open-episode',{detail:{id:e.id,navigate:label!=='now'}}));});b.dataset.territoryEpisode=e.id;b.dataset.episodeRelation=label;group.append(b);}explore.append(group);}card.append(explore);}
   panel.insertBefore(card,list);}
 }
 function render(){scheduled=false;const f=model.at(year),visible=document.body.classList.contains('kyrgyz-study-mode')&&layerState.empires!==false&&!document.body.classList.contains('future-mode'),key=f.from+'|'+f.to+'|'+visible;
  if(tipContext!==year+'|'+language){tipContext=year+'|'+language;hideTooltip();}
  if(key!==signature){signature=key;hideTooltip();painted.replaceChildren();references.replaceChildren();hits.replaceChildren();layer.classList.toggle('hidden-layer',!visible);
   if(visible){for(const l of f.layers){const g=sn('g',{'data-kyrgyz-territory-kind':l.kind,class:'kyrgyz-territory '+l.kind}),d=worldPolygonPath(l.polygons);g.append(sn('path',{d,class:'kyrgyz-territory-fill','fill-rule':'nonzero'}),sn('path',{d,class:'kyrgyz-territory-edge'}));painted.append(g);}
    for(const r of f.rows.filter(r=>r.kind==='reference'&&r.coord)){const[x,y]=project(r.coord);const g=sn('g',{transform:'translate('+x+' '+y+')','data-kyrgyz-reference':r.id});g.append(sn('circle',{r:12,class:'kyrgyz-territory-reference'}));references.append(g);}
    // Wide influence is below each specific domain. Transparent targets use
    // the source outlines, so each valley/ulus keeps its own information card.
    const order={influence:0,community:1,administrative:2,core:3,reference:4};
    for(const r of f.rows.slice().sort((a,b)=>order[a.kind]-order[b.kind])){let n;
     if(r.kind==='community'&&r.coord){
      const[x,y]=project(r.coord),symbol=createKyrgyzStudy.eventStyle('community');n=sn('g',{class:'kyrgyz-territory-hit kyrgyz-community-hit'});
      if(Number.isInteger(r.shape))n.append(sn('path',{d:worldPolygonPath(KYRGYZ_TERRITORIES.shapes[r.shape]),class:'kyrgyz-community-outline','fill-rule':'nonzero'}));
      const pin=sn('g',{transform:'translate('+x+' '+y+')'}),inner=sn('g',{class:'kyrgyz-community-marker'});inner.append(sn('rect',{x:-11,y:-11,width:22,height:22,rx:5,class:'kyrgyz-marker-badge'}),sn('path',{d:symbol.path,class:'kyrgyz-event-icon'}));pin.append(inner);n.append(pin);
     }else if(Number.isInteger(r.shape))n=sn('path',{d:worldPolygonPath(KYRGYZ_TERRITORIES.shapes[r.shape]),class:'kyrgyz-territory-hit','fill-rule':'nonzero'});else if(r.coord){const[x,y]=project(r.coord);n=sn('circle',{cx:x,cy:y,r:12,class:'kyrgyz-territory-hit kyrgyz-reference-hit'});}if(n){bind(n,r);hits.append(n);}}
    if(previousFrame!==null&&previousFrame!==f.from&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&painted.animate){painted.animate([{opacity:.35},{opacity:1}],{duration:380,easing:'ease-out'});for(const edge of painted.querySelectorAll('.kyrgyz-territory-edge'))edge.animate([{strokeWidth:3},{strokeWidth:1.5}],{duration:450});}
   }previousFrame=f.from;
  }
  const m=worldLabelMetrics(),unit=1/m.scale;pattern.setAttribute('width',7*unit);pattern.setAttribute('height',7*unit);hatch.setAttribute('d','M0 0V'+7*unit);hatch.setAttribute('stroke-width',unit);for(const g of references.children)g.firstElementChild.setAttribute('r',12*unit);
  for(const n of hits.children){const r=f.rows.find(r=>r.id===n.dataset.kyrgyzTerritoryHit);n.setAttribute('aria-label',caption(r));n.querySelector('title').textContent=caption(r);if(n.classList.contains('kyrgyz-reference-hit'))n.setAttribute('r',12*unit);const marker=n.querySelector('.kyrgyz-community-marker');if(marker)marker.setAttribute('transform','scale('+unit+')');}
  layer.style.setProperty('--kyrgyz-territory-opacity',String(Math.max(0,Math.min(1,overlayOpacity))));
  if(!f.rows.some(r=>r.id===selected))selected='';updateSelection();renderPanel(f,visible);const date=panel.querySelector('summary small');if(date)date.textContent=ancientCalendar.format(year,language);for(const b of panel.querySelectorAll('[data-territory-direction]'))b.disabled=model.next(year,+b.dataset.territoryDirection)===null;
 }
 function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(render);}}
 document.body.classList.add('kyrgyz-territories-ready');
 new MutationObserver(schedule).observe($('timelineYear'),{childList:true,subtree:true,characterData:true});new MutationObserver(schedule).observe(viewport,{attributes:true,attributeFilter:['transform']});new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:['class']});new MutationObserver(schedule).observe(empireLayer,{attributes:true,attributeFilter:['class']});new ResizeObserver(schedule).observe(svg);localeSelect.addEventListener('change',schedule);$('opacityRange').addEventListener('input',schedule);document.addEventListener('kyrgyz-context-change',schedule);schedule();
})();
