'use strict';
const G=require('./cartography-geometry.cjs'),{D}=require('./regional-review-146.cjs');
const {shapes:S,union,rusEarly}=require('./russia-early-geography.cjs');
const L=(ru,en,ky)=>[ru,en,ky];
const sources={
 russia147Vyazma:{title:'В. Н. Темушев. Первая Московско-литовская пограничная война, 1486–1494. Беларускі гістарычны агляд, 2008. Д. П. Маковский и др. Вязьма. Смоленск, 1953, с. 20–22. Деулинское перемирие, 1618.',urls:['https://www.belhistory.eu/archives/2069','https://ru.djvu.online/file/RHDHztko1pQ1p','https://vyazma-region67.ru/about-the-area/vyazma-city-of-military-glory.html']},
 russia147Chronicle:{title:'Повесть временных лет по Лаврентьевской летописи: статьи 862, 882, 980, 1054, 1097 годов. Полное собрание русских летописей, том 1. Российская национальная библиотека, рукопись F.п.IV.2.',urls:['https://expositions.nlr.ru/LaurentianCodex/index.php','https://www.prlib.ru/node/342021']},
 russia147Ladoga:{title:'Институт археологии РАН. Раскопки в Старой Ладоге: Староладожская экспедиция ИИМК РАН. Дендрохронология ранних построек.',urls:['https://archaeolog.ru/about/history/expeditions-1990-present/raskopki-v-staroy-ladoge-staroladozhskaya-ekspeditsiya-iimk-ran']},
 russia147Maps:{title:'Национальный атлас России, том 4 «История. Культура»: карты 43, 47, 58, 64, 70–75. В. Н. Темушев. Территория и границы Московского княжества в конце XIII — первой половине XIV в., 2002.',urls:['https://nationalatlas.ru/tom4/43.html','https://nationalatlas.ru/tom4/47.html','https://nationalatlas.ru/tom4/58.html','https://nationalatlas.ru/tom4/64.html','https://nationalatlas.ru/tom4/74-75.html']},
 russia147Vladimir:{title:'В. А. Кучкин. Московский великий князь Юрий Дмитриевич. Древнейшие государства Восточной Европы. 2024 год, с. 285–304: занятие Владимира московскими войсками в начале 1363 года.',urls:['https://dgve.igh.ru/uploads/article/file/906/DG2024-285-304.pdf']},
 russia147Tver:{title:'Полное собрание русских летописей, том 6, выпуск 2, стб. 321; том 20, с. 352. Акты, относящиеся к истории Западной России, том 1, № 79. Русь в XIII–XV веках: новые открытия в области археологии и истории. ИА РАН, 2021, с. 85.',urls:['https://archaeolog.ru/media/books_2021/Rus_2021.pdf']},
 russia147Pskov:{title:'Псковские летописи: известия 1348 и 1510 годов. Псковская энциклопедия: присоединение Пскова к Москве, январь 1510 года.',urls:['https://pskovmir.edapskov.ru/index.php?flag=0&page=2&q=%D0%9F%D1%81%D0%BA%D0%BE%D0%B2%D0%B0']},
 russia147Smolensk:{title:'И. И. Орловский. Смоленская стена. 1905. Российская национальная библиотека: Смоленск и Смоленский уезд. Музей «Смоленская крепость»: история крепости, 1514–1654.',urls:['https://www.prlib.ru/news/1273223','https://nlr.ru/allrussia/RA10701/uezd?id=1572','https://smolkrepost.ru/history']},
 russia147Ryazan:{title:'Рязанский историко-архитектурный музей-заповедник: Переяславль-Рязанский, прекращение самостоятельности княжества в 1521 году. Национальный атлас России, том 4, карта 64.',urls:['https://ryazankreml.ru/news/2015/?p=10','https://nationalatlas.ru/tom4/210-214.html']},
 russia147Neva:{title:'Riksarkivet. Новгородский оккупационный архив, 1611–1617. Столбовский мирный договор, 1617. Президентская библиотека: взятие Ниеншанца, 1703.',urls:['https://riksarkivet.se/Media/pdf-filer/NAD/novgorod-occupationarchives.pdf','https://www.prlib.ru/history/619081','https://www.prlib.ru/node/619237']},
 russia147Modern:{title:'ООН. Доклад Генерального секретаря E/CN.4/1997/10 о положении в Чечне. Генеральная Ассамблея ООН: резолюции 68/262 (2014), ES-11/1 и ES-11/4 (2022).',urls:['https://digitallibrary.un.org/record/238724/files/E_CN.4_1997_10-EN.pdf','https://digitallibrary.un.org/record/3990673']}
};
function apply(c){
 Object.assign(c.sources,sources);
 const H=require('./late-helpers.cjs')(c,{start:610,max:2026});
 const records=[],added=[];
 const phase=(from,to,name,text,refs=['russia147Maps'])=>H.phase(from,to,name,text,refs,{approx:false,period:L(from+'–'+(to-1),from+'–'+(to-1),from+'–'+(to-1))});
 function add(id,name,coord,from,to,shape,text,refs=['russia147Maps'],kind='polity',color='#9da9b2'){
  H.entry(id,'eurasia',kind==='polity'?'state':'region',coord,name,[phase(from,to,name,text,refs)]);
  const a=H.area(id,from,to,shape,{name,color,kind});Object.assign(a,{frontierAdded:true,label:coord,geographyPrecision:'regional',geometry:'sourced-regional-reconstruction',approx:true});added.push(id);return a;
 }
 add('russia-ladoga',L('Ладога','Ladoga','Ладога'),[32.3,60],753,882,S.ladoga,L('На Волхове существует торгово-ремесленное поселение. Древесина из ранних построек датируется 753 годом. Здесь встречались местное население, славяне и выходцы из Скандинавии.','A trading and craft settlement stood on the Volkhov. Timber from early structures dates to 753. Local people, Slavs and people from Scandinavia met here.','Волховдо соода жана кол өнөрчүлүк конушу болгон. Алгачкы курулуштардагы жыгач 753-жылга даталанат. Бул жерде жергиликтүү эл, славяндар жана Скандинавиядан келгендер жолугушкан.'),['russia147Ladoga'],'settlement');
 const rusName=L('Русь','Rusʹ','Русь');
 add('russia-rus',rusName,[30.52,50.45],882,1132,rusEarly,L('Киевские князья связывают под своей властью центры Поднепровья и северных речных путей. Летопись относит занятие Киева Олегом к 882 году. Власть опиралась на княжеские дружины, дань и местные общины.','The rulers of Kyiv connected centres of the Dnieper basin and northern waterways. The chronicle dates Oleg’s seizure of Kyiv to 882. Power rested on princely retinues, tribute and local communities.','Киев княздары Днепр аймагынын жана түндүк дарыя жолдорунун борборлорун бириктирген. Жылнаама Олегдин Киевди ээлешин 882-жылга таандык кылат. Бийлик княздык кошуундарга, алымга жана жергиликтүү жамааттарга таянган.'),['russia147Chronicle','russia147Maps']);
 const rus=c.entries.find(e=>e.id==='russia-rus'),a0=c.areas.find(a=>a.entry===rus.id);
 const rusStages=[
  [882,980,rusEarly,L('Русь · Киев и северные центры','Rusʹ · Kyiv and northern centres','Русь · Киев жана түндүк борборлор')],
  [980,1054,G.merge([rusEarly,S.volhynia,S.ryazan]),L('Русь · Владимир и Ярослав','Rusʹ · Vladimir and Yaroslav','Русь · Владимир жана Ярослав')],
  [1054,1127,G.merge([rusEarly,S.volhynia,S.ryazan]),L('Русь · княжеские земли','Rusʹ · princely lands','Русь · княздык жерлер')],
  [1127,1132,D(G.merge([rusEarly,S.volhynia]),S.ryazan),L('Русь · княжеские земли','Rusʹ · princely lands','Русь · княздык жерлер')]
 ];
 c.areas=c.areas.filter(a=>a!==a0);rus.phases=[];
 for(const [from,to,shape,title]of rusStages){rus.phases.push(phase(from,to,title,a0.text,a0.sources));const a=H.area(rus.id,from,to,shape,{name:rusName,color:a0.color});Object.assign(a,{frontierAdded:true,label:[32,54],geometry:'sourced-regional-reconstruction'});}
 const princely=L('Княжество с собственным правителем и городскими центрами. После монгольского нашествия княжеская власть сохранялась при зависимости от ордынских ханов.','A principality with its own ruler and urban centres. After the Mongol invasion, princely government continued under dependence on the khans of the Horde.','Өз башкаруучусу жана шаардык борборлору бар княздык. Монгол жортуулдарынан кийин княздык бийлик Ордо хандарына көз каранды абалда сакталып калган.');
 add('russia-vladimir',L('Владимиро-Суздальская земля','Vladimir-Suzdal land','Владимир-Суздаль жери'),[40.4,56.13],1132,1363,S.vladimir,princely,['russia147Maps','russia147Vladimir']);
 add('russia-moscow-early',L('Московское княжество','Principality of Moscow','Москва княздыгы'),[37.62,55.75],1263,1300,S.moscow,L('При Данииле Александровиче Москва становится центром отдельной княжеской линии. Первоначальные владения лежат в бассейне Москвы-реки.','Under Daniil Alexandrovich, Moscow became the centre of a separate princely line. Its original domain lay in the Moskva river basin.','Даниил Александровичтин тушунда Москва өзүнчө княздык тукумдун борборуна айланган. Алгачкы ээликтери Москва дарыясынын алабында жайгашкан.'),['russia147Maps']);
 add('russia-tver',L('Тверское княжество','Principality of Tver','Тверь княздыгы'),[35.91,56.86],1247,1485,S.tver,princely,['russia147Maps','russia147Tver'],'polity','#b5a28c');
 add('russia-ryazan',L('Рязанское княжество','Principality of Ryazan','Рязань княздыгы'),[39.7,54.62],1127,1521,S.ryazan,princely,['russia147Maps','russia147Ryazan'],'polity','#bdac88');
 add('russia-rostov',L('Ростовское княжество','Principality of Rostov','Ростов княздыгы'),[39.42,57.19],1207,1474,S.rostov,princely);
 add('russia-yaroslavl',L('Ярославское княжество','Principality of Yaroslavl','Ярославль княздыгы'),[39.88,57.63],1218,1463,S.yaroslavl,princely);
 add('russia-nizhny',L('Суздальско-Нижегородское княжество','Suzdal-Nizhny Novgorod principality','Суздаль-Нижний Новгород княздыгы'),[44,56.33],1341,1392,S.nizhny,princely);
 add('russia-smolensk',L('Смоленское княжество','Principality of Smolensk','Смоленск княздыгы'),[32.05,54.78],1132,1404,S.smolensk,princely,['russia147Maps','russia147Smolensk'],'polity','#b8a68d');
 add('russia-pskov',L('Псковская земля','Pskov land','Псков жери'),[28.33,57.82],1348,1510,S.pskov,L('Псковская земля с вечем, посадниками и приглашёнными князьями. В 1348 году Новгород признаёт её самостоятельность; в январе 1510 года Василий III подчиняет Псков Москве.','Pskov had an assembly, elected officials and invited princes. Novgorod recognised its autonomy in 1348; Vasili III subjected it to Moscow in January 1510.','Псковдо вече, шайланган кызмат адамдары жана чакырылган княздар болгон. Новгород анын өз алдынчалыгын 1348-жылы тааныган; 1510-жылдын январында Василий III Псковду Москвага баш ийдирген.'),['russia147Pskov','russia147Maps'],'polity','#a9af83');
 const novText=L('Новгородская земля связана с Ильменем, Волховом и северными торговыми путями. С 1136 года князей приглашает городская община. Новгородская самостоятельность прекращается в 1478 году.','Novgorod’s land connected Lake Ilmen, the Volkhov and northern trading routes. From 1136 the urban community invited its princes. Novgorodian autonomy ended in 1478.','Новгород жери Ильмень, Волхов жана түндүк соода жолдору менен байланышкан. 1136-жылдан княздарды шаардык жамаат чакырган. Новгороддун өз алдынчалыгы 1478-жылы токтогон.');
 add('russia-novgorod-early',L('Новгородская земля','Novgorod land','Новгород жери'),[31.28,58.52],1132,1300,G.merge([S.novgorod,S.pskov]),novText);
 add('russia-novgorod-north',L('Северные даннические земли Новгорода','Novgorod’s northern tributary lands','Новгороддун түндүктөгү алым төлөгөн жерлери'),[40.5,64],1132,1478,S.north,L('Промысловые и торговые пути связывали Новгород с северными общинами. Сбор дани и отдельные опорные пункты не означали одинакового повседневного управления всей территорией.','Hunting and trading routes connected Novgorod with northern communities. Tribute collection and scattered outposts did not imply uniform day-to-day administration across the territory.','Аңчылык жана соода жолдору Новгородду түндүктөгү жамааттар менен байланыштырган. Алым чогултуу жана айрым таяныч конуштар бүт аймактын күнүмдүк бирдей башкарылышын билдирген эмес.'),['russia147Maps'],'influence','#a9af83');
 add('russia-kyiv-land',L('Киевская земля','Kyiv land','Киев жери'),[30.52,50.45],1132,1362,S.kyiv,L('Киевская земля остаётся одним из центров Руси после усиления отдельных княжеств. В 1240 году Киев взят войском Батыя. В XIV веке киевские земли переходят под власть Великого княжества Литовского.','Kyiv remained a centre of Rusʹ after the rise of separate principalities. Batu’s army captured Kyiv in 1240. During the fourteenth century, Kyiv’s lands came under the Grand Duchy of Lithuania.','Өзүнчө княздыктар күчөгөндөн кийин Киев Русь борборлорунун бири бойдон калган. 1240-жылы Батыйдын аскери Киевди алган. XIV кылымда Киев жерлери Литва Улуу княздыгынын бийлигине өткөн.'),['russia147Maps','russia147Chronicle'],'polity','#b9a395');
 // Build replacement DISPLAY outlines without erasing archived research areas.
 // Dates come from both the old areas and old outlines, so later treaty cuts survive.
 function reframe(id,from,to,breaks,fn,source='russia147Maps'){
  const areas=c.areas.filter(a=>a.entry===id),old=c.outlines.filter(a=>a.entry===id);
  const cuts=[...new Set([from,to,...breaks,...areas.flatMap(a=>[a.from,a.to]),...old.flatMap(a=>[a.from,a.to])])].filter(y=>y>=from&&y<=to).sort((a,b)=>a-b);
  c.outlines=c.outlines.flatMap(a=>a.entry!==id||a.to<=from||a.from>=to?[a]:[...(a.from<from?[{...a,to:from}]:[]),...(a.to>to?[{...a,id:a.id+'-post147',from:to}]:[])]);
  for(let i=0;i<cuts.length-1;i++){
   const y=cuts[i],a=areas.find(a=>a.from<=y&&y<a.to);if(!a)continue;
   const o=old.find(o=>o.from<=y&&y<o.to),shape=o?.polygons||c.cartography.shapes[c.cartography.areas[a.id]]||G.union(a.polygons);
   const n={...a,...o,id:'russia147-'+id+'-'+y,from:y,to:cuts[i+1],polygons:fn(shape,y),sources:[...new Set([...(o?.sources||a.sources),source])],approx:true};
   if(!n.polygons.length)throw Error('Empty Russian review '+id+' '+y);n.points=n.polygons[0];c.outlines.push(n);records.push({entry:id,from:y,to:n.to,source});
  }
 }
 function moscow(y){const ids=['moscow'];for(const [date,id]of [[1301,'kolomna'],[1302,'pereslavl'],[1303,'mozhaisk'],[1363,'vladimir'],[1392,'nizhny'],[1463,'yaroslavl'],[1474,'rostov'],[1478,'novgorod'],[1478,'north'],[1485,'tver'],[1489,'vyatka'],[1493,'vyazma'],[1505,'perm'],[1510,'pskov'],[1514,'smolensk'],[1521,'ryazan']])if(y>=date)ids.push(id);return union(ids);}
 const growth=[1301,1302,1303,1363,1392,1463,1474,1478,1485,1489,1493,1505,1510,1514,1521];
 const kazanAt=y=>{const a=c.areas.find(a=>a.entry==='early-kazan'&&a.from<=y&&y<a.to);return a?(c.cartography.shapes[c.cartography.areas[a.id]]||G.union(a.polygons)):[];};
 reframe('late-moscow',1300,1547,growth,(_,y)=>D(moscow(y),kazanAt(y)));
 reframe('late-novgorod',1300,1478,[1348],(_,y)=>G.merge([S.novgorod,...(y<1348?[S.pskov]:[])]));
 for(const a of c.outlines.filter(a=>a.id.startsWith('russia147-late-moscow'))){a.label=[38.3,56];a.title=L('Москва · расширение владений','Moscow · territorial growth','Москва · ээликтердин кеңейиши');a.text=L('Московские владения расширяются поэтапно. Новгород подчинён в 1478 году, Тверь — в 1485-м, Псков — в 1510-м. Смоленск взят в 1514 году; самостоятельность Рязанского княжества прекращается в 1521-м.','Moscow’s domain expanded in stages. Novgorod was subjected in 1478, Tver in 1485 and Pskov in 1510. Smolensk was captured in 1514; Ryazan’s separate principality ended in 1521.','Москванын ээликтери этап менен кеңейген. Новгород 1478-жылы, Тверь 1485-жылы, Псков 1510-жылы баш ийдирилген. Смоленск 1514-жылы алынган; Рязань княздыгынын өз алдынчалыгы 1521-жылы токтогон.');a.sources=[...new Set([...a.sources,'russia147Tver','russia147Pskov','russia147Ryazan','russia147Smolensk'])];}
 // Preserve the existing Kazan/Astrakhan and Siberian stages; repair the
 // western control area for the actual capture dates, not treaty ratifications.
 const vyazmaOccupied=y=>(y>=1609&&y<1613)||y===1617;
 reframe('early-russia',1547,1721,[1552,1556,1609,1611,1613,1617,1618,1654],(p,y)=>{
  if(y<1552)return D(moscow(1546),kazanAt(y));
  if(y<1556){const kazan=c.areas.find(a=>a.entry==='early-kazan'&&a.from<=1551&&1551<a.to);return G.merge([moscow(1546),kazan?G.union(kazan.polygons):[]]);}
  let q=y>=1611&&y<1654?D(p,S.smolensk):G.merge([p,S.smolensk]);
  return vyazmaOccupied(y)?D(q,S.vyazma):G.merge([q,S.vyazma]);
 },'russia147Smolensk');
 // Independent neighbours and the recipient of the 1611 capture share edges.
 reframe('russia-smolensk',1403,1404,[],p=>D(p,S.vyazma),'russia147Vyazma');
 reframe('late-lithuania',1300,1569,[1348,1362,1403,1404,1478,1485,1493,1510,1514,1521],(p,y)=>{
  let q=D(p,G.merge([...(y<1404?[S.smolensk]:[]),...(y<1362?[S.kyiv]:[]),S.tver,S.pskov,S.ryazan]));
  if(y>=1404&&y<1514)q=G.merge([q,S.smolensk]);else q=D(q,S.smolensk);
  if(y>=1403&&y<1493)q=G.merge([q,S.vyazma]);else q=D(q,S.vyazma);
  return q;
 },'russia147Smolensk');
 reframe('early-commonwealth',1569,1667,[1611,1654],(p,y)=>D(y>=1611&&y<1654?G.merge([p,S.smolensk]):D(p,S.smolensk),S.vyazma),'russia147Smolensk');
 const vyazmaName=L('Вязьма · военная оккупация','Vyazma · military occupation','Вязьма · аскердик оккупация');
 const vyazmaText=L('В 1609–1612 годах Вязьма служит базой польско-литовских сил; русские войска возвращают город в 1613 году. В 1617 году его занимает войско Владислава. По Деулинскому перемирию 1618 года Вязьма возвращена России, а Смоленск остаётся у Речи Посполитой.','Vyazma served as a base for Polish-Lithuanian forces in 1609–1612; Russian forces recovered it in 1613. Władysław’s army occupied it in 1617. The Truce of Deulino returned Vyazma to Russia in 1618, while Smolensk remained with the Commonwealth.','1609–1612-жылдары Вязьма поляк-литва күчтөрүнүн базасы болгон; орус аскерлери шаарды 1613-жылы кайтарган. 1617-жылы аны Владиславдын аскери ээлеген. 1618-жылкы Деулино жарашуусу боюнча Вязьма Россияга кайтып, Смоленск Речь Посполитаяда калган.');
 const va=add('russia-vyazma-occupation',vyazmaName,[34.3,55.21],1609,1613,S.vyazma,vyazmaText,['russia147Vyazma'],'influence','#b39a6d');
 const ve=c.entries.find(e=>e.id===va.entry);ve.phases.push(phase(1617,1618,vyazmaName,vyazmaText,['russia147Vyazma']));
 const va2=H.area(ve.id,1617,1618,S.vyazma,{name:vyazmaName,color:va.color,kind:'influence'});
 for(const a of [va,va2])Object.assign(a,{frontierAdded:true,geographyPrecision:'regional',approx:true,cartographicOverlay:'control',controlStatus:'effective',effectiveController:'early-commonwealth',recognisedSovereign:'early-russia',controlAsOf:'Vyazma: 1609–1612 and 1617; Deulino, 1618'});
 // A garrison occupation is not an annexation of every Novgorodian land.
 const occupied=add('russia-novgorod-occupation',L('Новгород · шведская оккупация','Novgorod · Swedish occupation','Новгород · швед оккупациясы'),[31.28,58.52],1611,1617,S.novgorodOccupation,L('В июле 1611 года войска Якоба Делагарди занимают Новгород. Город и ближайшая округа находятся под шведской военной властью до возвращения России по Столбовскому договору 1617 года.','Jacob De la Gardie’s forces captured Novgorod in July 1611. The city and its immediate surroundings remained under Swedish military authority until their return to Russia under the Treaty of Stolbovo in 1617.','1611-жылдын июлунда Якоб Делагардинин аскерлери Новгородду ээлеген. Шаар жана жакынкы аймак 1617-жылкы Столбово келишими менен Россияга кайтарылганга чейин швед аскер бийлигинин астында болгон.'),['russia147Neva'],'influence','#b39a6d');
 Object.assign(occupied,{cartographicOverlay:'control',controlStatus:'effective',effectiveController:'early-sweden',recognisedSovereign:'early-russia',controlAsOf:'Novgorod occupation archive, 1611–1617'});
 reframe('early-russia',1556,1721,[1611,1617,1703],(p,y)=>{
  let q=y<1611||y>=1703?G.merge([p,S.neva]):D(p,S.neva);
  if(y>=1611&&y<1617)q=D(q,S.novgorodOccupation);return q;
 },'russia147Neva');
 const novgorodBorderWindow=G.union([[[28,57.8],[33,57.8],[33,59.59],[28,59.59]]]);
 reframe('early-sweden',1611,1721,[1617,1703],(p,y)=>{
  let q=y<1703?G.merge([p,S.neva]):D(p,S.neva);
  if(y>=1617&&y<1703){const r=c.outlines.find(a=>a.entry==='early-russia'&&a.from<=y&&y<a.to);q=D(q,D(r.polygons,D(r.polygons,novgorodBorderWindow)));}
  return q;
 },'russia147Neva');
 // Keep the pre-1300 princely regions disjoint. These are specifically dated
 // subdivisions of the Vladimir-Suzdal land, not a draw-order priority rule.
 const northEarly=union(['moscow','kolomna','pereslavl','mozhaisk','vladimir','nizhny','rostov','yaroslavl','tver']);
 reframe('russia-vladimir',1132,1363,[1207,1218,1247,1263,1300,1301,1302,1303,1341],(_,y)=>D(northEarly,G.merge([S.ryazan,...(y>=1207?[S.rostov]:[]),...(y>=1218?[S.yaroslavl]:[]),...(y>=1247?[S.tver]:[]),...(y>=1263?[moscow(y)]:[]),...(y>=1341?[S.nizhny]:[])])));
 const eventTexts={
 "kyiv-882": [
  "Летопись сообщает, что Олег занял Киев и сделал его центром своей власти. Вокруг Киева и северных речных путей складывается объединение земель Руси.",
  "The chronicle reports that Oleg took Kyiv and made it the centre of his rule. Lands of Rusʹ became connected around Kyiv and the northern waterways.",
  "Жылнаама Олег Киевди ээлеп, аны өз бийлигинин борбору кылганын баяндайт. Киевдин жана түндүк дарыя жолдорунун айланасында Русь жерлери бириккен."
 ],
 "vladimir-1363": [
  "В начале 1363 года московские войска занимают Владимир, вытеснив Дмитрия Константиновича. Владимирское великое княжение закрепляется за московской княжеской линией.",
  "Early in 1363 Moscow’s forces occupied Vladimir and displaced Dmitri Konstantinovich. The grand principality of Vladimir became attached to Moscow’s princely line.",
  "1363-жылдын башында Москванын аскерлери Дмитрий Константиновичти сүрүп чыгып, Владимирди ээлеген. Владимирдин улуу княздык бийлиги Москванын княздык тукумуна бекитилген."
 ],
 "tver-1485": [
  "После похода Ивана III князь Михаил Борисович покидает Тверь. В сентябре 1485 года город подчиняется Москве; самостоятельность Тверского княжества прекращается.",
  "Following Ivan III’s campaign, Prince Mikhail Borisovich left Tver. The city submitted to Moscow in September 1485, ending the principality’s independence.",
  "Иван IIIнүн жортуулунан кийин князь Михаил Борисович Тверди таштап кеткен. 1485-жылдын сентябрында шаар Москвага баш ийип, княздыктын өз алдынчалыгы аяктаган."
 ],
 "vyazma-1493": [
  "Зимой 1493 года московское войско занимает Вязьму. Мир 1494 года закрепляет её переход к Москве. Смоленск остаётся под властью Литвы до 1514 года.",
  "Moscow’s army took Vyazma in the winter of 1493. The peace of 1494 confirmed the transfer. Smolensk remained under Lithuanian rule until 1514.",
  "1493-жылдын кышында Москванын аскери Вязьманы ээлеген. 1494-жылкы тынчтык анын Москвага өтүшүн бекемдеген. Смоленск 1514-жылга чейин Литванын бийлигинде калган."
 ],
 "pskov-1510": [
  "Василий III ликвидирует самостоятельное управление Пскова. В январе 1510 года вечевой колокол снимают, а Псковская земля включается в Московское государство.",
  "Vasili III abolished Pskov’s autonomous government. In January 1510 the assembly bell was taken down and Pskov’s land was incorporated into the Muscovite state.",
  "Василий III Псковдун өз алдынча башкаруусун жойгон. 1510-жылдын январында веченин коңгуроосу алынып, Псков жери Москва мамлекетине кошулган."
 ],
 "ryazan-1521": [
  "После прекращения власти последнего рязанского князя управление княжеством переходит к Москве. Рязанская земля включается в состав Московского государства.",
  "After the last Ryazan prince lost power, administration of the principality passed to Moscow. The Ryazan land became part of the Muscovite state.",
  "Акыркы Рязань князы бийлигинен ажырагандан кийин княздыкты башкаруу Москвага өткөн. Рязань жери Москва мамлекетинин курамына кирген."
 ],
 "smolensk-1514": [
  "Войско Василия III берёт Смоленск после осады. Город и его округа переходят от Великого княжества Литовского к Московскому государству.",
  "Vasili III’s army captured Smolensk after a siege. The city and its surroundings passed from the Grand Duchy of Lithuania to the Muscovite state.",
  "Василий IIIнүн аскери курчоодон кийин Смоленскини алган. Шаар жана анын айланасы Литва Улуу княздыгынан Москва мамлекетине өткөн."
 ],
 "smolensk-1611": [
  "После длительной осады войско Сигизмунда III берёт Смоленск. Польско-литовский контроль над городом начинается в 1611 году; Деулинское перемирие оформляет территориальные условия в 1618 году.",
  "After a long siege, Sigismund III’s army took Smolensk. Polish-Lithuanian control began in 1611; the Truce of Deulino formalised territorial terms in 1618.",
  "Узак курчоодон кийин Сигизмунд IIIнүн аскери Смоленскини алган. Шаардагы поляк-литва көзөмөлү 1611-жылы башталган; аймактык шарттар 1618-жылкы Деулино жарашуусунда бекитилген."
 ],
 "smolensk-1654": [
  "В ходе русско-польской войны русское войско занимает Смоленск. Фактическая смена власти происходит в 1654 году; Андрусовское перемирие подтверждает её в 1667 году.",
  "During the Russo-Polish War, Russian forces took Smolensk. Effective control changed in 1654; the Truce of Andrusovo confirmed the transfer in 1667.",
  "Орус-поляк согушунда орус аскерлери Смоленскини ээлеген. Иш жүзүндөгү бийлик 1654-жылы өзгөрүп, 1667-жылкы Андрусово жарашуусу муну ырастаган."
 ]
};
 const events=[
  ['ladoga-timber',753,'russia-ladoga',[32.3,60],L('Ладога · ранние постройки','Ladoga · early structures','Ладога · алгачкы курулуштар'),'russia147Ladoga'],
  ['kyiv-882',882,'russia-rus',[30.52,50.45],L('Олег в Киеве · летописная дата','Oleg in Kyiv · chronicle date','Олег Киевде · жылнаамадагы дата'),'russia147Chronicle'],
  ['liubech-1097',1097,'russia-rus',[30.66,51.7],L('Любечский съезд князей','Council of princes at Liubech','Любечтеги княздар жыйыны'),'russia147Chronicle'],
  ['vladimir-1363',1363,'late-moscow',[40.4,56.13],L('Москва овладевает Владимиром','Moscow takes Vladimir','Москва Владимирди ээлейт'),'russia147Vladimir'],
  ['tver-1485',1485,'late-moscow',[35.91,56.86],L('Присоединение Твери','Annexation of Tver','Твердин кошулушу'),'russia147Tver'],
  ['vyazma-1493',1493,'late-moscow',[34.3,55.21],L('Москва овладевает Вязьмой','Moscow takes Vyazma','Москва Вязьманы ээлейт'),'russia147Vyazma'],
  ['pskov-1510',1510,'late-moscow',[28.33,57.82],L('Подчинение Пскова Москве','Pskov subjected to Moscow','Псковдун Москвага баш ийиши'),'russia147Pskov'],
  ['smolensk-1514',1514,'late-moscow',[32.05,54.78],L('Взятие Смоленска','Capture of Smolensk','Смоленскинин алынышы'),'russia147Smolensk'],
  ['ryazan-1521',1521,'late-moscow',[39.7,54.62],L('Прекращение Рязанского княжества','End of the Ryazan principality','Рязань княздыгынын аякташы'),'russia147Ryazan'],
  ['smolensk-1611',1611,'early-commonwealth',[32.05,54.78],L('Смоленск переходит к Речи Посполитой','Smolensk falls to the Commonwealth','Смоленск Речь Посполитаяга өтөт'),'russia147Smolensk'],
  ['smolensk-1654',1654,'early-russia',[32.05,54.78],L('Русское войско занимает Смоленск','Russian forces take Smolensk','Орус аскерлери Смоленскини алат'),'russia147Smolensk']
 ];
 for(const [id,y,entry,coord,title,source]of events){
  const text=id==='liubech-1097'?L('Князья договариваются сохранять за каждым его отчину. Решение закрепляет разделение династических владений.','The princes agreed that each should retain his patrimony, reinforcing the division of dynastic domains.','Княздар ар биринин атадан калган ээлигин сактоого макулдашкан. Бул чечим династиялык ээликтердин бөлүнүшүн бекемдеген.'):id==='ladoga-timber'?c.entries.find(e=>e.id===entry).phases[0].text:eventTexts[id];
  H.event('russia147-'+id,y,entry,/smolensk|vladimir/.test(id)?'war':id==='ladoga-timber'?'culture':'politics',coord,title,text,[source],{approx:false,dateEvidence:id==='kyiv-882'?'chronicle':id==='ladoga-timber'?'dendrochronology':'historical'});
 }
 // Remove the stale 2008–2010 carry-forward from the 2011–2026 reading card.
 const modern=c.entries.find(e=>e.id==='1991-russia'),oldModern=modern.phases.find(p=>p.from===2011);
 const modernRows=[
  [2011,2014,L('Российская Федерация','Russian Federation','Россия Федерациясы'),L('Столица — Москва. Внешний контур государства наследует границы РСФСР при распаде СССР.','The capital is Moscow. The state’s external outline inherited the RSFSR’s boundaries at the dissolution of the USSR.','Борбору — Москва. Мамлекеттин тышкы чеги СССР тараган учурдагы РСФСРдин чектерин улантат.')],
  [2014,2022,L('Россия · Крым и война в Донбассе','Russia · Crimea and the war in Donbas','Россия · Крым жана Донбасстагы согуш'),L('С 2014 года Россия контролирует Крым. Генеральная Ассамблея ООН подтверждает территориальную целостность Украины. В Донбассе идёт война; фактический контроль и международно признанные границы различаются.','Russia has controlled Crimea since 2014. The UN General Assembly reaffirmed Ukraine’s territorial integrity. War continued in Donbas; effective control and internationally recognised borders differed.','Россия 2014-жылдан Крымды көзөмөлдөйт. БУУнун Башкы Ассамблеясы Украинанын аймактык бүтүндүгүн ырастаган. Донбасста согуш жүргөн; иш жүзүндөгү көзөмөл менен эл аралык таанылган чек аралар айырмаланат.')],
  [2022,2027,L('Россия · война против Украины','Russia · war against Ukraine','Россия · Украинага каршы согуш'),L('24 февраля 2022 года Россия начала полномасштабное вторжение в Украину. Фронт меняется в ходе боевых действий. Объявленная Россией аннексия четырёх украинских областей не означает контроля над всей их территорией и не признана Генеральной Ассамблеей ООН.','On 24 February 2022 Russia launched its full-scale invasion of Ukraine. The front changes during the fighting. Russia’s declared annexation of four Ukrainian regions does not mean control of their entire territory and was rejected by the UN General Assembly.','2022-жылдын 24-февралында Россия Украинага кеңири басып кирген. Согуш маалында фронт өзгөрөт. Россия жарыялаган төрт украин облусунун аннексиясы алардын бүт аймагына көзөмөлдү билдирбейт жана БУУнун Башкы Ассамблеясы тарабынан таанылган эмес.')]
 ];
 modern.phases=modern.phases.filter(p=>p!==oldModern).concat(modernRows.map(([from,to,title,text])=>({...oldModern,from,to,title,text,period:L(from+'–'+(to-1),from+'–'+(to-1),from+'–'+(to-1)),sources:[...oldModern.sources,'russia147Modern']})));
 for(const key of ['areas','outlines'])c[key]=c[key].flatMap(a=>a.entry==='1991-russia'&&a.from===2011&&a.to===2027?modernRows.map(([from,to,title,text])=>{const n={...a,id:a.id+'-r147-'+from,from,to,title,text,sources:[...a.sources,'russia147Modern']};if(key==='areas')c.cartography.areas[n.id]=c.cartography.areas[a.id];return n;}):[a]);
 // Preserve the earlier Soviet-successor evidence on every split modern frame.
 // Its bibliography remains applicable; the reviewed interval now has three IDs.
 c.sovietReview.records=c.sovietReview.records.flatMap(r=>r.entry==='1991-russia'&&r.from===2011&&r.to===2027?modernRows.map(([from,to])=>({...r,id:r.id+'-r147-'+from,from,to})):[r]);
 c.russiaHistoryReview={version:1,date:'2026-12-03',added,records,sources:Object.keys(sources),precision:'regional reconstructions; chronicle dates identified; no claim of daily front lines'};
 return c;
}
module.exports={apply,sources};
