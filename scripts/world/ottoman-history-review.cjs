'use strict';
// Source-dated control, not a projection of the empire's maximum extent.
// Inland envelopes describe regional control; island edges follow the shared
// coast. They are not surveyed medieval administrative boundaries.
const G=require('./cartography-geometry.cjs'),coast=require('./coast-geometry.cjs'),{D,I}=require('./regional-review-146.cjs');
const L=s=>s.split('|'),P=p=>G.union([p]),B=(x,y,X,Y)=>P([[x,y],[X,y],[X,Y],[x,Y]]);
function island(b,p){const r=coast(B(...b)).filter(r=>G.signed(r)>0&&G.inside(r,p));if(r.length!==1)throw Error('Ottoman review island '+p);return r;}
const shapes={
 rhodes:island([27.6,35.85,28.3,36.5],[28,36.2]),
 cyprus:island([32.1,34.5,34.65,35.75],[33.36,35.17]),
 crete:island([23.4,34.8,26.4,35.75],[25,35.2]),
 gallipoli:coast(P([[26.15,40.03],[26.38,40.01],[26.76,40.38],[26.86,40.5],[26.66,40.62],[26.4,40.48],[26.18,40.28]])),
 belgrade:P([[20.425,44.817],[20.45,44.827],[20.49,44.818],[20.54,44.785],[20.5,44.748],[20.445,44.755],[20.41,44.783]]),
 belgradeFort:P([[20.446,44.82],[20.451,44.826],[20.458,44.823],[20.46,44.818],[20.452,44.816]]),
 // The city and its plain, not the whole changing eyalet of Temesvar.
 timisoara:P([[21.06,45.67],[21.22,45.62],[21.43,45.69],[21.46,45.82],[21.29,45.9],[21.09,45.84],[21.02,45.76]]),
 // Edirne and the corridor east of the Maritsa; no transfer of western Thrace.
 edirne:coast(P([[26.26,41.35],[26.38,41.49],[26.51,41.61],[26.51,41.72],[26.62,41.87],[26.79,41.94],[27.03,42.03],[27.34,41.98],[27.64,41.98],[28.1,41.95],[28.35,41.63],[28.07,41.27],[27.53,41.0],[26.91,40.78],[26.58,41.0]])),
 salonika:coast(P([[22.75,40.49],[23.04,40.47],[23.15,40.64],[23.04,40.79],[22.78,40.78],[22.67,40.64]])),
 istanbul:coast(P([[28.7,40.93],[29.18,40.9],[29.26,41.1],[29.15,41.3],[28.9,41.29],[28.68,41.15]]))
};
Object.assign(shapes,{
 athens:P([[23.67,37.94],[23.73,37.92],[23.79,37.96],[23.79,38.025],[23.71,38.04],[23.665,38.0]]),
 acropolis:P([[23.723,37.9705],[23.729,37.9705],[23.731,37.974],[23.724,37.9745]]),
 smyrna:coast(P([[27.05,38.35],[27.22,38.34],[27.31,38.43],[27.23,38.53],[27.06,38.52],[26.99,38.44]])),
 baghdad:P([[44.2,33.22],[44.36,33.15],[44.55,33.26],[44.57,33.41],[44.42,33.49],[44.25,33.43],[44.15,33.33]]),
 tripoli:coast(P([[13.05,32.78],[13.28,32.77],[13.38,32.9],[13.3,33.02],[13.08,33.02],[12.98,32.9]]))
});
const famagusta=I(shapes.cyprus,P([[33.87,35.08],[33.98,35.08],[34.02,35.16],[33.96,35.22],[33.87,35.2],[33.84,35.14]]));
const candia=I(shapes.crete,P([[25.095,35.31],[25.15,35.305],[25.18,35.34],[25.145,35.37],[25.1,35.355]]));
const sources={
 ott150Gallipoli:{title:'Feridun Emecen. Gelibolu. TDV İslâm Ansiklopedisi, 1996: 1354, 1366–1367, 1377; Kemalpaşazâde, Tevârîh-i Âl-i Osmân, II. Millî Mücadele Döneminde Gelibolu, Türkiye Bilimler Akademisi.',urls:['https://islamansiklopedisi.org.tr/gelibolu','https://www.tuba.gov.tr/files/yayinlar/tarih-serisi/TUBA-978-625-8352-72-6_ch04.pdf']},
 ott150Belgrade:{title:'City of Belgrade. History: chronology of 1427, 1521, 1688, 1690, 1717, 1739, 1789, 1791, 1806, 1813, 1830 and 1867. Divna Đurić-Zamolo. Belgrad. TDV İslâm Ansiklopedisi, 1992.',urls:['https://www.beograd.rs/en/discover-belgrade/a2014/History.html','https://islamansiklopedisi.org.tr/belgrad']},
 ott150Temesvar:{title:'Mihai Maxim. Tımışvar. TDV İslâm Ansiklopedisi, 2012: Ottoman registers TD 290, 364, 579; conquest in 1552 and surrender in October 1716. Politehnica University of Timişoara. City of Timişoara.',urls:['https://islamansiklopedisi.org.tr/timisvar','https://www.ct.upt.ro/sdss/timisoara.htm']},
 ott150Rhodes:{title:'Sovereign Military Order of Malta. From the 11th century to the present day: Rhodes, 1310. Machiel Kiel. Rodos. TDV İslâm Ansiklopedisi, 2008. Exchanges of Notes on the Administration of the Dodecanese, 31 March and 7 April 1947, UK Treaty Series 39 (1947).',urls:['https://www.orderofmalta.int/history/11-century-to-the-present-day/','https://islamansiklopedisi.org.tr/rodos','https://treaties.fcdo.gov.uk/data/Library2/pdf/1947-TS0039.pdf','https://foundation.parliament.gr/en/node/395']},
 ott150Cyprus:{title:'Cyprus Deputy Ministry of Tourism. A Guide to Cyprus, 2024, pp. 10–11. Leventis Municipal Museum of Nicosia. Venetian Period. Cyprus: A Historical Overview, 2011, p. 14. Catherine Otten-Froux et al. Famagusta, Volume II: Genoese Famagusta 1373/74–1464, Brepols, 2020.',urls:['https://www.brepols.net/products/IS-9782503590417-1','https://www.visitcyprus.com/wp-content/uploads/2024/09/A_GUIDE_TO_CYPRUS_-_English_WEB_VERSION_15_5_24.pdf','https://leventismuseum.org.cy/venetian-period/','https://www.mfa.gov.cy/mfa/Embassies/Embassy_Warsaw.nsf/All/85998E6B7AD7E574C1257AE700446FF3/$file/Cyprus,+A+Historical+Overview+(2011).pdf']},
 ott150Crete:{title:'Royal Collection Trust. Siege of Candia, 1648, RCIN 723080; François Collignon, map of Candia, 1669, RCIN 723138. Chania municipal historical archive: Ottoman empire. The Eastern Mediterranean under Ottoman Rule: Crete 1645–1840, Institute for Mediterranean Studies, 2011. Girit, TDV İslâm Ansiklopedisi.',urls:['https://militarymaps.rct.uk/other-17th-century-conflicts/siege-of-candia-1648','https://www.rct.uk/collection/723138','https://chaniahistory.gr/en/ottoman-empire/','https://ims.forth.gr/en/download?url=%2Fuploads%2Fpubs%2F978-960-524-691-4.pdf','https://islamansiklopedisi.org.tr/girit']},
 ott150Thrace:{title:'J. G. Bartholomew. A Literary and Historical Atlas of Europe, 1910, p. 93: Changes in Turkey in Europe, 1856–1878. M. Tayyib Gökbilgin. Edirne. TDV İslâm Ansiklopedisi, 1994. Turkish Ministry of Education: chronology, 1922.',urls:['https://etc.usf.edu/maps/pages/1900/1928/1928.htm','https://islamansiklopedisi.org.tr/edirne','https://meb.gov.tr/ataturk/Hayati/Kronoloji']},
 ott150End:{title:'House of Commons. Parliamentary Debates, 16 July 1923: military occupation of Constantinople and the Dardanelles since the 1918 armistice. TBMM Resolution 308, 1 November 1922; Türkiye’nin Parlamenter Rejim Tecrübesi, pp. 124–127. Turkish Ministry of Culture, chronology 1922.',urls:['https://hansard.parliament.uk/commons/1923-07-16/debates/67bbf85f-f123-43a3-8abe-b80d112e3c02/ORALANSWERSTOQUESTIONS','https://cdn.tbmm.gov.tr/TbmmWeb/Yayinlar/Dosya/338840aa-508c-482f-a7dd-fd19f0254f3c.pdf','https://www.ktb.gov.tr/EN-103933/1922.html']},
 ott150Salonika:{title:'Hellenic Army. Liberation of Thessaloniki: surrender, 26 October 1912 (Julian calendar).',urls:['https://stelexi.army.gr/en/events/liberation-of-thessaloniki/']}
};
function apply(c){
 Object.assign(sources,{
  ott150Athens:{title:'Hellenic Parliament Foundation. Strolling Through the Athens of Travelers: historical timeline. Acropolis Museum. Museum history. Greek National Hellenic Research Foundation. Athens in the 19th century. Ottoman State Archives, HAT 855/38228-C (28 June 1821), in Revolutionary Athens through Ottoman Eyes, Gennadius Library, 2019.',urls:['https://www.hellenicparliament.gr/UserFiles/8c3e9046-78fb-48f4-bd82-bbba28ca1ef5/Strolling_Through_the_Athens_of_Travelers.pdf','https://www.theacropolismuseum.gr/en/museum-history','https://archaeologia.eie.gr/archaeologia/en/chapter_more_9.html']},
  ott150Smyrna:{title:'Mübahat S. Kütükoğlu. İzmir. TDV İslâm Ansiklopedisi, 2001: Ottoman acquisition, 1424; Greek occupation, 15 May 1919–9 September 1922.',urls:['https://islamansiklopedisi.org.tr/izmir']},
  ott150Baghdad:{title:'General F. S. Maude. Despatch on operations leading to the capture of Baghdad on 11 March 1917. Commonwealth of Australia Gazette, 1917, no. 208. National Army Museum, collection 2024-05-6-1-7, photograph of occupied Baghdad, 1917.',urls:['https://www.legislation.gov.au/files/gazettes/historic/1917/1917GN208.pdf','https://collection.nam.ac.uk/detail.php?acc=2024-05-6-1-7']},
  ott150Tripoli:{title:'Imperial War Museums. Turkish Italian War — The Invasion of Tripoli, film IWM 1123, 1911. Library of Congress. Italians taking possession of Tripoli, photograph 2014689838.',urls:['https://film.iwmcollections.org.uk/record/2054','https://www.loc.gov/item/2014689838/']}
 });
 Object.assign(c.sources,sources);const H=require('./late-helpers.cjs')(c,{start:1300,max:2026});const allocations=[],added=[],events=[],records=[];
 const O='late-ottoman',V='early-venice',GR='1848-greece';
 function original(id,y){const a=c.areas.find(a=>a.entry===id&&a.from<=y&&y<a.to),o=c.outlines.find(a=>a.entry===id&&a.from<=y&&y<a.to);return o?.polygons||c.cartography.shapes[c.cartography.areas[a?.id]]||a?.polygons||[];}
 function rule(shape,from,to,owner,source){allocations.push({shape,from,to,owner,source});}
 function add(id,coord,name,stages,refs){
  H.entry(id,id==='ott150-tripoli'?'africa':'eurasia','state',coord,L(name),stages.map(s=>H.phase(s.from,s.to,L(s.name||name),L(s.text),refs,{approx:false,name:L(s.name||name)})));added.push(id);
  for(const s of stages){const a=H.area(id,s.from,s.to,s.shape,{name:L(s.name||name),color:s.color||'#a99673'});Object.assign(a,{frontierAdded:true,label:coord,geographyPrecision:'regional',geometry:'sourced-regional-reconstruction',...(s.occupation?{relationship:'occupation'}:{})});
   const owner=s.owner||id;rule(s.shape,s.from,s.to,owner,refs[0]);
   if(s.owner){c.cartography.frontierRelations??=[];c.cartography.frontierRelations.push({owner:s.owner,member:id,from:s.from,to:s.to,relationship:'province',source:refs[0]});}
  }
 }
 function event(key,year,entry,coord,title,text,source,kind='war'){const id='ott150-'+key;H.event(id,year,entry,kind,coord,L(title),L(text),[source]);events.push(id);}
 // Transfers within a calendar year are described in cards; annual fills show
 // the controller at the end of that year, never interpolate a future conquest.
 const gall=shapes.gallipoli;
 add('ott150-gallipoli',[26.67,40.41],'Галлиполи|Gallipoli|Галлиполи',[
  {from:1354,to:1366,shape:gall,owner:O,text:'В 1354 году османы занимают Галлиполи после землетрясения.|The Ottomans took Gallipoli after the earthquake of 1354.|Осмондор 1354-жылкы жер титирөөдөн кийин Галлиполи шаарын ээлеген.'},
  {from:1366,to:1367,shape:gall,name:'Галлиполи · войска Амадея Савойского|Gallipoli · Amadeus of Savoy’s troops|Галлиполи · Савойялык Амадейдин аскерлери',occupation:true,text:'В августе 1366 года город захватили войска Амадея VI.|Amadeus VI’s troops captured the town in August 1366.|1366-жылдын августунда шаарды Амадей VIнын аскерлери алган.'},
  {from:1367,to:1377,shape:gall,owner:'late-rum',text:'В 1367 году Галлиполи передан Римской империи; в 1377 году возвращён османам.|Gallipoli passed to the Roman Empire in 1367 and returned to the Ottomans in 1377.|Галлиполи 1367-жылы Рим империясына өтүп, 1377-жылы осмондорго кайтарылган.'},
  {from:1377,to:1918,shape:gall,owner:O,text:'Османский порт и переправа между Анатолией и европейскими владениями.|An Ottoman port and crossing between Anatolia and the European domains.|Анадолу менен Европадагы ээликтерди байланыштырган Осмон порту жана өткөөлү.'},
  {from:1918,to:1920,shape:gall,occupation:true,name:'Галлиполи · союзная оккупация|Gallipoli · Allied occupation|Галлиполи · союздаштардын оккупациясы',text:'После Мудросского перемирия район проливов занимают союзные войска.|Allied troops occupy the Straits following the Armistice of Mudros.|Мудрос элдешүүсүнөн кийин союздаш аскерлер кысыктарды ээлеген.'},
  {from:1920,to:1922,shape:gall,owner:GR,text:'Греческий контроль в период войны в Малой Азии. В ноябре 1922 года управление передано правительству Великого национального собрания.|Greek control during the Asia Minor war. Administration passes to the Grand National Assembly government in November 1922.|Кичи Азиядагы согуш учурунда грек көзөмөлүндө болгон. 1922-жылдын ноябрында башкаруу Улуу улуттук жыйындын өкмөтүнө өткөн.'}
 ],['ott150Gallipoli']);
 const rh=shapes.rhodes;
 add('ott150-rhodes',[28,36.2],'Родос|Rhodes|Родос',[
  {from:1310,to:1522,shape:rh,name:'Родос · госпитальеры|Rhodes · Hospitallers|Родос · госпитальерлер',text:'К 1310 году остров становится владением ордена госпитальеров.|By 1310 the island becomes a possession of the Hospitaller order.|1310-жылга карата арал госпитальерлер орденинин ээлигине айланган.'},
  {from:1522,to:1912,shape:rh,owner:O,text:'После осады 1522 года Родос переходит под османскую власть.|Rhodes came under Ottoman rule after the siege of 1522.|1522-жылкы курчоодон кийин Родос Осмон бийлигине өткөн.'},
  {from:1912,to:1943,shape:rh,owner:'1914-italy',text:'Итальянские войска заняли остров в 1912 году; итальянская администрация сохранялась до 1943 года.|Italian troops occupied the island in 1912; Italian administration lasted until 1943.|Италиялык аскерлер аралды 1912-жылы ээлеген; италиялык башкаруу 1943-жылга чейин уланган.'},
  {from:1943,to:1945,shape:rh,occupation:true,name:'Родос · германская оккупация|Rhodes · German occupation|Родос · герман оккупациясы',text:'Германские войска контролируют остров.|German forces control the island.|Аралды герман аскерлери көзөмөлдөйт.'},
  {from:1945,to:1947,shape:rh,occupation:true,name:'Родос · британская военная администрация|Rhodes · British military administration|Родос · британ аскердик башкаруусу',text:'После капитуляции германского гарнизона действует британская военная администрация.|British military administration followed the German garrison’s surrender.|Герман гарнизону багынгандан кийин британ аскердик башкаруусу орногон.'},
  {from:1947,to:2027,shape:rh,owner:GR,text:'31 марта 1947 года управление Додеканесом передано Греции.|Administration of the Dodecanese passed to Greece on 31 March 1947.|1947-жылдын 31-мартында Додеканести башкаруу Грецияга өткөрүлгөн.'}
 ],['ott150Rhodes']);
 // Cyprus is not a Mamluk province: tribute and political ownership differ.
 add('ott150-cyprus',[33.36,35.17],'Кипр|Cyprus|Кипр',[
  {from:1300,to:1373,shape:shapes.cyprus,name:'Кипрское королевство|Kingdom of Cyprus|Кипр королдугу',text:'Кипрское королевство династии Лузиньянов.|The Lusignan Kingdom of Cyprus.|Лузиньяндар династиясынын Кипр королдугу.'},
  {from:1373,to:1464,shape:D(shapes.cyprus,famagusta),name:'Кипрское королевство|Kingdom of Cyprus|Кипр королдугу',text:'Лузиньяны правят большей частью Кипра; Фамагусту удерживает Генуя. С 1426 года королевство выплачивает дань мамлюкам.|The Lusignans govern most of Cyprus; Genoa holds Famagusta. The kingdom pays tribute to the Mamluks from 1426.|Лузиньяндар Кипрдин көп бөлүгүн башкарат; Фамагуста Генуянын колунда. Королдук 1426-жылдан тартып мамлюктарга салык төлөйт.'},
  {from:1464,to:1489,shape:shapes.cyprus,name:'Кипрское королевство|Kingdom of Cyprus|Кипр королдугу',text:'Фамагуста возвращена королевству. В 1489 году остров переходит Венеции.|Famagusta has returned to the kingdom. Cyprus passes to Venice in 1489.|Фамагуста королдукка кайтарылган. Кипр 1489-жылы Венецияга өтөт.'},
  {from:1489,to:1570,shape:shapes.cyprus,owner:V,text:'Венецианское управление островом.|Venetian administration of the island.|Аралдын венециялык башкаруусу.'},
  {from:1570,to:1571,shape:D(shapes.cyprus,famagusta),owner:O,text:'Никосия взята в 1570 году; Фамагуста продолжает сопротивление до 1571 года.|Nicosia fell in 1570; Famagusta resisted until 1571.|Никосия 1570-жылы алынган; Фамагуста 1571-жылга чейин каршылык көрсөткөн.'},
  {from:1571,to:1878,shape:shapes.cyprus,owner:O,text:'После падения Фамагусты остров находится под османской властью. В 1878 году управление передано Британии.|After Famagusta fell, the island was under Ottoman rule. Administration passed to Britain in 1878.|Фамагуста алынгандан кийин арал Осмон бийлигинде болгон. Башкаруу 1878-жылы Британияга өткөн.'}
 ],['ott150Cyprus']);
 add('ott150-famagusta',[33.94,35.12],'Фамагуста|Famagusta|Фамагуста',[
  {from:1373,to:1464,shape:famagusta,name:'Фамагуста · Генуя|Famagusta · Genoa|Фамагуста · Генуя',text:'Генуэзское владение в порту Фамагусты.|A Genoese possession at the port of Famagusta.|Фамагуста портундагы Генуя ээлиги.'},
  {from:1570,to:1571,shape:famagusta,owner:V,text:'Венецианская крепость выдерживает осаду до августа 1571 года.|The Venetian fortress withstands the siege until August 1571.|Венециялык чеп 1571-жылдын августуна чейин курчоого туруштук берген.'}
 ],['ott150Cyprus']);
 const west=I(shapes.crete,P([[23.88,35.44],[24.04,35.4],[24.2,35.44],[24.2,35.62],[23.89,35.62]]));
 const middle=I(shapes.crete,P([[23.45,35.53],[23.54,35.33],[23.85,35.24],[24.1,35.24],[24.33,35.26],[24.57,35.29],[24.66,35.43],[24.51,35.57],[24.2,35.7],[23.6,35.74]]));
 const cr=[{from:1300,to:1645,shape:shapes.crete},{from:1645,to:1646,shape:D(shapes.crete,west)},{from:1646,to:1648,shape:D(shapes.crete,middle)},{from:1648,to:1669,shape:candia}];
 add('ott150-venetian-crete',[25.13,35.34],'Крит · Венеция|Crete · Venice|Крит · Венеция',cr.map(s=>({...s,owner:s.from>=1454?V:undefined,text:'Венецианские владения на Крите. Ханья потеряна в 1645 году, Ретимнон — в 1646, Кандия — в 1669.|Venetian possessions on Crete. Chania was lost in 1645, Rethymno in 1646 and Candia in 1669.|Криттеги Венеция ээликтери. Ханья 1645-жылы, Ретимнон 1646-жылы, Кандия 1669-жылы колдон кеткен.'})),['ott150Crete']);
 // Split Venice's long early stage at the beginning of its existing world entry.
 const ve=c.entries.find(e=>e.id==='ott150-venetian-crete');
 c.cartography.frontierRelations.push({owner:V,member:ve.id,from:1454,to:1669,relationship:'province',source:'ott150Crete'});
 allocations.find(a=>a.owner===ve.id&&a.from===1300).to=1454;rule(shapes.crete,1454,1645,V,'ott150Crete');
 for(const [from,to,shape]of [[1645,1646,west],[1646,1648,middle],[1648,1669,D(shapes.crete,candia)],[1669,1898,shapes.crete]])rule(shape,from,to,O,'ott150Crete');
 // Belgrade on the south bank: do not annex Zemun or Pančevo with the city.
 const b=shapes.belgrade,bf=I(b,shapes.belgradeFort);
 const bs=[[1427,1454,null],[1454,1521,'early-hungary'],[1521,1688,O],[1688,1690,'early-austria'],[1690,1717,O],[1717,1739,'early-austria'],[1739,1789,O],[1789,1791,'early-austria'],[1791,1806,O],[1806,1813,null],[1813,1830,O],[1830,1849,null],[1849,1867,'1914-serbia']];
 add('ott150-belgrade',[20.46,44.81],'Белград|Belgrade|Белград',bs.map(([from,to,owner])=>({from,to,owner,shape:from>=1830?D(b,bf):b,name:from<1521?'Белград · Венгерская корона|Belgrade · Hungarian Crown|Белград · Венгр таажысы':from===1806?'Белград · сербское восстание|Belgrade · Serbian uprising|Белград · серб көтөрүлүшү':from>=1830?'Белград · Сербское княжество|Belgrade · Principality of Serbia|Белград · Серб княздыгы':undefined,text:from>=1830?'Город управляется Сербским княжеством; османский гарнизон остаётся в крепости до 1867 года.|The Principality of Serbia administers the town; an Ottoman garrison remains in the fortress until 1867.|Шаарды Серб княздыгы башкарат; Осмон гарнизону чепте 1867-жылга чейин калган.':from===1806?'Сербские повстанцы овладевают городом; османы возвращаются в 1813 году.|Serbian insurgents take the town; Ottoman forces return in 1813.|Серб козголоңчулары шаарды ээлеген; Осмон аскерлери 1813-жылы кайтып келген.':'Крепость у слияния Савы и Дуная. Османское завоевание относится к 1521 году; позднее город неоднократно меняет владельца.|A fortress at the Sava–Danube confluence. Ottoman conquest dates to 1521; the town later changes hands repeatedly.|Сава менен Дунай кошулган жердеги чеп. Осмондор 1521-жылы алган; кийин шаар бир нече жолу колдон колго өткөн.'})),['ott150Belgrade']);
 add('ott150-belgrade-fort',[20.453,44.821],'Белградская крепость · османский гарнизон|Belgrade fortress · Ottoman garrison|Белград чеби · Осмон гарнизону',[{from:1830,to:1867,shape:bf,owner:O,text:'Османский гарнизон покидает крепость в 1867 году.|The Ottoman garrison leaves the fortress in 1867.|Осмон гарнизону чептен 1867-жылы кеткен.'}],['ott150Belgrade']);
 rule(b,1867,1915,'1914-serbia','ott150Belgrade');
 add('ott150-temesvar',[21.23,45.75],'Темешвар|Temesvar|Темешвар',[
  {from:1454,to:1541,shape:shapes.timisoara,owner:'early-hungary',text:'Венгерский город в Банате.|A Hungarian town in the Banat.|Банаттагы венгр шаары.'},
  {from:1541,to:1551,shape:shapes.timisoara,owner:'early-transylvania',text:'Темешвар относится к владениям восточного Венгерского королевства.|Temesvar belongs to the eastern Hungarian realm.|Темешвар чыгыш Венгр королдугунун ээликтерине кирет.'},
  {from:1551,to:1552,shape:shapes.timisoara,owner:'early-austria',text:'Габсбургский гарнизон удерживает крепость.|A Habsburg garrison holds the fortress.|Чепти Габсбург гарнизону кармап турат.'},
  {from:1552,to:1716,shape:shapes.timisoara,owner:O,text:'Крепость взята в июле 1552 года и стала центром османской провинции.|Captured in July 1552, the fortress became an Ottoman provincial capital.|1552-жылдын июлунда алынган чеп Осмон провинциясынын борбору болгон.'},
  {from:1716,to:1918,shape:shapes.timisoara,owner:'early-austria',text:'В октябре 1716 года крепость сдалась войскам Габсбургов.|The fortress surrendered to Habsburg forces in October 1716.|1716-жылдын октябрында чеп Габсбург аскерлерине багынган.'}
 ],['ott150Temesvar']);
 add('ott150-russian-edirne',[26.55,41.68],'Эдирне · российская оккупация|Edirne · Russian occupation|Эдирне · орус оккупациясы',[{from:1878,to:1879,shape:shapes.edirne,occupation:true,text:'Российские войска находились в Эдирне с января 1878 до марта 1879 года.|Russian troops held Edirne from January 1878 to March 1879.|Орус аскерлери Эдирнени 1878-жылдын январынан 1879-жылдын мартына чейин кармаган.'}],['ott150Thrace']);
 rule(shapes.edirne,1879,1920,O,'ott150Thrace');rule(shapes.edirne,1920,1922,GR,'ott150Thrace');
 rule(shapes.salonika,1912,1913,GR,'ott150Salonika');
 add('ott150-istanbul-occupation',[28.97,41.01],'Стамбул · союзная оккупация|Istanbul · Allied occupation|Стамбул · союздаштардын оккупациясы',[{from:1918,to:1923,shape:shapes.istanbul,occupation:true,text:'Союзные войска занимают Стамбул в ноябре 1918 года; оккупация завершается в октябре 1923 года.|Allied troops occupy Istanbul in November 1918; the occupation ends in October 1923.|Союздаш аскерлер Стамбулду 1918-жылдын ноябрында ээлеп, оккупация 1923-жылдын октябрында аяктаган.'}],['ott150End']);
 // The sultanate ended in 1922, before the republic was proclaimed in 1923.
 const ot=c.entries.find(e=>e.id===O);for(const p of ot.phases)if(p.to===1923){p.to=1922;p.period=L('1919–1921|1919–1921|1919–1921');}
 for(const a of c.areas.filter(a=>a.entry===O&&a.to===1923))a.to=1922;
 const tr=c.entries.find(e=>e.id==='1939-turkey'),tn=L('Турция · правительство Великого национального собрания|Türkiye · Grand National Assembly government|Түркия · Улуу улуттук жыйындын өкмөтү');
 tr.phases.unshift(H.phase(1922,1923,tn,L('Султанат упразднён 1 ноября 1922 года. Восточная Фракия передана правительству Великого национального собрания; союзные войска остаются в Стамбуле до 1923 года.|The sultanate was abolished on 1 November 1922. Eastern Thrace passed to the Grand National Assembly government; Allied troops remained in Istanbul until 1923.|Султандык 1922-жылдын 1-ноябрында жоюлган. Чыгыш Фракия Улуу улуттук жыйындын өкмөтүнө өткөн; союздаш аскерлер Стамбулда 1923-жылга чейин калган.'),['ott150End','ott150Thrace'],{approx:false,name:tn}));
 const turkey1922=G.merge([original('1939-turkey',1923),shapes.edirne,gall]);const ta=H.area('1939-turkey',1922,1923,D(turkey1922,shapes.istanbul),{name:tn,color:'#a48157'});ta.frontierAdded=true;
 rule(shapes.edirne,1922,1923,'1939-turkey','ott150Thrace');
 rule(gall,1922,2027,'1939-turkey','ott150Gallipoli');
 rule(shapes.istanbul,1923,2027,'1939-turkey','ott150End');
 // Town and citadel can change hands in different years. Keep the Acropolis
 // separate during the two sieges rather than tinting all Athens twice.
 const ath=shapes.athens,acr=I(ath,shapes.acropolis);
 add('ott150-athens',[23.73,37.98],'Афины|Athens|Афины',[
  {from:1456,to:1458,shape:D(ath,acr),owner:O,text:'Нижний город перешёл османам в 1456 году; Акрополь держался до 1458 года.|The lower town passed to the Ottomans in 1456; the Acropolis held out until 1458.|Төмөнкү шаар 1456-жылы осмондорго өткөн; Акрополь 1458-жылга чейин каршылык көрсөткөн.'},
  {from:1458,to:1687,shape:ath,owner:O,text:'Афины под османской властью.|Athens under Ottoman rule.|Афины Осмон бийлигинде.'},
  {from:1687,to:1688,shape:ath,owner:V,text:'Венецианские войска овладели Афинами в 1687 году и оставили их в 1688 году.|Venetian troops took Athens in 1687 and evacuated it in 1688.|Венеция аскерлери Афиныны 1687-жылы алып, 1688-жылы таштап кеткен.'},
  {from:1688,to:1821,shape:ath,owner:O,text:'После ухода венецианцев восстановлено османское управление.|Ottoman administration resumed after the Venetian evacuation.|Венециялыктар кеткенден кийин Осмон башкаруусу калыбына келген.'},
  {from:1821,to:1822,shape:D(ath,acr),owner:GR,text:'Греческие повстанцы удерживают город; османский гарнизон остаётся на Акрополе до 1822 года.|Greek insurgents hold the town; the Ottoman garrison remains on the Acropolis until 1822.|Грек козголоңчулары шаарды кармайт; Осмон гарнизону Акрополдо 1822-жылга чейин калган.'},
  {from:1822,to:1826,shape:ath,owner:GR,text:'Афины и Акрополь под греческим контролем.|Athens and the Acropolis under Greek control.|Афины менен Акрополь грек көзөмөлүндө.'},
  {from:1826,to:1827,shape:D(ath,acr),owner:O,text:'Османские войска возвращают город; греческий гарнизон обороняет Акрополь.|Ottoman forces retake the town; the Greek garrison defends the Acropolis.|Осмон аскерлери шаарды кайтарып алган; грек гарнизону Акрополду коргогон.'},
  {from:1827,to:1833,shape:ath,owner:O,text:'После капитуляции Акрополя османский гарнизон остаётся до 1833 года.|After the Acropolis surrendered, the Ottoman garrison remained until 1833.|Акрополь багынгандан кийин Осмон гарнизону 1833-жылга чейин калган.'}
 ],['ott150Athens']);
 add('ott150-acropolis',[23.727,37.972],'Акрополь|Acropolis|Акрополь',[
  {from:1456,to:1458,shape:acr,name:'Акрополь · Афинское герцогство|Acropolis · Duchy of Athens|Акрополь · Афины герцогдугу',text:'Последняя крепость герцогства в Афинах.|The duchy’s last fortress in Athens.|Герцогдуктун Афиныдагы акыркы чеби.'},
  {from:1821,to:1822,shape:acr,owner:O,text:'Османский гарнизон в осаждённом Акрополе.|The Ottoman garrison in the besieged Acropolis.|Курчалган Акрополдогу Осмон гарнизону.'},
  {from:1826,to:1827,shape:acr,owner:GR,text:'Греческая оборона Акрополя до капитуляции 1827 года.|Greek defence of the Acropolis until its surrender in 1827.|1827-жылкы багынууга чейин Акрополду гректер коргогон.'}
 ],['ott150Athens']);
 rule(ath,1833,1849,GR,'ott150Athens');
 rule(shapes.smyrna,1424,1919,O,'ott150Smyrna');rule(shapes.smyrna,1919,1922,GR,'ott150Smyrna');rule(shapes.smyrna,1922,1923,'1939-turkey','ott150Smyrna');
 add('ott150-baghdad',[44.36,33.31],'Багдад · британско-индийские войска|Baghdad · British-Indian troops|Багдад · британ-индия аскерлери',[{from:1917,to:1919,shape:shapes.baghdad,occupation:true,text:'11 марта 1917 года британско-индийские войска занимают Багдад после отхода османской армии.|British-Indian forces enter Baghdad on 11 March 1917 after the Ottoman army withdraws.|Осмон армиясы чегингенден кийин британ-индия аскерлери Багдадга 1917-жылдын 11-мартында кирген.'}],['ott150Baghdad']);
 add('ott150-tripoli',[13.19,32.89],'Триполи · итальянский плацдарм|Tripoli · Italian bridgehead|Триполи · италиялык таяныч',[{from:1911,to:1919,shape:shapes.tripoli,owner:'1914-italy',text:'Италия занимает порт в 1911 году. Военная власть над портом не означает контроля над всей Ливией.|Italy occupies the port in 1911. Military control of the port does not mean control of all Libya.|Италия портту 1911-жылы ээлеген. Портту аскердик көзөмөлдөө бүткүл Ливияны көзөмөлдөө дегенди билдирбейт.'}],['ott150Tripoli']);
 // Apply every dated window to its neighbours once. Only this local control
 // region is replaced; distant fronts and provincial status remain intact.
 const targets=new Set(['late-rum','mamluk-late',O,'early-hungary','early-royal-hungary','early-austria','early-transylvania','early-serbia',V,'1914-serbia','1914-bulgaria',GR,'1914-italy','1939-turkey','early-tripoli']);
 const dates=allocations.flatMap(a=>[a.from,a.to]);
 for(const id of targets){
  const areas=c.areas.filter(a=>a.entry===id),old=c.outlines.filter(a=>a.entry===id),from=1300,to=2027;
  const cuts=[...new Set([from,to,...dates,...areas.flatMap(a=>[a.from,a.to]),...old.flatMap(a=>[a.from,a.to])])].filter(y=>y>=from&&y<=to).sort((a,b)=>a-b);
  c.outlines=c.outlines.flatMap(o=>o.entry!==id||o.to<=from||o.from>=to?[o]:o.from<from?[{...o,to:from}]:[]);
  for(let i=0;i<cuts.length-1;i++){
   const y=cuts[i],a=areas.find(a=>a.from<=y&&y<a.to);if(!a)continue;
   const o=old.find(o=>o.from<=y&&y<o.to),p=o?.polygons||c.cartography.shapes[c.cartography.areas[a.id]]||a.polygons;
   const active=allocations.filter(r=>r.from<=y&&y<r.to);let q=p;const refs=new Set(o?.sources||a.sources);
   for(const r of active){q=D(q,r.shape);if(r.owner===id)q=G.merge([q,r.shape]);if(q!==p)refs.add(r.source);}
   // Keep an empty footprint out of the renderer; no target is entirely lost.
   if(!q.length)throw Error('Empty Ottoman review '+id+' '+y);
   // Geometry changes must preserve the effective category already assigned
   // by earlier reviews (for example modern Transylvania is a cultural region).
   const kind=o?.kind||c.cartography.kinds?.[a.id]||a.kind;
   c.outlines.push({...a,...o,kind,id:'ott150-'+id+'-'+y,from:y,to:cuts[i+1],polygons:q,points:q[0],sources:[...refs],approx:true});records.push([id,y,cuts[i+1]]);
  }
 }
 const ev=[
  ['gallipoli',1354,O,[26.67,40.41],'Османский плацдарм в Галлиполи|Ottoman foothold at Gallipoli|Галлиполидеги Осмон таянычы','В марте 1354 года османы занимают город после разрушения укреплений землетрясением.|In March 1354 Ottoman forces occupy the town after an earthquake damages its defences.|1354-жылдын мартында жер титирөө чептерди бузгандан кийин осмондор шаарды ээлеген.','ott150Gallipoli'],
  ['belgrade',1521,O,[20.45,44.82],'Взятие Белграда|Capture of Belgrade|Белграддын алынышы','Войска Сулеймана I захватывают Белград. Город становится опорой дальнейшего наступления в Венгрии.|Suleiman I’s army captures Belgrade, a base for subsequent campaigns in Hungary.|Сулейман Iнин аскерлери Белградды алган. Шаар Венгриядагы кийинки жортуулдардын таянычы болгон.','ott150Belgrade'],
  ['rhodes',1522,O,[28.22,36.44],'Взятие Родоса|Capture of Rhodes|Родостун алынышы','После осады госпитальеры уступают Родос османам.|After the siege, the Hospitallers yield Rhodes to the Ottomans.|Курчоодон кийин госпитальерлер Родосту осмондорго өткөргөн.','ott150Rhodes'],
  ['temesvar',1552,O,[21.23,45.75],'Взятие Темешвара|Capture of Temesvar|Темешвардын алынышы','26 июля 1552 года гарнизон сдаёт крепость. Она становится османским административным центром.|The garrison surrenders on 26 July 1552. The fortress becomes an Ottoman administrative centre.|1552-жылдын 26-июлунда гарнизон чепти тапшырган. Ал Осмон башкаруу борборуна айланган.','ott150Temesvar'],
  ['nicosia',1570,O,[33.36,35.17],'Взятие Никосии|Capture of Nicosia|Никосиянын алынышы','Османские войска занимают Никосию. Осада Фамагусты продолжается в следующем году.|Ottoman forces take Nicosia. The siege of Famagusta continues into the following year.|Осмон аскерлери Никосияны алган. Фамагустанын курчоосу кийинки жылы да уланган.','ott150Cyprus'],
  ['chania',1645,O,[24.02,35.50],'Взятие Ханьи|Capture of Chania|Ханьянын алынышы','Ханья капитулирует в августе 1645 года. Завоевание Крита продолжается.|Chania surrenders in August 1645. The conquest of Crete continues.|Ханья 1645-жылдын августунда багынган. Критти басып алуу уланган.','ott150Crete'],
  ['candia',1669,O,[25.13,35.34],'Капитуляция Кандии|Surrender of Candia|Кандиянын багынышы','Кандия сдаётся после длительной осады. Венеция сохраняет Суда и Спиналонгу до 1715 года, Грамвусу — до 1692 года.|Candia surrenders after a prolonged siege. Venice retains Souda and Spinalonga until 1715, and Gramvousa until 1692.|Узак курчоодон кийин Кандия багынган. Венеция Суда менен Спиналонганы 1715-жылга, Грамвусаны 1692-жылга чейин сактаган.','ott150Crete'],
  ['temesvar-loss',1716,'early-austria',[21.23,45.75],'Переход Темешвара к Габсбургам|Temesvar passes to the Habsburgs|Темешвардын Габсбургдарга өтүшү','В октябре 1716 года османский гарнизон сдаёт крепость войскам Евгения Савойского.|In October 1716 the Ottoman garrison surrenders to Eugene of Savoy’s army.|1716-жылдын октябрында Осмон гарнизону чепти Савойялык Евгенийдин аскерлерине тапшырган.','ott150Temesvar'],
  ['belgrade-keys',1867,'1914-serbia',[20.45,44.82],'Передача Белградской крепости|Transfer of Belgrade fortress|Белград чебинин өткөрүлүшү','Османский гарнизон покидает Белград. Сербское управление распространяется и на крепость.|The Ottoman garrison leaves Belgrade. Serbian administration extends to the fortress.|Осмон гарнизону Белграддан кеткен. Серб башкаруусу чепке да жайылган.','ott150Belgrade'],
  ['salonika',1912,GR,[22.94,40.64],'Переход Салоник под греческий контроль|Thessaloniki passes to Greek control|Салоникинин грек көзөмөлүнө өтүшү','Гарнизон капитулирует 26 октября по юлианскому календарю, 8 ноября по григорианскому, в 1912 году.|The garrison surrenders on 26 October Julian, 8 November Gregorian, in 1912.|Гарнизон 1912-жылы юлиан календары боюнча 26-октябрда, григориан календары боюнча 8-ноябрда багынган.','ott150Salonika'],
  ['edirne',1913,O,[26.55,41.68],'Борьба за Эдирне|Struggle for Edirne|Эдирне үчүн күрөш','Болгарские войска занимают Эдирне в марте 1913 года; в июле османские войска возвращают город.|Bulgarian troops take Edirne in March 1913; Ottoman forces recover it in July.|Болгар аскерлери Эдирнени 1913-жылдын мартында алган; июлда Осмон аскерлери шаарды кайтарган.','ott150Thrace'],
  ['sultanate',1922,'1939-turkey',[32.85,39.93],'Упразднение султаната|Abolition of the sultanate|Султандыктын жоюлушу','1 ноября 1922 года Великое национальное собрание упраздняет султанат. Республика будет провозглашена в 1923 году.|The Grand National Assembly abolishes the sultanate on 1 November 1922. The republic will be proclaimed in 1923.|1922-жылдын 1-ноябрында Улуу улуттук жыйын султандыкты жойгон. Республика 1923-жылы жарыяланат.','ott150End']
 ];for(const x of ev)event(...x,...(['sultanate','belgrade-keys'].includes(x[0])?['politics']:[]));
 event('baghdad',1917,'ott150-baghdad',[44.36,33.31],'Вступление британско-индийских войск в Багдад|British-Indian forces enter Baghdad|Британ-индия аскерлеринин Багдадга кириши',c.entries.find(e=>e.id==='ott150-baghdad').phases[0].text.join('|'),'ott150Baghdad');
 event('smyrna',1919,GR,[27.14,38.42],'Греческая высадка в Смирне|Greek landing at Smyrna|Смирнага грек аскерлеринин түшүшү','15 мая 1919 года начинается греческая оккупация Смирны. Турецкие войска возвращают город 9 сентября 1922 года.|Greek occupation of Smyrna begins on 15 May 1919. Turkish forces recover the city on 9 September 1922.|Смирнанын грек оккупациясы 1919-жылдын 15-майында башталган. Түрк аскерлери шаарды 1922-жылдын 9-сентябрында кайтарган.','ott150Smyrna');
 c.ottomanReview150={version:1,date:'2026-12-03',added,events,frames:records,sources:Object.keys(sources),precision:'Island coastlines and regional reconstructions; annual control at year end. City windows do not define the full surrounding province.',remaining:['Detailed changing fronts in Anatolia, 1919–1921','Surveyed inland limits of the Temesvar eyalet','Small Venetian offshore forts on Crete below base-map resolution','Early fourteenth-century local control beyond the documented Bithynian towns']};
 return c;
}
module.exports={apply,shapes,sources};
