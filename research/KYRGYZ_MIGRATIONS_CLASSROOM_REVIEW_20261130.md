# Kyrgyz migration catalogue: classroom evidence review

Review date: 30 November 2026. Research only; no application source or deployment changed by this review.

## Scope and result

Read `migration-review.cjs` and the preceding `MIGRATIONS_CHINA_CENTRAL_ASIA_20261130.md` first. Inspected the study catalogue, study additions, movement patches, school data and supplement, all witness records, Tian Shan additions, learning additions, modern records, frontier residence descriptions and border records. The three input sets (witnesses, study additions, school events) contain **27 migration-tagged records**, including two non-Kyrgyz migrations taught as regional context. All 27 are itemised below. Related records with other categories were checked separately so that campaigns, trade, seasonal pasture use and unspecified departures are not silently converted into migrations.

The principal correction is the **1757 departure location**. The existing generic Dzungaria origin should be replaced with the documented Uliastai departure region. The 1733 account can also name all three recorded garrison destinations. The existing early Yenisei–Tian Shan uncertainty, 1293 Zhaozhou distinction, 1703 reconstruction, Pamir branches and 1916–1920 return geography should be retained.

“Retain” below means the record is compatible with its cited evidence and the earlier reviewed correction. It does not mean that every earlier source was newly downloaded in this bounded review.

## New source check: Manchu-archive relocations

