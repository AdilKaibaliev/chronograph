'use strict';
// The source atlas has one synthesis of maximum ninth-century reach. Keep
// that footprint as an upper bound. The dated bands below are regional
// reconstructions, never annual conquests interpolated between two outlines.
const G=require('./cartography-geometry.cjs');
const clip=require('../vendor/polygon-clipping.cjs');
const messages=[];
function L(...row){messages.push(row);return row[0];}
const legend=L('Походы и влияние · реконструкция','Campaigns and influence · reconstruction','Жортуулдар жана таасир · реконструкция');
const key=L('Сплошная заливка показывает ядро владений на Енисее и в Саянах. Пунктир очерчивает примерную область походов и влияния.',
 'Solid colour marks the Yenisei and Sayan heartland. Dashes outline the approximate reach of campaigns and influence.',
 'Туташ түс Энесай менен Саяндагы негизги ээликтерди көрсөтөт. Үзүк сызык жортуулдар менен таасирдин болжолдуу аймагын белгилейт.');
const basin=L('Минусинская котловина и северные склоны Западного Саяна.','Minusinsk Basin and northern slopes of the Western Sayan.','Минусин ойдуңу жана Батыш Саяндын түндүк капталдары.');
const struggle=L('Около 820 года кыргызский правитель принял титул кагана. «Синь Тан шу» описывает примерно двадцать лет борьбы с уйгурами. Опорой кыргызов была Минусинская котловина на Енисее.',
 'Around 820 the Kyrgyz ruler assumed the title of khagan. The New Book of Tang describes some twenty years of fighting the Uyghurs. The Minusinsk Basin on the Yenisei was the Kyrgyz heartland.',
 'Болжол менен 820-жылы кыргыз өкүмдары каган наамын алган. «Синь Тан шуда» уйгурлар менен жыйырма жылдай созулган күрөш баяндалат. Кыргыздардын таянычы Энесайдагы Минусин ойдуңу болгон.');
