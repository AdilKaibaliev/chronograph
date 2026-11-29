'use strict';
// Source-backed additions to the common chronology. Coordinates locate named
// cities or sites; none of these events creates or expands a territorial fill.
const sources={
 'classroom-callahan':{title:'Ted Callahan. The Kyrgyz of the Afghan Pamir Ride On. Social Research Center, American University of Central Asia, field report, pp. 1–2.',url:'https://www.files.ethz.ch/isn/145126/report_ted_callahan_afghan_pamir_ride_on_eng.pdf'},
 'classroom-crimea':{title:'National Army Museum. Crimean War. Sections “Sevastopol”, “Malakoff” and “Peace”.',url:'https://www.nam.ac.uk/explore/crimean-war'},
 'classroom-emancipation':{title:'U.S. National Archives. Emancipation Proclamation (1863). Presidential Proclamations, Record Group 11; preliminary proclamation of 22 September 1862.',url:'https://www.archives.gov/milestone-documents/emancipation-proclamation'},
 'classroom-afghan-coup':{title:'U.S. Department of State. Foreign Relations of the United States, 1977–1980, vol. XII, Afghanistan, Preface. William G. Bowdler and Harold H. Saunders. The Coup in Afghanistan, 27 April 1978.',url:'https://history.state.gov/historicaldocuments/frus1977-80v12/preface'},
 'classroom-afghan-december':{title:'Foreign Relations of the United States, 1977–1980, vol. XII, Afghanistan, document 94: telegram from Kabul, 26 December 1979.',url:'https://history.state.gov/historicaldocuments/frus1977-80v12/d94'},
 'classroom-unclos':{title:'United Nations. 10 December 1982 — Montego Bay, Jamaica. United Nations Treaty Collection, chapter XXI.6: United Nations Convention on the Law of the Sea.',url:'https://www.un.org/depts/los/convention_agreements/convention_20years/Montego%20Bay.htm'},
 'classroom-montreal':{title:'United Nations Audiovisual Library of International Law. Vienna Convention for the Protection of the Ozone Layer; Montreal Protocol, 16 September 1987.',url:'https://legal.un.org/avl/ha/vcpol/vcpol.html'},
 'classroom-kyrgyz-un':{title:'Генеральная Ассамблея ООН. Резолюция 46/225 «Приём Республики Кыргызстан в члены Организации Объединённых Наций», 2 марта 1992 года. ООН в Кыргызской Республике. UN in the Kyrgyz Republic, 2021.',url:'https://kyrgyzstan.un.org/en/134529-un-kyrgyz-republic-explainer'},
 'classroom-som':{title:'Национальный банк Кыргызской Республики. Национальная валюта: введение сома 10 мая 1993 года.',url:'https://www.nbkr.kg/index1.jsp?item=143&lang=RUS'}
};
const point=(coord,ru,en,ky)=>[coord,[ru,en,ky]];
const events=[
 {id:'classroom-sevastopol-1855',year:1855,region:'eurasia',kind:'war',coord:[33.55,44.6],date:'1855-09-08',
  title:['Севастополь · штурм Малахова кургана','Sevastopol · the assault on the Malakoff','Севастополь · Малахов дөбөсүнө чабуул'],
  periodLabel:['8 сентября 1855 года','8 September 1855','1855-жылдын 8-сентябры'],
  text:['8 сентября французские войска взяли Малахов курган. После этого российская армия оставила южную часть Севастополя. Крымская война продолжалась до Парижского мира 1856 года.','On 8 September French troops captured the Malakoff. Russian forces then abandoned southern Sevastopol. The Crimean War continued until the Treaty of Paris in 1856.','8-сентябрда француз аскерлери Малахов дөбөсүн алган. Андан кийин орус аскерлери Севастополдун түштүк бөлүгүн калтырган. Крым согушу 1856-жылдагы Париж тынчтык келишимине чейин уланган.'],sources:['classroom-crimea']},
 {id:'classroom-emancipation-1862',year:1862,region:'north',kind:'politics',coord:[-77.0365,38.8977],date:'1862-09-22',
  title:['Вашингтон · предварительная прокламация об освобождении','Washington · the Preliminary Emancipation Proclamation','Вашингтон · бошотуу жөнүндө алдын ала прокламация'],
  periodLabel:['22 сентября 1862 года','22 September 1862','1862-жылдын 22-сентябры'],
  text:['Линкольн объявил, что с 1 января 1863 года порабощённые люди на территориях, продолжающих восстание против Союза, будут объявлены свободными. Это предварительное решение не означало немедленной отмены рабства во всех штатах.','Lincoln announced that enslaved people in areas still rebelling against the Union on 1 January 1863 would be declared free. This preliminary decision did not immediately abolish slavery in every state.','Линкольн 1863-жылдын 1-январында Союзга каршы көтөрүлүштү уланткан аймактардагы кулга айланган адамдар эркин деп жарыяланарын билдирген. Бул алдын ала чечим бардык штаттардагы кулчулукту дароо жойгон эмес.'],sources:['classroom-emancipation']},
 {id:'classroom-unclos-1982',year:1982,region:'north',kind:'diplomacy',coord:[-77.92,18.47],date:'1982-12-10',
  title:['Монтего-Бей · Конвенция ООН по морскому праву','Montego Bay · UN Convention on the Law of the Sea','Монтего-Бей · БУУнун деңиз укугу боюнча конвенциясы'],
  periodLabel:['10 декабря 1982 года','10 December 1982','1982-жылдын 10-декабры'],
  text:['На Ямайке Конвенцию ООН по морскому праву открыли для подписания. В её подготовке участвовали прибрежные и внутриконтинентальные государства. Вступление Конвенции в силу произошло позднее — 16 ноября 1994 года.','In Jamaica the UN Convention on the Law of the Sea opened for signature. Coastal and landlocked states had participated in its preparation. The Convention entered into force later, on 16 November 1994.','Ямайкада БУУнун деңиз укугу боюнча конвенциясы кол коюуга ачылган. Аны даярдоого деңиз жээгиндеги жана деңизге чыга албаган мамлекеттер катышкан. Конвенция кийин, 1994-жылдын 16-ноябрында күчүнө кирген.'],sources:['classroom-unclos']},
 {id:'classroom-montreal-1987',year:1987,region:'north',kind:'diplomacy',coord:[-73.57,45.5],date:'1987-09-16',
  title:['Монреаль · соглашение о защите озонового слоя','Montreal · agreement to protect the ozone layer','Монреаль · озон катмарын коргоо келишими'],
  periodLabel:['16 сентября 1987 года','16 September 1987','1987-жылдын 16-сентябры'],
  text:['В Монреале принят протокол, ограничивающий производство и использование веществ, разрушающих озоновый слой. Международное соглашение вступило в силу 1 января 1989 года.','The Montreal Protocol was adopted to control the production and use of substances that deplete the ozone layer. The international agreement entered into force on 1 January 1989.','Монреалда озон катмарын бузуучу заттарды өндүрүүнү жана колдонууну чектеген протокол кабыл алынган. Эл аралык келишим 1989-жылдын 1-январында күчүнө кирген.'],sources:['classroom-montreal']},
 {id:'ky-classroom-un-1992',year:1992,region:'north',kind:'diplomacy',kyrgyzHistory:true,coord:[-73.968,40.75],date:'1992-03-02',
  title:['Кыргызстан становится членом ООН','Kyrgyzstan joins the United Nations','Кыргызстан БУУга мүчө болот'],
  periodLabel:['2 марта 1992 года','2 March 1992','1992-жылдын 2-марты'],
  text:['Генеральная Ассамблея в Нью-Йорке приняла Республику Кыргызстан в ООН резолюцией 46/225. Это событие международной дипломатии последовало за провозглашением независимости 31 августа 1991 года.','In New York the General Assembly admitted the Republic of Kyrgyzstan to the UN through resolution 46/225. This diplomatic event followed the declaration of independence on 31 August 1991.','Нью-Йоркто Башкы Ассамблея 46/225 резолюциясы менен Кыргызстан Республикасын БУУга кабыл алган. Бул дипломатиялык окуя 1991-жылдын 31-августунда көз карандысыздык жарыялангандан кийин болгон.'],
  mapPlaces:[point([74.6,42.87],'Бишкек · столица','Bishkek · capital','Бишкек · борбор'),point([-73.968,40.75],'Нью-Йорк · ООН','New York · United Nations','Нью-Йорк · БУУ')],mapScale:2,sources:['classroom-kyrgyz-un']}
].map(e=>({from:e.year,to:e.year,approx:false,classroomPriority:10,...e}));
function applyWorld(world){
 for(const [id,s]of Object.entries(sources))world.sources[id]={title:s.title};
 for(const e of events)if(!world.events.some(x=>x.id===e.id))world.events.push(structuredClone(e));
 const coup=world.events.find(e=>e.id==='cline-70004271978');
 if(!coup)throw Error('Missing Afghan coup record');
 Object.assign(coup,{coord:[69.17,34.53],place:['Кабул','Kabul','Кабул'],referenceOnly:false,epicentre:true,classroomPriority:20,
  title:['Кабул · апрельский переворот','Kabul · the April coup','Кабул · апрель төңкөрүшү'],
  periodLabel:['27 апреля 1978 года','27 April 1978','1978-жылдын 27-апрели'],
  text:['27 апреля в Кабуле начался военный переворот. Правительство Мухаммада Дауда было свергнуто, к власти пришла НДПА. Апрельский переворот предшествовал исходу кыргызских семей из Малого Памира летом того же года.','A military coup began in Kabul on 27 April. Mohammad Daoud’s government was overthrown and the PDPA took power. The April coup preceded the flight of Kyrgyz families from the Little Pamir that summer.','27-апрелде Кабулда аскердик төңкөрүш башталган. Мухаммад Дауддун өкмөтү кулатылып, бийликке Ооганстандын элдик-демократиялык партиясы келген. Апрель төңкөрүшү ошол жылдын жайында кыргыз үй-бүлөлөрүнүн Кичи Памирден кетишинен мурда болгон.'],
  sources:[...new Set([...coup.sources,'classroom-afghan-coup','classroom-callahan'])]});
 const invasion=world.events.find(e=>e.id==='1991-event-afghanistan');
 if(!invasion)throw Error('Missing December 1979 record');
 Object.assign(invasion,{classroomPriority:20,periodLabel:['Декабрь 1979 года','December 1979','1979-жылдын декабры'],
  text:['В декабре 1979 года СССР начал крупномасштабный ввод войск в Афганистан. Дипломатическая телеграмма от 26 декабря описывает воздушную переброску в Кабул с утра 25 декабря. Октябрьское возвращение части кыргызских семей в Малый Памир произошло раньше.','In December 1979 the USSR began a large-scale military entry into Afghanistan. A diplomatic telegram of 26 December describes the airlift into Kabul beginning on the morning of 25 December. Some Kyrgyz families had returned to the Little Pamir earlier, in October.','1979-жылдын декабрында СССР Афганстанга кеңири көлөмдө аскер киргизе баштаган. 26-декабрдагы дипломатиялык телеграммада Кабулга аба аркылуу ташуу 25-декабрдын таңында башталганы баяндалат. Айрым кыргыз үй-бүлөлөрү Кичи Памирге буга чейин, октябрда кайтышкан.'],
  sources:[...new Set([...invasion.sources,'classroom-afghan-december','classroom-callahan'])]});
 return world;
}
function applyStudy(lessons,world){
 const event=world.events.find(e=>e.id==='ky-classroom-un-1992');
 if(!event)throw Error('Missing UN admission event');
 if(!lessons.some(e=>e.id===event.id))lessons.push({...structuredClone(event),eventId:event.id,sources:event.sources.map(id=>world.sources[id].title)});
 const constitution=lessons.find(e=>e.id==='ky-school-constitution-som');
 constitution.sources=[...new Set([...constitution.sources,sources['classroom-som'].title])];
 return lessons;
}
module.exports={sources,events,applyWorld,applyStudy};
