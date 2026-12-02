'use strict';
const G=require('./cartography-geometry.cjs'),R=require('./mongol-review.cjs');
const ring=p=>G.union([p]),L=(ru,en,ky)=>[ru,en,ky];
// Regional cores attested in Ming shi 1 and 123. Not modern province borders.
const nanjing=ring([[117.7,33],[119.6,32.7],[120,31.7],[119.4,30.5],[118.4,30],[117.6,30.8],[117.4,32]]);
const jiangxi=ring([[113.6,29.9],[115.4,30.2],[117.3,29.7],[118.4,30],[119.4,30.5],[119.6,28],[118.3,26.8],[116.2,25],[114.4,25.1],[113.5,27.4]]);
const hubei=ring([[109.7,31.7],[111.3,32.4],[113.4,32.1],[115.4,31.3],[115.4,30.2],[113.6,29.9],[113.5,27.4],[112.3,26.4],[110.4,27.1],[109.4,29.3],[109.7,30.6]]);
const suzhou=ring([[119.6,32.7],[120.6,33.3],[122,32.7],[122.2,31.2],[121.2,30.9],[120.1,30.9],[119.75,31.2],[120,31.7]]);
const zhejiang=ring([[119.4,30.5],[119.75,31.2],[120.1,30.9],[121.2,30.9],[122.2,31.2],[121.5,29.8],[120.8,29.3],[120.3,28.8],[119.6,28]]);
const fang=ring([[121.5,29.8],[121.85,30.5],[122.3,30.5],[122.3,29.2],[121.6,28.2],[120.8,27.3],[120.1,27.4],[119.6,28],[120.3,28.8],[120.8,29.3],[121.5,29.8]]);
const chongqing=ring([[105.3,31.4],[107,31.7],[108.8,31.2],[109.7,30.6],[109.4,29.3],[108,28.7],[106.1,28.3],[105.2,29.5]]);
const sichuan=ring([[102.7,32.6],[105,33.1],[107,31.7],[108.8,31.2],[109.7,30.6],[109.4,29.3],[108,28.7],[106.1,28.3],[104.1,27.4],[102.8,28.7],[102.3,30.7]]);
const source='mongolLateYuan';
const cohorts=[
 {id:'mongol-review-zhu',coord:[118.8,32.06],color:'#a99463',name:L('Владения Чжу Юаньчжана','Zhu Yuanzhang’s domains','Чжу Юаньчжандын ээликтери'),rows:[
  [1356,1361,nanjing,L('Нанкинский центр','Nanjing base','Нанкин борбору'),L('В 1356 году Чжу Юаньчжан овладел Цзицином и переименовал его в Интянь, будущий Нанкин.','In 1356 Zhu Yuanzhang took Jiqing and renamed it Yingtian, later Nanjing.','1356-жылы Чжу Юаньчжан Цзицинди алып, аны Интянь деп атаган; кийин ал Нанкин болгон.')],
  [1361,1364,G.merge([nanjing,jiangxi]),L('Продвижение в Цзянси','Advance into Jiangxi','Цзянсиге жылыш'),L('В 1361 году власть Чжу Юаньчжана распространилась на Лунсин, нынешний Наньчан. В 1363 году он победил Чэнь Юляна на озере Поянху.','In 1361 Zhu Yuanzhang gained Longxing, modern Nanchang. In 1363 he defeated Chen Youliang at Lake Poyang.','1361-жылы Чжу Юаньчжан азыркы Наньчан — Лунсинди алган. 1363-жылы Поянху көлүндө Чэнь Юлянды жеңген.')],
  [1364,1367,G.merge([nanjing,jiangxi,hubei]),L('У · власть Чжу Юаньчжана','Wu · Zhu Yuanzhang’s rule','У · Чжу Юаньчжандын бийлиги'),L('После сдачи Учана в 1364 году владения Хань переходят к Чжу Юаньчжану, носившему титул правителя У.','After Wuchang surrendered in 1364, Han domains passed to Zhu Yuanzhang, then ruler of Wu.','1364-жылы Учан багынгандан кийин Хань ээликтери У башкаруучусу Чжу Юаньчжанга өткөн.')],
  [1367,1368,G.merge([nanjing,jiangxi,hubei,suzhou,zhejiang,fang]),L('Объединение нижней Янцзы','Unification of the lower Yangzi','Төмөнкү Янцзынын биригиши'),L('В 1367 году устранена власть Чжан Шичэна и сдался Фан Гочжэнь. Династия Мин будет провозглашена в 1368 году.','In 1367 Zhang Shicheng’s regime fell and Fang Guozhen surrendered. The Ming dynasty would be proclaimed in 1368.','1367-жылы Чжан Шичэндин бийлиги кулап, Фан Гочжэнь багынган. Мин династиясы 1368-жылы жарыяланган.')]
 ]},
 {id:'mongol-review-han',coord:[114.3,30.55],color:'#a87c6b',name:L('Тяньвань и Хань','Tianwan and Han','Тяньвань жана Хань'),rows:[
  [1356,1360,hubei,L('Тяньвань · Сюй Шоухуэй','Tianwan · Xu Shouhui','Тяньвань · Сюй Шоухуэй'),L('Правительство Сюй Шоухуэя закрепилось в среднем течении Янцзы после первых восстаний и ответных походов Юань.','Xu Shouhui’s government established itself along the middle Yangzi after the early rebellions and Yuan counterattacks.','Алгачкы көтөрүлүштөрдөн жана Юандын каршы жортуулдарынан кийин Сюй Шоухуэйдин өкмөтү ортоңку Янцзыда бекемделген.')],
  [1360,1361,G.merge([hubei,jiangxi]),L('Хань · Чэнь Юлян','Han · Chen Youliang','Хань · Чэнь Юлян'),L('В 1360 году Чэнь Юлян убил Сюй Шоухуэя и провозгласил государство Хань.','In 1360 Chen Youliang killed Xu Shouhui and proclaimed the Han state.','1360-жылы Чэнь Юлян Сюй Шоухуэйди өлтүрүп, Хань мамлекетин жарыялаган.')],
  [1361,1364,hubei,L('Хань · Учан','Han · Wuchang','Хань · Учан'),L('После утраты Цзянси центр сопротивления Хань находился в Учане. Город сдался в 1364 году.','After the loss of Jiangxi, Han resistance centred on Wuchang. The city surrendered in 1364.','Цзянси жоголгондон кийин Хань каршылыгынын борбору Учан болгон. Шаар 1364-жылы багынган.')]
 ]},
 {id:'mongol-review-zhang',coord:[120.58,31.3],color:'#93a38e',name:L('Владения Чжан Шичэна','Zhang Shicheng’s domains','Чжан Шичэндин ээликтери'),rows:[
  [1356,1358,suzhou,L('Сучжоу','Suzhou','Сучжоу'),L('В 1356 году Чжан Шичэн установил власть в Пинцзяне, нынешнем Сучжоу.','In 1356 Zhang Shicheng established his rule at Pingjiang, modern Suzhou.','1356-жылы Чжан Шичэн азыркы Сучжоу — Пинцзянда бийлик орноткон.')],
  [1358,1367,G.merge([suzhou,zhejiang]),L('Нижняя Янцзы и Ханчжоу','Lower Yangzi and Hangzhou','Төмөнкү Янцзы жана Ханчжоу'),L('Чжан Шичэн контролировал богатые города нижней Янцзы. Признание титулов Юань не устраняло его самостоятельной военной власти.','Zhang Shicheng controlled wealthy lower-Yangzi cities. Acceptance of Yuan titles did not remove his independent military authority.','Чжан Шичэн төмөнкү Янцзынын бай шаарларын көзөмөлдөгөн. Юань титулдарын кабыл алуу анын өз алдынча аскердик бийлигин жойгон эмес.')]
 ]},
 {id:'mongol-review-fang',coord:[121.55,29.87],color:'#b3947d',name:L('Владения Фан Гочжэня','Fang Guozhen’s domains','Фан Гочжэндин ээликтери'),rows:[[1356,1367,fang,L('Побережье Чжэцзяна','Zhejiang coast','Чжэцзян жээги'),L('Фан Гочжэнь управлял прибрежными городами Чжэцзяна и морскими перевозками. В 1367 году он сдался Чжу Юаньчжану.','Fang Guozhen controlled coastal Zhejiang cities and maritime transport. He surrendered to Zhu Yuanzhang in 1367.','Фан Гочжэнь Чжэцзяндын жээк шаарларын жана деңиз ташууларын көзөмөлдөгөн. 1367-жылы Чжу Юаньчжанга багынган.')]]},
 {id:'mongol-review-xia',coord:[106.55,29.56],color:'#a29983',name:L('Сычуань · Мин Юйчжэнь и Ся','Sichuan · Ming Yuzhen and Xia','Сычуань · Мин Юйчжэнь жана Ся'),rows:[
  [1357,1362,chongqing,L('Взятие Чунцина','Capture of Chongqing','Чунциндин алынышы'),L('Мин Юйчжэнь овладел Чунцином в 1357 году. Его власть распространилась на Сычуань.','Ming Yuzhen captured Chongqing in 1357 and extended his rule into Sichuan.','Мин Юйчжэнь 1357-жылы Чунцинди алып, бийлигин Сычуанга жайылткан.')],
  [1362,1371,sichuan,L('Государство Ся','Xia state','Ся мамлекети'),L('В 1362 году Мин Юйчжэнь провозгласил государство Ся. Оно сохранялось после падения Юань в Даду и было завоёвано Мин в 1371 году.','In 1362 Ming Yuzhen proclaimed Xia. It survived the Yuan loss of Dadu and was conquered by the Ming in 1371.','1362-жылы Мин Юйчжэнь Ся мамлекетин жарыялаган. Ал Юань Дадуну жоготкондон кийин да жашап, 1371-жылы Мин тарабынан багындырылган.')]
 ]}
];
const changes=[1356,1357,1358,1360,1361,1362,1364,1367,1368,1371];
function apply(c){
 Object.assign(c.sources,R.sources);
 const stops=[
  [1220,[66.97,39.65],L('Бухара и Самарканд · монгольское завоевание','Bukhara and Samarkand · Mongol conquest','Бухара жана Самарканд · монгол басып алуусу'),R.messages[0]],
  [1233,[114.35,34.8],L('Взятие Кайфэна','Capture of Kaifeng','Кайфэндин алынышы'),R.messages[1]],
  [1236,[43.57,40.51],L('Ани · поход Чормагана','Ani · Chormaghan’s campaign','Ани · Чормагандын жортуулу'),R.messages[2]],
  [1273,[112.14,32.04],L('Взятие Сянъяна','Capture of Xiangyang','Сянъяндын алынышы'),R.messages[3]],
  [1275,[118.8,32.06],L('Баян · продвижение по Янцзы','Bayan · advance along the Yangzi','Баян · Янцзы аркылуу жылыш'),R.messages[4]]
 ];
 for(const [year,coord,title,text]of stops)c.events.push({id:'mongol-review-'+year,year,from:year,to:year,region:'eurasia',kind:'war',coord,title,text,sources:year===1236?['mongolCaucasus','mongolChronology']:['mongolChronology'],militarySymbol:'capture',approx:false,geographyPrecision:'named-place'});
 for(const year of [1276,1277,1278])c.events.push({id:'mongol-review-guangzhou-'+year,year,from:year,to:year,region:'eurasia',kind:'war',coord:[113.27,23.13],title:year===1277?L('Гуанчжоу · сопротивление Юань','Guangzhou · resistance to Yuan','Гуанчжоу · Юанга каршылык'):L('Гуанчжоу · переход под власть Юань','Guangzhou · Yuan control','Гуанчжоу · Юань бийлигине өтүшү'),text:R.guangzhouNotes[year],sources:['mongolGuangzhou'],militarySymbol:year===1277?'battle':'capture',approx:false,geographyPrecision:'named-place'});
 const H=require('./late-helpers.cjs')(c,{max:1502});
 const yuanArea=c.areas.find(a=>a.entry==='late-yuan');
 const originalYuan=c.cartography.shapes[c.cartography.areas[yuanArea.id]];
 // Hexi and the eastern Tarim cannot be painted twice in the ulus view.
 // This continues the same shared edge used before the 1299/1300 boundary.
 for(const a of c.areas.filter(a=>a.entry==='late-chagatai'&&a.from<1347)){
  const shape=R.D(c.cartography.shapes[c.cartography.areas[a.id]],originalYuan);
  c.cartography.areas[a.id]=c.cartography.shapes.length;c.cartography.shapes.push(shape);
 }
 for(const a of c.outlines.filter(a=>a.entry==='late-chagatai'&&a.from<1347)){a.polygons=R.D(a.polygons,originalYuan);a.points=a.polygons[0];}
 // Continue the pre-1300 dependency as a distinct relationship, not a Yuan province.
 c.sources.mongolTibetanContinuity={title:'Eveline Yang (Washul). Tracing the Chol kha gsum: Reexamining a Sa skya-Yuan Period Administrative Geography. Revue d’Études Tibétaines 37 (2016), pp. 551–568. Rachel M. McCleary and Leonard W. J. van der Kuijp. The Formation of the Tibetan State Religion: The Geluk School 1419–1642. CID Working Paper 154 (2007).',urls:['https://himalaya.socanth.cam.ac.uk/collections/journals/ret/pdf/ret_37_29.pdf','https://www.hks.harvard.edu/sites/default/files/centers/cid/files/publications/faculty-working-papers/154.pdf']};
 const tibetId='mongol-review-tibet',tibetSource=['mongolTibetanContinuity'];
 const tibetShape=R.D(G.union([[[80,33],[83,35],[90,36],[97,34],[99,30],[95,28],[88,28],[82,30]]]),originalYuan);
 const tibetName=L('Тибетские области','Tibetan regions','Тибет аймактары');
 const tibetPhases=[
 H.phase(1300,1354,L('Сакья и верховенство Юань','Sakya and Yuan overlordship','Сакья жана Юандын үстөмдүгү'),L('Управление осуществляется через местных правителей и структуры Сакья при монгольском верховенстве. В Центральном Тибете эта система сохраняется в первой половине XIV века.','Local rulers and Sakya institutions govern under Mongol overlordship. This system continues in Central Tibet through the first half of the fourteenth century.','Жергиликтүү башкаруучулар жана Сакья түзүмдөрү монгол үстөмдүгү алдында башкарган. Борбордук Тибетте бул система XIV кылымдын биринчи жарымында уланган.'),tibetSource),
 H.phase(1354,1720,L('Местные тибетские государства и общины','Local Tibetan states and communities','Жергиликтүү тибет мамлекеттери жана жамааттары'),L('В 1354–1358 годах Пхагмодрупа вытесняет Сакья из руководства Центральным Тибетом. Позднее здесь соперничают местные династии и религиозные центры; тибетские области сохраняют различные политические связи.','In 1354–1358 the Phagmodrupa displaced Sakya leadership in Central Tibet. Local dynasties and religious centres subsequently competed for power; Tibetan regions retained differing political relationships.','1354–1358-жылдары Пхагмодрупа Борбордук Тибетте Сакьянын жетекчилигин алмаштырган. Кийин жергиликтүү династиялар жана диний борборлор бийлик үчүн атаандашкан; тибет аймактарынын саясий байланыштары ар түрдүү болгон.'),tibetSource,{period:L('С середины XIV века','From the mid-fourteenth century','XIV кылымдын ортосунан')})];
 H.entry(tibetId,'eurasia','region',[91.13,29.65],tibetName,tibetPhases);
 for(const phase of tibetPhases){
  const a=H.area(tibetId,phase.from,phase.to,tibetShape,{kind:phase.from===1300?'influence':'cultural',color:'#a99d85'});
  Object.assign(a,{frontierAdded:true,geometry:'schematic-regional-outline',label:[88,32]});
  if(phase.from===1300)Object.assign(a,{overlord:'late-yuan',sovereignName:c.entries.find(e=>e.id==='late-yuan').name,dependencyOutline:true});
  c.cartography.areas[a.id]=c.cartography.shapes.length;c.cartography.shapes.push(tibetShape);
 }
 c.mongolDependenciesReview={tibet:tibetId,transition:[1354,1358],precision:'regional dependency; later cultural region, not a single state'};
 const newAreas=[];
 for(const q of cohorts){
  const phases=q.rows.map(([from,to,geo,title,text])=>H.phase(from,to,title,text,[source],{approx:false}));
  H.entry(q.id,'eurasia','state',q.coord,q.name,phases);
  for(let i=0;i<q.rows.length;i++){
   const [from,to,geo]=q.rows[i],shape=R.I(geo,originalYuan);
   const a=H.area(q.id,from,to,shape,{color:q.color});a.frontierAdded=true;a.geometry='regional-control-reconstruction';a.label=q.coord;
   newAreas.push(a);c.cartography.areas[a.id]=c.cartography.shapes.length;c.cartography.shapes.push(shape);
  }
 }
 const records=[];
 for(const key of ['areas','outlines']){
  const out=[];
  for(const a of c[key]){
   if(!['late-yuan','late-ming'].includes(a.entry)||a.from>=1371||a.to<=1356){out.push(a);continue;}
   const dates=[a.from,...changes.filter(y=>a.from<y&&y<a.to),a.to];
   const old=key==='areas'?c.cartography.shapes[c.cartography.areas[a.id]]:a.polygons;
   for(let i=0;i<dates.length-1;i++){
    const from=dates[i],to=dates[i+1],b={...a,from,to,id:i?a.id+'-mongol-'+from:a.id};
    const remove=G.merge(newAreas.filter(r=>r.from<=from&&from<r.to).map(r=>r.polygons));
    const shape=R.D(old,remove);
    if(key==='outlines'){b.polygons=shape;b.points=shape[0];}
    else{c.cartography.areas[b.id]=c.cartography.shapes.length;c.cartography.shapes.push(shape);records.push({id:b.id,entry:b.entry,from,to,original:a.id});}
    out.push(b);
   }
  }c[key]=out;
 }
 // Do not hide the still-existing uluses merely because the Ilkhanate ended
 // in 1335. Only dated members are merged, never replacement dynasties.
 const groups=c.areas.filter(a=>a.mongolGroup),dates=[...new Set(groups.flatMap(a=>[a.from,a.to]))].sort((a,b)=>a-b);
 c.cartography.mongol=[];
 for(let i=0;i<dates.length-1;i++){
  const from=dates[i],to=dates[i+1],members=groups.filter(a=>a.from<=from&&from<a.to);
  if(members.length<2||!members.some(a=>a.entry==='late-yuan'))continue;
  const shape=G.merge(members.map(a=>c.cartography.shapes[c.cartography.areas[a.id]]));
  c.cartography.mongol.push({from,to,shape:c.cartography.shapes.length});c.cartography.shapes.push(shape);
 }
 c.mongolReview={version:1,date:'2026-12-02',source,records,added:cohorts.map(q=>q.id),precision:'regional'};
 return c;
}
module.exports={apply,cohorts,changes};
