'use strict';
const G=require('./cartography-geometry.cjs'),F=require('./legacy-frontiers.cjs'),R=require('./to1960-reference.json');
const L=(ru,en,ky)=>[ru,en,ky],U=n=>G.union(R[n]),box=F.B;
const sources={
 sovietCentralAsia:{title:'Юрий Брегель. An Historical Atlas of Central Asia, 2003, карта 46: национальное размежевание 1924–1925 годов. Постановление Верховного Совета Казахской ССР от 21 января 1956 года о Бостандыкском районе и части земель Голодной степи.',urls:['https://turkistanilibrary.com/sites/default/files/-yuri_bregel-an_historical_atlas_of_central_asia.pdf','https://pubhtml5.com/poge/bdgd/basic/301-350']},
 sovietBaltic:{title:'Соглашение Эстонии и Латвии, 19 октября 1920 года, статья I: арбитраж Талленса от 1 июля 1920 года. League of Nations Treaty Series, vol. 17, p. 197. Латвийско-литовский арбитраж 1921 года.',urls:['https://treaties.un.org/doc/Publication/UNTS/LON/Volume%2017/v17.pdf','https://www.mfa.lt/storage/main/public/uploads/2024/10/1998-2.pdf']},
 sovietRiga:{title:'Мирный договор в Риге, 18 марта 1921 года, статья II. League of Nations Treaty Series, vol. 6, no. 149, pp. 123–127.',urls:['https://treaties.un.org/doc/Publication/UNTS/LON/Volume%206/v6.pdf']},
 sovietKhujand:{title:'Материалы о национально-территориальном размежевании и Ходжентском округе. Муаррих, 2017, № 1–2 (10), с. 142–145. Постановление ЦИК СССР от 5 декабря 1929 года о Таджикской ССР. Ю. Брегель. Исторический атлас Центральной Азии, карта 46.',urls:['https://istorik.tarena.tj/sites/default/files/Book-Istorik/2017/Muarikh_1-2_10_2017.pdf','https://base.garant.ru/3946698/']},
 soviet1936:{title:'Конституция СССР от 5 декабря 1936 года, исходная редакция: статьи 13, 22 и 26.',urls:['https://ru.wikisource.org/wiki/Конституция_СССР_(1936)/Исходная_редакция']},
 sovietMoldova:{title:'Закон СССР от 2 августа 1940 года «Об образовании Союзной Молдавской Советской Социалистической Республики». Указ от 4 ноября 1940 года об установлении границы между УССР и МССР.',urls:['https://www.prlib.ru/item/1311095','https://base.garant.ru/71672598/']},
 sovietCrimea1954:{title:'Указ Президиума Верховного Совета СССР от 19 февраля 1954 года о передаче Крымской области из РСФСР в УССР; закон СССР от 26 апреля 1954 года. Государственный архив Российской Федерации.',urls:['https://krym.rusarchives.ru/node/878','https://statearchive.ru/777']},
 sovietUkraine1991:{title:'Акт провозглашения независимости Украины, 24 августа 1991 года. Алма-Атинская декларация, 21 декабря 1991 года. Генеральная Ассамблея ООН, резолюция 68/262, 27 марта 2014 года.',urls:['https://digitallibrary.un.org/record/767883/files/A_RES_68_262-EN.pdf']}
};
// Extract the peninsula from the source coastline. The reference dataset uses
// present-day administration, which must not be backdated to Soviet times or
// mistaken for the internationally recognised post-1991 boundary.
const crimea=F.I(U('Russia'),box(31.5,44,36.65,46.25));
// Article II follows named settlements and rivers. This is a regional-scale
// reconstruction of that line, not surveyed treaty demarcation coordinates.
const rigaLine=[[28.7,55.7],[28.4,55.5],[28.1,55.2],[27.65,54.95],[27.45,54.65],[27.25,54.43],[27.35,54.2],[27.27,54.12],[27.2,54.03],[27.12,53.95],[27.05,53.8],[26.92,53.66],[26.9,53.5],[26.91,53.3],[26.91,53.1],[27.05,52.9],[27.2,52.7],[27.45,52.45],[27.5,52.2],[27.7,52.1],[27.7,52]];
const east=G.union([[...rigaLine,[32,52],[32,55.7]]]),sector=box(25.5,52,31,55.7);
const khujand=F.I(U('Tajikistan'),G.union([[[68.4,39.9],[69.2,39.9],[70.4,40.05],[70.9,40.1],[71.15,40.45],[70.8,41.15],[69.7,40.8],[68.4,40.6]]]));
const bostandyk=F.I(U('Uzbekistan'),G.union([[[69.5,41.5],[69.85,41.45],[70.4,41.5],[70.6,41.9],[71.1,42.1],[70.6,42.3],[70,42.1],[69.6,41.85]]]));
module.exports=c=>{
 Object.assign(c.sources,sources);const records=[];
 const shape=a=>c.cartography.shapes[c.cartography.areas[a.id]]||G.union(a.polygons);
 function put(a,p,source){a.polygons=p;a.points=p[0];a.sources=[...new Set([...a.sources,source])];a.sovietReviewed=source;a.approx=true;c.cartography.areas[a.id]=c.cartography.shapes.length;c.cartography.shapes.push(p);records.push({id:a.id,entry:a.entry,from:a.from,to:a.to,source});}
 function revise(ids,from,to,dates,source,change){c.areas=c.areas.flatMap(a=>{
  if(!ids.includes(a.entry)||a.to<=from||a.from>=to)return[a];
  const cuts=[a.from,...[from,to,...dates].filter(y=>a.from<y&&y<a.to),a.to].filter((x,i,a)=>a.indexOf(x)===i).sort((a,b)=>a-b);
  return cuts.slice(0,-1).map((y,i)=>{const n={...a,from:y,to:cuts[i+1]};if(cuts.length>2)n.id=a.id+'-soviet-'+y;if(y>=from&&y<to)put(n,change(shape(a),a.entry,y),source);else {c.cartography.areas[n.id]=c.cartography.areas[a.id];}if(c.cartography.kinds[a.id])c.cartography.kinds[n.id]=c.cartography.kinds[a.id];return n;});
 });}
 // Replace intersecting 11–16 vertex sketches by shared regional contours.
 // Bregel's map 46 supplies the dated exceptions to the reference geometry:
 // Karakalpak autonomy, Khujand and the pre-1956 Bostandyk sector.
 const karakalpak=G.union([require('./kazakh-geography.cjs').karakalpak]);
 revise(['late-kyrgyz-tianshan','1939-uzbek','1939-tajik','1939-turkmen'],1924,1946,[1929,1936],'sovietCentralAsia',(p,id,y)=>{
  if(id==='late-kyrgyz-tianshan')return U('Kyrgyzstan');
  if(id==='1939-tajik')return y<1929?G.difference(U('Tajikistan'),khujand):U('Tajikistan');
  if(id==='1939-turkmen')return U('Turkmenistan');
  let q=G.difference(U('Uzbekistan'),bostandyk);if(y<1936)q=G.difference(q,karakalpak);if(y<1929)q=G.merge([q,khujand]);return q;
 });
 revise(['early-kazakh','1939-uzbek'],1924,1956,[],'sovietCentralAsia',(p,id)=>id==='early-kazakh'?G.merge([p,bostandyk]):G.difference(p,bostandyk));
 revise(['early-kazakh','kazakh-review-karakalpak-rsfsr'],1924,1936,[],'sovietCentralAsia',p=>G.difference(p,U('Turkmenistan')));
 // Refine only the shared Baltic sectors. Eastern districts transferred to
 // the RSFSR in 1944 and the dated Klaipeda frames remain untouched.
 const estLat=box(21.5,57.1,27.7,58.2),latLith=box(21,55.5,27,56.8),vilnius=box(24,53.8,27,55.7);
 revise(['1918-estonia','1918-latvia'],1921,1946,[],'sovietBaltic',(p,id)=>G.merge([G.difference(p,estLat),F.I(U(id==='1918-estonia'?'Estonia':'Latvia'),estLat)]));
 revise(['1918-latvia','1918-lithuania'],1940,1946,[],'sovietBaltic',(p,id)=>G.merge([G.difference(p,latLith),F.I(U(id==='1918-latvia'?'Latvia':'Lithuania'),latLith)]));
 revise(['1789-belarus-russia','1918-lithuania'],1940,1946,[],'sovietBaltic',(p,id)=>G.merge([G.difference(p,vilnius),F.I(U(id==='1789-belarus-russia'?'Belarus':'Lithuania'),vilnius)]));
 const belarusOld=shape(c.areas.find(a=>a.entry==='1789-belarus-russia'&&a.from<=1921&&1921<a.to));
 const polandOld=shape(c.areas.find(a=>a.entry==='1815-warsaw'&&a.from===1921));
 const combined=G.merge([belarusOld,polandOld]);
 revise(['1815-warsaw','1789-belarus-russia'],1921,1939,[],'sovietRiga',(p,id)=>id==='1815-warsaw'?G.merge([G.difference(p,sector),G.difference(F.I(combined,sector),east)]):F.I(p,east));
 // The same treaty line bounds the Soviet external fill; otherwise the broad
 // union outline would still paint over the corrected Polish region.
 for(const a of c.outlines)if(['1939-ussr','1918-soviet-russia'].includes(a.entry)&&a.from>=1921&&a.to<=1939){a.polygons=G.merge([G.difference(a.polygons,G.difference(F.I(combined,sector),east)),F.I(belarusOld,east)]);a.points=a.polygons[0];a.sources=[...new Set([...a.sources,'sovietRiga'])];}
 // Khujand, Isfara, Kanibadam and Asht belong to Uzbekistan before 1929,
 // then to Tajikistan. Their district envelope is not Kyrgyz sovereignty.
 revise(['late-kyrgyz-tianshan','1939-uzbek','1939-tajik'],1919,1946,[1924,1929],'sovietKhujand',(p,id,y)=>id==='late-kyrgyz-tianshan'?G.difference(p,khujand):id==='1939-uzbek'?(y<1929?G.merge([p,khujand]):G.difference(p,khujand)):(y>=1929?G.merge([p,khujand]):G.difference(p,khujand)));
 revise(['1918-ukraine'],1920,2027,[1954,1991],'sovietCrimea1954',(p,id,y)=>y<1954?G.difference(p,crimea):G.merge([p,crimea]));
 revise(['1991-russia'],1991,2027,[],'sovietUkraine1991',p=>G.difference(p,crimea));
 for(const a of c.outlines)if(a.entry==='1991-russia'&&a.from>=1991){a.polygons=G.difference(a.polygons,crimea);a.points=a.polygons[0];a.sources=[...new Set([...a.sources,'sovietUkraine1991'])];}
 // The union keeps the peninsula before and after 1954; this was an internal
 // administrative transfer, not a change to the external Soviet border.
 const H=require('./late-helpers.cjs')(c,{start:610,max:2026}),m=c.entries.find(e=>e.id==='1991-moldova');
 const title=L('Молдавская ССР','Moldavian SSR','Молдавия ССРи'),text=L('2 августа 1940 года образована Молдавская ССР. В неё вошли центральная часть Бессарабии и шесть районов прежней Молдавской АССР на левом берегу Днестра. Граница с Украинской ССР уточнена 4 ноября 1940 года. В 1941–1944 годах территория находилась под румынской и германской оккупацией.','The Moldavian SSR was formed on 2 August 1940 from central Bessarabia and six districts of the former Moldavian ASSR east of the Dniester. Its boundary with the Ukrainian SSR was defined on 4 November 1940. Romanian and German occupation followed in 1941–1944.','Молдавия ССРи 1940-жылдын 2-августунда борбордук Бессарабиядан жана Днестрдин сол жээгиндеги мурдагы Молдавия АССРинин алты районунан түзүлгөн. Украина ССРи менен чек арасы 1940-жылдын 4-ноябрында такталган. 1941–1944-жылдары аймак Румыния менен Германиянын оккупациясында болгон.');
 m.phases.unshift(H.phase(1940,1991,title,text,['sovietMoldova'],{name:title,approx:false}));
 // Occupation frames already exist in the war layer. Retain them above the
 // republic's legal extent instead of treating occupation as a border treaty.
 const ma=H.area(m.id,1940,1991,U('Moldova'),{name:title,color:'#ab7773'});put(ma,U('Moldova'),'sovietMoldova');ma.frontierAdded=true;
 revise(['1918-ukraine'],1940,1991,[],'sovietMoldova',p=>G.difference(p,U('Moldova')));
 c.cartography.frontierRelations.push({member:m.id,owner:'1939-ussr',from:1940,to:1991,relationship:'province',source:'sovietMoldova'});
 c.cartography.frontierRelations.push({member:'1939-tajik',owner:'1939-uzbek',from:1924,to:1929,relationship:'province',source:'sovietKhujand'});
 // Make the 1954 administrative change and 1929 district transfer readable.
 H.event('soviet-review-crimea-1954',1954,'1918-ukraine','politics',[34.1,44.95],L('Крымская область передана Украинской ССР','Crimean Oblast transferred to the Ukrainian SSR','Крым облусу Украина ССРине өткөрүлдү'),L('Указ от 19 февраля и закон от 26 апреля 1954 года закрепили передачу Крымской области из РСФСР в Украинскую ССР. Внешняя граница СССР не изменилась.','The decree of 19 February and law of 26 April 1954 transferred Crimean Oblast from the RSFSR to the Ukrainian SSR. The external Soviet frontier did not change.','1954-жылдын 19-февралындагы жарлык жана 26-апрелиндеги мыйзам Крым облусун РСФСРден Украина ССРине өткөргөн. СССРдин тышкы чек арасы өзгөргөн эмес.'),['sovietCrimea1954']);
 H.event('soviet-review-khujand-1929',1929,'1939-tajik','politics',[69.63,40.28],L('Ходжентский округ · Таджикская ССР','Khujand district · Tajik SSR','Хожент округу · Тажик ССРи'),L('В 1929 году Ходжентский округ передан из Узбекской ССР в Таджикистан. Таджикская автономия преобразована в союзную республику; 5 декабря ЦИК СССР утвердил её вхождение непосредственно в Союз.','Khujand district was transferred from the Uzbek SSR to Tajikistan in 1929. Tajik autonomy became a union republic; on 5 December the USSR Central Executive Committee confirmed its direct membership of the Union.','1929-жылы Хожент округу Өзбек ССРинен Тажикстанга өткөрүлгөн. Тажик автономиясы союздук республикага айланып, 5-декабрда СССР БАКы анын Союзга түз киришин бекиткен.'),['sovietKhujand']);
 for(const a of c.areas.filter(a=>a.entry==='1918-ukraine'&&a.from>=1991))a.sources=[...new Set([...a.sources,'sovietUkraine1991'])];
 // Use the initial edition, not a later amended online text, for 1936 claims.
 if(c.sources.kazakh1936)c.sources.kazakh1936={...c.sources.kazakh1936,urls:sources.soviet1936.urls};
 c.sovietReview={version:1,records:c.areas.filter(a=>a.sovietReviewed).map(a=>({id:a.id,entry:a.entry,from:a.from,to:a.to,source:a.sovietReviewed})),scope:['Riga treaty sector','Central Asian republics','shared Baltic sectors','Khujand district','Crimea 1954 and post-1991 sovereignty','Moldavian SSR'],precision:'regional reconstructions; annual chronology'};return c;
};
module.exports.geography={crimea,khujand,rigaLine};module.exports.sources=sources;
