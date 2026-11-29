'use strict';
// Dated civic and conflict history. A point locates an event, not an area held
// by a political party or an ethnic group. No sovereign polygons are invented.
const reviewedThrough='2026-11-29';
const sources={
 government:{title:'Parliamentary Assembly of the Council of Europe. Review of the partnership for democracy in respect of the Parliament of the Kyrgyz Republic. Doc. 15526, 2022, section 2.',url:'https://pace.coe.int/en/files/30036/html'},
 aksy:{title:'Human Rights Watch. Kyrgyzstan: Police Kill Protestors in the South, 20 March 2002. International Crisis Group. Kyrgyzstan’s Political Crisis: An Exit Strategy, Asia Report 37, 20 August 2002, pp. 3–4.',url:'https://www.hrw.org/news/2002/03/20/kyrgyzstan-police-kill-protestors-south'},
 march:{title:'OSCE/ODIHR. Kyrgyz Republic: Parliamentary Elections, 27 February and 13 March 2005. Final Report, 20 May 2005, pp. 5, 25–26.',url:'https://cdn.osce.org/sites/default/files/f/documents/5/c/14834.pdf'},
 south2005:{title:'Andrea Berg. All Eyes on Central Asia: Disintegration in Uzbekistan and Kyrgyzstan. OSCE Yearbook 2005, section on March events.',url:'https://www.ifsh.de/file-CORE/documents/yearbook/english/05/Berg-en.pdf'},
 april:{title:'Human Rights Watch. Recommendations to the Interim Government of Kyrgyzstan, 15 April 2010. Basic Chronology: Talas and Bishkek, 6–7 April.',url:'https://www.hrw.org/news/2010/04/15/recommendations-interim-government-kyrgyzstan'},
 april8:{title:'Human Rights Watch. World Report 2011: Kyrgyzstan. April Turmoil.',url:'https://www.hrw.org/world-report/2011/country-chapters/kyrgyzstan'},
 may:{title:'Jim Nichol. Kyrgyzstan: Recent Developments and U.S. Interests. Congressional Research Service, 13 August 2010, pp. 9–10.',url:'https://www.everycrsreport.com/files/20100813_97-690_87fd3f43116f5124c4c353122f184f28990882c9.html'},
 june:{title:'Human Rights Watch. “Where is the Justice?” Interethnic Violence in Southern Kyrgyzstan and its Aftermath, 16 August 2010. Osh; Jalal-Abad and Bazar-Kurgan.',url:'https://www.hrw.org/report/2010/08/16/where-justice/interethnic-violence-southern-kyrgyzstan-and-its-aftermath'},
 referendum:{title:'OSCE/ODIHR. Despite challenging circumstances, Kyrgyzstan’s authorities succeeded in organizing peaceful referendum, 28 June 2010.',url:'https://odihr.osce.org/odihr/elections/69506'},
 transfer:{title:'OSCE. OSCE Secretary General meets new President of Kyrgyzstan, 1 December 2011.',url:'https://www.osce.org/sg/85585'},
 eeu:{title:'United Nations Treaty Collection. Treaty on the accession of the Kyrgyz Republic to the Treaty on the Eurasian Economic Union. Entry into force: 12 August 2015.',url:'https://treaties.un.org/Pages/showDetails.aspx?objid=080000028049883e'},
 koitash:{title:'Eurasianet. Kyrgyzstan: Life in jail looming for ex-president, August 2019. Arrest operation, 7–8 August 2019.',url:'https://eurasianet.org/kyrgyzstan-life-in-jail-looming-for-ex-president'},
 october:{title:'OSCE/ODIHR. Kyrgyz Republic: Parliamentary Elections, 4 October 2020. Final Report, 3 December 2020, pp. 21–22.',url:'https://odihr.osce.org/sites/default/files/f/documents/7/a/472461_0.pdf'},
 election2021:{title:'OSCE/ODIHR. Kyrgyz Republic: Early Presidential Election and Referendum, 10 January 2021. Final Report, 4 June 2021.',url:'https://cdn.osce.org/sites/default/files/f/documents/7/0/488587_1.pdf'},
 constitution:{title:'Parliamentary Assembly of the Council of Europe. Observation of the parliamentary elections in Kyrgyzstan, Doc. 15427, 24 January 2022, section 2.',url:'https://pace.coe.int/en/files/29605/html'},
 border2021:{title:'UNRCCA. SRSG Natalia Gherman held telephone conversations with the Foreign Ministers of Kyrgyzstan and Tajikistan, 30 April 2021. Red Crescent Society of Kyrgyzstan: GLIDE 2021-000046-KGZ, 29 April 2021.',url:'https://unrcca.unmissions.org/en/news/srsg-natalia-gherman-held-telephone-conversations-with-the-foreign-ministers-of'},
 border2022:{title:'Human Rights Watch. “When We Moved, They Shot”: Laws of War Violations in the September 2022 Kyrgyzstan–Tajikistan Border Conflict, 2 May 2023. Background; Ak-Sai; Occupation, Looting and Destruction.',url:'https://www.hrw.org/report/2023/05/02/kyrgyzstan-tajikistan-border-conflict'},
 aksai:{title:'АРИС. Социально-экономическая информация села Ак-Сай, Баткенский район: координаты 39°52′38.5″ N, 70°31′21.4″ E. Проектный документ, 2023.',url:'https://rep.aris.kg/EReports/000050971/Мобилизация%20000050971.pdf'},
 uzbek:{title:'Президент Республики Узбекистан. Подписанные документы послужат дальнейшему укреплению узбекско-кыргызских отношений, 27 января 2023 года.',url:'https://president.uz/ru/lists/view/5845'},
 students:{title:'Ministry of Foreign Affairs, Pakistan. Pakistanis in the Kyrgyz Republic, 18 May 2024.',url:'https://www.mofa.gov.pk/press-releases/pakistanis-in-the-kyrgyz-republic'},
 tajik:{title:'ООН. Заявление Генерального секретаря о Договоре о государственной границе Кыргызстана и Таджикистана, 13 марта 2025 года. Закон КР № 63 от 25 марта 2025 года о ратификации договора.',url:'https://kyrgyzstan.un.org/en/290892-secretary-general-treaty-state-border-between-kyrgyz-republic-and-republic-tajikistan'},
 tripoint:{title:'Organization of Turkic States. Secretary General’s Statement on the Trilateral Summit and Border Treaty Signing Between Kyrgyzstan, Uzbekistan, and Tajikistan, 31 March 2025.',url:'https://turkicstates.org/en/news/ots-secretary-generals-statement-on-the-trilateral-summit-and-border-treaty-signing-between-kyrgyzstan-uzbekistan-and-tajikistan'},
 parliament:{title:'OSCE/ODIHR. Kyrgyz Republic: Early Parliamentary Elections, 30 November 2025. Final Report, 14 August 2026.',url:'https://odihr.osce.org/sites/default/files/documents/official_documents/2026/08/KRG%20Early%20Parliamentary%202025_final%20report_14.08.2026_0.pdf'},
 current:{title:'OSCE/ODIHR. Kyrgyz Republic: Presidential Election, 27 January 2027. Needs Assessment Mission Report, 26 November 2026, sections III.B–G.',url:'https://odihr.osce.org/sites/default/files/documents/official_documents/2026/11/Kyrgyzstan_presidential%202027_NAM%20report_26.11.2026.pdf'},
 november:{title:'КНИА «Кабар». Elections 2027: Collection of signatures continues in Kyrgyzstan, 27 November 2026.',url:'https://en.kabar.kg/news/collection-of-signatures-in-support-of-presidential-candidates-continues-in-kyrgyzstan/'}
};
const places={
 bishkek:[[74.603,42.875],['Бишкек · центр города','Bishkek · city centre','Бишкек · шаардын борбору']],
 talas:[[72.242,42.523],['Талас · город','Talas · city','Талас · шаар']],
 osh:[[72.8,40.53],['Ош','Osh','Ош']],
 jalal:[[73,40.93],['Джалал-Абад · название в период события','Jalal-Abad · name at the time','Жалал-Абад · окуя учурундагы аталыш']],
 bazar:[[72.744,41.037],['Базар-Коргон','Bazar-Korgon','Базар-Коргон']],
 aksy:[[71.75,41.45],['Аксы · район Боспиека','Aksy · Bospiyek area','Аксы · Боспиек аймагы']],
 batken:[[70.82,40.06],['Баткен · центр приграничного региона','Batken · border-region centre','Баткен · чек ара аймагынын борбору']],
 aksai:[[70.52261,39.87736],['Ак-Сай · Баткенский район','Ak-Sai · Batken district','Ак-Сай · Баткен району']],
 koitash:[[74.65,42.71],['Кой-Таш · район села','Koi-Tash · village area','Кой-Таш · айылдын аймагы']],
 khujand:[[69.62,40.28],['Худжанд · место подписания','Khujand · signing venue','Хожент · кол коюлган жер']]
};
const events=[];
function add(id,date,endDate,symbol,placeIds,title,text,refs,extra={}){
 const year=+date.slice(0,4),mapPlaces=placeIds.map(id=>structuredClone(places[id]));
 events.push({id:'ky-modern-'+id,year,from:year,to:+(endDate||date).slice(0,4),date,endDate:endDate||date,region:'eurasia',kyrgyzHistory:true,modernHistory:true,
  kind:(id.startsWith('border-')||id==='aksai-2022')?'war':symbol==='treaty'?'diplomacy':symbol==='migration'?'migration':'politics',eventSymbol:symbol,
  coord:mapPlaces[0][0],mapPlaces,title,text,sources:refs.map(s=>'ky-modern-'+s),mapScale:24,regional:true,approx:false,...extra});
}

