'use strict';
const p=(coord,ru,en,ky)=>[coord,[ru,en,ky]];
const sources={
 'ky-tianshan-rashidi':{title:'Мухаммад Хайдар Дуглат. Тарих-и Рашиди. Книга II, главы LXI, LXXIII–LXXIV. Пер. E. Denison Ross, ред. N. Elias, 1895, с. 349–351, 373–375.'},
 'ky-tianshan-school':{title:'Т. К. Чоротегин, Т. Н. Өмүрбеков. Кыргызстан тарыхы. IX–XVIII кк. 7-класс. Бишкек, 2009, с. 132–133.'},
 'ky-iznik-inventory':{title:'Министерство культуры и туризма Турции. Kırkkızlar (Kırgızlar) Türbesi. Культурный инвентарь Бурсы, объект A-50, İznik, Yenişehir Kapı.'},
 'ky-iznik-ayverdi':{title:'Ekrem Hakkı Ayverdi. Orhan Gazi Devrinde Mimari. Yıllık Araştırmalar Dergisi I (1956), Ankara, 1957, с. 122.'},
 'ky-iznik-ots':{title:'Организация тюркских государств. Сообщение о памятной церемонии в Изнике 17 мая 2026 года.'},
 'ky-iznik-city':{title:'Ahmet Güneş. İznik: Osmanlı Dönemi. TDV İslâm Ansiklopedisi, том 23, 2001.'}
};
const events=[
 {id:'ky-study-iznik-tradition-1331',year:1331,from:1331,to:1331,kind:'culture',regional:true,mapScale:10,coord:[29.72,40.42],
  periodLabel:['1331 · предание об участии кыргызов','1331 · tradition of Kyrgyz participation','1331 · кыргыздардын катышуусу тууралуу уламыш'],
  title:['Изник и предание о кыргызских воинах','Iznik and the tradition of Kyrgyz warriors','Изник жана кыргыз жоокерлери тууралуу уламыш'],
  text:['В 1331 году Изник перешёл под власть Орхан-бея. С мавзолеем Кыргызлар у Енишехирских ворот связывают предание о кыргызских воинах, помогавших при завоевании города. Его чтят и сегодня. Официальная опись не устанавливает имена погребённых и точную дату постройки; исследование Айверди относит сооружение к первой половине XIV века.',
   'Iznik came under Orhan Bey’s rule in 1331. A tradition associates the Kırgızlar tomb outside Yenişehir Gate with Kyrgyz warriors who helped conquer the city. They are commemorated today. The official inventory establishes neither the buried people’s names nor an exact construction date; Ayverdi dates the building to the first half of the fourteenth century.',
   '1331-жылы Изник Орхан бейдин бийлигине өткөн. Енишехир дарбазасынын сыртындагы Кыргызлар күмбөзү шаарды алууга жардам берген кыргыз жоокерлери тууралуу уламыш менен байланышат. Алар бүгүн да эскерилет. Расмий каттоодо көмүлгөн адамдардын аты-жөнү жана курулуштун так датасы аныкталган эмес; Айверди имаратты XIV кылымдын биринчи жарымына таандык кылат.'],
  mapPlaces:[p([29.72,40.42],'Изник · район Енишехирских ворот','Iznik · Yenişehir Gate area','Изник · Енишехир дарбазасынын аймагы')],
  geographyNote:['Отмечено место предания. Отправка войска, место его выхода и путь в Анатолию документально не установлены.','The marker locates the tradition. A troop dispatch, its starting point and its route to Anatolia are not documented by the reviewed sources.','Уламышка байланышкан жер белгиленди. Аскердин жөнөтүлүшү, чыккан жери жана Анадолуга жолу текшерилген булактарда аныкталган эмес.'],
  sources:['ky-iznik-city','ky-iznik-inventory','ky-iznik-ayverdi','ky-iznik-ots']},
 {id:'ky-study-muhammad-recapture-1524',year:1524,from:1524,to:1524,kind:'politics',regional:true,mapScale:18,coord:[75.76,42.21],
  title:['Повторное пленение Мухаммада Кыргыза','Muhammad Kyrgyz is taken prisoner again','Мухаммад Кыргыздын кайра туткунга алынышы'],
  text:['Во время переговоров Саид-хана с Тахир-ханом в Кочкоре Мухаммад Кыргыз вновь оказался в плену и был отправлен в Кашгар. Дуглат связывает это с подозрением в намерении перейти к казахам. Часть кыргызов присоединилась к Тахиру; другие остались в Могулистане.',
   'During Said Khan’s negotiations with Tahir Khan at Kochkor, Muhammad Kyrgyz was captured again and sent to Kashgar. Dughlat links this to suspicions that he intended to join the Kazakhs. Some Kyrgyz joined Tahir; others remained in Moghulistan.',
   'Кочкордо Саид хан менен Тахир хандын сүйлөшүүлөрү маалында Мухаммад Кыргыз кайра туткунга алынып, Кашкарга жөнөтүлгөн. Дуглат муну анын казактарга кошулуу ниетине байланышкан шек менен түшүндүрөт. Кыргыздардын бир бөлүгү Тахирге кошулуп, башкалары Моголстанда калган.'],
  mapPlaces:[p([75.76,42.21],'Кочкор · район переговоров','Kochkor · negotiation area','Кочкор · сүйлөшүүлөр болгон аймак'),p([75.99,39.47],'Кашгар · место заключения','Kashgar · place of captivity','Кашкар · туткун кармалган жер')],
  route:[[75.76,42.21],[75.99,39.47]],
  geographyNote:['Направление в Кашгар; промежуточные перевалы в этом сообщении не названы.','Direction towards Kashgar; this account does not name the intervening passes.','Кашкарга багыт; бул кабарда аралык ашуулар аталган эмес.'],
  sources:['ky-tianshan-rashidi']},
 {id:'ky-study-ketmen-1732',year:1732,from:1732,to:1732,kind:'war',regional:true,mapScale:14,coord:[73.3,41.8],
  title:['Джунгарское нападение на Кетмень-Тюбе','Dzungar attack on Ketmen-Tyube','Жуңгарлардын Кетмен-Төбөгө кол салышы'],
  text:['В 1732 году джунгарское войско напало на кыргызские селения Кетмень-Тюбинской долины. Эпизод относится к борьбе за земли и кочевья Тянь-Шаня в первой половине XVIII века.',
   'In 1732 a Dzungar army attacked Kyrgyz settlements in the Ketmen-Tyube valley. The episode forms part of the struggle over Tian Shan lands and pastures in the first half of the eighteenth century.',
   '1732-жылы жуңгар аскери Кетмен-Төбө өрөөнүндөгү кыргыз айылдарына кол салган. Бул окуя XVIII кылымдын биринчи жарымындагы Теңир-Тоонун жерлери жана жайыттары үчүн күрөшкө кирет.'],
  mapPlaces:[p([73.3,41.8],'Кетмень-Тюбинская долина','Ketmen-Tyube valley','Кетмен-Төбө өрөөнү')],
  geographyNote:['Указана долина; конкретные селения и поле боя источник не называет.','The valley is marked; the source names no individual settlements or battlefield.','Өрөөн белгиленди; булакта өзүнчө айылдар жана салгылаштын так жери аталган эмес.'],
  sources:['ky-tianshan-school']}
];
module.exports={sources,events};
