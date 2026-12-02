'use strict';
const G=require('./cartography-geometry.cjs');
const L=(ru,en,ky)=>[ru,en,ky];
const messages=[
 L('Тахириды · Хорасан','Tahirids · Khorasan','Тахириддер · Хорасан'),
 L('В 821 году Тахир ибн Хусайн назначен наместником Хорасана. Его потомки управляли областью, признавая аббасидского халифа. В 873 году Якуб ибн Лейс занял Нишапур.','In 821 Tahir ibn Husayn was appointed governor of Khorasan. His descendants governed the province under Abbasid caliphal authority. In 873 Yaqub ibn Layth took Nishapur.','821-жылы Тахир ибн Хусайн Хорасанга наместник болуп дайындалган. Урпактары Аббасид халифинин бийлигин таанып, аймакты башкарган. 873-жылы Якуб ибн Лейс Нишапурду алган.'),
 L('Хорасан: Нишапур, Мерв и Герат.','Khorasan: Nishapur, Merv and Herat.','Хорасан: Нишапур, Мерв жана Герат.'),
 L('Хорасан · Саффариды','Khorasan · Saffarids','Хорасан · Саффариддер'),
 L('Хорасан · местные военачальники','Khorasan · local commanders','Хорасан · жергиликтүү аскер башчылары'),
 L('После 873 года за Хорасан боролись Саффариды и местные военачальники. Амр ибн Лейс восстановил своё управление в 896 году, но в 900 году потерпел поражение от Саманидов.','After 873 the Saffarids and local commanders contested Khorasan. Amr ibn Layth restored his control in 896 but was defeated by the Samanids in 900.','873-жылдан кийин Хорасан үчүн Саффариддер менен жергиликтүү аскер башчылары күрөшкөн. Амр ибн Лейс 896-жылы бийлигин калыбына келтирип, 900-жылы Саманийлерден жеңилген.'),
 L('Хиджаз; в других областях Аравии — подчинение племён и местных правителей.','The Hejaz; elsewhere in Arabia, allegiance of tribes and local rulers.','Хижаз; Арабиянын башка аймактарында уруулардын жана жергиликтүү башкаруучулардын баш ийиши.'),
 L('Медина и Хиджаз; войны Ридда в других областях Аравии.','Medina and the Hejaz; Ridda wars elsewhere in Arabia.','Медина жана Хижаз; Арабиянын башка аймактарындагы Ридда согуштары.')
];
const sources={khorasanSuccession:'Ат-Табари. Тарих ар-русул ва-ль-мулюк, события 205, 259 и 262 годов хиджры. Тарих-и Систан. Encyclopaedia Iranica: Taherids; Saffarids; Abd-Allah b. Taher. H. Kennedy. An Historical Atlas of Islam.',caliphalAuthority:'Ибн аль-Асир. Аль-Камиль фи-т-тарих, события 334 и 447 годов хиджры. Encyclopaedia Iranica: Abbasid Caliphate; Maleksah.',arabianAllegiance:'Ибн Хишам. Ас-Сира ан-набавийя, делегации арабских племён. Аль-Балазури. Футух аль-булдан, Аравия и войны Ридда.'};
const khorasan=G.union([[[54.5,35.8],[56.5,33],[60,30.6],[62.5,30.8],[63.5,32],[67,35],[66,37],[63,38.3],[62.2,40],[58,39.6],[56,38]]]);
function apply(es,{frame,at,by,cite,I,D,B}){
 const abb=by.get('abbasid'),original=structuredClone(abb.keyframes);
 const core=structuredClone(at('earlyIslam',630).polys);
 for(const y of [631,632]){const full=structuredClone(at('earlyIslam',y).polys);frame('earlyIslam',y,{polys:core,dependentPolys:D(full,core),dependencyKind:'allegiance',territories:messages[6][0]});}
 // Ridda is shown as an Arabian struggle, not uniform secure occupation.
 const arabia=structuredClone(at('rashidun',632).polys);
 frame('rashidun',632,{polys:core,dependentPolys:D(arabia,core),dependencyKind:'allegiance',territories:messages[7][0]});
 // The review's 633 acquisitions already contain the full Arabian extent.
 for(const f of by.get('rashidun').keyframes)if(f.year>=633)f.dependentPolys=[];
 const e={id:'tahiridKhorasan',name:messages[0][0],short:messages[0][0],from:821,to:872,type:'empire',color:'#8e9777',label:[59.7,35.8],focus:[60,35.8,3.6],body:messages[1][0],territories:messages[2][0],source:sources.khorasanSuccession,sourceUrl:'https://www.iranicaonline.org/articles/taherid-dynasty/',keyframes:[{year:821,polys:khorasan,overlord:'abbasid'}]};
 es.push(e);by.set(e.id,e);
 const successor={...structuredClone(e),id:'khorasanSuccessors',name:messages[3][0],short:messages[3][0],from:873,to:899,body:messages[5][0],sourceUrl:'https://www.iranicaonline.org/articles/saffarids/',keyframes:[{year:873,polys:khorasan},{year:876,polys:khorasan,type:'fuzzy',name:messages[4][0],short:messages[4][0]},{year:896,polys:khorasan,type:'empire',name:messages[3][0],short:messages[3][0]}]};
 es.push(successor);by.set(successor.id,successor);
 // The appointment in Khorasan did not remove western Iran from the atlas.
 // Retain the existing 820 Iranian reference, sharing the same boundary.
 const iran820=I(G.union(original.filter(f=>f.year<=820).at(-1).polys),B(44.8,24,68,40));
 for(const f of abb.keyframes)if(f.year>=821&&f.year<868)f.polys=G.merge([G.union(f.polys),D(iran820,khorasan)]);
 // From 945 to the revival of territorial caliphal power the caliph's
 // religious authority is not a second state painted over Buyid/Seljuk Iraq.
 for(const f of abb.keyframes)if(f.year>=945)f.hidden=true;
 for(const id of ['abbasid','samanid'])cite(id,'khorasanSuccession');
 for(const id of ['abbasid','greatSeljuk','buyids'])cite(id,'caliphalAuthority');
 for(const id of ['earlyIslam','rashidun'])cite(id,'arabianAllegiance');
}
const rules=[['abbasid','tahiridKhorasan',821,873,'khorasanSuccession'],['samanid','tahiridKhorasan',821,873,'khorasanSuccession'],['abbasid','khorasanSuccessors',873,900,'khorasanSuccession'],['samanid','khorasanSuccessors',873,900,'khorasanSuccession']];
module.exports={apply,messages,sources,rules,khorasan};
