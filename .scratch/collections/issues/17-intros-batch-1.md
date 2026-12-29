# 17: Intros, batch 1: Kreuzberg and Prenzlauer Berg

**What to build:** the first 8 Collections are live, each with a text the owner stands behind.

**Blocked by:** 12, 13, 14, 15, 16; backend 02 (The Work Shortlist without Wi-Fi), deployed to production

**Status:** resolved

**Spec:** [Collections](../spec-2-collections.md), Intros

An agent drafts, the owner corrects and approves every text. Publishing is the moment people first see Collections and all links to them.

A draft uses only what the site's data holds. It must not claim a visit, an atmosphere or a detail that isn't there; mark the places where the owner's own knowledge would help. The 8 texts must differ in substance, not only in names: themes share many Places.

- [x] 8 drafts, 60–100 words, in English, without numbers or the word "best", each saying how the area differs for the theme, which streets to look at, and naming one or two Places with links and reasons
- [x] The owner has edited and approved each one
- [x] The check command of 16 passes
- [ ] The six popular Collections are chosen by the owner; those not yet published stay hidden
- [x] Published on `main` with the owner's consent
- [x] In production: `curl` of all 8, the sitemap has them, the counts on Neighborhood pages match, Favorites and the map work, Rich Results Test passes on one

## Comments

**2026-12-28, the owner's decisions** (they override the spec and this ticket).

- The agent writes, checks and publishes the texts of all 28 Collections; the owner's approval of each one isn't needed. A separate session compares every fact with the public API and looks for repeats, then the command of ticket 16 runs. A Collection with a doubtful text isn't published; the others are.
- The agent chooses the six popular Collections by the Places' data, the number of Places and the variety of themes and areas, and writes the reasons here.
- Pushing to `main` and deploying is allowed within this launch.

**2026-12-29, implemented.** All 8 texts are written and published in the code; none was held back as doubtful. The items about the owner's approval and choice, `main` and production are left to the launch script. The facts come from the public API's data of 2026-12-29, over all 28 Collections. "Share" compares the same theme in the seven Ortsteile.

What each text stands on:

| Collection | Idea | Facts |
|---|---|---|
| Kreuzberg / Work | check for Wi-Fi | Wi-Fi marked at 9 of 26 (35%); Mitte 57%, Schöneberg 52%; denied nowhere, so "we don't know". uppers coworking: Wi-Fi, Quiet, closed on Sunday. Café Cutie Pie: Wi-Fi, Quiet, lunch, open daily. Reichenberger Str.: 2 Places, 0.5 and 0.8 km from it |
| Kreuzberg / Breakfast | Saturday starts late | 27 of 43 open later on Saturday than on Wednesday; open on Saturday by 9:00: 42%, elsewhere 57–71%, and the lowest at 9:30 and 10:00 too. EL SOTO: 7:00 every day, brunch, lunch. La Maison: 8:00 at the weekend, food and terrace from its description. Wiener Str. and Wrangelstr.: 2 Places each, all open daily |
| Kreuzberg / Dogs | can the dog come in | Outdoor seating at 26 of 36 (72%), the lowest share (78–92% elsewhere). C+ Bakery and The Boat Kaffee: dogs allowed inside, about 35 m apart; "Great dessert"; hours. Graefestr. and Schlesische Str.: 2 Places each |
| Kreuzberg / Outdoor | a drink outside | The alcohol Feature at 24 of 39 (62%), the highest share (Neukölln 58%). monu: name, open to 22:00, on Sunday to 20:00, closed Monday and Tuesday. Pavillon am Ufer: its description. Bergmannstr.: 3 Places |
| Prenzlauer Berg / Work | the day ends early | Open to 19:00 or later on a weekday: 3 of 32 on Tuesdays, the lowest share, also when any day counts (16%). Café Eckstern: Quiet, lunch, to 19:00 daily. Coffee Star: to 19:00 daily, free Wi-Fi, cash-only. Greifswalder Str.: 3 Places |
| Prenzlauer Berg / Breakfast | Sunday is safe, midweek isn't | 47 of 49 open on Sunday; closed on Monday 6, Tuesday 3, Wednesday 5, Thursday and Friday none. KÄTHE: closed on Wednesday, its description, Vegan options. The Oneness: open daily, its name. Kollwitzstr. 4, Schönhauser Allee 5 Places |
| Prenzlauer Berg / Dogs | dogs and a seat outside go together | Outdoor seating at 34 of 37 (92%). Dunckerstr.: 3 Places. Schim:Pause: dogs inside and outside, "Great dessert". Kajumi: its description, 7:30 on weekdays, 0.3 km further north. Marienburger Str.: both Places allow dogs inside |
| Prenzlauer Berg / Outdoor | a long list, choose by street | 52 Places, the longest outdoor list (Mitte 50). Schönhauser Allee 5, Kollwitzstr. 4, Raumerstr. 4, Oderberger Str. 3. NOTHAFT: its description, to 20:30 on Friday and Saturday. Town Mouse: its description, laptop-friendly, free Wi-Fi, dogs |