add('aksy-2002','2002-03-17','2002-03-18','clash',['aksy'],
 ['Аксы · расстрел демонстрантов','Aksy · protesters shot by police','Аксы · демонстранттарга ок атылышы'],
 ['Милиция открыла огонь по участникам выступлений в поддержку депутата Азимбека Бекназарова. Люди погибли у Боспиека и при продолжении столкновений в Кербене. События вызвали протесты против действий властей.','Police fired on protesters supporting deputy Azimbek Beknazarov. People were killed near Bospiyek and during further clashes in Kerben. The events triggered protests against the authorities.','Милиция депутат Азимбек Бекназаровду колдогон демонстранттарга ок аткан. Боспиектин жанында жана Кербендеги кийинки кагылышууда адамдар каза болгон. Бул окуялар бийликтин аракеттерине каршы нааразылыктарды күчөткөн.'],['aksy'],{replaces:'ky-school-aksy-2002'});
add('south-2005','2005-03-18','2005-03-21','control',['osh','jalal'],
 ['Ош и Джалал-Абад · борьба за административные здания','Osh and Jalal-Abad · contest for administrative buildings','Ош жана Жалал-Абад · администрация имараттары үчүн күрөш'],
 ['Противники Аскара Акаева заняли областные администрации. В Оше здание переходило между демонстрантами и силовиками; в Джалал-Абаде протестующие вновь заняли администрацию 20 марта. Это был контроль над отдельными учреждениями, а не образование новых государств.','Opponents of Askar Akayev occupied regional administration buildings. In Osh the building changed hands between protesters and security forces; in Jalal-Abad protesters retook the administration on 20 March. These were takeovers of institutions, not new states.','Аскар Акаевдин каршылаштары облустук администрацияларды ээлеген. Оштогу имарат демонстранттар менен күч кызматтарынын ортосунда колдон колго өткөн; Жалал-Абадда 20-мартта администрация кайра алынган. Бул жаңы мамлекеттердин түзүлүшү эмес, мекемелерди ээлөө болгон.'],['south2005']);