Wu Yuanfeng (吴元丰), **柯尔克孜族东迁黑龙江地区考实**, *黑龙江民族丛刊* 2001(1), pp. 69–74, DOI 10.16415/j.cnki.23-1021/c.2001.01.019. Original scanned pp. **71–74 were visually read**, avoiding the PDF’s defective Chinese text extraction. [Article PDF](https://www.xjxbyyxh.com/storage/app/public/pdf/20230526/4F211671643ADBB865548.pdf).

- **1733**, pp. 72–73: arrival at Qiqihar, then allocation among Qiqihar, Mergen and Heilongjiang/Aigun garrisons. The recorded journey dates are lunar-calendar dates; do not present them as Gregorian April/August.
- **1757**, pp. 71–74: earlier accommodation near Khovd; three parties departed **Uliastai**, arrived in **Hulunbuir**, and some continued to **Butha**. Page 73 identifies the departure with “由乌里雅苏台分别起程”; p. 74 documents the subsequent Butha transfer. Both movements used the northern Mongolian corridor, not a route through Beijing.
- Keep the different statuses: 1733 banner enrollment; 1757 enslavement. Mixed-group population totals are not Kyrgyz-only totals.

### Exact proposed patch data

These are English working fields for translation into the existing RU/EN/KY rows. Coordinates are modern regional reference points, not historical camp or road surveys. Apply to both witness input/public world record and study lesson. `route` remains the first segment for compatibility; `routes` holds the full branch structure.

```js
// witness-1733 / kyrgyz-witness-1733; from:1733, to:1733 unchanged
{
  titleEN: 'From the Tes basin to Qing garrisons in Heilongjiang',
  route: [[96.1,50.5],[123.92,47.35]],
  routes: [
    [[96.1,50.5],[123.92,47.35]],
    [[123.92,47.35],[125.23,49.17]],
    [[123.92,47.35],[127.5,49.97]]
  ],
  placesEN: [
    [[96.1,50.5], 'Tes basin · departure region'],
    [[123.92,47.35], 'Qiqihar · reception and garrison'],
    [[125.23,49.17], 'Mergen · present-day Nenjiang'],
    [[127.5,49.97], 'Heilongjiang/Aigun · Amur garrison']
  ],
  textEN: 'In 1733 Qing authorities relocated Kyrgyz families from the Tes basin to Heilongjiang. They reached Qiqihar and were assigned to garrisons at Qiqihar, Mergen and Heilongjiang/Aigun, with banner status.',
  geographyNoteEN: 'Regional directions through the reception centre; exact roads are not reconstructed.'
}

// witness-1757 / kyrgyz-witness-1757; from:1757, to:1757 unchanged
{
  route: [[96.84,47.74],[119.75,49.2]],
  routes: [
    [[96.84,47.74],[119.75,49.2]],
    [[119.75,49.2],[123.5,48]]
  ],
  placesEN: [
    [[96.84,47.74], 'Uliastai · departure region'],
    [[119.75,49.2], 'Hulunbuir · reception and allocation'],
    [[123.5,48], 'Butha · Nen River region']
  ],
  textEN: 'In 1757 Kyrgyz and other former Dzungar subjects departed Uliastai after earlier accommodation near Khovd. They reached Hulunbuir; some remained there and others continued to Butha. Qing authorities assigned these families to military households as slaves.',
  geographyNoteEN: 'Regional transfer directions; no exact intermediate road is asserted.'
}
```

Names for localisation: Улиастай / Uliastai / Улиастай; Кобдо / Khovd / Кобдо; Мэргэнь, нынешний Нэньцзян / Mergen, present-day Nenjiang / Мэрген, азыркы Нэньцзян; Айгун / Aigun / Айгун. Existing spellings Хулун-Буир, Бутха and Цицикар may be retained.

Related correction: `scripts/world/kyrgyz-frontiers.cjs`, residence id **fuyu**, currently describes these eighteenth-century relocations as “from Xinjiang”. Replace that clause in all three languages with **“connected with eighteenth-century eastward relocations under the Qing”**. Keep the Fuyu residence polygon and modern dates. Do not claim that every modern Fuyu family derives from one of the two documented transfers.

## Chinese, Arabic and Persian evidence: limits and retained decisions

**Early Yenisei → Tian Shan:** retain `ky-school-early-tianshan-question` (801–1000) as a broad textbook reconstruction with two regional reference points and **no migration route**. `witness-984` concerns Wang Yande’s report about Qocho, not a dated departure from the Yenisei. [Song shi, juan 490, Gaochang](https://zh.wikisource.org/wiki/宋史/卷490). Do not treat the report’s 984 presentation date as a migration date.

The Arabic geographical witnesses (`witness-870`, `witness-950`, `witness-1154`, and trade observations `witness-988`) locate peoples, products or described regions. Persian Gardizi (`witness-1050`) describes a road; a road is not evidence that an entire people migrated along it. Retain their existing distinctions. The relevant bibliographies are Ibn Khordadbeh, *Kitab al-masalik wa-l-mamalik*, §16; al-Istakhri, de Goeje edition pp. 9, 281, 312–313; al-Idrisi III.10, with Yu. N. Esin’s 2022 reconstruction; Gardizi’s road to the Kyrgyz. No reviewed Chinese/Arabic passage establishes one precise, continuous Yenisei–Tian Shan mass-migration itinerary.

**1293:** newly checked [Yuan shi, juan 59, Zhaozhou](https://zh.wikisource.org/wiki/元史/卷059), which explicitly dates Kublai’s order to Zhiyuan 30 and names Us, Hankhanas and Kyrgyz settlers on Nayan’s former lands under Hala Batur. Retain `witness-1293` and its regional Sungari destination; its Yenisei origin is a historical regional reconstruction, not a departure town named in this passage. Do not turn it into Tian Shan migration. Separately, [juan 17](https://zh.wikisource.org/wiki/元史/卷017) records 700 Kyrgyz households assigned to cultivation at **Hesihe (合思合)**. The place is named but not securely geolocated by this review. Keep that information in `stage-1293` without inventing an endpoint or conflating Hesihe with Zhaozhou. Tutukha’s campaign remains a separate military account.

**1508–1509 and 1525–1527:** retain Charyn–Chilik → Karashahr/Turfan branches and Kochkor → At-Bashy. The latter source also names **Bumghal**; do not silently pin it to modern Jumgal without verifying that identification. The English chronicle directly supports the relocation to At-Bashy. [Tarikh-i Rashidi, II, LXXV–LXXVI, printed pp. 375–379](https://persian.packhum.org/text/005801032/6). `witness-1527` gives departure from At-Bashy with Tahir, but no secure final destination; leave it without an invented outward arrow. These are Persian, not Arabic-language, chronicles.

**1703:** retain `witness-1703` and its stated Butanaev reconstruction: Abakan/Minusinsk → Mrassu–Kondoma → Biya–Katun → upper Irtysh → Emil. The route must remain explicitly a scholarly reconstruction. Keep `witness-1704` as testimony about seeking guides towards the Tom; it does not prove a completed return journey. Prior corroboration: [Mokeev and Abduzhaparuulu, Osh State University article](https://journal.oshsu.kg/index.php/vestnik/article/view/4331) and [document-edition introduction](https://www.vostlit.info/Texts/Dokumenty/Russ/XVII/1600-1620/Dok_ist_chakasii/pred.htm).

**1723–1749 / 1755–1758:** retain the broad outward displacement interval from the already visually checked grade-7 textbook pp. 132–133. The end year 1749 bounds the 1740s; it is not an attested last departure. [Textbook scan](https://jasulib.org.kg/wp-content/uploads/2024/02/7-klass-istoriya-kyrgyzstana-chorotegin.pdf). [Qing shi gao, juan 529, Burut](https://zh.wikisource.org/wiki/清史稿/卷529) explicitly describes displacement west to Andijan and return to former lands after Qianlong 20/1755. It does not supply individual passes or annual departure totals. Do not label this as the original settlement of all Kyrgyz in the Tian Shan.

## Pamir and twentieth-century movements

Retain the late-1940s departure interval, 1950 return, July 1978 flight, October 1979 partial return, 1982 air relocation, temporary Turkish housing and later permanent settlement as separate events.

- Shahrani, *The Life and Career of Haji Rahman Qul Khan*, **Berlin Geographical Papers 45 (2016), pp. 59–60, 63–64**, was rechecked against the locally preserved publisher PDF text. It dates the China departure relatively after detention in 1945/1946, return to 1950, arrival in Adana to summer 1982 and permanent Ulupamir settlement to **1987/88**. [Publisher PDF](https://www.geo.fu-berlin.de/geog/fachrichtungen/anthrogeog/zelf/_media_/download/Berlin_Geographical_Papers/BGP45_Pamir_Tagung_April2016.pdf).
- Callahan, *The Kyrgyz of the Afghan Pamir Ride On*, **report p. 2**, directly confirms late July 1978 and the October 1979 return of 54 families (about 250 people). Great Pamir residence continued. [AUCA field report hosted by ETH](https://www.files.ethz.ch/isn/145126/report_ted_callahan_afghan_pamir_ride_on_eng.pdf). Do not infer the 1978 route from the modern trade pass described elsewhere in that article.
- Ahmet Bilgili, *Bir Dış İskan Uygulamasının Sosyolojik Çözümlemesi: Ulupamir Örneği*, **Bilig 2 (1996), pp. 247–249**, uses fieldwork and the Van settlement report; pp. 248–249 date the reunion in Ulupamir to **1987** and name **Karagündüz** and **Yeşiltepe, Malatya** as temporary locations. [Journal PDF](https://bilig.yesevi.edu.tr/yonetim/icerik/makaleler/3656-published.pdf). Its earlier migration summary contains inconsistencies, so use it only for the documented Turkish settlement, not to replace Shahrani/Callahan’s earlier chronology.

Small consistency option for `witness-1987`: current interval is 1987–1988 but the preceding release’s replacement text says 1987. Either retain the interval and change the opening to **“In 1987–1988…”** (Shahrani), or explicitly adopt Bilgili’s 1987 year and add that citation. Do not claim that Baran 2014 itself establishes 1987: the checked [Baran article](https://bilig.yesevi.edu.tr/yonetim/icerik/makaleler/2381-published.pdf), p. 45, supports housing/movement but does not state that year. The conservative choice is retaining the existing 1987–1988 interval and aligning the prose with it.

For `ky-study-turkey-temporary-1982`, retain `movementFrom:1982, movementTo:1982`; 1982–1987 describes residence, not continuous travel. A more specific Malatya label may read **“Yeşiltepe · Malatya reception area”**, but do not move the coordinate to a guessed village point. The Pakistan–Adana arc represents the former refuge and arrival city, not a surveyed flight track or proof of takeoff at Gilgit.

For `witness-1916`, retain the specific **Karakol region → Bedel → Uch Turfan** example and the explanation that other families used other passes. Do not collapse every Urkun escape into this one corridor. Retain **Xinjiang → Issyk-Kul / Naryn** branches for `ky-school-return-1917` (1917–1920) and **Xinjiang → Naryn** for the 1920 assistance card. They overlap as return process and relief episode; this is not evidence of a second mass return by identical families. The checked preceding school review cites Imankulov 2014 pp. 7–8, 24–25; no newly established route-specific pass should be added to the return arrows.

## Complete migration-tagged inventory

Dates are the source interval shown to the learner, not necessarily a continuous journey. IDs beginning `witness-` correspond to general-atlas IDs `kyrgyz-witness-` unless an existing replacement ID is assigned.

| Record ID | Date / interval | Named geography and decision |
|---|---|---|
| `ky-school-early-tianshan-question` | 801–1000 | Yenisei / eastern Tian Shan; retain uncertainty and no route. |
| `witness-1265` | 1265 | Kem-Kemjiut/Qianzhou → Zhongdu; retain occupational-household wording, not a claim all artisans were ethnically Kyrgyz. |
| `witness-1293` | 1293 | Yenisei–Sayan region → Zhaozhou/Sungari region; retain regional reconstruction and separate Hesihe/campaign reports. |
| `witness-1295` | 1295–1296 | Jinshan/Yanqing → Shandong region; retain. Lunar twelfth month crosses Western year boundary; destination towns are unspecified. |
| `witness-1327` | 1326–1328 | Irtysh → Chagatai interior; SW Semirechye is Sultanov’s proposal, not a proven endpoint. Retain no route and explicit ethnic uncertainty. |
| `witness-1508` | 1508–1509 | Charyn–Chilik → Karashahr and Turfan; retain branches. Optional title: “Charyn–Chilik to Karashahr and Turfan”. |
| `witness-1526` | 1525–1527 | Bumghal/Kochkor → At-Bashy; retain known Kochkor branch and relative chronology. |
| `witness-1703` | 1703 | Abakan/Minusinsk → Emil via stated scholarly reconstruction; retain. |
| `witness-1704` | 1704 | Guides sought towards the Tom; retain no completed route. |
| `ky-school-dzungar-flight` | 1723–1749 | Issyk-Kul/Tian Shan → Andijan/Fergana; retain broad period and remaining Chuy communities. |
| `witness-1733` | 1733 | Tes → Qiqihar → Mergen and Aigun allocations; expand destinations as proposed. |
| `witness-1755` | 1755–1758 | Andijan → former Issyk-Kul pastures; retain general return direction. |
| `witness-1757` | 1757 | Correct origin to Uliastai; Hulunbuir reception, then Butha branch. |
| `ky-school-sarybagysh-relocation-1825` | 1825 | Chuy → Issyk-Kul; retain cited grade-8 pp. 7–8 account; schematic regional line. |
| `ky-school-dungan-arrivals` | 1877–1878 | Kashgaria → Torugart → Tash-Rabat → Naryn → Tokmok/Kara-Konuz; retain prior correction. Dungan regional context. |
| `ky-study-ili-resettlement-1881` | 1881–1884 | Ili → Zharkent, Verny, Pishpek; Issyk-Kul also named in text. Retain distinct Uyghur/Dungan context, separate from 1877. |
| `witness-1916` | 1916 | Karakol → Bedel → Uch Turfan; retain as one corridor, not all refugees’ itinerary. |
| `ky-school-return-1917` | 1917–1920 | Xinjiang → Issyk-Kul / Naryn; retain branches. |
| `ky-school-refugee-assistance` | 1920 | Xinjiang → Naryn; retain as assistance/continuing returns. |
| `ky-study-pamir-china-1946` | 1946–1949 | Little Pamir → Taghdumbash/Qara Chuqoor; retain uncertain interval. Selection year 1948 is not an exact departure claim. |
| `ky-study-pamir-return-1950` | 1950 | Taghdumbash → Little Pamir; retain. |
| `witness-1978` | 1978 | Little Pamir → Gilgit; retain July wording and no invented pass. |
| `ky-study-pamir-return-1979` | 1979 | Gilgit → Little Pamir; retain October date and partial return. |
| `witness-1982` | 1982 | Pakistan refuge region → Adana by air; retain. |
| `ky-study-turkey-temporary-1982` | residence 1982–1987; movement 1982 | Adana → Karagündüz / Malatya; retain parallel placements. |
| `witness-1987` | 1987–1988 | Karagündüz / Malatya → Ulupamir, Erciş; retain routes, reconcile opening date wording as above. |
| `ky-study-pamir-naryn-2017` | 2017 | Little and Great Pamirs → Naryn region; retain separate origins and explicit unknown intermediate roads. |

## Related records inspected without inventing migration routes

- `stage-840`, `stage-1293`, campaigns in 1517/1831 and `ky-study-muhammad-recapture-1524`: army movements or an individual captive’s transfer; not general population migrations.
- `witness-984`, `witness-950`, `witness-1050`, `witness-1154`, `witness-1291`, `witness-1760`, `witness-1765`, tribal descriptions and `ky-study-pamir-pastures-2006`: presence, roads, residence or seasonal economy. Keep their original categories.
- `witness-1522`, `witness-1527`, `witness-1704`: a return or departure is reported but the evidence does not establish every origin/destination segment. No fabricated connector.
- `ky-study-iznik-tradition-1331`: commemorative tradition, not proof of an army dispatched from a named Kyrgyz state or a route to Anatolia.
- `ky-school-collectivisation`, `ky-school-toktogul-power`, `ky-school-andijan-1898`, `ky-school-interhelpo`: narrative mentions settlement/displacement; existing economic or political categorisation does not supply individual journeys. In particular, 1975 is commissioning of the dam, not a proven common relocation date for all reservoir-area residents.
- `ky-modern-border-2021`, `ky-modern-border-2022`, `ky-modern-aksai-2022`: conflict/evacuation evidence; no uniform evacuation destination inferred.
- `ky-border-barak-2024`, `ky-border-barak-opening-2024`: preserve the distinction between spring 2024 relocation/exchange and the November 15 opening of Jany-Barak. The acquired border parcels must not automatically be treated as the precise housing destination. This review does not alter the previously audited border geometry. Current cited sources are the [Ala-Too municipal history](https://ala-too.gov.kg/ru/history/) and [Kabar opening report](https://ru.archive.kabar.kg/news/sadyr-zhaparov-otkryl-novoe-selo-zha-y-barak-v-oshskoi-oblasti/).

## Implementation checks suggested

Assert both general-atlas and classroom copies of the 1733/1757 records retain the same date, places and branch arrays after all patch layers run. Assert no 1757 route begins at `[84.5,46]`; both transfers should expire outside their event years. Keep uncertain records route-free. Check that all known branch destinations remain visible and labelled, and that the migration legend explains regional directions rather than exact roads. No new historical boundary polygons are justified by these evidence corrections.
