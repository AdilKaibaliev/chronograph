# Ottoman control review 150 — 3 December 2026

This review corrects dated local control in the Ottoman catalogue and its neighbours. Annual fills use the controller at the end of the selected calendar year. Changes within a year are described in the event text. Tributary relations, occupation, a town and its separately held citadel are not equivalent to an imperial province.

## Implemented corrections

| Place | Control sequence or correction |
| --- | --- |
| Gallipoli | Ottoman acquisition in 1354; Savoyard capture in 1366; Roman rule from 1367 to 1377; Allied occupation after 1918, Greek administration from 1920 and Turkish administration in November 1922. |
| Belgrade | Hungarian until 1521; Habsburg interruptions in 1688–1690, 1717–1739 and 1789–1791; Serbian revolt in 1806–1813; the Serbian-administered town and Ottoman fortress are separated in 1830–1867. The local polygon does not transfer Zemun or Pančevo with Belgrade. |
| Temesvar | Hungarian/eastern Hungarian and Habsburg stages precede Ottoman conquest in 1552. Ottoman control ends with the 1716 surrender. The reconstruction covers the city and surrounding plain, not a purported exact outline of the whole eyalet. |
| Rhodes | Hospitallers from 1310, Ottomans from 1522, Italy from 1912, German occupation from 1943, British military administration from 1945 and Greek administration from 1947. |
| Cyprus | Restores the Lusignan kingdom instead of a Mamluk provincial fill. Genoese Famagusta is separated in 1373–1464; Venetian Cyprus begins in 1489. Nicosia falls in 1570 while Famagusta holds until 1571. British administration from 1878 is preserved. |
| Crete | Venetian island, Ottoman Chania in 1645, northwestern expansion through Rethymno in 1646, the island outside besieged Candia from 1648 and Candia from 1669. Small offshore Venetian forts retained after 1669 are identified in the text; their footprints are below the current basemap's scale. |
| Edirne | Russian occupation in 1878–1879. Removes erroneous permanent Bulgarian ownership in later frames. The brief Bulgarian capture in March–July 1913 is an event; the end-of-year fill is Ottoman. Greek administration in 1920–1922 and Turkish transfer in 1922 are distinguished. |
| Thessaloniki | Greek control begins in 1912, not 1913. The source's 26 October Julian date corresponds to 8 November Gregorian. |
| Athens | Separates the 1456 town and 1458 Acropolis transfers; Venetian occupation in 1687–1688; town/citadel differences during the 1821–1827 sieges; final Ottoman withdrawal in 1833. |
| Smyrna | Restores the Ottoman city from 1424, Greek occupation in 1919–1922 and Turkish control in 1922. This city window does not assert an exact front across western Anatolia. |
| Baghdad | British-Indian occupation from March 1917 replaces the stale Ottoman fill and subsequent blank city. Earlier 1534, 1624 and 1638 transitions are preserved. |
| Tripoli | Italian occupation of the port from 1911; does not equate the beachhead with control of all Libya. |
| Istanbul and the sultanate | Allied occupation is visible in 1918–1923. The Ottoman entry ends with the abolition of the sultanate in 1922; a Grand National Assembly government stage precedes the proclamation of the republic in 1923. |

Fourteen source-linked events accompany these changes. All new cards have Russian, English and Kyrgyz text. Existing world chronology remains on the same timeline.

## Evidence

- TDV İslâm Ansiklopedisi: **Gelibolu**, **Belgrad**, **Tımışvar**, **Rodos**, **Girit**, **Edirne**, **İzmir**. These scholarly entries identify Ottoman chronicles, registers and archival material; they are not themselves all primary sources.
- City of Belgrade historical chronology; Sovereign Military Order of Malta institutional history; Leventis Municipal Museum of Nicosia; Chania municipal historical archive; Acropolis Museum; Hellenic Parliament Foundation; National Hellenic Research Foundation.
- **Exchanges of Notes on the Administration of the Dodecanese**, 31 March and 7 April 1947, UK Treaty Series 39 (1947).
- **Siege of Candia**, 1648, Royal Collection Trust RCIN 723080; François Collignon's **Candia**, 1669, RCIN 723138.
- J. G. Bartholomew, **A Literary and Historical Atlas of Europe**, 1910, p. 93: changes in European Turkey, 1856–1878. This historical atlas constrains the Edirne corridor; it is not a surveyed medieval boundary.
- House of Commons debates, 16 July 1923, testimony on occupation of Constantinople and the Dardanelles; TBMM Resolution 308 of 1 November 1922.
- General F. S. Maude's despatch on Baghdad, reproduced in **Commonwealth of Australia Gazette**, 1917, no. 208; National Army Museum photograph 2024-05-6-1-7.
- Imperial War Museums film IWM 1123, **The Invasion of Tripoli**, 1911; Library of Congress photograph 2014689838.
- Catherine Otten-Froux and others, **Famagusta, Volume II: Genoese Famagusta 1373/74–1464**, Brepols, 2020; **The Eastern Mediterranean under Ottoman Rule: Crete 1645–1840**, Institute for Mediterranean Studies, 2011.

Exact source URLs and source-to-card associations are retained in `scripts/world/ottoman-history-review.cjs`. The public atlas keeps bibliographic source titles, following the site's existing presentation rule.

## Validation and limits

The dedicated regression suite checks 1,784 dated place/controller assertions, 342 distinct neighbouring geometry combinations within the corrected windows, translations, source references and 14 event coordinates. The isolated run passed, including the already-correct Tunis 1534/1535/1569/1573/1574 and Tripoli 1551 provincial transitions. These dates were confirmed on individual annual frames; the initial sparse inventory must not be read as a complete list of transfer dates. Complete release and visual results are recorded in `OTTOMAN_150_RELEASE_STATUS.json` when available.

Coastal island outlines use the shared physical coastline. Inland polygons are approximate reconstructions of local control, not authenticated cadastral or medieval administrative borders. The independent raw-catalogue test deliberately checks overlap only inside the corrected windows; inherited uncertain frontiers elsewhere are not silently certified by this result. The normal full release suite separately checks the rendered global map.

Remaining research includes detailed Anatolian fronts in 1919–1921, exact changing Temesvar provincial limits, small Venetian offshore fortifications on Crete and early fourteenth-century Bithynian fronts away from documented towns. These are not marked complete. `OTTOMAN_REVIEW_150_INITIAL.json` and `OTTOMAN_150_EXTENDED_CONTROL_AUDIT.json` are diagnostic snapshots from before the final corrections, not final acceptance reports.