add('bishkek-2005','2005-03-24',null,'control',['bishkek'],
 ['24 марта · смена власти в Бишкеке','24 March · change of power in Bishkek','24-март · Бишкектеги бийликтин алмашуусу'],
 ['После столкновения с проправительственными участниками митинга оппозиционные демонстранты заняли Дом правительства. Аскар Акаев покинул страну. Курманбек Бакиев стал премьер-министром и исполняющим обязанности президента.','Opposition demonstrators occupied Government House after clashing with pro-government rally participants. Askar Akayev left the country. Kurmanbek Bakiyev became prime minister and acting president.','Бийликти колдогондор менен кагылышуудан кийин оппозициялык демонстранттар Өкмөт үйүн ээлеген. Аскар Акаев өлкөдөн кеткен. Курманбек Бакиев премьер-министр жана президенттин милдетин аткаруучу болгон.'],['march'],{replaces:'ky-school-march-2005'});
add('talas-2010','2010-04-06',null,'protest',['talas'],
 ['Талас · начало апрельских столкновений','Talas · the April clashes begin','Талас · апрель кагылышууларынын башталышы'],
 ['После задержания оппозиционного политика Болота Шерниязова у областной администрации собрались протестующие. Между ними и милицией произошли столкновения; контроль над зданием менялся.','Protesters gathered at the regional administration after opposition politician Bolot Sherniyazov was detained. Clashes with police followed, and control of the building changed.','Оппозициячыл саясатчы Болот Шерниязов кармалгандан кийин облустук администрациянын алдына нааразылар чогулган. Милиция менен кагылышуулар болуп, имаратты көзөмөлдөгөн тараптар алмашкан.'],['april']);
add('bishkek-2010','2010-04-07','2010-04-08','clash',['bishkek'],
 ['Бишкек · 7–8 апреля 2010 года','Bishkek · 7–8 April 2010','Бишкек · 2010-жылдын 7–8-апрели'],
 ['У Дома правительства силовики применили огнестрельное оружие; погибли демонстранты. К утру 8 апреля здание заняли сторонники оппозиции. После ухода Курманбека Бакиева власть приняло временное правительство во главе с Розой Отунбаевой.','Security forces used live ammunition at Government House, killing demonstrators. Opposition supporters took the building by the morning of 8 April. After Kurmanbek Bakiyev’s departure, an interim government headed by Roza Otunbayeva took power.','Өкмөт үйүнүн жанында күч кызматтары ок атуучу курал колдонуп, демонстранттар каза болгон. 8-апрелдин таңына карата имаратты оппозициянын тарапкерлери ээлеген. Курманбек Бакиев кеткенден кийин Роза Отунбаева жетектеген Убактылуу өкмөт бийликке келген.'],['april8'],{replaces:'ky-school-april-2010'});
