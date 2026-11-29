# Educational reading review — 29 November 2026

## Scope

This release improves how existing evidence is read. It does not change political geometry, ethnic settlement outlines, migration coordinates, or historical event dates.

- Three guided readings use 17 stops drawn from the existing 231-episode Kyrgyz catalogue. A reading route is an ordered list of episodes, not a new geographic migration route.
- The Yenisei–Tian Shan lesson distinguishes the 840 campaign, al-Marwazi's written account, and sixteenth-century episodes. It adds no unsupported continuous migration arrow or meeting point for al-Marwazi.
- The Pamir lesson preserves the 1979 return branch, the 1982 relocation by air and temporary accommodation, and permanent Ulupamir settlement in 1987.
- Parallel world cards use only exact-year events or periods containing the selected year. The period end is exclusive. Selecting a card moves the camera without changing the common year or selected Kyrgyz lesson.
- Territory keys distinguish authority, dependency/influence, occupation, settlement/cultural regions, and overlapping reconstructions. Kyrgyz autonomy is identified as an administrative unit, not an independent state.
- Bibliographies remain text-only. Source titles are preserved and duplicate strings are removed in the reading UI.
- General guide descriptions now state the actual shared range, approximately 350,000 BCE–2026 CE. Regional sample pages retain their narrower stated date ranges.

## Additional bibliography locator

Гульзада Абдалиева. «Память об Уркуне, женские судьбы». В сборнике: **Женские судьбы**. Бишкек, 2024, с. 46–49. ISBN 978-9967-9292-9-6.

Publisher's digitized volume: https://ru.esimde.org/wp-content/uploads/2024/11/jesimde.-zhenskie-sudby.pdf

Printed pp. 46–49 discuss the Bedel–Uch Turfan refugee corridor and conditions of exile. This citation is appended to the existing 1916 reading; it is not used to substantiate every other 1916 route. Page numbers are printed book pages, not PDF image indices. The app displays the bibliography without a hyperlink.

## Verification

`kyrgyz-education-test.cjs` verifies guided episode references/order/translations, exact-year world comparison, exclusive period endpoints including BCE, the 609/610 junction, source presence, regional diversity in 1916, retention of al-Marwazi's unlocated status, and the guide date range. Existing study and territory interaction checks remain required. All release checks still run before Vercel promotion.

## Hosting inspection

The Vercel project retained three successful production deployments at inspection: dfb5a28 (current), 457b32b, and 4488549. Older deployments appeared under Recently Deleted, explicitly attributed by Vercel to its retention policy. No additional deployment was manually deleted. The Usage view returned 0 B for every project, so it was not used to claim an exact recovered byte count.

Official storage reference: https://vercel.com/docs/deployment-storage
Deleted deployments cease contributing to deployment storage at initial deletion; purging their recovery records is unnecessary for freeing that storage.
