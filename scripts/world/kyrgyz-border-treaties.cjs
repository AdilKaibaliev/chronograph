'use strict';
// Legal chronology is independent of geometry availability. A signed treaty,
// a ratification law and physical implementation are distinct dated events.
const G=require('./cartography-geometry.cjs');
const geo=require('./kyrgyz-barak-geography.json');
const sources={
 china1996:{title:'Соглашение Кыргызской Республики и КНР о государственной границе, 4 июля 1996 года. Дополнительное соглашение, 26 августа 1999 года, статьи 1–3.',url:'https://treaty.mfa.gov.cn/tykfiles/20180718/1531876794341.pdf'},
 chinaResearch:{title:'Iwashita Akihiro. An Inquiry for New Thinking on the Border Dispute: Backgrounds of “Historic Success” for the Sino-Russian Negotiations, 2005, pp. 107–109.',url:'https://src-h.slav.hokudai.ac.jp/coe21/publish/no6_1_ses/chapter6_iwashita.pdf'},
 chinaRatification:{title:'Закон Кыргызской Республики № 88 от 25 мая 2002 года о ратификации дополнительного соглашения о кыргызско-китайской государственной границе от 26 августа 1999 года.',url:'https://cbd.minjust.gov.kg/17375/edition/297414/ru'},
 kazakh:{title:'МИД Республики Казахстан. Делимитация и демаркация государственной границы, 16 октября 2019 года. Раздел «Казахстанско-кыргызская государственная граница».',url:'https://www.gov.kz/org/mfa/press/article/details/594?lang=ru'},
 karkyra:{title:'С. К. Аламанов. История формирования кыргызско-казахстанской государственной границы, проходящей по территории местности Каркыра. Вестник Дипломатической академии МИД КР, № 7, 2016, с. 42–52; карта, с. 49.',url:'https://dipacademy.kg/wp-content/uploads/2024/05/7.pdf'},
 uzbek2017:{title:'Договор Кыргызской Республики и Республики Узбекистан о государственной границе, Бишкек, 5 сентября 2017 года, статья 1 и картографические приложения.',url:'https://prg.kz/Document/?doc_id=36105260'},
 uzbek2023:{title:'Президент Республики Узбекистан. Подписанные документы послужат дальнейшему укреплению узбекско-кыргызских отношений, 27 января 2023 года.',url:'https://president.uz/ru/lists/view/5845'},
 barak:{title:'Ала-Тоо айыл окмоту, Кара-Суйский район. История айыл окмота: протокол комиссии 4–8 марта 2024 года; переселение до 15 апреля 2024 года; обмен 208 гектарами.',url:'https://ala-too.gov.kg/ru/history/'},
 barakOpening:{title:'КНИА «Кабар». Садыр Жапаров открыл новое село Жаны-Барак в Ошской области, 15 ноября 2024 года.',url:'https://ru.archive.kabar.kg/news/sadyr-zhaparov-otkryl-novoe-selo-zha-y-barak-v-oshskoi-oblasti/'},
 osm:{title:'© OpenStreetMap contributors. Relation 178009, архив на 1 января 2022 года и состояние базы на 1 июня 2026 года. Геометрия района Барака, ODbL 1.0.',url:'https://www.openstreetmap.org/relation/178009'},
 tajik:{title:'Договор Республики Таджикистан и Кыргызской Республики о государственной границе, Бишкек, 13 марта 2025 года, статья 1.',url:'https://prg.kz/Document/?doc_id=39628795'},
 tajikExchange:{title:'Президент Республики Таджикистан. Переговоры с Президентом Кыргызской Республики, Худжанд, 31 марта 2025 года: обмен ратификационными грамотами.',url:'https://president.tj/event/news/50306'},
 dostuk:{title:'КНИА «Кабар». Камчыбек Ташиев рассказал, на каких условиях село Достук было передано таджикской стороне, 19 марта 2025 года.',url:'https://ru.kabar.kg/news/kamchybek-tashiev-rasskazal-na-kakih-usloviyah-selo-dostuk-bylo-peredano-tadzhikskoj-storone/'},
 mchs:{title:'МЧС Кыргызской Республики. Мониторинг и прогноз возможной активизации опасных процессов: населённые пункты Баткенской области, строка 62 — Достук, Баткенский район.',url:'https://www.mchs.gov.kg/file/page/87_glava-1-2.pdf'}
};
const events=[];
function add(id,date,coord,title,text,refs,extra={}){
 const year=+date.slice(0,4);events.push({id:'ky-border-'+id,year,from:year,to:year,date,endDate:date,region:'eurasia',kind:'diplomacy',kyrgyzHistory:true,borderHistory:true,eventSymbol:'treaty',coord,title,text,mapPlaces:[[coord,title]],mapScale:24,regional:true,approx:false,sources:refs.map(id=>'ky-border-'+id),...extra});
}
add('china-1996','1996-07-04',[78.41,41.41],
 ['Граница с Китаем · основное соглашение','China border · principal agreement','Кытай менен чек ара · негизги макулдашуу'],
 ['Подписано основное соглашение о государственной границе. Участок западнее перевала Бедель, в бассейне Узенгу-Кууша, оставлен для дополнительных переговоров.',
  'The principal state-border agreement was signed. The sector west of Bedel Pass, in the Uzengyu-Kuush basin, was left for further negotiations.',
  'Мамлекеттик чек ара жөнүндө негизги макулдашууга кол коюлган. Бедел ашуусунун батышындагы Үзөңгү-Кууш алабы боюнча кошумча сүйлөшүүлөр улантылган.'],['china1996','chinaResearch']);