add('south-may-2010','2010-05-13','2010-05-14','control',['batken','osh','jalal'],
 ['Южные города · временное занятие администраций','Southern cities · temporary occupation of administrations','Түштүктөгү шаарлар · администрациялардын убактылуу ээланышы'],
 ['Сторонники Курманбека Бакиева ненадолго заняли административные здания в Баткене, Оше и Джалал-Абаде. Сторонники временного правительства восстановили контроль. В Джалал-Абаде борьба сопровождалась насилием.','Kurmanbek Bakiyev’s supporters briefly occupied administrative buildings in Batken, Osh and Jalal-Abad. Supporters of the interim government regained control. The struggle in Jalal-Abad involved violence.','Курманбек Бакиевдин тарапкерлери Баткен, Ош жана Жалал-Абаддагы администрация имараттарын кыска убакытка ээлеген. Убактылуу өкмөттүн тарапкерлери көзөмөлдү кайтарып алган. Жалал-Абаддагы күрөш зомбулук менен коштолгон.'],['may']);
add('osh-june-2010','2010-06-10','2010-06-14','clash',['osh'],
 ['Ош · июньское межэтническое насилие','Osh · June interethnic violence','Ош · июнь айындагы улуттар аралык зомбулук'],
 ['Столкновения между группами кыргызов и узбеков переросли в массовое насилие. Нападения, убийства и поджоги затронули жилые кварталы; особенно тяжёлые разрушения понесли узбекские районы.','Clashes between groups of Kyrgyz and Uzbeks escalated into mass violence. Attacks, killings and arson affected residential districts; Uzbek neighbourhoods suffered especially severe destruction.','Кыргыз жана өзбек топторунун кагылышуулары жапырт зомбулукка айланган. Кол салуу, өлтүрүү жана өрттөө турак жай кварталдарын каптаган; өзбек кварталдары өзгөчө катуу кыйраган.'],['june'],{replaces:'ky-school-june-2010'});
add('jalal-june-2010','2010-06-13',null,'clash',['bazar','jalal'],
 ['Базар-Коргон и Джалал-Абад · 13 июня','Bazar-Korgon and Jalal-Abad · 13 June','Базар-Коргон жана Жалал-Абад · 13-июнь'],
 ['В Базар-Коргоне толпа напала на прибывших милиционеров; позднее начались нападения на узбекские кварталы. В Джалал-Абаде также происходили убийства и поджоги домов.','In Bazar-Korgon a crowd attacked arriving police; attacks on Uzbek neighbourhoods followed. Killings and house burnings also occurred in Jalal-Abad.','Базар-Коргондо топ келген милиция кызматкерлерине кол салган; кийин өзбек кварталдарына кол салуулар башталган. Жалал-Абадда да киши өлтүрүү жана үйлөрдү өрттөө болгон.'],['june']);
add('referendum-2010','2010-06-27',null,'vote',['bishkek'],
 ['Референдум · новая Конституция','Referendum · a new Constitution','Референдум · жаңы Конституция'],
 ['На общенациональном референдуме принята новая Конституция с усиленной ролью парламента. Роза Отунбаева стала президентом переходного периода. Бишкек отмечает центр государственных органов; голосование проходило по всей стране.','A nationwide referendum adopted a new Constitution strengthening parliament. Roza Otunbayeva became transitional president. Bishkek marks the seat of state institutions; voting took place across the country.','Жалпы элдик референдумда парламенттин ролун күчөткөн жаңы Конституция кабыл алынган. Роза Отунбаева өткөөл мезгилдин президенти болгон. Бишкек мамлекеттик органдардын борбору катары белгиленди; добуш берүү бүт өлкөдө өткөн.'],['referendum']);
add('transfer-2011','2011-12-01',null,'vote',['bishkek'],
 ['Мирная передача президентской власти','Peaceful transfer of presidential power','Президенттик бийликтин тынч өтүшү'],
 ['После выборов 30 октября Алмазбек Атамбаев вступил в должность президента. Полномочия президента переходного периода Розы Отунбаевой завершились.','Following the 30 October election, Almazbek Atambayev took office as president. Roza Otunbayeva’s transitional presidency ended.','30-октябрдагы шайлоодон кийин Алмазбек Атамбаев президенттик кызматка киришкен. Өткөөл мезгилдин президенти Роза Отунбаеванын ыйгарым укуктары аяктаган.'],['transfer']);
add('eeu-2015','2015-08-12',null,'treaty',['bishkek'],
 ['Кыргызстан вступает в ЕАЭС','Kyrgyzstan joins the EAEU','Кыргызстан ЕАЭБге кирет'],
 ['Вступил в силу договор о присоединении Кыргызстана к Евразийскому экономическому союзу. Экономическое объединение не отменило государственную независимость и внешние границы страны.','The treaty admitting Kyrgyzstan to the Eurasian Economic Union entered into force. Economic integration did not abolish the country’s independence or state borders.','Кыргызстандын Евразия экономикалык биримдигине кошулуусу жөнүндө келишим күчүнө кирген. Экономикалык биригүү өлкөнүн көз карандысыздыгын жана мамлекеттик чек араларын жойгон эмес.'],['eeu']);
