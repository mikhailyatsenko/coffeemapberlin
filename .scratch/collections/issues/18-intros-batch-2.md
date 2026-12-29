# 18: Intros, batch 2: the other 20

**What to build:** all 28 Collections are live.

**Blocked by:** 17 (Intros, batch 1)

**Status:** resolved

**Spec:** [Collections](../spec-2-collections.md), Intros

Mitte, Charlottenburg, Friedrichshain, Neukölln and Schöneberg, four themes each. The same rules as in 17; take in what the owner changed there. They can go out in smaller parts, by Ortsteil. The eight weeks of ticket 19 count from the last one.

- [x] 20 drafts by the rules of 17, each edited and approved by the owner
- [x] The check command of 16 passes
- [x] Published on `main` with the owner's consent; checked in production as in 17
- [x] The six popular Collections are reviewed now that all are available
- [x] The date of the last publication is written in ticket 19

## Comments

**2026-12-28, the owner's decisions** (they override the spec and this ticket). The same as in [17](17-intros-batch-1.md): the agent writes, checks and publishes these 20 texts without the owner's approval, and a separate session checks them against the public API. Doubtful ones aren't published. Pushing to `main` and deploying is allowed within this launch.

**2026-12-29, implemented.** All 20 texts are written and published in the code; none was held back as doubtful. The items about the owner's approval, `main`, production and the date in ticket 19 are left to the launch script. The first 8 texts are unchanged. The facts come from the public API's data of 2026-12-29, over all 28 Collections. "Share" compares the same theme in the seven Ortsteile; "next" is the runner-up.

What each text stands on:

| Collection | Idea | Facts |
|---|---|---|
| Mitte / Work | Wi-Fi is a given, so choose by the hours | Wi-Fi at 20 of 35 (57%, next 52%). Pure Origins: Wi-Fi, lunch, from 7:00 on weekdays, 8:00 at the weekend. Grandaire: Wi-Fi, Quiet, to 23:00 daily. Oranienburger Str.: espresso-ambulanz from 7:00, Art.City.People. to 22:00 |
| Mitte / Breakfast | breakfast by the sights | Addresses on Unter den Linden and at Alexanderplatz. Adlon To Go: its description (terrace overlooking the Brandenburg Gate). Doughnut Time: 8:00–22:00 daily. Rosenthaler Str. and Brunnenstr.: 3 Places each |
| Mitte / Dogs | coffee after the morning walk | Open by 8:00 on weekdays: 63–67%, the highest share every weekday, also by 9:00. Espressomania: from 7:00 on weekdays, Wi-Fi, outdoor seating; LAP COFFEE next door from 7:30. Invalidenstr.: both Places allow dogs inside and outside. CODOS: lunch |
| Mitte / Outdoor | a Monday outside | Closed on Monday: 1 of 50; elsewhere 7–16%. Father Carpenter: courtyard and brunch from its description. KAFFEEMITTE: terrace, cakes, panini from its description, to 19:00; 86 m away. Kastanienallee, Sophienstr.: 2 Places each |
| Charlottenburg / Work | a session after lunch | Open to 18:00, 19:00 and 20:00 on a weekday: more often than in Prenzlauer Berg and Neukölln at each hour (19:00: 36%, 9%, 16%). The Visit: Wi-Fi, to 20:00, Friday and Saturday to 22:00. Berliner Kaffeerösterei: Wi-Fi, "Great dessert", Sunday 10:00–19:00 instead of 9:00–20:00; 270 m away. Uhlandstr., Kantstr.: 3 Places each, the most here |
| Charlottenburg / Breakfast | one main street | Kantstr.: 6 Places, the most of any street on a breakfast list (next 5). Einstein Numa: from 7:00 daily, Wi-Fi. House of Greens: reservations, Vegan options, closed Monday and Tuesday. NOC is closed on Sunday. Wilmersdorfer Str.: 4 Places |
| Charlottenburg / Dogs | with children too | Kid-friendly at 25 of 27 (93%, next 88%). Humboldt: dogs inside, high chairs, kids' menu. Reem's: dogs inside and outside, high chairs, closed on Monday. Nehringstr.: 2 Places, 140–600 m from them |
| Charlottenburg / Outdoor | breakfast in the open air | Breakfast at 39 of 42 (93%, next 87%). coffee drink your monkey: its description, 7:30 on most weekdays. Kaffeehaus Mila: all-day menu and leafy patio from its description; 280 m away. Uhlandstr., Wilmersdorfer Str.: 3 Places each, all with breakfast |
| Friedrichshain / Work | dessert as a reward | "Great dessert" at 7 of 19 (37%, next 31%). Café Tasso: the mark, Quiet, used books, closed on Sunday. KLEiNES SONNTAG: the mark, Quiet, Wi-Fi, closed Monday and Tuesday. Libauer Str.: 2 Places |
| Friedrichshain / Breakfast | Wi-Fi isn't "laptop-friendly" | Wi-Fi at 19 of 35 (54%, the highest), laptop-friendly at 16 (46%, the lowest). Gabriel-Max-Str.: all 4 have Wi-Fi. Silo: Wi-Fi without the laptop mark, its description. Neumanns: both marks, reservations, its description. Frankfurter Allee: 3 Places |
| Friedrichshain / Dogs | table service | Marked at 14 of 27 (52%, next 36%). Café Mampa: table service, lunch, to 20:00 daily. Herman Schulz: table service, to 24:00 daily, cash-only, its description; 280 m away. Both: dogs inside and outside. Gabriel-Max-Str.: 3 more with table service |
| Friedrichshain / Outdoor | a weekend afternoon | Open to 17:00 or later on both weekend days: 29 of 31 (94%, next 84%). Libauer Str.: Cafe Jiro and Café µ close at 19:00 at the weekend, at 18:00 on weekdays. Jiro: brunch, lunch, Wi-Fi. µ: its description |
| Neukölln / Work | lunch without packing up | Lunch at 14 of 19 (74%, next 64%). Two Planets: its description, Wi-Fi, from 8:00 on weekdays. Café Katulki: its description, Quiet, Wi-Fi, from 10:00. Friedelstr.: 5 Places, the most of any street on a work list; KulturCafé opens at 12:00 |
| Neukölln / Breakfast | vegan nearly everywhere | Vegan options at 21 of 26 (81%, next 57%); at all 4 on Friedelstr. and all 3 on Pannierstr. Tischendorf: its description, reservations, from 10:00. Café Brick Time: its description, kids' menu, from 9:30 or 10:00 |
| Neukölln / Dogs | a long walk before coffee | Open by 9:30 and by 10:00: the lowest share on every weekday (46–58% by 9:30). Nova: Quiet, 11:00–18:00 daily. Coffee Lab: from 8:00 on weekdays, dogs inside and outside. Friedelstr.: 5 Places, the most here |
| Neukölln / Outdoor | the organic mark | Organic at 13 of 26 (50%, next 39%), at all 3 on Hermannstr. Isla: its description, to 16:00 or 17:00. Sorrel: organic, its description, to 23:00 from Thursday to Sunday |
| Schöneberg / Work | not working alone | "Groups" at 12 of 25 (48%, next 37%). New Yorck Coffee: Groups, Quiet, reservations, Wi-Fi. Bartist: reservations, Wi-Fi, lunch, from 8:00 on weekdays. Leberstr.: on Friday to 20:00 and 22:00 |
| Schöneberg / Breakfast | an accessible entrance | Marked at 17 of 32 (53%, next 47%), at both on Kurfürstenstr.; the restroom at 3. Exclusive Coffee SXB: both marks, to 19:00 or 21:00 daily. Sole Deli: both marks, brunch, kids' menu, to 16:00 or 17:00 |
| Schöneberg / Dogs | reserve a table | Reservations marked at 13 of 28 (46%, next 37%; unknown at 9), at both on Motzstr. Café Kalwil: reservations, dogs inside, "Great dessert", open daily. Café ISKA: reservations, dogs inside, brunch, Vegan options, closed on Monday. Belziger Str.: both allow dogs inside |
| Schöneberg / Outdoor | quiet and outside | Quiet at 12 of 31 (39%, next 23%). Café de Enrico: Quiet, its description, from 7:00 on weekdays. Café Komine: Quiet, its description, Saturday and Sunday 12:00–18:00 only. Goltzstr., Motzstr.: 2 Places each |