add('china-1999','1999-08-26',[78.17,41.25],
 ['Узенгу-Кууш · дополнительное соглашение','Uzengyu-Kuush · supplementary agreement','Үзөңгү-Кууш · кошумча макулдашуу'],
 ['В Бишкеке подписано дополнительное соглашение. По исследованию Акиро Иваситы, спорный участок разделён примерно в отношении 70% Кыргызстану и 30% Китаю. Это доли спорного участка, а не территории всей страны.',
  'The supplementary agreement was signed in Bishkek. Akihiro Iwashita describes an approximately 70:30 division of the disputed sector between Kyrgyzstan and China. These percentages concern that sector, not the whole country.',
  'Бишкекте кошумча макулдашууга кол коюлган. Акихиро Ивашитанын изилдөөсүндө талаштуу тилкенин болжол менен 70% Кыргызстанга, 30% Кытайга бөлүнгөнү айтылат. Бул үлүштөр бүт өлкөгө эмес, ошол тилкеге тиешелүү.'],['china1996','chinaResearch']);
add('china-ratification-2002','2002-05-25',[78.17,41.25],
 ['Кыргызстан ратифицирует соглашение с Китаем','Kyrgyzstan ratifies the agreement with China','Кыргызстан Кытай менен макулдашууну ратификациялайт'],
 ['Законом № 88 ратифицировано дополнительное соглашение от 26 августа 1999 года. Ратификация — отдельный этап после подписания; это не дата нового соглашения.',
  'Law No. 88 ratified the supplementary agreement of 26 August 1999. Ratification was a separate step after signature, not a new border agreement.',
  '№ 88 мыйзам менен 1999-жылдын 26-августундагы кошумча макулдашуу ратификацияланган. Ратификация — кол коюудан кийинки өзүнчө баскыч, жаңы келишимдин датасы эмес.'],['chinaRatification']);
add('kazakh-signature-2001','2001-12-15',[79.1,42.78],
 ['Граница с Казахстаном · договор в Астане','Kazakhstan border · treaty in Astana','Казакстан менен чек ара · Астанадагы келишим'],
 ['В Астане подписан договор о государственной границе. В Каркыре согласован взаимный обмен отдельными участками; весь одноимённый горный район не передавался.',
  'The state-border treaty was signed in Astana. It provided for an exchange of particular parcels in Karkyra, not a transfer of the entire mountain region.',
  'Астанада мамлекеттик чек ара жөнүндө келишимге кол коюлган. Каркырада айрым жер тилкелери алмашылган; ошол аталыштагы бүт тоолуу аймак өткөрүлгөн эмес.'],['kazakh','karkyra']);