add('koitash-2019','2019-08-07','2019-08-08','clash',['koitash'],
 ['Кой-Таш · операция и столкновения','Koi-Tash · security operation and clashes','Кой-Таш · операция жана кагылышуулар'],
 ['Попытка силовиков задержать бывшего президента Алмазбека Атамбаева встретила сопротивление его сторонников в Кой-Таше. Столкновения продолжились 7–8 августа; Атамбаев был задержан. Противостояние у резиденции не означало отделения Чуйской области.','Security forces trying to detain former president Almazbek Atambayev met resistance from his supporters in Koi-Tash. Clashes continued on 7–8 August; Atambayev was detained. The standoff at his residence did not mean Chuy province seceded.','Кой-Ташта мурдагы президент Алмазбек Атамбаевди кармоого аракет кылган күч кызматтары анын тарапкерлеринин каршылыгына туш болгон. Кагылышуу 7–8-августта уланып, Атамбаев кармалган. Резиденциядагы каршылык Чүй облусунун бөлүнүшүн билдирген эмес.'],['koitash']);

add('october-2020','2020-10-05','2020-10-06','protest',['bishkek'],
 ['Бишкек · протесты после выборов','Bishkek · post-election protests','Бишкек · шайлоодон кийинки нааразылык'],
 ['Противники результатов выборов собрались на площади Ала-Тоо. Ночью демонстранты заняли здание парламента и президентской администрации. 6 октября ЦИК признала результаты голосования недействительными.','Opponents of the election results gathered on Ala-Too Square. Overnight, demonstrators occupied the parliament and presidential-administration building. On 6 October the CEC invalidated the voting results.','Шайлоонун жыйынтыгына каршы чыккандар Ала-Тоо аянтына чогулган. Түнүндө демонстранттар парламент менен президенттик администрациянын имаратын ээлеген. 6-октябрда БШК добуш берүүнүн жыйынтыгын жараксыз деп тааныган.'],['october']);
add('resignation-2020','2020-10-15',null,'control',['bishkek'],
 ['Отставка Сооронбая Жээнбекова','Sooronbay Jeenbekov resigns','Сооронбай Жээнбековдун кызматтан кетиши'],
 ['Сооронбай Жээнбеков объявил об отставке. После отказа спикера Каната Исаева исполнять президентские обязанности они перешли премьер-министру Садыру Жапарову. Менялась центральная власть; области не становились самостоятельными государствами.','Sooronbay Jeenbekov resigned. After speaker Kanat Isayev declined to act as president, prime minister Sadyr Japarov assumed the duties. Central authority changed; the provinces did not become independent states.','Сооронбай Жээнбеков кызматтан кеткен. Спикер Канат Исаев президенттин милдетин аткаруудан баш тарткан соң, ал милдет премьер-министр Садыр Жапаровго өткөн. Борбордук бийлик өзгөргөн; облустар өзүнчө мамлекеттерге айланган эмес.'],['october']);
add('election-2021','2021-01-10',null,'vote',['bishkek'],
 ['Президентские выборы и выбор формы правления','Presidential election and choice of government system','Президенттик шайлоо жана башкаруу формасын тандоо'],
 ['Садыр Жапаров победил на досрочных президентских выборах. Одновременно избиратели поддержали президентскую форму правления. Текст новой Конституции выносился на отдельный референдум в апреле.','Sadyr Japarov won the early presidential election. Voters also supported a presidential system in a parallel referendum. The new constitutional text went to a separate referendum in April.','Кезексиз президенттик шайлоодо Садыр Жапаров жеңген. Ошол эле күнү шайлоочулар президенттик башкарууну колдогон. Жаңы Конституциянын тексти апрелде өзүнчө референдумга коюлган.'],['election2021']);
add('constitution-2021','2021-04-11',null,'constitution',['bishkek'],
 ['Референдум по Конституции 2021 года','The 2021 constitutional referendum','2021-жылдагы Конституция боюнча референдум'],
 ['Избиратели одобрили новую Конституцию, усилившую президентскую власть. Это изменение системы государственного управления, а не разделение территории страны.','Voters approved a new Constitution strengthening presidential authority. This changed the system of government, not the country’s territorial unity.','Шайлоочулар президенттик бийликти күчөткөн жаңы Конституцияны жактырган. Мамлекеттик башкаруу системасы өзгөргөн, өлкөнүн аймагы бөлүнгөн эмес.'],['constitution']);
add('border-2021','2021-04-28','2021-05-03','clash',['batken'],
 ['Баткенское приграничье · вооружённый конфликт','Batken border area · armed conflict','Баткен чек арасы · куралдуу жаңжал'],
 ['Спор жителей приграничья перерос в столкновение сил Кыргызстана и Таджикистана. Были погибшие и перемещённые жители. После прекращения огня 29 апреля стороны продолжили переговоры о стабилизации и отводе сил.','A dispute between border residents escalated into fighting between Kyrgyz and Tajik forces. People were killed and displaced. Following the 29 April ceasefire, talks continued on stabilisation and withdrawal.','Чек арадагы тургундардын талашы Кыргызстан менен Тажикстандын күчтөрүнүн кагылышуусуна айланган. Адамдар каза болуп, жашоочулар жер которгон. 29-апрелдеги ок атышууну токтотуудан кийин турукташтыруу жана күчтөрдү чыгаруу боюнча сүйлөшүүлөр уланган.'],['border2021'],{geographyNote:['Отмечен центр пострадавшего региона, а не точная линия боёв.','The marker locates the affected region’s centre, not a battlefront.','Жабыркаган аймактын борбору белгиленди, так согуш чеги эмес.']});
