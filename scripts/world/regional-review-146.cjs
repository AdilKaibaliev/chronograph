'use strict';
// Dated, local corrections. The outlines are regional reconstructions;
// town ownership and island separation do not imply surveyed medieval borders.
const G=require('./cartography-geometry.cjs'),clip=require('../vendor/polygon-clipping.cjs'),coast=require('./coast-geometry.cjs');
const flat=m=>m.flatMap(p=>p.map(r=>r.slice(0,-1).map(p=>p.map(v=>+v.toFixed(8)))));
const D=(a,b)=>a.length&&b.length?flat(clip.difference(G.multi(a),G.multi(b))):a;
const I=(a,b)=>a.length&&b.length?flat(clip.intersection(G.multi(a),G.multi(b))):[];
const L=(ru,en,ky)=>[ru,en,ky];
// Arezzo, Cortona and the Sansepolcro valley; excludes Citta di Castello,
// Monte Santa Maria Tiberina and Lake Trasimeno on the opposite side.
const tuscanEast=G.union([[[11.55,43.18],[11.9,43.16],[12.03,43.2],[12.12,43.31],[12.08,43.47],[12.19,43.54],[12.21,43.64],[12.03,43.76],[11.7,43.7]]]);
const sgWindow=G.union([[[103.55,1.2],[104.05,1.2],[104.05,1.5],[103.55,1.5]]]);
// Select the island component, not every land fragment inside a rectangle.
const singapore=coast(sgWindow).filter(r=>G.signed(r)>0&&G.inside(r,[103.85,1.3]));
if(singapore.length!==1)throw Error('Singapore island component is missing');
const tradingPost=I(singapore,G.union([[[103.838,1.278],[103.862,1.278],[103.862,1.305],[103.838,1.305]]]));
const sgAt=y=>y<1824?tradingPost:singapore;

