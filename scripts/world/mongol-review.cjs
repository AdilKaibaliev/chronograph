'use strict';
// Dated regional reconstructions. Campaign destinations are not state borders.
const G=require('./cartography-geometry.cjs'),clip=require('../vendor/polygon-clipping.cjs');
const flat=m=>m.flatMap(p=>p.map(r=>r.slice(0,-1).map(p=>p.map(v=>+v.toFixed(8)))));
const I=(a,b)=>a.length&&b.length?flat(clip.intersection(G.multi(a),G.multi(b))):[];
const D=(a,b)=>a.length&&b.length?flat(clip.difference(G.multi(a),G.multi(b))):a;
const ring=p=>G.union([p]),L=(ru,en,ky)=>[ru,en,ky];
const sources={
 mongolGuangzhou:{title:'元史, 卷六十二, 地理志: 廣州路、韶州路. 永樂大典, 卷11905, 廣州府.',urls:['https://zh.wikisource.org/wiki/元史/卷062','https://ctext.org/wiki.pl?chapter=652551&if=gb']},
 mongolChronology:{title:'元史, 卷一、卷二、卷八、卷九. The Secret History of the Mongols, §§257–260, translation and commentary by Igor de Rachewiltz. Michal Biran and Hodong Kim (eds.). The Cambridge History of the Mongol Empire, 2023, chapters 1–2.',urls:['https://zh.wikisource.org/wiki/元史/卷001','https://zh.wikisource.org/wiki/元史/卷002','https://zh.wikisource.org/wiki/元史/卷008','https://zh.wikisource.org/wiki/元史/卷009','https://api.pageplace.de/preview/DT0400.9781009301985_A49234927/preview-9781009301985_A49234927.pdf']},
 mongolBalkh:{title:'Vincent Fourniau. Balḵ III: From the Mongols to Modern Times. Encyclopaedia Iranica, III/6, pp. 591–592. Ibn Battuta, Travels, II, p. 299. Yuri Bregel. An Historical Atlas of Central Asia, maps 19–21.',urls:['https://www.iranicaonline.org/articles/bal%E1%B8%B5-iii-from-the-mongols-to-modern-times/']},
 mongolCaucasus:{title:'Seiichi Kitagawa. The Mongol Conquest of Georgia (Sakartvelo). Bulletin of the Society for Near Eastern Studies in Japan 40/2 (1997), pp. 69–83. Kirakos Gandzaketsi, History of the Armenians.',urls:['https://www.jstage.jst.go.jp/article/jorient1962/40/2/40_2_69/_article/-char/en']},
 mongolLateYuan:{title:'明史, 卷一、卷二、卷一二三. 元史, 順帝本紀. The Cambridge History of China, vol. 7, part 1: The Ming Dynasty, chapter 1.',urls:['https://zh.wikisource.org/wiki/明史/卷1','https://zh.wikisource.org/wiki/明史/卷2','https://zh.wikisource.org/wiki/明史/卷123']}
};
// The middle Amu Darya is not a hard southern limit of the Chaghadaid domain.
const balkh=ring([[65,38],[67,37.3],[69.4,37.4],[71,36.5],[70.8,36],[69.6,35.7],[68.1,35.5],[66.5,35.8],[65.4,36.5]]);
const taiyuan=ring([[111.5,39],[113.2,39],[114,38.2],[113.4,37],[112.5,36.5],[111.3,36.9],[111,38]]);
const central1220=ring([[62.5,39],[63.6,40.8],[65.1,41.2],[67,42],[68,43.5],[70.5,42.7],[74.4,42.8],[76,41],[76,37.5],[73.4,37],[71,36.5],[69.4,37.4],[67,37.3],[65,38]]);
const khorasan=ring([[54,37],[57,39],[59,42.8],[61,43.5],[63.6,42.3],[65,41.4],[68,40],[71,37],[71.3,35.5],[69.5,34],[68.5,32.4],[65,31.4],[62,32.6],[60.5,34],[58,35],[55.5,35.5]]);
const caucasus=ring([[42.6,40],[43.1,41],[43.8,41.5],[44.7,42],[46.3,42.2],[47.6,42],[49.8,40.6],[49,39],[46.3,38.5],[44.7,39.1],[43.1,39.6]]);
const bulghar=ring([[47.3,51.5],[47,53],[47.3,54.5],[48.4,55.5],[50.1,55.8],[52,55.3],[54.2,54.5],[56,53],[55,51.8],[52.5,50.5],[49.5,50.2]]);
const xiangyang=ring([[111.3,33.4],[113.4,33.4],[113.5,32.4],[112.8,31.8],[111.8,31.7],[111.1,32.5]]);
const yangzi1275=ring([[111.3,33.4],[114,33.3],[117,33.2],[119.8,33.2],[120.2,32.4],[119.5,31.6],[118.5,31.4],[117.4,30.4],[115.5,29.6],[113.8,29.6],[112.7,30.6],[111.7,31.7]]);
const kaifeng=ring([[112.5,36],[115.8,36],[116.3,35],[115.7,34.2],[114.4,34.1],[113.2,34.2],[112.3,35]]);
// Guangzhou and the Bei River corridor; excludes the Song naval base at Yamen.
const guangzhou=ring([[112.6,25],[113.7,25.1],[114.2,24.4],[114.2,23.1],[113.6,22.6],[112.9,22.7],[112.6,23.5]]);
const cuts=[1218,1220,1221,1233,1236,1239,1273,1275,1276,1277,1278];
const notes={
 1220:L('Бухара и Самарканд завоёваны в 1220 году. Ургенч и основные города Хорасана — следующий этап похода, в 1221 году.','Bukhara and Samarkand were conquered in 1220. Urgench and the principal cities of Khurasan belong to the next campaign stage, in 1221.','Бухара менен Самарканд 1220-жылы багындырылган. Үргөнч жана Хорасандын негизги шаарлары 1221-жылдагы кийинки жортуулда алынган.'),
 1233:L('Кайфэн взят в 1233 году. Двор Цзинь продолжает сопротивление в Цайчжоу до 1234 года.','Kaifeng was taken in 1233. The Jin court continued resistance at Caizhou until 1234.','Кайфэн 1233-жылы алынган. Цзинь сарайы Цайчжоуда 1234-жылга чейин каршылык көрсөткөн.'),
 1236:L('Западный поход охватывает Волжскую Булгарию. В Закавказье войска Чормагана покоряют Ани и восточногрузинские области.','The western campaign reaches Volga Bulgaria. In the Caucasus, Chormaghan’s forces conquer Ani and eastern Georgian regions.','Батыш жортуулу Эдил Булгариясын камтыйт. Кавказда Чормагандын аскерлери Анини жана чыгыш грузин аймактарын багындырган.'),
 1273:L('После падения Фаньчэна и Сянъяна в 1273 году открыт путь по реке Хань. Южная Сун продолжает существовать.','The fall of Fancheng and Xiangyang in 1273 opened the Han River route. The Southern Song still existed.','1273-жылы Фаньчэн менен Сянъян алынгандан кийин Хань дарыясы аркылуу жол ачылган. Түштүк Сун дагы эле жашап турган.'),
 1275:L('Войска Баяна овладевают опорными пунктами Янцзы. Столица Южной Сун Линьань сдастся в 1276 году.','Bayan’s forces take key positions along the Yangzi. The Southern Song capital Lin’an would surrender in 1276.','Баяндын аскерлери Янцзы боюндагы таяныч пункттарды алган. Түштүк Сундун борбору Линьань 1276-жылы багынган.')
};
const messages=Object.values(notes);
const guangzhouNotes={
 1276:L('Гуанчжоу признал власть Юань в 1276 году. В 1277 году в городе и окрестных областях возобновилось сопротивление.','Guangzhou submitted to Yuan rule in 1276. Resistance resumed in the city and surrounding regions in 1277.','Гуанчжоу 1276-жылы Юань бийлигин тааныган. 1277-жылы шаарда жана анын айланасында каршылык кайра башталган.'),
 1277:L('В Гуанчжоу возобновилось сопротивление Юань. Город был повторно взят в 1278 году; двор Южной Сун продолжал действовать на южном побережье.','Resistance to Yuan rule resumed at Guangzhou. The city was retaken in 1278; the Southern Song court continued along the southern coast.','Гуанчжоуда Юанга каршылык кайра башталган. Шаар 1278-жылы кайра алынган; Түштүк Сун сарайы түштүк жээкте ишин уланткан.'),
 1278:L('Юань вновь овладела Гуанчжоу в 1278 году. Двор и флот Южной Сун сохранялись до поражения при Ямыне в 1279 году.','Yuan forces retook Guangzhou in 1278. The Southern Song court and fleet survived until their defeat at Yamen in 1279.','Юань аскерлери Гуанчжоуну 1278-жылы кайра алган. Түштүк Сундун сарайы менен флоту 1279-жылы Ямэнь салгылашуусунда жеңилгенге чейин жашаган.')
};
messages.push(...Object.values(guangzhouNotes));
function legacy(es,{frame,by,cite}){
 const jin=by.get('jinChina'),j1215=jin.keyframes.find(f=>f.year===1215);
 const previousJin=structuredClone(j1215.polys);
 frame('jinChina',1215,{polys:G.merge([G.union(previousJin),taiyuan])});
 frame('jinChina',1218,{polys:previousJin});
 for(const [id,years]of [['mongol',[1218,1220,1233,1236,1239]],['jinChina',[1218]],['yuan',[1273,1275]]])for(const y of years)frame(id,y,{...(notes[y]?{territories:notes[y][0]}:{})});
 for(const y of [1277,1278])frame('yuan',y,{territories:guangzhouNotes[y][0]});
 for(const id of ['mongol','yuan','jinChina','southernSong'])cite(id,'mongolChronology');
 cite('yuan','mongolGuangzhou');
 cite('chagatai','mongolBalkh');cite('mongol','mongolCaucasus');
 // Appanages may share an imperial colour, but must not share painted land.
 for(const id of ['mongol','yuan','chagatai','goldenHorde','ilkhanate']){
  const e=by.get(id);if(e)e.keyframes.sort((a,b)=>a.year-b.year);
 }
}
function geometry(id,y,p,raw){
 if(id==='mongol'){
  if(y>=1215&&y<1218)p=D(p,taiyuan);
  if(y>=1220&&y<1221)p=G.merge([p,central1220,balkh]);
  // The former 1221 sketch filled the northern Kazakh steppe in advance of
  // the western campaign. Retain the dated oasis regions, not that triangle.
  if(y>=1221&&y<1236){
   const steppe=ring([[49,43.5],[56,43.5],[60,44],[65,44.5],[68,44.5],[70.5,44.7],[74,46.1],[80,47.3],[87.8,49],[87.8,60],[49,60]]);
   p=D(p,steppe);
  }
  if(y>=1220)p=G.merge([p,central1220,balkh]);
  if(y>=1221)p=G.merge([p,khorasan]);
  if(y>=1233)p=G.merge([p,kaifeng]);
  if(y>=1236)p=G.merge([p,caucasus,bulghar]);
 }
 if(id==='chagatai')p=G.merge([p,balkh]);
 if(id==='ilkhanate')p=D(p,balkh);
 if(id==='yuan'){
  if(y>=1273&&y<1279)p=G.merge([p,xiangyang]);
  if(y>=1275&&y<1279)p=G.merge([p,yangzi1275]);
  if(y===1276||y===1278)p=G.merge([p,guangzhou]);
  if(y===1277)p=D(p,guangzhou);
 }
 return p;
}
// Source-backed exclusions: the same line is used by both adjacent owners.
const rules=[['mongol','chagatai',1227,1260,'mongolChronology'],['mongol','goldenHorde',1242,1260,'mongolChronology'],['mongol','ilkhanate',1256,1260,'mongolChronology'],['chagatai','goldenHorde',1242,1300,'mongolChronology'],['chagatai','ilkhanate',1256,1300,'mongolChronology'],['chagatai','yuan',1260,1300,'mongolChronology'],['khwarazmian','chagatai',1227,1231,'mongolChronology']];
module.exports={sources,messages,legacy,geometry,cuts,rules,I,D,balkh,taiyuan,central1220,caucasus,bulghar,xiangyang,yangzi1275,guangzhou,guangzhouNotes};