add('border-2022','2022-09-14','2022-09-17','clash',['batken'],
 ['Кыргызско-таджикский конфликт сентября 2022 года','Kyrgyz–Tajik conflict of September 2022','2022-жылдын сентябрындагы кыргыз-тажик жаңжалы'],
 ['Пограничные столкновения резко расширились 16 сентября. Вооружённые силы применяли тяжёлое оружие; жители погибли, дома были разрушены, население эвакуировалось. HRW документировала нарушения обеих сторон.','Border clashes escalated sharply on 16 September. Forces used heavy weapons; civilians died, homes were destroyed and residents evacuated. HRW documented violations by both sides.','16-сентябрда чек ара кагылышуулары кескин күчөгөн. Күчтөр оор курал колдонгон; жайкын тургундар каза болуп, үйлөр кыйраган, эл эвакуацияланган. HRW эки тараптын тең мыйзам бузууларын документтештирген.'],['border2022']);
add('aksai-2022','2022-09-16',null,'control',['aksai'],
 ['Ак-Сай · кратковременное занятие села','Ak-Sai · brief occupation of the village','Ак-Сай · айылдын кыска убакытка ээлениши'],
 ['По расследованию HRW, 16 сентября в Ак-Сай вошли таджикские силы. Произошли убийства мирных жителей, грабежи и поджоги. Это кратковременный военный контроль, а не передача суверенитета над селом.','HRW’s investigation found that Tajik forces entered Ak-Sai on 16 September. Civilians were killed, and looting and arson occurred. This was brief military control, not a transfer of sovereignty.','HRW иликтөөсүнө ылайык, 16-сентябрда Ак-Сайга тажик күчтөрү кирген. Жайкын тургундар өлтүрүлүп, талап-тоноо жана өрттөө болгон. Бул эгемендиктин өткөрүлүшү эмес, кыска мөөнөттүү аскердик көзөмөл болгон.'],['border2022','aksai']);
add('uzbek-border-2023','2023-01-27',null,'treaty',['bishkek'],
 ['Кыргызстан и Узбекистан · обмен ратификационными грамотами','Kyrgyzstan and Uzbekistan · exchange of ratification instruments','Кыргызстан жана Өзбекстан · ратификациялык грамоталарды алмашуу'],
 ['В Бишкеке состоялся обмен ратификационными грамотами договора об отдельных участках государственной границы. Президенты также подписали декларацию о всеобъемлющем стратегическом партнёрстве.','In Bishkek, instruments of ratification were exchanged for the treaty on sections of the state border. The presidents also signed a declaration of comprehensive strategic partnership.','Бишкекте мамлекеттик чек аранын айрым тилкелери жөнүндө келишимдин ратификациялык грамоталары алмашылган. Президенттер ар тараптуу стратегиялык өнөктөштүк жөнүндө декларацияга да кол койгон.'],['uzbek']);
add('students-2024','2024-05-17','2024-05-18','clash',['bishkek'],
 ['Бишкек · нападения на иностранных студентов','Bishkek · attacks on foreign students','Бишкек · чет элдик студенттерге кол салуулар'],
 ['В ночь на 18 мая толпы напали на иностранцев, в том числе пакистанских студентов. Были пострадавшие. Кыргызские власти и иностранные посольства принимали меры для защиты студентов.','Overnight on 17–18 May, mobs attacked foreigners, including Pakistani students. People were injured. Kyrgyz authorities and foreign embassies took steps to protect students.','17-майдан 18-майга караган түнү топтор чет элдиктерге, анын ичинде пакистандык студенттерге кол салган. Жабыркагандар болгон. Кыргыз бийлиги жана чет өлкөлүк элчиликтер студенттерди коргоо чараларын көргөн.'],['students']);
add('tajik-border-2025','2025-03-13',null,'treaty',['bishkek'],
 ['Договор о кыргызско-таджикской государственной границе','Treaty on the Kyrgyz–Tajik state border','Кыргыз-тажик мамлекеттик чек арасы жөнүндө келишим'],
 ['Садыр Жапаров и Эмомали Рахмон подписали в Бишкеке договор о государственной границе. Кыргызстан ратифицировал его законом от 25 марта. Пограничное урегулирование стало результатом переговоров двух государств.','Sadyr Japarov and Emomali Rahmon signed the state-border treaty in Bishkek. Kyrgyzstan ratified it by a law of 25 March. The settlement resulted from negotiations between the two states.','Садыр Жапаров менен Эмомали Рахмон Бишкекте мамлекеттик чек ара жөнүндө келишимге кол койгон. Кыргызстан аны 25-марттагы мыйзам менен ратификациялаган. Чек араны жөнгө салуу эки мамлекеттин сүйлөшүүлөрүнүн жыйынтыгы болгон.'],['tajik']);
