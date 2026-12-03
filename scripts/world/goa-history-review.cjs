'use strict';
const G=require('./cartography-geometry.cjs'),{D}=require('./regional-review-146.cjs');
const reference=require('./goa-reference-geography.json'),S=reference.shapes;
const L=(ru,en,ky)=>[ru,en,ky],M=(...names)=>G.merge(names.map(n=>S[n]));
const island=S.tiswadi,old=M('tiswadi','bardez','salcete','mormugao');
const south=M('quepem','sanguem','canacona');
const all=G.merge(Object.values(S));
const ids=['1960-goa','review149-goa-occupation'];
const sourceId='review149Goa';
const sources={
 review149Goa:{title:'Census of India 1981. Town Survey Report: Mapusa, pp. 11–13. P. S. Pissurlencar. Portuguese-Mahratta Relations: Portuguese and Marathi archival documents, chapters I, IV–VI. Census of India 1961. Ponda: A Town in Goa, historical background.',urls:['https://censusindia.gov.in/nada/index.php/catalog/32583/download/35764/29222_1981_MAP.pdf','https://sahitya.marathi.gov.in/ebooks/Portuguese%20Mahratta%20Relations.pdf','https://censusindia.gov.in/nada/index.php/catalog/31390/download/34571/26642_1961_PON.pdf']},
 review149Maps:{title:reference.provenance.title,urls:reference.provenance.urls},
 review149GoaModern:{title:'Census of India 2011. District Census Handbook: North Goa, Part A, pp. 8–9. India: acquisition of Goa, 19 December 1961; statehood, 30 May 1987.',urls:['https://censusindia.gov.in/nada/index.php/catalog/368/download/1120/DH_2011_3001_PART_A_DCHB_NORTH_GOA.pdf']},
 review149North:{title:'Mira Mascarenhas. The Church in Eighteenth Century Goa, in Essays in Goan History, p. 89, archival references 36–39. Junta da Real Fazenda do Estado da Índia, livro 85: correspondence of 1758–1759. P. S. Pissurlencar. Portuguese-Mahratta Relations, chapter V: treaties of 26 July 1759 and 24 December 1761; chapter VI: acquisitions of 1781–1788.',urls:['https://www.songs-from-goa.at/images/doks/mascarenhas_mira_the_church_in_18_century_goa.pdf','https://cham.fcsh.unl.pt/juntadafazenda/Files/livro_85.pdf','https://sahitya.marathi.gov.in/ebooks/Portuguese%20Mahratta%20Relations.pdf']}
};
const refs=[sourceId,'review149Maps'];
const districts=L('Гоа · португальские владения','Goa · Portuguese possessions','Гоа · португал ээликтери');
const records=[
 [1510,1520,island,L('Остров Гоа','Goa Island','Гоа аралы'),L('После первого захвата и отступления португальцы вновь занимают Гоа 25 ноября 1510 года. Их устойчивое владение охватывает Тисвади и соседние острова.','After an initial capture and withdrawal, Portuguese forces retook Goa on 25 November 1510. Their lasting possession comprised Tiswadi and neighbouring islands.','Алгачкы басып алуу жана чегинүүдөн кийин португалдар Гоаны 1510-жылдын 25-ноябрында кайра ээлеген. Туруктуу ээлиги Тисвади менен коңшу аралдарды камтыган.')],
 [1520,1524,G.merge([old,S.ponda]),districts,L('Во время войны Биджапура с Виджаянагарой португальцы занимают Бардеш, Салсете и Понду. Эти материковые приобретения утрачены в 1524 году.','During the Bijapur–Vijayanagara war, Portuguese forces occupied Bardez, Salcete and Ponda. These mainland gains were lost in 1524.','Бижапур менен Вижаянагаранын согушунда португалдар Бардеш, Салсете жана Понданы ээлеген. Бул материктеги ээликтер 1524-жылы жоготулган.')],
 [1524,1532,island,L('Гоа · островные владения','Goa · island possessions','Гоа · аралдагы ээликтер'),L('Биджапур возвращает материковые районы. Португальская власть сохраняется на островах Гоа.','Bijapur recovered the mainland districts. Portuguese rule continued on the Goa islands.','Бижапур материктеги райондорду кайтарган. Португал бийлиги Гоа аралдарында сакталган.')],
 [1532,1536,old,districts,L('По соглашению с Асад-ханом португальцы занимают Бардеш и Салсете. В 1536 году после борьбы за Рашол эти районы возвращаются под власть Биджапура.','By agreement with Asad Khan, Portuguese forces occupied Bardez and Salcete. Following the struggle for Rachol, these districts returned to Bijapur in 1536.','Асад-хан менен келишим боюнча португалдар Бардеш менен Салсетени ээлеген. Рашол үчүн күрөштөн кийин бул райондор 1536-жылы Бижапурга кайтарылган.')],
 [1536,1543,island,L('Гоа · островные владения','Goa · island possessions','Гоа · аралдагы ээликтер'),L('Бардеш и Салсете вновь находятся под властью Биджапура; португальцы удерживают остров Гоа.','Bardez and Salcete were again under Bijapur; Portugal retained Goa Island.','Бардеш менен Салсете кайра Бижапурга караган; Португалия Гоа аралын кармап турган.')],
 [1543,1739,old,L('Гоа · Старые завоевания','Goa · Old Conquests','Гоа · Эски басып алуулар'),L('В 1543 году Биджапур уступает Бардеш и Салсете. Вместе с Тисвади они образуют Старые завоевания. Мормугао в этот период входит в Салсете.','Bijapur ceded Bardez and Salcete in 1543. Together with Tiswadi they formed the Old Conquests. Mormugao was then part of Salcete.','Бижапур 1543-жылы Бардеш менен Салсетени берген. Тисвади менен бирге алар Эски басып алууларды түзгөн. Мормугао ал кезде Салсетеге кирген.')],
 [1739,1740,island,L('Гоа · войны с маратхами','Goa · Maratha wars','Гоа · маратхтар менен согуштар'),L('В 1739 году маратхские силы занимают большую часть Бардеша и Салсете. Португальцы удерживают Тисвади и крепости Агуада, Рейш-Магуш, Рашол и Мормугао.','In 1739 Maratha forces occupied most of Bardez and Salcete. Portugal held Tiswadi and the forts of Aguada, Reis Magos, Rachol and Mormugao.','1739-жылы маратх күчтөрү Бардеш менен Салсетенин көбүн ээлеген. Португалдар Тисвадини жана Агуада, Рейш-Магуш, Рашол, Мормугао чептерин кармаган.')],
 [1740,1754,old,L('Гоа · Старые завоевания','Goa · Old Conquests','Гоа · Эски басып алуулар'),L('Соглашения 1740 года возвращают Бардеш и южные участки Салсете. Новое занятие Бардеша войсками Савантвади в феврале 1741 года заканчивается португальским наступлением 13 июня.','The 1740 agreements restored Bardez and southern Salcete. A renewed Sawantwadi occupation of Bardez in February 1741 ended with the Portuguese counterattack on 13 June.','1740-жылкы келишимдер Бардеш менен түштүк Салсетени кайтарган. Савантвадинин Бардешти 1741-жылдын февралында кайра ээлеши 13-июндагы португал чабуулу менен аяктаган.')],
 [1754,1759,G.merge([old,S.pernem,S.bicholim]),districts,L('После северных походов португальцы получают новые владения и доходы в Пернеме и Бичолиме. Договор 1759 года передаёт управление северными провинциями правителю Савантвади на условиях хоти.','Following northern campaigns, Portugal acquired territory and revenues in Pernem and Bicholim. The 1759 treaty transferred administration of the northern provinces to the Sawantwadi ruler on khoti terms.','Түндүктөгү жортуулдардан кийин Португалия Пернем менен Бичолимде ээликтерди жана кирешелерди алган. 1759-жылкы келишим түндүк провинциялардын башкаруусун хоти шарттары менен Савантвади өкүмдарына берген.')],
 [1759,1763,old,L('Гоа · Старые завоевания','Goa · Old Conquests','Гоа · Эски басып алуулар'),L('Северные провинции вновь управляются Савантвади; договор декабря 1761 года закрепляет их возврат. Португальское ядро остаётся в Тисвади, Бардеше и Салсете.','The northern provinces were again administered by Sawantwadi; the December 1761 treaty confirmed their return. Portugal retained its core in Tiswadi, Bardez and Salcete.','Түндүк провинцияларды кайра Савантвади башкарган; 1761-жылдын декабрындагы келишим алардын кайтарылышын бекиткен. Португалиянын өзөгү Тисвади, Бардеш жана Салсетеде калган.')],
 [1763,1764,G.merge([old,S.ponda]),L('Гоа · Понда','Goa · Ponda','Гоа · Понда'),L('После капитуляции Мардангада 31 мая 1763 года португальцы устанавливают военный контроль над Пондой. Южные приобретения складываются в 1763–1764 годах.','After Mardangad surrendered on 31 May 1763, Portugal established military control over Ponda. Southern acquisitions developed during 1763–1764.','Мардангад 1763-жылдын 31-майында багынгандан кийин Португалия Понданы аскердик көзөмөлүнө алган. Түштүктөгү ээликтер 1763–1764-жылдары түзүлгөн.')],
 [1764,1781,G.merge([old,S.ponda,south]),L('Гоа · южные Новые завоевания','Goa · southern New Conquests','Гоа · түштүктөгү Жаңы басып алуулар'),L('Понда и южные области Сонды переходят под португальский военный контроль. Правитель Сонды, отступая перед Майсуром, находит убежище в Гоа в январе 1764 года.','Ponda and Sonda’s southern districts came under Portuguese military control. Retreating before Mysore, the ruler of Sonda took refuge in Goa in January 1764.','Понда менен Сонданын түштүк райондору португал аскердик көзөмөлүнө өткөн. Майсурдан чегинген Сонда өкүмдары 1764-жылдын январында Гоадан башпаанек тапкан.')],
 [1781,1788,D(all,S.pernem),L('Гоа · Бичолим и Сатари','Goa · Bicholim and Sattari','Гоа · Бичолим жана Саттари'),L('В 1781 году португальцы занимают Бичолим и Сатари. Часть Пернема присоединяется в 1783 году; приобретение всего района завершается в 1788 году.','Portuguese forces occupied Bicholim and Sattari in 1781. Part of Pernem was acquired in 1783; acquisition of the whole district was completed in 1788.','Португал күчтөрү 1781-жылы Бичолим менен Саттарини ээлеген. Пернемдин бир бөлүгү 1783-жылы кошулуп, бүт районду алуу 1788-жылы аяктаган.')],
 [1788,1961,all,L('Гоа · Португалия','Goa · Portugal','Гоа · Португалия'),L('Старые и Новые завоевания образуют португальское Гоа. 19 декабря 1961 года контроль переходит к Индии. В 1987 году Гоа становится индийским штатом.','The Old and New Conquests formed Portuguese Goa. India took control on 19 December 1961. Goa became an Indian state in 1987.','Эски жана Жаңы басып алуулар португал Гоасын түзгөн. Көзөмөл 1961-жылдын 19-декабрында Индияга өткөн. Гоа 1987-жылы Индиянын штаты болгон.')]
];
function fort(p){const [x,y]=p;return G.union([[[x-.003,y-.003],[x+.003,y-.003],[x+.003,y+.003],[x-.003,y+.003]]]);}
// Local envelopes locate the retained forts; they are not district borders.
const forts=G.merge([[73.773,15.492],[73.809,15.497],[74.001,15.309],[73.798,15.412]].map(fort));
records.find(r=>r[0]===1739)[2]=G.merge([island,forts]);
const occupied=D(M('bardez','salcete','mormugao'),forts);
function apply(c){
 Object.assign(c.sources,sources);const H=require('./late-helpers.cjs')(c,{start:1300,max:2026});
 const entry=c.entries.find(e=>e.id===ids[0]);if(!entry)throw Error('Goa entry missing');
 entry.phases=records.map(([from,to,shape,title,text])=>H.phase(from,to,title,text,[...refs,...(from>=1754?['review149North']:[]),...(from>=1788?['review149GoaModern']:[])],{approx:false,name:title}));
 c.areas=c.areas.filter(a=>a.entry!==ids[0]);c.outlines=c.outlines.filter(a=>a.entry!==ids[0]);
 for(const [from,to,shape,title]of records){const a=H.area(ids[0],from,to,shape,{name:title,color:'#9aa990'});Object.assign(a,{frontierAdded:true,label:[73.88,15.48],geographyPrecision:'regional',geometry:'source-dated-regional-reconstruction'});c.cartography.areas[a.id]=c.cartography.shapes.push(shape)-1;}
 H.entry(ids[1],'eurasia','state',[73.85,15.59],L('Маратхские войска в Гоа','Maratha forces in Goa','Гоадагы маратх күчтөрү'),[H.phase(1739,1740,L('Бардеш и Салсете · военная оккупация','Bardez and Salcete · military occupation','Бардеш жана Салсете · аскердик оккупация'),records.find(r=>r[0]===1739)[4],refs,{approx:false,name:L('Бардеш и Салсете · военная оккупация','Bardez and Salcete · military occupation','Бардеш жана Салсете · аскердик оккупация')})]);
 const occ=H.area(ids[1],1739,1740,occupied,{color:'#b58c65'});Object.assign(occ,{relationship:'occupation',geographyPrecision:'regional',frontierAdded:true});
 c.cartography.frontierRelations??=[];c.cartography.frontierRelations.push({owner:'late-portugal',member:ids[0],from:1510,to:1961,relationship:'province',extent:true,source:sourceId});
 const dates=records.flatMap(r=>[r[0],r[1]]);
 // Remove the colonial footprint from neighbouring reconstructions, preserving
 // their geometry and dates elsewhere. A source-dated control change is not an
 // interpolation toward modern Indian state boundaries.
 for(const id of ['early-bijapur','early-mughal','1789-hyderabad','1939-india']){
  const areas=c.areas.filter(a=>a.entry===id),outlines=c.outlines.filter(a=>a.entry===id);
  const end=id==='1939-india'?2027:1961;
  const cuts=[...new Set([1510,end,...dates,...areas.flatMap(a=>[a.from,a.to]),...outlines.flatMap(a=>[a.from,a.to])])].filter(y=>y>=1510&&y<=end).sort((a,b)=>a-b);
  c.outlines=c.outlines.flatMap(a=>a.entry!==id||a.to<=1510||a.from>=end?[a]:[...(a.from<1510?[{...a,to:1510}]:[]),...(a.to>end?[{...a,id:a.id+'-post149',from:end}]:[])]);
  for(let i=0;i<cuts.length-1;i++){const from=cuts[i],a=areas.find(a=>a.from<=from&&from<a.to);if(!a)continue;const o=outlines.find(a=>a.from<=from&&from<a.to),p=o?.polygons||c.cartography.shapes[c.cartography.areas[a.id]]||a.polygons;
   const r=records.find(r=>r[0]<=from&&from<r[1]),cut=r?(from===1739?G.merge([r[2],occupied]):r[2]):[],shape=from>=1961?G.merge([p,all]):D(p,cut);
   c.outlines.push({...a,...o,id:'review149-'+id+'-'+from,from,to:cuts[i+1],polygons:shape,points:shape[0],sources:[...new Set([...(o?.sources||a.sources),...refs])],approx:true});
  }
 }
 const events=[
  [1510,[73.911,15.5],L('Португальское завоевание Гоа','Portuguese conquest of Goa','Гоанын португалдар тарабынан алынышы'),records[0][4]],
  [1543,[73.81,15.59],L('Бардеш и Салсете переходят Португалии','Bardez and Salcete pass to Portugal','Бардеш менен Салсетенин Португалияга өтүшү'),records[5][4]],
  [1739,[73.958,15.283],L('Маратхское наступление в Гоа','Maratha offensive in Goa','Гоадагы маратх чабуулу'),records[6][4]],
  [1741,[73.808,15.591],L('Борьба за Бардеш','Struggle for Bardez','Бардеш үчүн күрөш'),records[7][4]],
  [1763,[74.009,15.403],L('Капитуляция Мардангада','Surrender of Mardangad','Мардангаддын багынышы'),records[10][4]],
  [1781,[73.955,15.596],L('Взятие Бичолима и Сатари','Capture of Bicholim and Sattari','Бичолим менен Саттаринин алынышы'),records[12][4]]
 ];
 for(const [year,coord,title,text]of events)H.event('review149-goa-'+year,year,ids[0],year===1543?'politics':'war',coord,title,text,[sourceId]);
 c.goaReview149={version:1,date:'2026-12-03',added:ids,stages:records.map(r=>[r[0],r[1]]),sources:Object.keys(sources),precision:reference.provenance.method,remaining:'Detailed fort-level northern control in 1746–1761 and partial Pernem acquisition in 1783 require finer historical mapping.'};
 return c;
}
module.exports={apply,ids,records,all,old,island,occupied,sources};