const earlyTitle=L('Кыргызский каганат на Енисее','Kyrgyz Khaganate on the Yenisei','Энесайдагы Кыргыз каганаты');
const sources={
 tang:'Xin Tang shu, 217b, 黠戛斯. Jiu Tang shu, 195.',
 west:'Yu. S. Khudyakov. Kyrgyzy na prostorakh Azii (1995), pp. 66–69. Altai State University. Voennaya ekspansiya Kyrgyzskogo kaganata (840–848).',
 debate:'M. R. Drompp. Breaking the Orkhon Tradition (1999).',
 liao:'Liao shi, 2, Tianzan 3. Yu. S. Khudyakov. Kyrgyzy na prostorakh Azii (1995), pp. 68–69.'
};
// Dates in the captions distinguish recorded campaigns from approximate
// periods. A mission to Chang'an does not enlarge the area of influence.
const stages=[
 [840,L('840 · Поход на Орхон','840 · Campaign on the Orkhon','840 · Орхонго жортуул'),
 L('В 840 году кыргызское войско взяло Орду-Балык на Орхоне. Уйгурский каганат распался. К югу от Саян усилилось присутствие кыргызов в Туве. Длительность их власти в долине Орхона остаётся предметом спора.',
 'In 840 the Kyrgyz army captured Ordu-Baliq on the Orkhon. The Uyghur Khaganate collapsed. Kyrgyz presence grew in Tuva south of the Sayans. The duration of Kyrgyz rule in the Orkhon valley is disputed.',
 '840-жылы кыргыз аскерлери Орхондогу Ордо-Балыкты алган. Уйгур каганаты кулаган. Саяндын түштүгүндөгү Тывада кыргыздардын таасири күчөгөн. Орхон өрөөнүндө алардын бийлиги канчага созулганы талаштуу.'),
 [sources.tang,sources.debate]],
 [843,L('Начало 840-х · Алтай и Джунгария','Early 840s · Altai and Dzungaria','840-жылдардын башы · Алтай жана Жуңгария'),
 L('В начале 840-х годов кыргызские отряды действовали и к западу от Монголии. По реконструкции историков, их походы охватили Алтай и Джунгарию. Власть над оазисами Восточного Туркестана оспаривали несколько сил.',
 'In the early 840s Kyrgyz forces also operated west of Mongolia. Historical reconstructions extend their campaigns to the Altai and Dzungaria. Several powers competed for the oases of Eastern Turkestan.',
 '840-жылдардын башында кыргыз кошуундары Монголиянын батышында да жортуул жасаган. Тарыхчылардын баамында, жортуулдар Алтай менен Жуңгарияны камтыган. Чыгыш Түркстандын оазистери үчүн бир нече күч күрөшкөн.'),
 [sources.west,sources.tang]],
 [848,L('848 · Поход против шивэй','848 · Campaign against the Shiwei','848 · Шивэйге каршы жортуул'),
 L('«Цзю Тан шу» сообщает, что в 848 году войско под командованием Або настигло уйгуров, укрывшихся у шивэй. После победы Або увёл пленных к северу от Гоби. Точное место боя неизвестно.',
 'The Old Book of Tang reports that in 848 an army led by Abo caught up with Uyghurs who had sought refuge among the Shiwei. After his victory Abo took captives north of the Gobi. The exact battlefield is unknown.',
 '«Цзю Тан шунун» маалыматы боюнча 848-жылы Або жетектеген аскер шивэйге баш калкалаган уйгурлардын артынан жеткен. Жеңиштен кийин Або туткундарды Гобинин түндүгүнө алып кеткен. Салгылаштын так жери белгисиз.'),
 [sources.tang,sources.west]],
 [860,L('Около 860 · Расцвет каганата','Around 860 · Height of the khaganate','Болжол менен 860-жыл · Каганаттын гүлдөшү'),
 L('К середине IX века походы кыргызов охватили степи от Алтая до Забайкалья. На карте А. А. Астайкина этот размах показан для времени около 860 года. В отдельных районах военное присутствие могло быть кратким.',
 'By the mid-ninth century Kyrgyz campaigns had reached across the steppe from the Altai to Transbaikalia. A. A. Astaykin mapped this broad reach for about 860. In some areas military presence may have been brief.',
 'IX кылымдын ортосуна карай кыргыздардын жортуулдары Алтайдан Байкалдын чыгышына чейинки талааларды камтыган. А. А. Астайкиндин картасында бул аймак болжол менен 860-жылга карата көрсөтүлгөн. Айрым жерлерде аскерлер кыска убакыт гана турган болушу мүмкүн.'),
 []],
 [875,L('Конец IX века · Южные рубежи','Late ninth century · Southern margins','IX кылымдын аягы · Түштүк аймактар'),
 L('Во второй половине IX века уйгурские правители вновь укрепились у северных склонов Тянь-Шаня. По данным Ю. С. Худякова, к 875 году группы уйгуров заняли Приалашанье. На юге влияние кыргызов стало менее устойчивым.',
 'In the second half of the ninth century Uyghur rulers regained strength near the northern Tian Shan. According to Yu. S. Khudyakov, Uyghur groups occupied the Alashan region by 875. Kyrgyz influence in the south became less secure.',
 'IX кылымдын экинчи жарымында Теңир-Тоонун түндүк этегинде уйгур башкаруучулары кайрадан күч алган. Ю. С. Худяковдун маалыматы боюнча 875-жылга карай уйгур топтору Алашан аймагын ээлеген. Түштүктө кыргыздардын таасири солгундай баштаган.'),
 [sources.west,sources.debate]],
 [900,L('Около 900 · Степи Монголии','Around 900 · Mongolian steppe','900-жыл чамасы · Монголиянын талаалары'),
 L('На рубеже IX и X веков в степях Монголии возросла самостоятельность местных объединений. Устойчивый контроль кыргызов над Орхоном в это время не подтверждён. Их основные владения сохранялись на Енисее и в Туве.',
 'Around the turn of the tenth century local groups in the Mongolian steppe gained greater autonomy. Lasting Kyrgyz control of the Orkhon at this time is unconfirmed. The main Kyrgyz domains remained on the Yenisei and in Tuva.',
 'IX–X кылымдардын чегинде Монголиянын талааларындагы жергиликтүү бирикмелердин өз алдынчалыгы күчөгөн. Ошол мезгилде кыргыздардын Орхонду туруктуу көзөмөлдөгөнү ырасталган эмес. Негизги ээликтери Энесай менен Тывада сакталган.'),
 [sources.debate,sources.west]],
 [916,L('910-е · Саяны и Алтай','910s · Sayans and Altai','910-жылдар · Саян жана Алтай'),
 L('В 910-х годах кидани расширяли своё влияние в Монголии. Ю. С. Худяков связывает поход 916 года с продвижением киданей на запад. Кыргызские владения сохранялись в Саянах и на Енисее, а связи с северо-западом Монголии продолжались.',
 'In the 910s the Khitans extended their influence in Mongolia. Yu. S. Khudyakov links the campaign of 916 to their westward advance. Kyrgyz domains remained in the Sayans and on the Yenisei, with continuing ties to northwestern Mongolia.',
 '910-жылдары кидандардын Монголиядагы таасири күчөгөн. Ю. С. Худяков 916-жылкы жортуулду кидандардын батышка жылышы менен байланыштырат. Кыргыздардын Саян менен Энесайдагы ээликтери жана түндүк-батыш Монголия менен байланыштары сакталган.'),
 [sources.liao,sources.debate]]
];
const continuation=L('В 924 году, по «Ляо ши», киданьское войско достигло старого уйгурского города. Дата ухода кыргызов с Орхона остаётся спорной. На Енисее и в Туве кыргызские владения сохранились.',
 'In 924 the Khitan army reached an old Uyghur city, according to the History of Liao. The date of the Kyrgyz departure from the Orkhon remains disputed. Kyrgyz domains continued on the Yenisei and in Tuva.',
 '«Ляо шинин» маалыматы боюнча 924-жылы кидан аскери уйгурлардын эски шаарына жеткен. Кыргыздардын Орхондон качан кеткени талаштуу. Энесай менен Тывадагы кыргыз ээликтери сакталып калган.');