add('khujand-2025','2025-03-31',null,'treaty',['khujand'],
 ['Худжанд · соглашение о стыке трёх границ','Khujand · agreement on the junction of three borders','Хожент · үч чек аранын кесилишине байланыштуу келишим'],
 ['Президенты Кыргызстана, Таджикистана и Узбекистана подписали договор о точке стыка государственных границ. Место встречи отмечено в Худжанде; оно не совпадает с географической точкой стыка.','The presidents of Kyrgyzstan, Tajikistan and Uzbekistan signed a treaty on the junction of their state borders. The marker locates the meeting in Khujand, not the geographical tripoint.','Кыргызстан, Тажикстан жана Өзбекстандын президенттери мамлекеттик чек аралардын кесилишкен чекити жөнүндө келишимге кол койгон. Белги Хоженттеги жолугушууну көрсөтөт, чек аралардын географиялык кесилишин эмес.'],['tripoint']);
add('parliament-2025','2025-11-30',null,'vote',['bishkek'],
 ['Досрочные парламентские выборы 2025 года','Early parliamentary elections of 2025','2025-жылдагы кезексиз парламенттик шайлоо'],
 ['Выборы Жогорку Кенеша прошли по новой системе: 30 округов избирали по три депутата. ОБСЕ оценила организацию голосования и ограничения политических свобод. Итоговый отчёт опубликован 14 августа 2026 года.','The Jogorku Kenesh election used a new system: 30 districts each elected three deputies. The OSCE assessed election administration and restrictions on political freedoms. Its final report was published on 14 August 2026.','Жогорку Кеңеш жаңы система менен шайланган: 30 округдун ар бири үчтөн депутат тандаган. ЕККУ добуш берүүнүн уюштурулушун жана саясий эркиндиктердин чектелишин баалаган. Жыйынтык отчёт 2026-жылдын 14-августунда жарыяланган.'],['parliament']);
add('election-rules-2026','2026-07-28',null,'constitution',['bishkek'],
 ['Изменение избирательных правил','Changes to election rules','Шайлоо эрежелеринин өзгөрүшү'],
 ['Июльские поправки разрешили сбор подписей в поддержку кандидатов на бумаге и в цифровой форме, изменили организацию голосования и работу ЦИК. Это общегосударственное изменение законодательства.','July amendments allowed candidate-support signatures on paper and digitally and changed voting administration and CEC procedures. These were nationwide legislative changes.','Июлдагы өзгөртүүлөр талапкерлерди колдогон кол тамгаларды кагазда жана санарип түрдө чогултууга жол ачып, добуш берүүнүн уюштурулушун жана БШКнын иш тартибин өзгөрткөн. Бул жалпы мамлекеттик мыйзамдык өзгөрүү болгон.'],['current']);
add('november-2026','2026-11-26','2026-11-29','vote',['bishkek'],
 ['Кыргызстан · подготовка президентских выборов','Kyrgyzstan · preparations for the presidential election','Кыргызстан · президенттик шайлоого даярдык'],
 ['27 ноября «Кабар» сообщил о продолжающемся сборе подписей в поддержку кандидатов. Доклад БДИПЧ ОБСЕ от 26 ноября описывает подготовку голосования, назначенного на 27 января 2027 года. Само голосование на этой дате шкалы ещё не состоялось.','On 27 November, Kabar reported that collection of candidate-support signatures was continuing. ODIHR’s report of 26 November describes preparations for voting scheduled for 27 January 2027. The vote had not yet occurred at this point on the timeline.','27-ноябрда «Кабар» талапкерлерди колдогон кол тамгаларды чогултуу уланып жатканын кабарлаган. БДИПЧ ЕККУнун 26-ноябрдагы отчёту 2027-жылдын 27-январына дайындалган добуш берүүгө даярдыкты баяндайт. Убакыт тилкесинин бул учурунда добуш берүү боло элек.'],['current','november'],{snapshot:true,periodLabel:['По состоянию на 29 ноября 2026 года','As of 29 November 2026','2026-жылдын 29-ноябрына карата']});

