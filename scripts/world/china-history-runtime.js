// A reading route on the shared atlas timeline. Opening a stop never filters
// other countries off the map.
let chinaHistoryOpen=false;
function chinaHistoryGo(row){
 $('modalClose').click();stopPlay();
 if(row.source==='ancient'){document.dispatchEvent(new CustomEvent('chronograph:china-ancient',{detail:row.record}));return;}
 worldState.region='all';worldState.area='';worldState.event='';renderYear(row.year);
 if(row.event)worldChooseEvent(row.event);
 else if(row.entry)worldChooseTerritory(row.entry);
 else if(row.empire){selectEmpire(row.empire);focusLonLat(...row.coord,3.4);}
 queueLocationSave();
}
function showChinaHistory(){
 stopPlay();chinaHistoryOpen=true;const body=$('modalBody');body.replaceChildren();body.dataset.chinaOwned='true';body.dataset.localeOwned='true';
 body.append(we('h2','',wl(['История Китая','History of China','Кытай тарыхы'])),we('p','world-card-meta',ancientCalendar.format(CHINA_HISTORY.range[0],language)+' — '+ancientCalendar.format(2026,language)));
 const select=we('select','china-period');select.id='chinaHistoryPeriod';select.setAttribute('aria-label',wl(['Период истории Китая','Period of Chinese history','Кытай тарыхынын мезгили']));
 const periods=[['all',['Все периоды','All periods','Бардык мезгилдер']],['ancient',['До 610 года','Before 610','610-жылга чейин']],['medieval',['610–1299','610–1299','610–1299']],['imperial',['1300–1911','1300–1911','1300–1911']],['modern',['1912–2026','1912–2026','1912–2026']]];
 for(const [id,title]of periods){const o=we('option','',wl(title));o.value=id;select.append(o);}body.append(select);
 const list=we('div','china-history-stops');body.append(list);
 const paint=()=>{list.replaceChildren();const ranges={ancient:[-Infinity,609],medieval:[610,1299],imperial:[1300,1911],modern:[1912,2026]},range=ranges[select.value]||[-Infinity,Infinity];
  for(const row of CHINA_HISTORY.stops.filter(r=>r.year>=range[0]&&r.year<=range[1])){const b=we('button','china-history-stop');b.type='button';b.dataset.chinaStop=row.id;b.append(we('span','china-history-date',(row.approx?'≈ ':'')+ancientCalendar.format(row.year,language)),we('span','',wl(row.title)));b.onclick=()=>chinaHistoryGo(row);list.append(b);}
 };select.onchange=paint;paint();$('modal').classList.add('show');$('modal').querySelector('.modal-box').scrollTop=0;select.focus({preventScroll:true});
}
const chinaHistoryButton=we('button','btn',wl(['Китай','China','Кытай']));chinaHistoryButton.id='chinaHistoryBtn';chinaHistoryButton.type='button';chinaHistoryButton.dataset.localeOwned='true';chinaHistoryButton.onclick=showChinaHistory;$('layersBtn').after(chinaHistoryButton);
localeSelect.addEventListener('change',()=>{chinaHistoryButton.textContent=wl(['Китай','China','Кытай']);if($('modal').classList.contains('show')&&$('modalBody').querySelector('.china-history-stops'))showChinaHistory();});
$('modalClose').addEventListener('click',()=>{chinaHistoryOpen=false;delete $('modalBody').dataset.chinaOwned;});
