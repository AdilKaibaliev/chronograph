'use strict';
// Ordered readings of existing, sourced episodes, not new migration itineraries.
module.exports=[
 {id:'lesson-evidence',guided:true,minutes:15,
  title:['Урок · От Енисея к Тянь-Шаню','Lesson · From Yenisei to Tian Shan','Сабак · Энесайдан Теңир-Тоого'],
  intro:['Сравните места, даты и характер свидетельств. Проследите, что источники сообщают о походах, переселениях и кыргызских объединениях.','Compare places, dates and types of evidence. Trace what the sources report about campaigns, relocations and Kyrgyz communities.','Жерлерди, даталарды жана маалыматтардын түрүн салыштырыңыз. Булактар жортуулдар, көчүүлөр жана кыргыз бирикмелери тууралуу эмнелерди билдирерин изилдеңиз.'],
  lessons:['stage-840','witness-1120','witness-1508','witness-1514','witness-1522','witness-1527'],
  prompts:[
   ['Найдите Енисей и Орду-Балык. Куда направлен поход?','Locate the Yenisei and Ordu-Baliq. Which way does the campaign lead?','Энесай менен Орду-Балыкты табыңыз. Жортуул кайсы тарапка багытталган?'],
   ['Какие сведения сообщает аль-Марвази? Называет ли он место встречи?','What does al-Marwazi report? Does he name a meeting place?','Аль-Марвази кандай маалымат берет? Ал жолуккан жерди атайбы?'],
   ['Сравните район исхода и назначения. Каким было это перемещение?','Compare the departure and destination regions. What kind of movement was this?','Көч башталган жана барган аймактарды салыштырыңыз. Бул кандай көчүү болгон?'],
   ['Найдите Яркенд и земли Тянь-Шаня. Какова роль Мухаммада Кыргыза?','Locate Yarkand and the Tian Shan lands. What was Muhammad Kyrgyz’s role?','Жаркент менен Теңир-Тоо жерлерин табыңыз. Мухаммед Кыргыздын ролу кандай болгон?'],
   ['Найдите Кочкор. Что изменилось после возвращения Мухаммада Кыргыза?','Locate Kochkor. What changed after Muhammad Kyrgyz returned?','Кочкорду табыңыз. Мухаммед Кыргыз кайткандан кийин эмне өзгөргөн?'],
   ['Найдите Ат-Башы. Сравните участников и союзы с предыдущими эпизодами.','Locate At-Bashy. Compare the participants and alliances with earlier episodes.','Ат-Башыны табыңыз. Катышуучуларды жана союздарды мурдагы окуялар менен салыштырыңыз.']],
  question:['Можно ли соединить все эти свидетельства одной стрелкой переселения?','Can all these accounts be connected by a single migration arrow?','Бул маалыматтардын баарын көчүүнүн бир жебеси менен байланыштырууга болобу?'],
  answer:['Нет. Поход 840 года, сообщение аль-Марвази и события XVI века относятся к разным обстоятельствам. Для маршрута переселения нужны сведения о времени, исходе и назначении именно этой группы.','No. The campaign of 840, al-Marwazi’s account and sixteenth-century events concern different circumstances. A migration route needs evidence for the date, departure and destination of that particular group.','Жок. 840-жылдагы жортуул, аль-Марвазинин маалыматы жана XVI кылымдагы окуялар ар башка жагдайларга байланыштуу. Көчүү жолун көрсөтүү үчүн дал ошол топтун убактысы, чыккан жана барган жери тууралуу маалымат керек.']},
 {id:'lesson-empire',guided:true,minutes:15,
  title:['Урок · XIX век, Үркүн и возвращение','Lesson · The 19th century, Ürkün and return','Сабак · XIX кылым, Үркүн жана кайтуу'],
  intro:['Проследите изменения власти и пути беженцев. На каждом шаге сравните местную историю с событиями того же года в мире.','Trace changes of authority and refugee movements. At each stop compare local history with the world in the same year.','Бийликтин өзгөрүшүн жана качкындардын жолдорун караңыз. Ар бир кадамда жергиликтүү тарыхты ошол эле жылдагы дүйнө окуялары менен салыштырыңыз.'],
  lessons:['ky-school-ormon','ky-school-bugu-allegiance','ky-study-pishpek-1862','witness-1916','ky-school-return-1917','ky-school-refugee-assistance'],
  prompts:[
   ['Сравните земли северных объединений с соседними владениями.','Compare the northern communities’ lands with neighbouring domains.','Түндүк бирикмелердин жерлерин коңшу ээликтер менен салыштырыңыз.'],
   ['Относится ли это событие ко всем кыргызским землям сразу?','Did this event apply to all Kyrgyz lands at once?','Бул окуя дароо бардык кыргыз жерлерине тиешелүү болгонбу?'],
   ['Найдите Пишпек и назовите участников осады.','Locate Pishpek and identify the participants in the siege.','Пишпекти таап, курчоого катышкандарды атаңыз.'],
   ['Проследите переход через Бедель. Что происходило в мире в 1916 году?','Trace the crossing through Bedel. What was happening elsewhere in 1916?','Бедел аркылуу өткөн жолду караңыз. 1916-жылы дүйнөдө эмне болуп жаткан?'],
   ['Сравните направление возвращения с направлением бегства.','Compare the direction of return with the direction of flight.','Кайтуу багытын качуу багыты менен салыштырыңыз.'],
   ['Какие трудности сохранялись после возвращения?','What difficulties remained after the return?','Кайткандан кийин кандай кыйынчылыктар калган?']],
  question:['Почему включение кыргызских земель в Российскую империю нельзя показать одним событием?','Why can the incorporation of Kyrgyz lands into the Russian Empire not be shown as a single event?','Эмне үчүн кыргыз жерлеринин Орусия империясына кошулушун бир окуя катары көрсөтүүгө болбойт?'],
  answer:['Разные объединения и районы проходили этот процесс в разное время. Подданство бугу в 1855 году и осада Пишпека в 1862 году отражают разные обстоятельства и участников.','Different communities and regions underwent the process at different times. Bugu allegiance in 1855 and the siege of Pishpek in 1862 involved different circumstances and participants.','Ар башка бирикмелерде жана аймактарда бул жараян ар башка убакта болгон. Бугулардын 1855-жылы букаралыкты кабыл алышы менен 1862-жылдагы Пишпек курчоосунун жагдайлары жана катышуучулары айырмаланган.']},
 {id:'lesson-pamir',guided:true,minutes:10,
  title:['Урок · Памир, Пакистан и Улу-Памир','Lesson · Pamir, Pakistan and Ulupamir','Сабак · Памир, Пакистан жана Улупамир'],
  intro:['Проследите разветвлённую историю семей после 1978 года: исход, возвращение части жителей, перелёт и новое поселение.','Trace the families’ branching history after 1978: flight, the return of some residents, relocation by air and a new settlement.','1978-жылдан кийинки үй-бүлөлөрдүн ар башка жолдорун караңыз: көчүү, айрымдардын кайтышы, учак менен көчүү жана жаңы конуш.'],
  lessons:['witness-1978','ky-study-pamir-return-1979','witness-1982','ky-study-turkey-temporary-1982','witness-1987'],
  prompts:[
   ['Найдите Малый Памир и Гилгит. Какие страны связывает переход?','Locate the Little Pamir and Gilgit. Which countries does the crossing connect?','Кичи Памир менен Гилгитти табыңыз. Өткөөл кайсы өлкөлөрдү байланыштырат?'],
   ['Почему стрелка направлена обратно к Памиру?','Why does this arrow lead back to the Pamir?','Эмне үчүн бул жебе кайра Памирге багытталган?'],
   ['Что означает дуга к Адане? Сравните её с наземным переходом.','What does the arc to Adana mean? Compare it with an overland crossing.','Аданага багытталган жаа эмнени билдирет? Аны кургактагы өткөөл менен салыштырыңыз.'],
   ['Где семьи жили до постоянного поселения?','Where did the families live before permanent settlement?','Туруктуу конушка чейин үй-бүлөлөр кайда жашаган?'],
   ['Найдите Улу-Памир, Эрджиш и озеро Ван.','Locate Ulupamir, Erciş and Lake Van.','Улупамирди, Эржишти жана Ван көлүн табыңыз.']],
  question:['Все ли семьи из Памира переселились в Турцию?','Did every family from the Pamir move to Turkey?','Памирден бардык үй-бүлөлөр Түркияга көчкөнбү?'],
  answer:['Нет. Часть вернулась в Малый Памир в 1979 году; другая группа переехала в Турцию в 1982 году. Улу-Памир стал постоянным поселением позднее, в 1987 году.','No. Some returned to the Little Pamir in 1979; another group moved to Turkey in 1982. Ulupamir became a permanent settlement later, in 1987.','Жок. Айрымдары 1979-жылы Кичи Памирге кайткан; башка топ 1982-жылы Түркияга көчкөн. Улупамир кийин, 1987-жылы туруктуу конуш болгон.']}
];
