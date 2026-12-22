// Presentation-only localization: all IDs, dates and map data remain shared.
const translate=createChronographTranslator(CHRONOGRAPH_MESSAGES);
const supportedLanguages=['ru','en','ky'];
const stateParams=new URLSearchParams(location.search);
const languageStorageKey='chronograph.language';
let savedLanguage=null;
try{savedLanguage=localStorage.getItem(languageStorageKey);}catch{/* Storage may be unavailable in private browsing. */}
let language=[stateParams.get('lang'),savedLanguage,globalThis.chronographRegionalLanguage].find(code=>supportedLanguages.includes(code))||'en';
const originalText=new WeakMap(),originalAttributes=new WeakMap();
const localeSelect=$('languageSelect');
localeSelect.value=language;
const attributes=['aria-label','aria-valuetext','title'];
let translationQueued=false;
const localeChanges=new Set();
const pendingTranslations=new Set();
function translateValue(current,record){
  const source=record&&current===record.output?record.source:current;
  return {source,output:translate(source,language)};
}
function localizePage(changed=null){
  observer.disconnect();
  localeChanges.clear();
  if(!changed){
  pendingTranslations.clear();
  if(document.documentElement.lang!==language)document.documentElement.lang=language;
  const brand=({ru:['Хронограф','Исторический атлас'],en:['Chronograph','Historical Atlas'],ky:['Хронограф','Тарыхый атлас']})[language];
  document.title=brand.join(' — ');
  const guideLink=document.getElementById('atlasGuideLink');
  if(guideLink){guideLink.setAttribute('href','/'+language+'/guide');guideLink.setAttribute('aria-label',({en:'About Chronograph Atlas',ru:'Об атласе Хронограф',ky:'Хронограф атласы жөнүндө'})[language]);}
  document.querySelector('.brand-title').textContent=brand[0];
  document.querySelector('.brand-sub').textContent=brand[1];
  localeSelect.setAttribute('aria-label',({ru:'Язык сайта',en:'Site language',ky:'Сайттын тили'})[language]);
  }
  const sliceNote=document.querySelector('.map-slice-note[data-locale-owned]');
  if(sliceNote)sliceNote.textContent=year>=2011?({ru:'Территории · события года',en:'Territories · events of the year',ky:'Аймактар · жылдын окуялары'})[language]:translate('Границы приблизительны · дата среза в карточке',language);
  function localizeText(node){
    const parent=node.parentElement;
    if(!parent||parent.closest('script,style,#languageSelect,[data-locale-owned]'))return;
    const record=translateValue(node.nodeValue,originalText.get(node));
    originalText.set(node,record);
    if(node.nodeValue!==record.output)node.nodeValue=record.output;
    if(language!=='ru'&&record.source===record.output&&/[А-Яа-яЁё]/.test(record.source)&&record.source.trim())pendingTranslations.add(record.source.trim());
  }
  function localizeAttributes(el){
    if(el.closest('#languageSelect,[data-locale-owned]'))return;
    const saved=originalAttributes.get(el)||{};
    for(const key of attributes){if(!el.hasAttribute(key))continue;const record=translateValue(el.getAttribute(key),saved[key]);saved[key]=record;if(record.output!==el.getAttribute(key))el.setAttribute(key,record.output);}
    originalAttributes.set(el,saved);
  }
  // A language switch starts from the original dictionary again. A year step
  // only needs the new text, never a second pass over thousands of SVG paths.
  if(!changed||language!=='ru'){
    const roots=changed||new Set([document.body]);
    for(const root of roots){
      if(!root.isConnected)continue;
      if(root.nodeType===Node.TEXT_NODE){localizeText(root);continue;}
      if(root.nodeType!==Node.ELEMENT_NODE||root.closest('script,style,#languageSelect,[data-locale-owned]'))continue;
      let covered=false;
      for(let p=root.parentElement;p;p=p.parentElement)if(roots.has(p)){covered=true;break;}
      if(covered)continue;
      const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
      while(walker.nextNode())localizeText(walker.currentNode);
      const sel='[aria-label],[aria-valuetext],[title]';
      if(root.matches(sel))localizeAttributes(root);
      for(const el of root.querySelectorAll(sel))localizeAttributes(el);
    }
  }
  observer.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:attributes});
}
function collectLocaleChanges(records){
  for(const record of records){
    const el=record.target.nodeType===Node.ELEMENT_NODE?record.target:record.target.parentElement;
    if(!el?.isConnected||el.closest('[data-locale-owned]'))continue;
    if(record.type==='childList'){
      for(const n of record.addedNodes)if(n.isConnected&&!n.hasAttribute?.('data-locale-owned'))localeChanges.add(n);
    }else localeChanges.add(record.target);
  }
}
const observer=new MutationObserver(records=>{
  collectLocaleChanges(records);
  if(!localeChanges.size||translationQueued)return;translationQueued=true;
  queueMicrotask(()=>{
    translationQueued=false;collectLocaleChanges(observer.takeRecords());
    if(localeChanges.size)localizePage(new Set(localeChanges));
  });
});
function saveLocation(){
  const url=new URL(location.href);
  url.searchParams.set('lang',language);url.searchParams.set('year',year);
  url.searchParams.set('view',[mapState.scale,mapState.tx,mapState.ty].map(n=>n.toFixed(3)).join(','));
  const tab=document.querySelector('.side-tabs [aria-selected="true"]');
  if(tab)url.searchParams.set('tab',tab.id.replace('tab-',''));
  if(worldLocationHook)worldLocationHook(url);
  if(futureLocationHook)futureLocationHook(url);
  if(incidentsLocationHook)incidentsLocationHook(url);
  try{history.replaceState(null,'',url);}catch{/* Local file browsers may restrict URL replacement. */}
}
let saveTimer;
function queueLocationSave(){clearTimeout(saveTimer);saveTimer=setTimeout(saveLocation,850);}
localeSelect.addEventListener('change',()=>{
  language=supportedLanguages.includes(localeSelect.value)?localeSelect.value:'en';
  try{localStorage.setItem(languageStorageKey,language);}catch{/* The current page still changes language without storage. */}
  localizePage();saveLocation();
});
// Restore only validated display state from a shared address.
const initialYear=stateParams.get('year');
if(initialYear!==null&&/^\d{3,4}$/.test(initialYear)&&+initialYear>=610&&+initialYear<=TIMELINE_MAX)renderYear(+initialYear);
const initialView=(stateParams.get('view')||'').split(',').map(Number);
if(initialView.length===3&&initialView.every(Number.isFinite)&&initialView[0]>=.75&&initialView[0]<=2048&&Math.abs(initialView[1])<=4000000&&Math.abs(initialView[2])<=4000000){[mapState.scale,mapState.tx,mapState.ty]=initialView;setViewport();}
const initialPanel=stateParams.get('tab');
if(['events','regions','compare','sources','selection'].includes(initialPanel))switchPanel(initialPanel);
localizePage();
document.addEventListener('pointerup',queueLocationSave);
document.addEventListener('keyup',queueLocationSave);
document.addEventListener('wheel',queueLocationSave,{passive:true});
document.addEventListener('input',queueLocationSave);
document.addEventListener('click',queueLocationSave);