add('karkyra-2008','2008-08-05',[79.1,42.78],
 ['Каркыра · договор вступает в силу','Karkyra · treaty enters into force','Каркыра · келишим күчүнө кирет'],
 ['Договор 2001 года вступил в силу 5 августа 2008 года. Участник переговоров Саламат Аламанов приводит обмен 625 гектаров Кыргызстана на 1136,6 гектара Казахстана у рек Талдыбулак и Кылчыкбай.',
  'The 2001 treaty entered into force on 5 August 2008. Negotiator Salamat Alamanov records the exchange of 625 hectares of Kyrgyz land for 1,136.6 hectares of Kazakh land near the Taldybulak and Kylchyqbay rivers.',
  '2001-жылкы келишим 2008-жылдын 5-августунда күчүнө кирген. Сүйлөшүүлөрдүн катышуучусу Саламат Аламанов Талдыбулак жана Кылчыкбай дарыяларынын жанында Кыргызстандын 625 гектары Казакстандын 1136,6 гектарына алмашылганын жазат.'],['kazakh','karkyra']);
add('kazakh-demarcation-2017','2017-12-25',[79.1,42.78],
 ['Казахстан · договор о демаркации','Kazakhstan · demarcation treaty','Казакстан · демаркация келишими'],
 ['Подписан договор о демаркации общей границы. Демаркация закрепляет согласованную линию пограничными знаками и документами; обмен в Каркыре не повторяется заново.',
  'A treaty on demarcation was signed. Demarcation records the agreed line with boundary markers and documentation; it does not repeat the Karkyra exchange.',
  'Жалпы чек араны демаркациялоо жөнүндө келишимге кол коюлган. Демаркация макулдашылган сызыкты чек ара белгилери жана документтер менен бекитет; Каркырадагы алмашуу кайра кайталанбайт.'],['kazakh']);
add('uzbek-2017','2017-09-05',[72.77,40.67],
 ['Граница с Узбекистаном · договор 2017 года','Uzbekistan border · 2017 treaty','Өзбекстан менен чек ара · 2017-жылкы келишим'],
 ['В Бишкеке подписан договор о кыргызско-узбекской границе. Линия описана в приложениях и на топографических картах; оставшиеся участки стали предметом дальнейшего соглашения.',
  'A Kyrgyz–Uzbek border treaty was signed in Bishkek. Annexes and topographic maps describe the line; the remaining sectors were addressed in a later agreement.',
  'Бишкекте кыргыз-өзбек чек арасы жөнүндө келишимге кол коюлган. Сызык тиркемелерде жана топографиялык карталарда сүрөттөлгөн; калган тилкелер кийинки макулдашууда каралган.'],['uzbek2017']);
add('uzbek-2023','2023-01-27',[73.06,40.76],
 ['Узбекистан · обмен ратификационными грамотами','Uzbekistan · exchange of ratification instruments','Өзбекстан · ратификациялык грамоталар алмашылды'],
 ['В Бишкеке обменялись ратификационными грамотами договора об отдельных участках границы. Исполнение обмена Бараком и переселение его жителей последовали в 2024 году.',
  'Ratification instruments for the treaty on particular border sectors were exchanged in Bishkek. Implementation of the Barak exchange and the relocation of its residents followed in 2024.',
  'Бишкекте чек аранын айрым тилкелери жөнүндө келишимдин ратификациялык грамоталары алмашылган. Баракты алмаштыруу жана анын тургундарын көчүрүү 2024-жылы аткарылган.'],['uzbek2023','barak']);