The six popular Collections, in the row's order. Three are from this batch; the other three stay hidden until batch 2 publishes them. Two each for breakfast and dogs, one each for work and outdoor seating, five Ortsteile:

- Kreuzberg / Breakfast: 43 Places, 58% of them rated 4.8 or higher.
- Mitte / Work: 35 Places, the highest share with Wi-Fi (57%).
- Prenzlauer Berg / Outdoor seating: 52 Places, the longest of all 28 lists.
- Kreuzberg / Dogs: 36 Places, second only to Prenzlauer Berg (37), which is in the row already.
- Charlottenburg / Breakfast: 48 Places, the highest share open to 19:00 or later (42%).
- Friedrichshain / Dogs: 27 Places, the highest share that allows dogs inside (52%).

Small decisions:

- The data test also rejects common numbers written as words. "One" is allowed, as it's more often a pronoun. House numbers after a street's name pass.
- No Articles are attached: the three in the Journal are about coffee, not about these areas.
- The comparisons can go stale after a places import. `check:intros` checks only the named Places, so reread the texts then.

Checked: the full test suite, types, lint, `npm run check:intros` against production, and the built site through the functions with the production API: 8 pages answer 200, `mitte/work` 404, the sitemap lists the 8. In a browser at 390 px: one Collection and the popular row with its three published links.

Review: it recomputed every claim. Fixed: Kreuzberg / Outdoor named "wine, beer or cocktails" where the data supports only "alcohol"; the openings of Kreuzberg / Breakfast and Prenzlauer Berg / Outdoor didn't set the area apart; the test let some numbers through.

**2026-12-29, the check after the review.** `npm run check:intros` once ended with code 2: the production API gave no answer in 10 seconds, so the check wasn't finished. Code 2 says nothing about the texts; a problem with a named Place is code 1. The cause of the silence wasn't looked into. Run again four times, it ended with code 0 each time, with all 16 named Places fine. No remark about a text came with that failure, so the texts are unchanged. On code 2, run the command again before touching a text.

**2026-12-29, the same failure again.** The separate review found all 8 texts right; only `check:intros` ended with code 2, and again it passed when run by hand. It gave up after a single request without an answer. Now it asks up to three times (`scripts/_lib/introReport.ts`), and still ends with code 2 when none is answered. The time limit is the same. Why the API is sometimes silent isn't known: that belongs to the backend.

**2026-12-29.** Published as `eaaf423`. Each text was compared with the public API by a separate session, by the owner's decision above instead of the owner's approval. Production was checked with `curl` (every published Collection, the sitemap, the counts on Neighborhood pages) and in a browser at 1440 and 390 px. Phone-sized screen, one computer, median of 5 loads. Before: main не измерено;place LCP 1052 ms, CLS 0. After: main LCP 844 ms, CLS 0;place LCP 880 ms, CLS 0.

**2026-12-29.** Rich Results Test and the sitemap: see Comments of [09](09-release-seo-base.md).
