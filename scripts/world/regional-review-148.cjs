'use strict';
// Local, source-dated repairs. Regional contours remain reconstructions;
// town capture dates are not claims to surveyed medieval administrative lines.
const G=require('./cartography-geometry.cjs'),coast=require('./coast-geometry.cjs'),{D,I}=require('./regional-review-146.cjs');
const L=(ru,en,ky)=>[ru,en,ky],poly=p=>G.union([p]);
const box=(x,y,X,Y)=>poly([[x,y],[X,y],[X,Y],[x,Y]]);
function island(bounds,p){const rings=coast(box(...bounds)).filter(r=>G.signed(r)>0&&G.inside(r,p));if(rings.length!==1)throw Error('Missing island '+p);return rings;}
const jersey=island([-2.3,49.14,-1.95,49.3],[-2.12,49.21]);
const guernsey=island([-2.75,49.4,-2.45,49.52],[-2.57,49.45]);
// Local control envelopes avoid assigning all Normandy to a single siege date.
const caen=coast(poly([[-.72,49.05],[-.48,48.99],[-.18,49.04],[.02,49.19],[-.1,49.35],[-.46,49.39],[-.7,49.28]]));
const rouen=poly([[.74,49.25],[1.03,49.18],[1.29,49.26],[1.39,49.45],[1.24,49.65],[.94,49.65],[.73,49.47]]);
// Paris and its immediate surroundings; Pontoise, Meaux and Melun are outside.
const paris=poly([[2.16,48.75],[2.37,48.7],[2.58,48.78],[2.6,48.94],[2.42,49.01],[2.2,48.98],[2.09,48.87]]);
// Calais town and coastal approaches. The larger late-medieval Pale is not
// projected back to 1347, when Guines had not yet been acquired (1352).
const calaisTown=coast(poly([[1.78,50.91],[1.86,50.89],[1.98,50.92],[2.04,50.98],[1.94,51.04],[1.77,51.02]]));
const montevideo=coast(poly([[-56.36,-34.96],[-56.04,-34.96],[-55.99,-34.81],[-56.09,-34.69],[-56.29,-34.72],[-56.4,-34.84]]));
const ids=['review148-jersey','review148-guernsey','review148-montevideo'];
const sources={
 review148Normandy:{title:'The National Archives. Norman Rolls, C 64/8–17, 1417–1422. Léon Puiseux. Siège et prise de Caen par les Anglais en 1417, 1858: pièces justificatives. Relation de l’entrée de Charles VII à Rouen, 10 novembre 1449, Poitiers, médiathèque, ms. 267, f. 2v.',urls:['https://normanrolls.org/','https://history.blog.gov.uk/2018/03/24/henry-vs-norman-conquest-on-record-600-years-on/','https://www.mediterranee-antique.fr/Auteurs/Fichiers/PQRS/Puiseux/Caen/Siege_1417/Siege.htm','https://ccfr.bnf.fr/portailccfr/ark%3A/16871/004D30010730']},
 review148Paris:{title:'Journal d’un bourgeois de Paris, 1405–1449: année 1436. Bibliothèque nationale de France, notice FRBNF12085870. Ministère de la Culture, notice Joconde 000PE004243: reprise de Paris, 13 avril 1436.',urls:['https://catalogue.bnf.fr/ark%3A/12148/cb12085870p','https://pop.culture.gouv.fr/notice/joconde/000PE004243']},
 review148Calais:{title:'Archives municipales de Calais. Charte des privilèges, AA 1, et histoire de la reprise de 1558. The National Archives. French lands of the English kings: Calais, 1347–1558. DRAC Hauts-de-France. Calais, ville anglaise du XIVe au XVIe siècle.',urls:['https://archives.calais.fr/decouvrir/les-archives-du-moment/le-document-du-moment/une-charte-de-privileges-accordee-a-calais','https://www.nationalarchives.gov.uk/help-with-your-research/research-guides/french-lands-english-kings/','https://www.culture.gouv.fr/mc/content/download/384538/pdf_file/41_SRA_Calais_version-en-ligne_def.pdf?inLanguage=fre-FR&version=2']},
 review148Islands:{title:'Jersey Heritage. Royal charter of Edward IV, 28 January 1469; French occupation, 1461–1468. Government of Jersey. Written evidence to the UK Parliament, TTC 44, October 2023. Guernsey Museums: Castle Cornet, French occupation, 1338–1345. States of Guernsey, Hansard, Liberation Day records, 1945.',urls:['https://www.jerseyheritage.org/research-and-collections/object-in-focus/royal-charters/','https://committees.parliament.uk/writtenevidence/125395/html/','https://www.museums.gov.gg/CastleCornet','https://www.visitguernsey.com/experiences/ww2-history/']},
 review148Montevideo:{title:'Carlos Frederico Lecor. Proclamação aos habitantes de Montevidéu, 20 January 1817, Biblioteca Brasiliana Guita e José Mindlin, bbm/8120. Lecor to Juan José Durán, Montevideo, 20 March 1824, bbm/8206. Intendencia de Montevideo. Montevideo 300 años, fascículo 3, 2025, pp. 47–49: constituent assembly records and Brazilian withdrawal, April 1829.',urls:['https://digital.bbm.usp.br/handle/bbm/8120','https://digital.bbm.usp.br/handle/bbm/8206','https://montevideo.gub.uy/sites/default/files/2025-02/300A-Fasciculo03.pdf']},
 review148Checks:{title:'British Library. Straits Settlements factory records, IOR/R/9: Malacca, 1795–1825. G. W. Eybers. Select constitutional documents illustrating South African history, 1795–1910. G. M. Theal. Compendium of South African History: Batavian administration, 1803–1806.',urls:['https://searcharchives.bl.uk/catalog/033-000225925','https://emandulo.apc.uct.ac.za/collection/FHYA%20Depot/Theal_Compendium_of_South_African_History.pdf']}
};
function apply(c){
 Object.assign(c.sources,sources);const H=require('./late-helpers.cjs')(c,{start:1300,max:2026}),records=[];
 function shapeAt(id,y){const a=c.areas.find(a=>a.entry===id&&a.from<=y&&y<a.to),o=c.outlines.find(a=>a.entry===id&&a.from<=y&&y<a.to);return o?.polygons||c.cartography.shapes[c.cartography.areas[a?.id]]||a?.polygons||[];}
 function reframe(id,from,to,breaks,fn,refs){
  const areas=c.areas.filter(a=>a.entry===id),old=c.outlines.filter(a=>a.entry===id);
  const cuts=[...new Set([from,to,...breaks,...areas.flatMap(a=>[a.from,a.to]),...old.flatMap(a=>[a.from,a.to])])].filter(y=>y>=from&&y<=to).sort((a,b)=>a-b);
  c.outlines=c.outlines.flatMap(a=>a.entry!==id||a.to<=from||a.from>=to?[a]:[...(a.from<from?[{...a,to:from}]:[]),...(a.to>to?[{...a,id:a.id+'-post148',from:to}]:[])]);
  for(let i=0;i<cuts.length-1;i++){const y=cuts[i],a=areas.find(a=>a.from<=y&&y<a.to);if(!a)continue;const o=old.find(a=>a.from<=y&&y<a.to),p=o?.polygons||c.cartography.shapes[c.cartography.areas[a.id]]||a.polygons;
   const n={...a,...o,id:'review148-'+id+'-'+y,from:y,to:cuts[i+1],polygons:fn(p,y),sources:[...new Set([...(o?.sources||a.sources),...refs])],approx:true};
   if(!n.polygons.length)throw Error('Empty review148 '+id+' '+y);n.points=n.polygons[0];c.outlines.push(n);records.push({entry:id,from:y,to:n.to,sources:refs});
  }
 }
 const islands=G.merge([jersey,guernsey]);
 const places=[{shape:caen,from:1417,to:1450},{shape:rouen,from:1419,to:1449},{shape:paris,from:1420,to:1436},{shape:calaisTown,from:1347,to:1558}];
 // Keep the inherited coastline at 1300 while correcting prematurely
 // transferred towns in later frames before their documented capture.
 for(const x of places)x.before=I(x.shape,shapeAt('late-france',1300));
 const dates=places.flatMap(x=>[x.from,x.to]);
 for(const id of ['late-france','late-england'])reframe(id,1300,1601,dates,(p,y)=>{
  let out=D(p,islands);for(const x of places){const local=y<x.from?x.before:x.shape;out=D(out,local);const english=y>=x.from&&y<x.to;if(english===(id==='late-england'))out=G.merge([out,local]);}return out;
 },['review148Normandy','review148Paris','review148Calais','review148Islands']);
 // Later metropolitan shapes also accidentally included Jersey. Do not
 // convert the Crown dependencies into either France or the United Kingdom.
 reframe('late-france',1601,2027,[],p=>D(p,islands),['review148Islands']);
 reframe('late-england',1601,1707,[],p=>D(p,islands),['review148Islands']);
 reframe('1789-great-britain',1707,2027,[],p=>D(p,islands),['review148Islands']);
 const islandText=L('Остров связан с английской, затем британской Короной и сохраняет собственные учреждения. Современное коронное владение не входит в состав Соединённого Королевства.','The island is linked to the English and later British Crown and retains its own institutions. The modern Crown Dependency is not part of the United Kingdom.','Арал англис, кийин британ Таажысы менен байланышта болуп, өз мекемелерин сактаган. Азыркы Таажыга көз каранды аймак Бириккен Королдуктун курамына кирбейт.');
 function add(id,region,name,coord,shape,stages,refs){
  H.entry(id,region,'state',coord,name,stages.map(s=>H.phase(s.from,s.to,s.title||name,s.text,refs,{approx:false,name:s.title||name})));
  for(const s of stages){const a=H.area(id,s.from,s.to,shape,{name:s.title||name,color:s.color||'#b19b83'});Object.assign(a,{frontierAdded:true,label:coord,geometry:'sourced-regional-reconstruction',geographyPrecision:'regional',...(s.controller?{effectiveController:s.controller}:{}),...(s.occupied?{relationship:'occupation'}:{})});}
 }
 const occupation=L('Военная оккупация острова. Местные учреждения продолжали действовать под контролем оккупационной администрации.','Military occupation of the island. Local institutions continued under the control of the occupying administration.','Аралдын аскердик оккупациясы. Жергиликтүү мекемелер оккупациялык бийликтин көзөмөлүндө ишин уланткан.');
 const jName=L('Джерси','Jersey','Жерси'),gName=L('Гернси','Guernsey','Гернси');
 add(ids[0],'eurasia',jName,[-2.12,49.21],jersey,[
  {from:1204,to:1461,text:islandText},{from:1461,to:1468,title:L('Джерси · французская оккупация','Jersey · French occupation','Жерси · француз оккупациясы'),text:L('Французские силы удерживают Джерси в 1461–1468 годах. После осады Мон-Оргёй в 1468 году остров возвращается под власть английской Короны.','French forces held Jersey in 1461–1468. Following the siege of Mont Orgueil in 1468, the island returned to the English Crown.','Француз күчтөрү Жерсини 1461–1468-жылдары кармап турган. 1468-жылы Мон-Оргёй курчоосунан кийин арал англис Таажысынын бийлигине кайткан.'),controller:'late-france',occupied:true,color:'#777b89'},
  {from:1468,to:1940,text:islandText},{from:1940,to:1945,title:L('Джерси · германская оккупация','Jersey · German occupation','Жерси · герман оккупациясы'),text:occupation,occupied:true,color:'#817d78'},{from:1945,to:2027,text:islandText}
 ],['review148Islands']);
 add(ids[1],'eurasia',gName,[-2.57,49.45],guernsey,[
  {from:1204,to:1338,text:islandText},{from:1338,to:1340,title:L('Гернси · французская оккупация','Guernsey · French occupation','Гернси · француз оккупациясы'),text:occupation,controller:'late-france',occupied:true,color:'#777b89'},
  {from:1340,to:1345,text:L('Английские силы возвращают остров в 1340 году; французский гарнизон удерживает замок Корнет до 1345 года.','English forces recovered the island in 1340; a French garrison held Castle Cornet until 1345.','Англис күчтөрү аралды 1340-жылы кайтарган; француз гарнизону Корнет сепилин 1345-жылга чейин кармаган.')},
  {from:1345,to:1940,text:islandText},{from:1940,to:1945,title:L('Гернси · германская оккупация','Guernsey · German occupation','Гернси · герман оккупациясы'),text:occupation,occupied:true,color:'#817d78'},{from:1945,to:2027,text:islandText}
 ],['review148Islands']);
 // Reuse only the southern shore of the later Uruguay contour. This does not
 // project the later northern boundary into the Artigas/Cisplatina periods.
 const south=I(shapeAt('1815-banda-oriental',1829),box(-58.5,-35.1,-53.1,-34.4));
 reframe('1815-banda-oriental',1810,1829,[1817,1824,1828],(p,y)=>{
  // The old diagonal coastline also picked up a sliver of the Argentine bank.
  const fixed=G.merge([D(p,box(-59,-36,-53,-34.4)),south,montevideo]);return y>=1817?D(fixed,montevideo):fixed;
 },['review148Montevideo']);
 add(ids[2],'south',L('Монтевидео','Montevideo','Монтевидео'),[-56.16,-34.9],montevideo,[
  {from:1817,to:1824,title:L('Монтевидео · португальские войска','Montevideo · Portuguese troops','Монтевидео · португал аскерлери'),text:L('20 января 1817 года войска Лекора занимают Монтевидео. После провозглашения независимости Бразилии в 1822 году гарнизон города остаётся верен Португалии до 1824 года.','Lecor’s troops entered Montevideo on 20 January 1817. After Brazil declared independence in 1822, the city garrison remained loyal to Portugal until 1824.','1817-жылдын 20-январында Лекордун аскерлери Монтевидеого кирген. Бразилия 1822-жылы көз карандысыздыгын жарыялагандан кийин шаардын гарнизону 1824-жылга чейин Португалияга берилген бойдон калган.'),controller:'late-portugal',occupied:true,color:'#b89b7d'},
  {from:1824,to:1829,title:L('Монтевидео · бразильский гарнизон','Montevideo · Brazilian garrison','Монтевидео · бразилиялык гарнизон'),text:L('В 1824 году Монтевидео переходит под контроль Бразилии. После соглашения о независимости Уругвая 1828 года бразильский гарнизон остаётся в городе до апреля 1829 года; затем здесь размещаются органы нового государства.','Montevideo came under Brazilian control in 1824. Following the 1828 agreement on Uruguayan independence, the Brazilian garrison remained until April 1829; the new state’s institutions then moved into the city.','Монтевидео 1824-жылы Бразилиянын көзөмөлүнө өткөн. Уругвайдын көз карандысыздыгы жөнүндө 1828-жылкы келишимден кийин бразилиялык гарнизон 1829-жылдын апрелине чейин калган; андан соң жаңы мамлекеттин мекемелери шаарга жайгашкан.'),occupied:true,color:'#9f9b72'}
 ],['review148Montevideo']);
 const events=[
  [1417,'late-england',[-.37,49.18],L('Взятие Кана','Capture of Caen','Кандын алынышы'),'review148Normandy'],
  [1419,'late-england',[1.1,49.44],L('Капитуляция Руана','Surrender of Rouen','Руандын багынышы'),'review148Normandy'],
  [1436,'late-france',[2.35,48.86],L('Возвращение Парижа','Recovery of Paris','Париждин кайтарылышы'),'review148Paris'],
  [1449,'late-france',[1.1,49.44],L('Возвращение Руана','Recovery of Rouen','Руандын кайтарылышы'),'review148Normandy'],
  [1347,'late-england',[1.86,50.95],L('Взятие Кале','Capture of Calais','Каленин алынышы'),'review148Calais'],
  [1558,'late-france',[1.86,50.95],L('Возвращение Кале','Recovery of Calais','Каленин кайтарылышы'),'review148Calais']
 ];
 const eventText={
  1417:L('В сентябре 1417 года войско Генриха V берёт Кан штурмом. Гарнизон замка заключает отдельное соглашение о капитуляции. Город становится одним из опорных центров английского завоевания Нормандии.','In September 1417 Henry V’s army stormed Caen. The castle garrison negotiated a separate surrender. The city became a base for the English conquest of Normandy.','1417-жылдын сентябрында Генрих Vнин аскерлери Канды чабуул менен алган. Сепилдин гарнизону өзүнчө багынуу келишимин түзгөн. Шаар Нормандияны англистердин басып алуусунда таяныч борбор болгон.'),
  1419:L('19 января 1419 года Руан капитулирует перед Генрихом V после осады, начавшейся в июле 1418 года. Английские войска перекрыли снабжение города по Сене; Руан переходит под английское управление.','Rouen surrendered to Henry V on 19 January 1419 after a siege begun in July 1418. English forces had blocked supplies along the Seine; the city passed under English administration.','1419-жылдын 19-январында Руан 1418-жылдын июлунда башталган курчоодон кийин Генрих Vге багынган. Англис аскерлери Сена аркылуу азык-түлүк жеткирүүнү тосуп, шаар англис башкаруусуна өткөн.'),
  1436:L('13 апреля 1436 года французские войска входят в Париж. Город возвращается под власть Карла VII после английского управления. Война за другие города и крепости продолжается.','French forces entered Paris on 13 April 1436. The city returned to Charles VII’s rule after English administration. Fighting for other towns and fortresses continued.','1436-жылдын 13-апрелинде француз аскерлери Парижге кирген. Англис башкаруусунан кийин шаар Карл VIIнин бийлигине кайткан. Башка шаарлар жана чептер үчүн согуш уланган.'),
  1449:L('В 1449 году войска Карла VII возвращают Руан под французскую власть. Торжественный въезд короля 10 ноября описан в сохранившейся рукописи. Английское владение городом, начавшееся в 1419 году, завершается.','Charles VII’s forces recovered Rouen in 1449. A surviving manuscript describes the king’s ceremonial entry on 10 November. English rule over the city, begun in 1419, came to an end.','1449-жылы Карл VIIнин аскерлери Руанды француз бийлигине кайтарган. Падышанын 10-ноябрдагы салтанаттуу кириши сакталып калган кол жазмада баяндалат. Шаардагы 1419-жылы башталган англис бийлиги аяктаган.'),
  1347:L('В августе 1347 года Кале сдаётся Эдуарду III после почти одиннадцати месяцев осады. Английская корона получает порт на берегу пролива; город остаётся под её властью до 1558 года.','Calais surrendered to Edward III in August 1347 after almost eleven months of siege. The English Crown gained a Channel port and retained the town until 1558.','1347-жылдын августунда Кале дээрлик он бир айлык курчоодон кийин Эдуард IIIгө багынган. Англис Таажысы кысыктын жээгиндеги портко ээ болуп, шаарды 1558-жылга чейин кармаган.'),
  1558:L('В январе 1558 года войско герцога Франсуа де Гиза, действующее от имени Генриха II, берёт Кале. Английское управление, установленное в 1347 году, прекращается; город переходит под французский контроль.','In January 1558 the army of François, Duke of Guise, took Calais for Henry II. English rule, established in 1347, ended and the town passed under French control.','1558-жылдын январында герцог Франсуа де Гиздин аскерлери Генрих IIнин атынан Калени алган. 1347-жылы орногон англис бийлиги аяктап, шаар француз көзөмөлүнө өткөн.')
 };
 for(const [year,id,p,title,source]of events)H.event('review148-'+id+'-'+year,year,id,'war',p,title,eventText[year],[source]);
 c.regionalReview148={version:1,date:'2026-12-03',added:ids,records,sources:Object.keys(sources),verifiedUnchanged:['Cape: 1795, 1803, 1806','Malacca: 1511, 1641, 1795, 1818, 1824'],precision:'Local control reconstructions; no claim to surveyed medieval lines or complete siege perimeters'};
 return c;
}
function legacy(id,y,p){return id==='franceMedieval'&&y>=1204?D(p,G.merge([jersey,guernsey])):p;}
module.exports={apply,legacy,ids,jersey,guernsey,caen,rouen,paris,calaisTown,montevideo};