add('barak-2024','2024-03-04',[72.766,40.67],
 ['Барак · обмен территориями в 2024 году','Barak · territorial exchange in 2024','Барак · 2024-жылдагы жер алмашуу'],
 ['После протокола комиссии 4–8 марта переселение из Барака завершено к 15 апреля. Бывший эксклав перешёл Узбекистану; Кыргызстан получил взамен 208 гектаров у основной территории. На общей шкале обмен показан с 2024 года.',
  'Following the commission protocol of 4–8 March, relocation from Barak was completed by 15 April. The former exclave passed to Uzbekistan; Kyrgyzstan received 208 hectares adjoining its mainland. The common timeline shows the exchange from 2024.',
  'Комиссиянын 4–8-марттагы протоколунан кийин Барактан көчүрүү 15-апрелге чейин аяктаган. Мурдагы эксклав Өзбекстанга өтүп, Кыргызстан негизги аймагына чектеш 208 гектар алган. Жалпы убакыт тилкесинде алмашуу 2024-жылдан көрсөтүлөт.'],['barak','osm'],{endDate:'2024-04-15',mapPlaces:[[[72.766,40.67],['Бывший эксклав Барак','Former Barak exclave','Мурдагы Барак эксклавы']],[[72.7855,40.6545],['Полученные Кыргызстаном участки','Parcels received by Kyrgyzstan','Кыргызстан алган жер тилкелери']]],borderChange:'barak',mapScale:48,regional:false});
add('barak-opening-2024','2024-11-15',[72.7855,40.6545],
 ['Открытие Жаны-Барака','Jany-Barak opens','Жаңы-Барактын ачылышы'],
 ['Открыто село Жаны-Барак для переселенцев из бывшего эксклава. Открытие новых домов в ноябре и весенний обмен территориями — разные события.',
  'Jany-Barak opened for residents relocated from the former exclave. The November opening of new homes and the spring territorial exchange are separate events.',
  'Мурдагы эксклавдан көчүп келгендер үчүн Жаңы-Барак айылы ачылган. Ноябрдагы жаңы үйлөрдүн ачылышы жана жаздагы жер алмашуу — эки башка окуя.'],['barakOpening'],{mapScale:48});
add('barak-before-2023','2023-12-31',[72.766,40.67],
 ['Барак · перед обменом','Barak · before the exchange','Барак · алмашууга чейин'],
 ['Барак остаётся кыргызским эксклавом внутри Узбекистана до исполнения обмена в 2024 году. Здесь показаны бывший эксклав и соседние участки, полученные Кыргызстаном при последующем обмене.',
  'Barak remains a Kyrgyz exclave within Uzbekistan until the exchange is implemented in 2024. The map locates the former exclave and the nearby parcels received by Kyrgyzstan in the subsequent exchange.',
  '2024-жылдагы алмашуу аткарылганга чейин Барак Өзбекстандын ичиндеги кыргыз эксклавы бойдон турат. Картада мурдагы эксклав жана кийинки алмашууда Кыргызстан алган жанындагы тилкелер көрсөтүлгөн.'],['barak','osm'],{borderChange:'barak',mapScale:48,regional:false,mapPlaces:structuredClone(events.find(e=>e.id==='ky-border-barak-2024').mapPlaces)});