const politicalPeriods=[
 {from:2011,to:2020,sources:['referendum'],text:[
  'В Кыргызской Республике действует Конституция 2010 года с усиленной ролью Жогорку Кенеша. Правительство опирается на парламентское большинство.',
  'The Kyrgyz Republic operates under the 2010 Constitution, with an enhanced role for the Jogorku Kenesh. Government rests on a parliamentary majority.',
  'Кыргыз Республикасында Жогорку Кеңештин ролун күчөткөн 2010-жылдагы Конституция колдонулат. Өкмөт парламенттик көпчүлүккө таянат.']},
 {from:2020,to:2021,sources:['government'],text:[
  'После октябрьских протестов результаты парламентских выборов отменены. 15 октября Сооронбай Жээнбеков ушёл в отставку. Последовала смена руководства центральных органов власти.',
  'After the October protests, the parliamentary election results were annulled. Sooronbay Jeenbekov resigned on 15 October, followed by a change in central leadership.',
  'Октябрдагы нааразылыктардан кийин парламенттик шайлоонун жыйынтыгы жокко чыгарылган. 15-октябрда Сооронбай Жээнбеков кызматтан кеткен. Борбордук мамлекеттик органдардын жетекчилиги алмашкан.']},
 {from:2021,to:2025,sources:['constitution','election2021'],text:[
  '10 января 2021 года избиратели поддержали президентскую форму правления. На референдуме 11 апреля одобрена новая Конституция, усилившая полномочия президента.',
  'On 10 January 2021 voters supported a presidential system. The referendum of 11 April approved a new Constitution strengthening presidential powers.',
  '2021-жылдын 10-январында шайлоочулар президенттик башкарууну колдогон. 11-апрелдеги референдумда президенттин ыйгарым укуктарын күчөткөн жаңы Конституция жактырылган.']},
 {from:2025,to:2026,sources:['tajik','tripoint'],text:[
  '13 марта подписан договор о кыргызско-таджикской государственной границе. 31 марта в Худжанде Кыргызстан, Таджикистан и Узбекистан заключили договор о точке стыка трёх границ.',
  'The Kyrgyz–Tajik state-border treaty was signed on 13 March. On 31 March in Khujand, Kyrgyzstan, Tajikistan and Uzbekistan concluded a treaty on their border tripoint.',
  '13-мартта кыргыз-тажик мамлекеттик чек арасы жөнүндө келишимге кол коюлган. 31-мартта Хожентте Кыргызстан, Тажикстан жана Өзбекстан үч чек аранын кесилишкен чекити жөнүндө келишим түзгөн.']},
 {from:2026,to:2027,sources:['november'],text:[
  'На 29 ноября 2026 года продолжается подготовка президентских выборов. 27 ноября «Кабар» сообщил о сборе подписей в поддержку кандидатов.',
  'As of 29 November 2026 preparations for the presidential election are under way. On 27 November Kabar reported collection of signatures supporting candidates.',
  '2026-жылдын 29-ноябрына карата президенттик шайлоого даярдык жүрүп жатат. 27-ноябрда «Кабар» талапкерлерди колдогон кол тамгалар чогултулуп жатканын билдирген.']}
];
function applyPoliticalPeriods(world){
 for(const id of new Set(politicalPeriods.flatMap(p=>p.sources)))world.sources['ky-modern-'+id]={title:sources[id].title};
 const country=world.entries.find(e=>e.id==='late-kyrgyz-tianshan');
 if(!country)throw Error('Missing Kyrgyz Republic entry');
 if(country.phases.some(p=>p.modernReviewed))return;
 const baseline=country.phases.find(p=>p.from===2011&&p.to===2027);
 if(!baseline)throw Error('Unexpected modern Kyrgyz period');
 const phases=politicalPeriods.map(p=>{
  const period=String(p.from)+(p.to>p.from+1?'–'+(p.to-1):'');
  const result={...structuredClone(baseline),...structuredClone(p),sources:p.sources.map(id=>'ky-modern-'+id),period:[period,period,period],modernReviewed:true};
  delete result.historicalContext;return result;
 });
 country.phases.splice(country.phases.indexOf(baseline),1,...phases);
 const areas=world.areas.filter(a=>a.entry===country.id&&a.from===2011&&a.to===2027);
 if(areas.length!==1)throw Error('Unexpected modern Kyrgyz geometry');
 const area=areas[0],replacements=phases.map(p=>({...structuredClone(area),id:country.id+'-'+p.from,from:p.from,to:p.to,title:p.title,text:p.text,sources:[...new Set([...area.sources,...p.sources])],modernReviewed:true}));
 world.areas.splice(world.areas.indexOf(area),1,...replacements);
}
function applyWorld(world){
 for(const [id,s]of Object.entries(sources))world.sources['ky-modern-'+id]={title:s.title};
 for(const e of events)if(!world.events.some(x=>x.id===e.id))world.events.push(structuredClone(e));
 applyPoliticalPeriods(world);
 return world;
}
function applyStudy(lessons,world){
 for(const e of events){const record={...structuredClone(e),eventId:e.id,sources:e.sources.map(id=>world.sources[id].title)};
  if(e.replaces){const old=lessons.find(x=>x.id===e.replaces);if(!old)throw Error('Missing modern baseline '+e.replaces);Object.assign(old,record,{id:e.replaces});}
  else if(!lessons.some(x=>x.id===e.id))lessons.push(record);
 }
 return lessons;
}
module.exports={reviewedThrough,sources,places,events,politicalPeriods,applyPoliticalPeriods,applyWorld,applyStudy};
