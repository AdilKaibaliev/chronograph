'use strict';
// Wu Yuanfeng (2001), pp. 71–74: reception hubs and later allocations must
// remain separate legs. Coordinates identify regions, not surveyed roads.
const L=(ru,en,ky)=>[ru,en,ky],P=(coord,...label)=>[coord,label];
module.exports={
 'witness-1733':{
  coord:[96.1,50.5],route:[[96.1,50.5],[123.92,47.35]],routes:[[[96.1,50.5],[123.92,47.35]],[[123.92,47.35],[125.23,49.17]],[[123.92,47.35],[127.5,49.97]]],movementFrom:1733,movementTo:1733,
  title:L('С Тэса в гарнизоны Хэйлунцзяна','From the Tes basin to Heilongjiang garrisons','Тес алабынан Хэйлунцзян гарнизондоруна'),
  text:L('В 1733 году цинские власти переселили кыргызские семьи из бассейна Тэса в Хэйлунцзян. Они прибыли в Цицикар, после чего были распределены между гарнизонами Цицикара, Мэргэня и Хэйлунцзяна — Айгуна с зачислением в знамённую систему.','In 1733 Qing authorities relocated Kyrgyz families from the Tes basin to Heilongjiang. They reached Qiqihar and were assigned to garrisons at Qiqihar, Mergen and Heilongjiang/Aigun, with banner status.','1733-жылы Цин бийлиги кыргыз үй-бүлөлөрүн Тес алабынан Хэйлунцзянга көчүргөн. Алар Цицикарга келип, андан кийин Цицикар, Мэрген жана Хэйлунцзян — Айгун гарнизондоруна бөлүштүрүлүп, туулук аскердик түзүмгө киргизилген.'),
  mapPlaces:[P([96.1,50.5],'Бассейн Тэса · область исхода','Tes basin · departure region','Тес алабы · көч башталган аймак'),P([123.92,47.35],'Цицикар · прибытие и гарнизон','Qiqihar · reception and garrison','Цицикар · келген жер жана гарнизон'),P([125.23,49.17],'Мэргэнь · нынешний Нэньцзян','Mergen · present-day Nenjiang','Мэрген · азыркы Нэньцзян'),P([127.5,49.97],'Айгун · гарнизон на Амуре','Aigun · Amur garrison','Айгун · Амурдагы гарнизон')],
  geographyNote:L('Стрелки показывают прибытие в Цицикар и дальнейшее распределение по гарнизонам. Точные дороги не установлены.','Arrows show arrival at Qiqihar and subsequent allocation to garrisons. Exact roads are not established.','Жебелер Цицикарга келүүнү жана андан гарнизондорго бөлүштүрүлүүнү көрсөтөт. Так жолдор аныкталган эмес.')
 },
 'witness-1757':{
  coord:[96.84,47.74],route:[[96.84,47.74],[119.75,49.2]],routes:[[[96.84,47.74],[119.75,49.2]],[[119.75,49.2],[123.5,48]]],movementFrom:1757,movementTo:1757,
  title:L('Улиастай → Хулун-Буир → Бутха','Uliastai → Hulunbuir → Butha','Улиастай → Хулун-Буир → Бутха'),
  text:L('В 1757 году кыргызы и другие бывшие подданные Джунгарского ханства отправились из Улиастая после прежнего размещения у Кобдо. Переселенцы прибыли в Хулун-Буир; часть осталась там, других направили в Бутху. Цинские власти передали эти семьи военным хозяйствам в качестве рабов.','In 1757 Kyrgyz and other former Dzungar subjects departed Uliastai after earlier accommodation near Khovd. They reached Hulunbuir; some remained there and others continued to Butha. Qing authorities assigned these families to military households as slaves.','1757-жылы кыргыздар жана Жуңгар хандыгынын башка мурдагы букаралары Кобдонун жанында жайгаштырылгандан кийин Улиастайдан чыккан. Көчүрүлгөндөр Хулун-Буирге келип, бир бөлүгү ошол жерде калган, башкалары Бутхага жөнөтүлгөн. Цин бийлиги бул үй-бүлөлөрдү аскердик чарбаларга кул катары берген.'),
  mapPlaces:[P([96.84,47.74],'Улиастай · область отправления','Uliastai · departure region','Улиастай · чыккан аймак'),P([119.75,49.2],'Хулун-Буир · прибытие и распределение','Hulunbuir · reception and allocation','Хулун-Буир · келген жана бөлүштүрүлгөн жер'),P([123.5,48],'Бутха · бассейн Нэньцзяна','Butha · Nen River region','Бутха · Нэньцзян алабы')],
  geographyNote:L('Хулун-Буир был местом прибытия; дальнейшая стрелка относится к группе, направленной в Бутху. Линии обозначают направления между областями.','Hulunbuir was the reception region; the onward arrow refers to the group sent to Butha. Lines indicate directions between regions.','Хулун-Буир — келген аймак; кийинки жебе Бутхага жөнөтүлгөн топко тиешелүү. Сызыктар аймактардын ортосундагы багыттарды көрсөтөт.')
 }
};