const continuedRegion=L('Енисей, Саяны и Тува · X век','Yenisei, Sayans and Tuva · tenth century','Энесай, Саян жана Тыва · X кылым');
function intersect(a,b){return clip.intersection(G.multi(a),G.multi(b)).flatMap(p=>p.map(r=>r.slice(0,-1).map(x=>x.map(v=>+v.toFixed(8)))));}
function apply(es){
 const kh=es.find(e=>e.id==='kyrgyzKhaganate'),yen=es.find(e=>e.id==='yeniseiKyrgyz');
 if(!kh||!yen||kh.keyframes.some(f=>f.year===860))return;
 const {polys:core,dependentPolys:maximum}=kh.keyframes[0];
 // The Western Sayan separates the Minusinsk basin from the central Tuva
 // sites of the later ninth century. Do not project the latter back to 820.
 const homeland=intersect(core,G.union([[[86,57],[97,57],[97,54.8],[96.1,54.1],[94.8,53.6],[93.9,53.5],[93.25,53.15],[92.3,52.9],[91.8,52.5],[90.9,52.2],[90,52.42],[88.7,52.18],[87.6,52.75],[86,53.6]]]));
 for(const f of yen.keyframes.filter(f=>f.year===758||f.year===820)){
  Object.assign(f,{polys:homeland,label:[91.5,54],territories:basin,source:sources.tang});
  if(f.year===820)Object.assign(f,{name:earlyTitle,short:kh.short,body:struggle,color:kh.color});
 }
 const later=yen.keyframes.find(f=>f.year===924);
 yen.keyframes.push({...later,year:982,label:[93,53.2],color:kh.color});
 Object.assign(later,{label:[93,53.2],color:kh.color,body:continuation,territories:continuedRegion,source:sources.liao+' '+sources.debate});
 // Construct interlocking regions within the existing synthesis. Growth follows
 // the Orkhon, west, then Shiwei directions. Retreat is not a reverse replay.
 const orkhon=[[91,52],[92,50.1],[94,49.3],[95.3,48.45],[96.8,48.2],[98.5,47.6],[99.6,46.7],[101.2,46.35],[102.8,46.1],[104.55,46.7],[105.5,47.65],[105.3,48.85],[104.35,49.8],[102.5,50.3],[101.2,51.1],[98,52.05],[95.5,53.35]];
 const west=[[92,54.5],[88,54.1],[86.1,53.2],[84.3,51.6],[83.2,49.45],[83.6,47.45],[85.1,46.1],[86.6,44.9],[88.4,44.35],[90,44.55],[91.9,45.35],[93.8,45.6],[95.45,46.3],[97,47.25],[99.5,47.5],[98.4,50.1],[96,52.5]];
 const east=[[95,51.2],[96,48],[99,46.3],[101,45.1],[104,44.4],[106.5,43.25],[108.1,43.4],[110,44.4],[111.9,44.8],[114.65,44.5],[116.4,45.2],[118,46.25],[119.2,48.1],[118.8,49.8],[117.2,51.1],[115.5,52.1],[113.9,52.3],[111.8,52.2],[108.7,51.45],[107,50.9],[104.7,50.5],[102,50.3],[99,52.2]];
 const sayan=[[92,53.6],[89.25,53.5],[87.8,52.8],[86.7,51.6],[86.95,50.7],[88.1,49.95],[89.5,49.65],[90.55,49.2],[92.4,49.35],[93.7,49.05],[95,49.18],[96.8,49.6],[98.15,49.55],[99.6,50.5],[99.3,51.45],[97,52.4]];
 const northwest=[[91.2,54.6],[89,54.2],[87.15,53.5],[85.7,52.2],[84.8,50.4],[85.75,49],[87.6,48.2],[89,47.4],[91,47.1],[93.5,47.35],[95.5,47.95],[98,48.4],[99.7,48.35],[101.45,48.95],[102.4,50.05],[100.55,51.4],[98.8,52.5],[96,53.3]];
 const late=[[91,55.6],[88.2,55],[85.4,53.4],[83.9,51.65],[82.4,49.45],[82.9,47.95],[84.5,46.7],[86.2,46.05],[89,45.45],[92,45.75],[94.2,45.4],[96.8,45.58],[99,44.85],[101.6,44.5],[104.3,43.7],[107,43.75],[109.3,44.5],[111.85,45.9],[114,47.6],[114.4,49],[112.95,50.75],[110.5,51.3],[108.1,51.35],[104,50.9],[101,51.35],[98,53.2],[95.3,54.1]];
 const band=(...rings)=>intersect(maximum,G.union(rings));
 const reach=[band(orkhon),band(orkhon,west),band(orkhon,west,east),maximum,band(late,northwest,sayan),band(northwest,sayan),band(sayan)];
 kh.label=[93,53.2];kh.dependencyKind='campaign';kh.territories=key;
 kh.keyframes=stages.map(([year,caption,body,refs],i)=>({
  year,polys:core,dependentPolys:reach[i],reachTitle:caption,body,source:refs.join(' ')||kh.source
 }));
}
module.exports={apply,messages,legend};