function apply(c){
 const sources={
  review146Tuscany:{title:'Archivio di Stato di Firenze. Archivio del Catasto, inventario 92: contado di Arezzo e contado di Cortona (1427). Archivio di Stato di Arezzo. Guida generale degli Archivi di Stato italiani. Franco Polcri. Gli statuti fiorentini di Sansepolcro (1441).',urls:['https://archiviodistatofirenze.cultura.gov.it/asfi/fileadmin/risorse/allegati_inventari_on_line/n92_inventario.pdf','https://archivi.cultura.gov.it/fileadmin/risorse/Guida_Generale_A_S/Arezzo_.pdf','https://biblio.toscana.it/catalogo/record/a_statuti_fiorentini_di_sansepolcro_1441_polcri_franco-arezzo_266910']},
  review146Abruzzo:{title:'Giovanni Antonio Rizzi Zannoni. Atlante geografico del Regno di Napoli, 1788–1812: fogli 1–4, Abruzzo; foglio 32, carta generale. Biblioteca Universitaria di Napoli.',urls:['https://bibliotecauniversitarianapoli.cultura.gov.it/it/342/atlante-geografico-del-regno-di-napoli']},
  review146Singapore:{title:'Treaty of Friendship and Alliance, 2 August 1824, National Archives of Singapore, SSR R7 (1841 copy). Singapore and Johore Territorial Waters Agreement, 1928, articles I–II. National Archives of Singapore. 50 Records from History, 2019.',urls:['https://biblioasia.nlb.gov.sg/all-sections/vol-15-issue-1-apr-jun-2019-making-history/','https://sso.agc.gov.sg/Act/SSJTWAA1928?Phrase=boundary&ProvIds=Sc-&ViewType=Advance&WiAl=1']},
  review146Johor:{title:'Jumaah Majlis DiRaja Johor. Pentadbiran Johor; Kedaulatan dan Ketuanan Negeri Johor. Arkib Negara Malaysia: Johor administration and the British General Adviser, 1914.',urls:['https://royal.johor.my/pentadbiran-johor/','https://royal.johor.my/kedaulatan-ketuanan-negeri-johor/']}
 };Object.assign(c.sources,sources);
 const records=[];
 const geometry=a=>c.cartography.shapes[c.cartography.areas[a.id]]||a.polygons;
 const at=(id,y)=>G.merge(c.areas.filter(a=>a.entry===id&&a.from<=y&&y<a.to).map(geometry));
 const dates=(id,from,to)=>c.areas.filter(a=>a.entry===id&&a.to>from&&a.from<to).flatMap(a=>[a.from,a.to]);
 function revise(entry,from,to,breaks,source,fn){
  for(const key of ['areas','outlines'])c[key]=c[key].flatMap(a=>{
   if(a.entry!==entry||a.to<=from||a.from>=to)return[a];
   const cut=[...new Set([a.from,a.to,...[from,to,...breaks].filter(y=>a.from<y&&y<a.to)])].sort((a,b)=>a-b);
   const old=key==='areas'?geometry(a):a.polygons;
   return cut.slice(0,-1).map((start,i)=>{
    const n={...a,from:start,to:cut[i+1],id:cut.length===2?a.id:a.id+'-r146-'+start};
    if(key==='areas'){c.cartography.areas[n.id]=c.cartography.areas[a.id];if(c.cartography.kinds[a.id])c.cartography.kinds[n.id]=c.cartography.kinds[a.id];}
    if(start<from||start>=to)return n;
    const shape=fn(old,start);if(!shape.length)throw Error('Empty reviewed shape: '+n.id);
    n.polygons=shape;n.points=shape[0];n.sources=[...new Set([...(n.sources||[]),source])];
    if(key==='areas'){c.cartography.areas[n.id]=c.cartography.shapes.length;c.cartography.shapes.push(shape);}
    records.push({entry,from:start,to:n.to,source,representation:key});return n;
   });
  });
 }
 // Florence already held these towns when this profile begins in 1454.
 // Preserve every later dynasty/occupation phase and use the same shared edge.
 revise('early-florence',1454,1860,[],'review146Tuscany',p=>G.merge([p,tuscanEast]));
 revise('early-papal',1454,1860,dates('early-florence',1454,1860),'review146Tuscany',(p,y)=>D(p,at('early-florence',y)));
 // The narrow duplicate fill near the Popoli–Penne corridor is in Abruzzo.
 // This operation resolves that overlap; it does not invent a new Tronto line.
 revise('early-papal',1454,1860,dates('early-naples',1454,1860),'review146Abruzzo',(p,y)=>D(p,at('early-naples',y)));

 // Save the old mainland spill before replacing the Singapore rectangles.
 const sgOld=at('1848-singapore',1824),mainlandSpill=D(coast(sgOld),singapore);
 const johorBefore=c.areas.filter(a=>a.entry==='early-johor').map(a=>({from:a.from,to:a.to,shape:geometry(a)}));
 const johorAt=y=>G.merge(johorBefore.filter(a=>a.from<=y&&y<a.to).map(a=>a.shape));
 revise('1848-singapore',1819,2027,[1824],'review146Singapore',(p,y)=>sgAt(y));
 revise('early-johor',1819,2027,[1824,1946],'review146Singapore',(p,y)=>D(G.merge([p,...(y>=1946?[mainlandSpill]:[])]),sgAt(y)));
 // Before 1940 the atlas has an aggregated British imperial outline. Remove
 // its old island rectangle and Johor spill as well as fixing the child area.
 revise('1789-great-britain',1819,1940,[1824,...dates('early-johor',1819,1940)],'review146Singapore',(p,y)=>G.merge([D(p,G.merge([johorAt(y),sgOld])),sgAt(y)]));
 const johor=c.entries.find(e=>e.id==='early-johor');
 const johorName=L('Джохор','Johor','Жохор');
 const post1824=L('Джохор после раздела султаната','Johor after the division of the sultanate','Султандык бөлүнгөндөн кийинки Жохор');
 const text1824=L('В 1824 году Сингапур переходит под управление Британской Ост-Индской компании. Полуостровной Джохор сохраняет местное управление; южные острова прежнего султаната относятся к нидерландской сфере.','In 1824 Singapore passed to the British East India Company. Peninsular Johor retained local government; the southern islands of the former sultanate belonged to the Dutch sphere.','1824-жылы Сингапур Британиянын Ост-Индия компаниясынын башкаруусуна өткөн. Жарым аралдагы Жохор жергиликтүү башкаруусун сактаган; мурдагы султандыктын түштүк аралдары Нидерланддын таасир чөйрөсүндө калган.');
 johor.phases=johor.phases.flatMap(a=>a.from<1824&&a.to>1824?[{...a,to:1824,period:L(a.from+'–1823',a.from+'–1823',a.from+'–1823')},{...a,from:1824,title:post1824,name:johorName,text:text1824,period:L('1824–1848','1824–1848','1824–1848'),sources:[...a.sources,'review146Singapore']}]:[a]);
 for(const a of [...johor.phases,...c.areas.filter(a=>a.entry==='early-johor')]){
  if(a.from>=1824&&a.to<=1849){a.title=post1824;a.name=johorName;a.text=text1824;}
  if(a.from>=1914&&a.to<=1940){a.text=L('С 1914 года в Джохоре действует британский генеральный советник. Султан, местный Совет министров и малайская администрация продолжают управлять государством.','From 1914 Johor had a British General Adviser. The sultan, local Council of Ministers and Malay administration continued to govern the state.','1914-жылдан Жохордо Британиянын башкы кеңешчиси иштеген. Султан, жергиликтүү Министрлер кеңеши жана малай администрациясы мамлекетти башкарууну уланткан.');a.sources=[...new Set([...a.sources,'review146Johor'])];}
 }
 c.regionalReview146={version:1,date:'2026-12-02',records,precision:'regional land ownership; no surveyed medieval border or historical shoreline claim',sources:Object.keys(sources)};
 return c;
}
module.exports={apply,tuscanEast,singapore,tradingPost,D,I};
