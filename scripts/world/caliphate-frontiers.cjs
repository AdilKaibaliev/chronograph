'use strict';
const G=require('./cartography-geometry.cjs');
const sources={
 caliphStages:'Аль-Балазури. Футух аль-булдан, разделы о Дамаске, Иерусалиме, аль-Мадаине, Египте и Мерве. TDV İslâm Ansiklopedisi: Şam, Kudüs, Medâin, Merv, Mûsâ b. Nusayr.',
 levantStages:'Баха ад-Дин Ибн Шаддад. Жизнь Салах ад-Дина. Ибн аль-Асир. Аль-Камиль фи-т-тарих. Ибн Васил. Муфарридж аль-куруб. TDV İslâm Ansiklopedisi: Kudüs, Eyyûbîler, Hittîn Savaşı.'
};
const messages=[
 ['Иерусалимское королевство','Kingdom of Jerusalem','Иерусалим королдугу'],
 ['Иерусалимское королевство · Акра','Kingdom of Jerusalem · Acre','Иерусалим королдугу · Акра'],
 ['Королевство возникло после взятия Иерусалима крестоносцами в 1099 году. После 1187 года его главный центр переместился к побережью. В 1291 году мамлюки взяли Акру и оставшиеся прибрежные крепости.','The kingdom was established after the crusader capture of Jerusalem in 1099. After 1187 its principal centre shifted to the coast. In 1291 the Mamluks took Acre and the remaining coastal strongholds.','Королдук 1099-жылы кресттүүлөр Иерусалимди алгандан кийин түзүлгөн. 1187-жылдан кийин анын негизги борбору жээкке жылган. 1291-жылы мамлюктар Акраны жана калган жээк чептерин алган.'],
 ['Палестина и прибрежные владения; состав менялся после войн и договоров.','Palestine and coastal possessions, changing after wars and treaties.','Палестина жана жээк ээликтери; согуштардан жана келишимдерден кийин өзгөргөн.'],
 ['Расширение халифата · последовательные завоевания','Caliphal expansion · successive conquests','Халифаттын кеңейиши · ырааттуу жортуулдар'],
 ['Зенгидские владения в Сирии','Zengid domains in Syria','Сириядагы Зенгид ээликтери'],
 ['Имад ад-Дин Зенги утвердился в Алеппо в 1128 году. Нур ад-Дин присоединил Дамаск в 1154 году. Салах ад-Дин занял Дамаск в 1174-м и Алеппо в 1183-м.','Imad al-Din Zengi established himself in Aleppo in 1128. Nur al-Din acquired Damascus in 1154. Saladin took Damascus in 1174 and Aleppo in 1183.','Имад ад-Дин Зенги 1128-жылы Алепподо бийлигин орноткон. Нур ад-Дин 1154-жылы Дамаскты кошкон. Салах ад-Дин Дамаскты 1174-жылы, Алеппону 1183-жылы алган.'],
 ['Алеппо; с 1154 по 1173 год также Дамаск.','Aleppo; also Damascus from 1154 to 1173.','Алеппо; 1154–1173-жылдары Дамаск да кирген.']
];
// Regional reconstructions. They never assert cadastral precision for a siege
// frontier. More detailed surveyed coastlines are applied by the shared build.
const ring=p=>G.union([p]);
const alexandria=ring([[29.7,31.05],[30.1,31.05],[30.15,31.35],[29.7,31.35]]);
const judea=ring([[33.9,30.7],[35.25,30.7],[35.55,31.35],[35.52,32.3],[35.25,32.55],[34.55,32.55],[33.9,31.8]]);
const iraq633=ring([[42.5,31.2],[43.2,32.3],[44.1,32.65],[44.65,32.4],[45.1,31.6],[47.4,30.65],[48.1,30],[47.3,29.5],[45,30.1]]);
const sham634=ring([[35.5,30.7],[36.8,30.5],[37.1,32.3],[36.7,32.8],[36.1,33],[35.55,32.5]]);
const sham635=ring([[35.5,30.7],[36.8,30.5],[37.2,32.3],[37.2,33.6],[36.5,34],[35.65,33.8],[35.55,32.5]]);
const ctesiphonNorth=ring([[43.85,32.7],[44.15,32.55],[44.7,32.6],[48,33.3],[49,38.8],[42.8,38.8],[43,35],[43.75,33.5]]);
const merv=ring([[59.2,36.7],[60.6,36.8],[62,36.8],[63.1,37.2],[63.2,38],[62.2,38.3],[60.4,38.2],[59.2,37.7]]);
const coast=ring([[34.55,32.04],[34.82,31.98],[35.1,32.45],[35.35,32.9],[35.45,33.35],[35.2,33.4],[34.95,33],[34.68,32.5]]);
const tyre=ring([[35.13,33.14],[35.4,33.14],[35.43,33.39],[35.13,33.42]]);
const acre=ring([[35.03,32.78],[35.32,32.78],[35.35,33.08],[35.03,33.15]]);
const corridor=ring([[34.65,32.12],[34.86,32.16],[35.04,32.02],[35.3,31.95],[35.36,31.7],[35.22,31.55],[35,31.65],[34.82,31.94],[34.64,31.99]]);
const kingdom1099=ring([[34.3,31.35],[34.95,31.2],[35.45,31.3],[35.6,31.85],[35.6,32.5],[35.2,32.7],[34.7,32.55],[34.5,31.9]]);
const kingdom1110=G.merge([kingdom1099,coast,ring([[35.1,32.5],[35.8,32.5],[35.85,33.2],[35.5,33.5],[35.22,33.42]])]);
const east=ring([[35.45,31.9],[35.9,31.95],[36,31.5],[35.9,30.5],[35.4,29.5],[34.9,29.5],[35.25,30.5]]);
const kingdom1116=G.merge([kingdom1110,east]);
const ascalon=ring([[34.35,31.5],[34.75,31.45],[34.95,31.7],[34.65,31.9],[34.3,31.8]]);
function kingdom(y){if(y<1104)return kingdom1099;if(y<1116)return kingdom1110;if(y<1153)return kingdom1116;if(y<1187)return G.merge([kingdom1116,ascalon]);if(y<1191)return tyre;if(y<1192)return G.merge([tyre,acre]);if(y<1229)return coast;if(y<1239||y>=1241&&y<1244)return G.merge([coast,corridor]);if(y<1265)return coast;if(y<1268)return G.merge([tyre,acre,ring([[34.65,32.01],[34.85,32.01],[34.86,32.18],[34.65,32.18]])]);return G.merge([tyre,acre]);}
function apply(es,{frame,at,by,cite,I,D,B}){
 const original=new Map(es.map(e=>[e.id,structuredClone(e.keyframes)]));
 const old=(id,y)=>{const p=original.get(id).filter(f=>f.year<=y).at(-1).polys;return p.some(r=>G.signed(r)>0)?p:G.union(p);};
 // A year is displayed as one dated political state. Keep the predecessor's
 // historical end year in its biography, but show the successor on the map.
 for(const[id,y]of [['earlyIslam',632],['rashidun',661],['umayyad',750],['fatimid',1171]])frame(id,y,{hidden:true});
 const r=by.get('rashidun');
 frame('rashidun',633,{polys:G.merge([old('rashidun',632),iraq633])});
 frame('rashidun',634,{polys:G.merge([old('rashidun',632),iraq633,sham634])});
 frame('rashidun',635,{polys:G.merge([old('rashidun',632),iraq633,sham635])});
 frame('rashidun',636,{polys:D(D(old('rashidun',636),ctesiphonNorth),judea)});
 frame('rashidun',637,{polys:D(old('rashidun',637),judea)});
 frame('rashidun',638,{polys:old('rashidun',637)});
 // Babylon/Fustat and Egyptian tribute agreements in 641; Alexandria's
 // garrison and evacuation remain a separate 642 transition (Baladhuri V.1–2).
 const egypt=I(old('rashidun',642),ring([[27,32.5],[34.6,32.5],[34.6,29.7],[33.9,27],[33.5,23.5],[30,23.5],[28,27],[27,30]]));
 const nile641=D(egypt,alexandria);
 frame('rashidun',641,{polys:G.merge([old('rashidun',637),nile641])});
 // The legacy profile changes ID in 633. Its new sketch omitted the remaining
 // Roman Levant and Egypt, years before their documented conquests. Carry the
 // existing Levant outline and the shared Nile/delta reconstruction forward,
 // subtracting each dated acquisition. Alexandria remains a separate enclave.
 const eastRoman=G.merge([egypt,I(old('byzantine',632),B(34,29,39,36)),alexandria]);
 for(let y=633;y<=641;y++)frame('medievalByzantine',y,{polys:G.merge([old('medievalByzantine',y),D(eastRoman,at('rashidun',y).polys)])});
 frame('medievalByzantine',642,{polys:old('medievalByzantine',642)});
 // Manuel's naval expedition retook Alexandria in 645; Amr recovered it in
 // 646. Only the port's regional envelope changes hands, not all Egypt.
 frame('rashidun',645,{polys:D(G.union(at('rashidun',645).polys),alexandria)});
 frame('rashidun',646,{polys:old('rashidun',646)});
 frame('medievalByzantine',645,{polys:G.merge([old('medievalByzantine',645),alexandria])});
 frame('medievalByzantine',646,{polys:old('medievalByzantine',646)});
 for(const e of es.filter(e=>['rashidun','umayyad','abbasid'].includes(e.id)))for(const f of e.keyframes)if(f.year>=651&&f.year<821)f.polys=G.merge([G.union(f.polys),merv]);
 const u=by.get('umayyad'),full698=structuredClone(u.keyframes.find(f=>f.year===698));
 // Tangier was taken during Musa's campaigns (708), not with Carthage (698).
 frame('umayyad',698,{polys:D(full698.polys,B(-12,25,7,38))});
 frame('umayyad',703,{polys:D(full698.polys,B(-12,25,1,38))});
 frame('umayyad',708,{polys:full698.polys});
 // Add a dated neighbouring authority so correcting a caliphal overfill does
 // not leave the Latin-held area visually unassigned.
 const dates=[1099,1104,1116,1153,1187,1191,1192,1229,1239,1241,1244,1265,1268];
 if(!by.has('jerusalemKingdom')){
  const e={id:'jerusalemKingdom',name:messages[0][0],short:messages[0][0],type:'empire',color:'#978378',from:1099,to:1290,label:[35.25,31.9],focus:[35.2,32.2,5],source:sources.levantStages,sourceUrl:'https://islamansiklopedisi.org.tr/kudus',body:messages[2][0],territories:messages[3][0],keyframes:dates.map(year=>({year,polys:kingdom(year),label:year<1187?[35.2,32]:[35.16,33],...(year>=1187?{name:messages[1][0],short:messages[1][0]}:{})}))};es.push(e);by.set(e.id,e);
 }
 // Egypt is the starting Ayyubid domain; Damascus followed in 1174 and
 // Aleppo in 1183. Do not display the later Syrian maximum already in 1171.
 const a1171=old('ayyubid',1171),a1200=old('ayyubid',1200);
 const aleppo=ring([[36.45,35.45],[37.7,35.25],[38.5,35.9],[38.7,36.7],[37.6,37.05],[36.65,36.7]]),damascus=ring([[35.7,32.7],[37.3,32.5],[38.5,33.8],[38,35.1],[36.1,35.1],[35.7,34.1]]);
 if(!by.has('zengidSyria')){const e={id:'zengidSyria',name:messages[5][0],short:messages[5][0],type:'empire',color:'#8c9b76',from:1128,to:1182,label:[37.4,35.7],focus:[37,35,4],source:sources.levantStages+' TDV İslâm Ansiklopedisi: Zengîler.',sourceUrl:'https://islamansiklopedisi.org.tr/zengiler',body:messages[6][0],territories:messages[7][0],keyframes:[{year:1128,polys:aleppo},{year:1154,polys:G.merge([aleppo,damascus])},{year:1174,polys:aleppo}]};es.push(e);by.set(e.id,e);}
 frame('ayyubid',1171,{polys:I(a1171,B(24,20,34.2,32.1)),label:[30.8,28.5]});
 frame('ayyubid',1174,{polys:G.merge([I(a1171,B(24,20,34.2,32.1)),I(a1200,ring([[35.6,32],[38.5,32],[39,34.5],[38,35.1],[36,35.1],[35.6,34]]))]),label:[36.5,33.5]});
 frame('ayyubid',1183,{polys:D(a1200,kingdom(1183))});
 frame('ayyubid',1187,{polys:D(a1200,kingdom(1187))});
 const fat969=old('fatimid',969);frame('fatimid',969,{polys:D(fat969,B(34.3,30.8,42,38))});frame('fatimid',970,{polys:fat969});
 frame('fatimid',1076,{polys:D(old('fatimid',1048),B(34.4,33,42,38))});
 frame('mamluk',1291,{polys:old('mamluk',1291)});
 for(const f of by.get('fatimid').keyframes)if(f.year>=1076)f.polys=D(f.polys,B(34.4,33,42,38));
 for(const id of ['fatimid','ayyubid','mamluk']){
  const e=by.get(id),cuts=dates.filter(y=>y>=e.from&&y<=e.to);
  for(const y of cuts)if(!e.keyframes.some(f=>f.year===y))frame(id,y,{polys:at(id,y).polys});
  for(const f of e.keyframes)if(f.year>=1099&&f.year<=1290)f.polys=D(f.polys.some(r=>G.signed(r)>0)?f.polys:G.union(f.polys),kingdom(f.year));
  cite(id,'levantStages');
 }
 for(const id of ['rashidun','umayyad','abbasid','sasanian','medievalByzantine'])cite(id,'caliphStages');
}
const rules=[['sasanian','rashidun',633,651,'caliphStages'],['medievalByzantine','rashidun',634,661,'caliphStages'],['fatimid','jerusalemKingdom',1099,1172,'levantStages'],['ayyubid','jerusalemKingdom',1171,1260,'levantStages'],['mamluk','jerusalemKingdom',1250,1291,'levantStages'],['greatSeljuk','zengidSyria',1128,1183,'levantStages'],['fatimid','zengidSyria',1128,1172,'levantStages']];
const geometry=(id,y,p,D)=>id==='rashidun'&&[641,645].includes(y)?D(p,alexandria):p;
module.exports={apply,messages,sources,rules,kingdom,geometry};