for(const e of events.filter(e=>e.borderChange==='barak')){
 e.mapScale=2048;
 e.borderComparison=[{id:'ky-border-barak-before-2023',label:['До обмена · 2023','Before · 2023','Алмашууга чейин · 2023']},{id:'ky-border-barak-2024',label:['После обмена · 2024','After · 2024','Алмашуудан кийин · 2024']}];
 e.borderOutlines=[{title:['Бывший эксклав Барак','Former Barak exclave','Мурдагы Барак эксклавы'],polygons:geo.ceded},{title:['Полученные Кыргызстаном участки','Parcels received by Kyrgyzstan','Кыргызстан алган жер тилкелери'],polygons:geo.received}];
 if(e.year===2023)e.periodLabel=['2023 · до исполнения обмена','2023 · before implementation','2023 · алмашуу аткарыла электе'];
}
add('tajik-ratification-2025','2025-03-31',[70.637222,40.05325],
 ['Таджикистан · обмен ратификационными грамотами','Tajikistan · exchange of ratification instruments','Тажикстан · ратификациялык грамоталар алмашылды'],
 ['После подписания договора 13 марта президенты обменялись ратификационными грамотами 31 марта в Худжанде. Обмен затронул, в частности, Достук Баткенского района. Дороги с нейтральным статусом по статье 1 не становятся территорией одной из сторон.',
  'After signing the treaty on 13 March, the presidents exchanged ratification instruments in Khujand on 31 March. The exchange included Dostuk in Batken district. Article 1 gives designated roads neutral status, not sovereignty of either state.',
  '13-мартта келишимге кол коюлгандан кийин президенттер 31-мартта Хожентте ратификациялык грамоталарды алмашкан. Алмашууга Баткен районундагы Достук да кирген. Биринчи берене боюнча нейтралдуу макамдагы жолдор тараптардын биринин аймагына айланбайт.'],['tajik','tajikExchange','dostuk','mchs'],{mapPlaces:[[[70.637222,40.05325],['Достук · Баткенский район','Dostuk · Batken district','Достук · Баткен району']]],regional:true});

function applyGeometry(world){
 if(world.kyrgyzBorderReview)return world;
 for(const [id,s]of Object.entries(sources))world.sources['ky-border-'+id]={title:s.title};
 const ids=['late-kyrgyz-tianshan','1939-uzbek'];
 // The old 34-vertex country outline swallowed Barak's surrounding Uzbek
 // land. Restore the connected boundary segment in BOTH years; this is a
 // cartographic correction, not a fictitious 2024 territorial transfer.
 function change(p,id,year){
  if(id===ids[0]){p=G.difference(p,geo.historicalBoundaryContext);p=G.merge([p,geo.ceded]);if(year>=2024)p=G.merge([G.difference(p,geo.ceded),geo.received]);}
  else {p=G.difference(G.merge([p,geo.historicalBoundaryContext]),geo.ceded);if(year>=2024)p=G.difference(G.merge([p,geo.ceded]),geo.received);}
  return p;
 }
 for(const key of ['areas','outlines'])world[key]=world[key].flatMap(a=>{
  if(!ids.includes(a.entry)||a.to<=1991)return[a];
  const cuts=[a.from,...[1991,2024].filter(y=>a.from<y&&y<a.to),a.to];
  return cuts.slice(0,-1).map((from,i)=>{const n=structuredClone(a);n.from=from;n.to=cuts[i+1];if(cuts.length>2)n.id=a.id+'-border-'+from;
   if(from>=1991){const p=change(a.polygons,a.entry,from);n.polygons=p;n.points=p[0];n.sources=[...new Set([...a.sources,'ky-border-barak','ky-border-osm'])];n.borderReviewed=true;n.approx=true;}
   if(key==='areas'){delete world.cartography.areas[n.id];if(world.cartography.kinds[a.id])world.cartography.kinds[n.id]=world.cartography.kinds[a.id];}return n;
  });
 });
 const country=world.entries.find(e=>e.id===ids[0]);country.phases=country.phases.flatMap(p=>p.from<2024&&2024<p.to?[{...p,to:2024},{...p,from:2024,period:['2024','2024','2024']}]:[p]);
 world.kyrgyzBorderReview={version:1,transfers:[{id:'barak',year:2024,implementationInterval:['2024-03-04','2024-04-15'],source:'ky-border-barak'}],coverage:{china:'chronology',kazakhstan:'chronology',uzbekistan:'barak-geometry',tajikistan:'chronology'}};
 return world;
}
function applyWorld(world){for(const[id,s]of Object.entries(sources))world.sources['ky-border-'+id]={title:s.title};for(const e of events)if(!world.events.some(x=>x.id===e.id))world.events.push(structuredClone(e));return world;}
function applyStudy(lessons,world){for(const e of events)if(!lessons.some(x=>x.id===e.id))lessons.push({...structuredClone(e),eventId:e.id,sources:e.sources.map(id=>world.sources[id].title)});}
module.exports={sources,events,applyGeometry,applyWorld,applyStudy};