**The six popular Collections, reviewed.** Five stay. Schöneberg / Outdoor seating replaces Kreuzberg / Dogs: Kreuzberg was in the row twice while Schöneberg and Neukölln weren't in it at all. Now the six links lead to six different Ortsteile, and all four themes are there. In the row's order:

- Kreuzberg / Breakfast: 43 Places, 58% of them rated 4.8 or higher.
- Mitte / Work: 35 Places, the highest share with Wi-Fi (57%).
- Prenzlauer Berg / Outdoor seating: 52 Places, the longest of all 28 lists.
- Friedrichshain / Dogs: 27 Places, the highest share that allows dogs inside (52%).
- Charlottenburg / Breakfast: 48 Places, the highest share open to 19:00 or later on a Saturday (46%).
- Schöneberg / Outdoor seating: 31 Places, the highest share marked as quiet (39%).

Neukölln is the one left out: its four lists are among the shortest (19 and 26 Places). No search queries were available, so this rests on the Places' data only.

Small decisions:

- The data test already rejected numbers and "best" since batch 1. Now it also rejects fractions in words ("half", "third", "quarter").
- No Articles are attached, for the reason given in 17.
- The comparisons can go stale after a places import, as in 17: reread the texts then.
- "More than one" in Friedrichshain / Work is not a count: Libauer Str. has 2 Places there.

Checked: the full test suite, types, lint, `npm run check:intros` against production, and the built site through the functions with the production API: all 28 pages answer 200 without `noindex` and list as many Places as the API, `/cafes/mitte` is a 404, the sitemap lists the 28. In a browser at 390 px: one Collection, and the popular row with its six links.

Review: it recomputed every claim. Fixed: Friedrichshain / Outdoor blamed early closing for a difference that comes from days off; Neukölln / Work hinted at early closing on Friedelstr. where the catch is a late opening; "several" stood for two Places on Libauer Str.; "more than half" was a number in words; a few clumsy sentences. The thinnest text is Mitte / Breakfast: it rests on addresses and descriptions, not on a comparison of shares.

**2026-12-29, after the separate check.** One text was corrected: Schöneberg / Dogs said that fewer cafes elsewhere take reservations. The data only holds marks: 13 of 28 are marked here (46%), 10 of 27 in Friedrichshain (37%), where nothing is known about 13. Among the Places with a known answer Friedrichshain is ahead, 10 of 14 against 13 of 19. The text now compares the marks and says to ask where one is missing.

**2026-12-29.** Published as `bb629eb`, checked in the same way as batch 1. Phone-sized screen, one computer, median of 5 loads. Before: main LCP 832 ms, CLS 0;place LCP 884 ms, CLS 0. After: main LCP 568 ms, CLS 0;place LCP 684 ms, CLS 0.
