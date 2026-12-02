'use strict';
// Named historical stops, in travel order. Coordinates locate the settlements
// or valleys, not a surveyed seventh-century road. Never bend a route in SVG
// screen space or route it along a modern motorway.
const L=(ru,en,ky)=>[ru,en,ky];
const places={
 medina:[[39.6111,24.4672],L('Медина','Medina','Медина')],mecca:[[39.8262,21.4225],L('Мекка','Mecca','Мекке')],
 thawr:[[39.85,21.35],L('Гора Саур','Mount Thawr','Саур тоосу')],usfan:[[39.36,21.91],L('Усфан','Usfan','Усфан')],qudayd:[[39.56,22.31],L('Кудайд','Qudayd','Кудайд')],
 quba:[[39.617,24.439],L('Куба','Quba','Куба')],rawha:[[39.24,24.07],L('Ар-Рауха','Al-Rawha','Ар-Рауха')],badr:[[38.79,23.78],L('Бадр','Badr','Бадр')],
 uhud:[[39.613,24.503],L('Ухуд','Uhud','Ухуд')],huda:[[39.626,21.442],L('Худайбийя','Hudaybiyya','Худайбия')],marr:[[39.71,21.64],L('Марр аз-Захран','Marr al-Zahran','Марр аз-Захран')],
 khaybar:[[39.28,25.7],L('Хайбар','Khaybar','Хайбар')],wadi:[[37.92,26.61],L('Вади-аль-Кура','Wadi al-Qura','Вади-аль-Кура')],hijr:[[37.95,26.8],L('Аль-Хиджр','Al-Hijr','Аль-Хижр')],
 tabuk:[[36.58,28.38],L('Табук','Tabuk','Табук')],maan:[[35.735,30.195],L('Маан','Maan','Маан')],muta:[[35.7,31.0333],L('Мута','Muta','Мута')],
 taif:[[40.416,21.27],L('Таиф','Taif','Таиф')],hunayn:[[40.14,21.55],L('Хунайн · район долины','Hunayn · valley area','Хунайн · өрөөн аймагы')],
 arish:[[33.8,31.13],L('Аль-Ариш','Al-Arish','Аль-Ариш')],farama:[[32.55,31.04],L('Аль-Фарама · Пелусий','Al-Farama · Pelusium','Аль-Фарама · Пелусий')],fustat:[[31.23,30],L('Фустат · крепость Вавилон','Fustat · Babylon fortress','Фустат · Вавилон чеби')],
 hira:[[44.4,31.88],L('Аль-Хира','Al-Hira','Аль-Хира')],anbar:[[43.7,33.37],L('Аль-Анбар','Al-Anbar','Аль-Анбар')],ayn:[[43.49,32.57],L('Айн ат-Тамр','Ayn al-Tamr','Айн ат-Тамр')],
 ray:[[51.44,35.59],L('Рей','Rayy','Рей')],hamadan:[[48.52,34.8],L('Хамадан','Hamadan','Хамадан')],hulwan:[[45.87,34.46],L('Хульван','Hulwan','Хулван')],baghdad:[[44.37,33.34],L('Багдад','Baghdad','Багдад')]
};
const sources={
 routeSirah:{title:'Ибн Хишам. Ас-Сира ан-набавийя: Хиджра; походы на Бадр, Худайбийю, Мекку, Хайбар и Муту.',urls:['https://hadithunlocked.com/ibnhisham/49/8','https://hadithunlocked.com/history/2/28','https://islamansiklopedisi.org.tr/bedir-gazvesi','https://islamansiklopedisi.org.tr/mute-savasi','https://hadithunlocked.com/history/2/67']},
 routeTabuk:{title:'Ибн Хишам. Ас-Сира ан-набавийя: мечети и остановки между Мединой и Табуком. Сахих аль-Бухари, сообщения о прохождении аль-Хиджра.',urls:['https://hadithunlocked.com/ibnhisham/83/17','https://islamansiklopedisi.org.tr/tebuk-gazvesi']},
 routeEgypt:{title:'Аль-Балазури. Футух аль-булдан: завоевание Египта, аль-Ариш, аль-Фарама и Фустат.',urls:['https://en.wikisource.org/wiki/The_Origins_of_the_Islamic_State/Part_5/Chapter_1']},
 routeIraq:{title:'Аль-Балазури. Футух аль-булдан: аль-Хира, аль-Анбар и Айн ат-Тамр.',urls:['https://en.wikisource.org/wiki/The_Origins_of_the_Islamic_State/Part_9/Chapter_1']},
 routeTahir:{title:'Ат-Табари. Тарих ар-русул ва-ль-мулюк: события 195–198 годов хиджры. TDV İslâm Ansiklopedisi. Tâhir b. Hüseyin; Emîn.',urls:['https://islamansiklopedisi.org.tr/tahir-b-huseyin','https://islamansiklopedisi.org.tr/emin--abbasi']}
};
const note=L('Маршрут по историческим пунктам; участки между ними реконструированы.','Route through historical places; connecting sections are reconstructed.','Тарыхый жерлер аркылуу өткөн багыт; алардын ортосундагы тилкелер калыбына келтирилген.');
const rows=[
 ['atlas-622',622,['mecca','thawr','usfan','qudayd','quba','medina'],'routeSirah'],
 ['atlas-624',624,['medina','rawha','badr'],'routeSirah'],
 ['atlas-625',625,['medina','uhud'],'routeSirah'],
 ['atlas-628',628,['medina','rawha','qudayd','usfan','huda'],'routeSirah'],
 ['atlas-629',629,['medina','maan','muta'],'routeSirah'],
 ['atlas-630',630,['medina','rawha','qudayd','marr','mecca'],'routeSirah'],
 ['atlas-631',631,['medina','mecca'],'pilgrimage631'],
 ['tabuk-expedition-630',630,['medina','wadi','hijr','tabuk'],'routeTabuk'],
 ['islam-khaybar',628,['medina','khaybar'],'routeSirah'],
 ['islam-wadi-qura',628,['khaybar','wadi'],'routeSirah'],
 ['islam-anbar',633,['hira','anbar'],'routeIraq'],
 ['islam-ayn-tamr',633,['anbar','ayn'],'routeIraq'],
 ['islam-farama',640,['arish','farama'],'routeEgypt'],
 ['islam-babylon',641,['arish','farama','fustat'],'routeEgypt'],
 ['islam-baghdad-813',812,['ray','hamadan','hulwan','baghdad'],'routeTahir']
];
// Anonymous shaping points are geographic corridors, not additional stops
// attributed to a chronicler. Each bend stays within its adjacent stop segment.
const corridors={
 'medina|mecca':[[39.55,24.36],[39.44,24.24],[39.24,24.07],[39.06,23.8],[39.14,23.38],[39.29,22.97],[39.43,22.61],[39.56,22.31],[39.71,21.64]],
 'medina|maan':[[39.3,24.75],[38.68,25.42],[37.92,26.61],[37.95,26.8],[37.45,27.44],[36.58,28.38],[36.1,29.1],[35.8,29.7]],
 'medina|wadi':[[39.3,24.75],[39.03,25.05],[38.68,25.42],[38.41,25.85],[38.12,26.2]],
 'hijr|tabuk':[[37.77,27.07],[37.45,27.44],[37.22,27.78],[36.87,28.13]],
 'medina|rawha':[[39.55,24.36],[39.44,24.24]],'rawha|badr':[[39.05,24],[38.95,23.88]],
 'rawha|qudayd':[[39.06,23.8],[39.14,23.38],[39.29,22.97],[39.43,22.61]],
 'mecca|thawr':[[39.86,21.37]],'thawr|usfan':[[39.7,21.33],[39.51,21.46],[39.35,21.65]],
 'qudayd|quba':[[39.29,22.75],[39.07,23.19],[39.02,23.57],[39.25,23.94],[39.47,24.25]],
 'medina|khaybar':[[39.54,24.75],[39.41,25.08],[39.34,25.4]],
 'khaybar|wadi':[[39.05,25.92],[38.72,26.12],[38.34,26.38]],
 'farama|fustat':[[32.36,30.86],[32.08,30.58],[31.8,30.4],[31.53,30.23]],
 'hira|anbar':[[44.2,32.18],[44.1,32.5],[43.96,32.85],[43.81,33.1]],
 'ray|hamadan':[[51.02,35.5],[50.55,35.35],[49.87,35.15],[49.12,34.96]],
 'hamadan|hulwan':[[47.97,34.58],[47.15,34.35],[46.48,34.38]],
 'hulwan|baghdad':[[45.48,34.27],[45.05,33.96],[44.68,33.6]]
};
function route(stops){const out=[];stops.forEach((s,i)=>{if(i)out.push(...(corridors[stops[i-1]+'|'+s]||[]));out.push(places[s][0]);});return out;}
const records=rows.map(([id,year,stops,source])=>({id,year,stops,source,points:route(stops)}));
function apply(c){Object.assign(c.sources,sources);for(const r of records){const e=c.events.find(e=>e.id===r.id);if(!e)continue;Object.assign(e,{route:r.points,routeAccuracy:'reconstructed-corridor',routeNote:note,routeStops:r.stops.map(s=>places[s]),movementFrom:e.from,movementTo:e.to,...(r.id==='tabuk-expedition-630'?{hijriYear:9}:{})});e.sources=[...new Set([...e.sources,r.source])];}return c;}
module.exports={records,places,sources,note,apply,route};
