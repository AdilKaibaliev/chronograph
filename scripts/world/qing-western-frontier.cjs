'use strict';
const G=require('./cartography-geometry.cjs');
// Regional reconstruction of the administrative frontier, not the extent of
// the emperor's claims or the allegiances of tributary chiefs. Do not use a
// present-day national outline: the Ili frontier changed in 1864 and 1881.
const source='qingWesternAdministration';
const bibliography={title:'Noda Jin, Onuma Takahiro. A Collection of Documents from the Kazakh Sultans to the Qing Dynasty. University of Tokyo, 2010, pp. 35–36, 113–117. Nicola Di Cosmo. Kirghiz Nomads on the Qing Frontier: Tribute, Trade, or Gift-Exchange? 2003, pp. 351–372.',urls:['https://www.battle-of-qurman.com.cn/literature/Onuma-2010.pdf','https://www.ias.edu/hs/di_cosmo/publications']};
// Excludes the central Tian Shan, Chuy–Talas and western Semirechye from
// direct Qing administration while keeping the Ili and Tarim garrison areas.
const westernExterior=[[60,37],[73.6,37],[73.6,39.3],[74.3,39.8],[75.2,40.2],[76.5,40.5],[77.6,41],[78.4,41.4],[79.5,41.9],[80.15,42.4],[80.4,42.9],[80.3,43.6],[79.8,44.3],[80.5,44.9],[82,45.2],[60,45.2]];
module.exports=c=>{
 c.sources[source]=bibliography;const changed=[];
 for(const key of ['areas','outlines'])for(const a of c[key]){
  if(a.entry!=='1789-qing'||a.from<1759||a.from>=1864)continue;
  const old=key==='areas'?c.cartography.shapes[c.cartography.areas[a.id]]:a.polygons;
  const polygons=G.difference(old,[westernExterior]);
  if(key==='areas'){c.cartography.areas[a.id]=c.cartography.shapes.length;c.cartography.shapes.push(polygons);}else{a.polygons=polygons;a.points=polygons[0];}
  a.sources=[...new Set([...a.sources,source])];a.approx=true;changed.push({id:a.id,from:a.from,to:a.to,key});
 }
 const entry=c.entries.find(e=>e.id==='1789-qing');
 const detail=['Цин управляла гарнизонными областями Или и Тарима. Даннические и торговые отношения с кыргызскими и казахскими правителями не означали прямого управления всеми их землями; Чуй, Талас и внутренний Тянь-Шань показаны отдельно от цинских владений.','The Qing administered the garrison regions of Ili and the Tarim. Tributary and trading relations with Kyrgyz and Kazakh rulers did not mean direct administration of all their lands; Chuy, Talas and the inner Tian Shan are shown separately from Qing domains.','Цин Или менен Тарымдын гарнизондук аймактарын башкарган. Кыргыз жана казак башкаруучулары менен салык-белек жана соода байланыштары алардын бардык жерлерин түз башкарууну билдирген эмес; Чүй, Талас жана ички Теңир-Тоо Цин ээликтеринен өзүнчө көрсөтүлгөн.'];
 for(const p of entry.phases.filter(p=>p.from>=1759&&p.from<1864)){p.text=p.text.map((t,i)=>t+' '+detail[i]);p.sources=[...new Set([...p.sources,source])];}
 c.qingWesternReview={version:1,source,from:1759,to:1864,changed,precision:'regional administrative reconstruction'};
 return c;
};
module.exports.westernExterior=westernExterior;
