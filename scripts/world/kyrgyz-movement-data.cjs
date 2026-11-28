'use strict';
module.exports=lessons=>{
 const flight1723=lessons.find(e=>e.id==='ky-school-dzungar-flight');
 flight1723.to=1749;flight1723.approx=true;
 flight1723.periodLabel=['1723–1749 · перемещения части общин','1723–1749 · displacement of some communities','1723–1749 · жамааттардын бир бөлүгүнүн көчүшү'];
 flight1723.title=['Уход части кыргызов в Фергану','Some Kyrgyz communities move to Fergana','Кыргыз жамааттарынын бир бөлүгүнүн Ферганага көчүшү'];
 flight1723.text=['После джунгарского наступления 1723 года часть тянь-шаньских кыргызов в 1720–1740-х годах переместилась в Фергану. Другие общины оставались в Чуйской долине и у Иссык-Куля. «Цин ши гао» также сообщает об уходе восточных кыргызов в Андижанский район под давлением джунгар и об их возвращении после 1755 года.',
 'After the Dzungar offensive of 1723, some Tian Shan Kyrgyz moved to Fergana during the 1720s–1740s. Other communities remained in Chuy and around Issyk-Kul. Qing shi gao also records eastern Kyrgyz displacement to the Andijan region under Dzungar pressure and their return after 1755.',
 '1723-жылдагы жуңгар чабуулунан кийин теңир-тоолук кыргыздардын бир бөлүгү 1720–1740-жылдары Ферганага көчкөн. Башка жамааттар Чүйдө жана Ысык-Көлдүн айланасында калган. «Цин ши гао» да чыгыш кыргыздардын жуңгар кысымынан Анжиян аймагына кетип, 1755-жылдан кийин кайтып келгенин баяндайт.'];
 flight1723.mapPlaces=[[[77.2,42.4],['Прииссыккулье · область исхода','Issyk-Kul region · area of departure','Ысык-Көл аймагы · көчүлгөн тарап']],[[72.34,40.78],['Андижан · Фергана','Andijan · Fergana','Анжиян · Фергана']],[[74.6,42.8],['Чуйская долина · оставшиеся общины','Chuy valley · remaining communities','Чүй өрөөнү · калган жамааттар']]];
 flight1723.route=[[77.2,42.4],[72.34,40.78]];
 flight1723.bookPages='с. 132–133';flight1723.sources=['Т. К. Чоротегин, Т. Н. Өмүрбеков. Кыргызстан тарыхы. IX–XVIII кк. 7-класс. Бишкек, 2009, с. 132–133.','Цин ши гао (清史稿), цзюань 529, раздел 布魯特.'];
 flight1723.geographyNote=['Показано общее направление переселений в течение нескольких десятилетий; конкретные перевалы и даты отдельных переходов не установлены.','The line shows a general direction of movements over several decades; specific passes and dates of individual journeys are not established.','Бир нече ондогон жылдагы көчүүлөрдүн жалпы багыты көрсөтүлдү; так ашуулар жана өзүнчө көчүүлөрдүн даталары аныкталган эмес.'];
 const narynCampaign=lessons.find(e=>e.id==='ky-school-kokand-naryn');
 narynCampaign.routes=[[[69.24,41.31],[69.59,42.32],[71.37,42.9],[74.6,42.87],[77.2,42.4]],[[74.5,41.3],[75.8,41.17],[76,41.43],[74.8,41.95],[75.76,42.21]]];
 narynCampaign.route=narynCampaign.routes[0];narynCampaign.geographyNote=['Два направления похода 1831 года: через Ташкент и Чуйскую долину к Иссык-Кулю; через Ак-Талаа, Ат-Башы, Нарын и Джумгал к Кочкору. Линии соединяют названные районы.','Two campaign directions in 1831: via Tashkent and Chuy to Issyk-Kul; via Ak-Talaa, At-Bashy, Naryn and Jumgal to Kochkor. Lines connect the named regions.','1831-жылкы жортуулдун эки багыты: Ташкент жана Чүй аркылуу Ысык-Көлгө; Ак-Талаа, Ат-Башы, Нарын жана Жумгал аркылуу Кочкорго. Сызыктар аталган аймактарды бириктирет.'];
 const return1917=lessons.find(e=>e.id==='ky-school-return-1917');
 return1917.route=[[80,42],[77.2,42.4]];return1917.geographyNote=['Возвращение из Синьцзяна в Прииссыккулье. Показано общее направление между районами; конкретный перевал в этом учебном изложении не указан.','Return from Xinjiang to the Issyk-Kul region. A regional direction is shown; this textbook account does not specify a pass.','Шинжаңдан Ысык-Көл аймагына кайтуу. Аймактардын ортосундагы жалпы багыт көрсөтүлдү; окуу китебинин бул баянында так ашуу аталган эмес.'];
};
