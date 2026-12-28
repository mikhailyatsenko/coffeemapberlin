# Spec 2: Collections

Status: ready-for-agent
Decisions: [decisions.md](decisions.md). Terms: `CONTEXT.md` (Collection, Ortsteil, Shortlist, Neighborhood). Blocked by: [The SEO base](spec-1-seo-base.md), in production for a week.

## Problem Statement

People search for a kind of Place in a part of town: somewhere to work in Kreuzberg, brunch in Prenzlauer Berg, a cafe that takes dogs. The site knows the answer, but has no page for it. The closest thing is a Shortlist, which shows five Places inside a Neighborhood page and has no address of its own. The rest are behind a map with Filters, which a search engine can't open.

The areas don't match either. The site knows "Friedrichshain-Kreuzberg" and "Pankow", the administrative names. We assume people search for "Kreuzberg" and "Prenzlauer Berg".

## Solution

28 new pages, called Collections: seven Ortsteile times four themes. Each lists every Place in the Ortsteil that suits the theme and has an Average rating of at least 4.0, with a short text written for that page, today's hours, the Features that matter for the theme and a map of just those Places. The list comes from the database and keeps itself up to date.

Collections are reached from search, from Shortlists on Neighborhood pages, from Place pages, from a row on the main page, from the footer and from one another. The top menu doesn't change.

## User Stories

### Reading a Collection

1. As a person searching for "dog friendly cafe Kreuzberg", I want a page about exactly that, so that I get an answer without setting Filters.
2. As a visitor, I want every matching Place, best Average rating first, so that I can choose from the full list.
3. As a visitor, I want to see how many Places there are and what the list is based on, so that I trust it.
4. As a visitor, I want a short text about this theme in this area, so that I learn something the list doesn't tell me.
5. As a visitor, I want each card to show a photo, name, Average rating with its count, address and description, so that I can compare Places.
6. As a visitor, I want today's opening hours on each card, so that I don't pick a Place that is closed today.
7. As a visitor looking for somewhere to work, I want to see which Places have Wi-Fi and which are quiet, so that I can narrow the list by eye.
8. As a visitor, I want nothing said about Wi-Fi when it isn't known, so that I'm not misled.
9. As a visitor, I want to open a map of only these Places on the same page, so that I see which are near me.
10. As a visitor on a slow connection, I want the map to load only when I ask, so that the list opens quickly.
11. As a visitor, I want a tap on a card to open the Place page, so that I can read more.
12. As a visitor, I want the list on the screen at once when I come from search, so that I don't watch grey boxes.
13. As a signed-in User or a Guest, I want my Favorites marked in the list, so that I recognize Places I saved.
14. As a visitor, I want links to other themes in the same Ortsteil, so that I can change what I'm looking for.
15. As a visitor, I want links to the same theme in other Ortsteile, so that I can change where.
16. As a visitor, I want breadcrumbs with the Neighborhood, so that I can go to the wider area.
17. As a visitor, I want related Articles under the list when there are some, so that I can read more.
18. As a keyboard or screen-reader user, I want headings, links and the map button to work without a mouse, so that I can use the page.
19. As a visitor who follows an address with an unknown Ortsteil or theme, I want the Not found page, so that I'm not left on an empty list.

### Getting to a Collection

20. As a visitor on a Neighborhood page, I want links to the full lists under a Shortlist, named by Ortsteil and with their counts, so that I know what I will get.
21. As a visitor on a Neighborhood page, I want "See all N on the map" to stay, so that I can still see the whole Neighborhood.
22. As a visitor in a Neighborhood without Collections, I want no empty line, so that the page looks complete.
23. As a visitor on a Place page, I want "More like this in Kreuzberg" with the themes that Place suits, so that I find alternatives.
24. As a visitor on a Place outside the seven Ortsteile, I want a link to its Neighborhood instead, so that I still have somewhere to go.
25. As a visitor on the main page, I want a row of popular Collections above the list, so that I can start from an idea instead of a map.
26. As a visitor who is using Filters, Search or Favorites, I want that row hidden, so that it doesn't get in the way.
27. As a visitor on any other page, I want the Collections in the footer, so that I can reach them from the bottom.
28. As a reader of an Article, I want links to Collections in the text to work, so that I can go from the story to the list.

### Work without Wi-Fi

29. As a visitor on a Neighborhood page, I want the Work Shortlist to hold every laptop-friendly Place, so that Places aren't missing because Google doesn't mention Wi-Fi.
30. As a visitor, I want the same rule in the Shortlist, the Collection and on the map, so that the numbers add up.

### Search engines

31. As a search engine, I want each Collection's title, description, canonical address, text and Places in the first response, so that I can index it.
32. As a search engine, I want ordinary links to every Collection, so that I can find all of them.
33. As a search engine, I want a Collection that has shrunk too far marked `noindex` and out of the sitemap, so that I don't rank a thin page.

### Running it

34. As the owner, I want to publish Collections in batches, so that each text gets my attention.
35. As the owner, I want no page to exist without a text I approved, so that nothing goes out half done.
36. As the owner, I want a Collection to leave search when it falls under 8 Places and come back by itself, so that I don't have to watch it.
37. As the owner, I want to be told when a Place named in a text has closed or left the list, so that I can correct the text.
38. As the owner, I want new Places to join Collections by themselves, so that an import needs no extra step.
39. As the owner, I want to know where people come to a Collection from and what they do there, so that I can judge the links.
40. As the owner, I want a date and a number that decide whether to continue, so that I don't argue with myself later.

## Implementation Decisions

### Backend (`../coffemap-server`, separate session, deployed first)

**Ortsteil**

- A module holds the boundaries of the seven Ortsteile: Mitte, Charlottenburg, Prenzlauer Berg, Kreuzberg, Friedrichshain, Neukölln, Schöneberg. Given coordinates, it returns the Ortsteil or nothing. Nothing is written to the database.
- Each Ortsteil has an id equal to its slug (`mitte`, `charlottenburg`, `prenzlauer-berg`, `kreuzberg`, `friedrichshain`, `neukoelln`, `schoeneberg`), a name and its Neighborhood.
- Boundaries come from Berlin's official Ortsteile service (`alkis_ortsteile` at gdi.berlin.de). Check its licence before adding the file, and record the source, date and licence next to it. They are areas with possible holes and several parts, and must be handled as such.
- A point on a shared boundary belongs to exactly one Ortsteil, always the same one.

**Themes**

- Four themes, each defined by one Feature: work → `laptopFriendly`, breakfast & brunch → `breakfastBrunch`, dog friendly → `dogsAllowed`, outdoor seating → `outdoorSeating`. The server owns this mapping; the frontend owns the words and the address.

**API** (only additions)

- A query for the summary of all 28 Collections: Ortsteil (id, name, Neighborhood), theme and total. It says nothing about which are published; that is the frontend's rule.
- A query for one Collection by Ortsteil and theme: its Places and total. The Places are all visible ones in the Ortsteil with the theme's Feature and an Average rating of at least 4.0, compared before rounding, as `filteredPlaces` does. Sorted by Average rating, then Rating count, then name. Not cut off. An unknown Ortsteil or theme is a `BAD_USER_INPUT` error.
- The Places of a Collection carry weekly opening hours and Features, which lists don't have today, and the caller's own Favorite and Rating as other lists do.
- The `place` query gains the Place's Ortsteil, null outside the seven.
- The summary, the list and the Shortlists use the existing filtering code rather than a copy, so totals can't disagree. The summary is asked for on most page views, so it must be computed without 28 separate database queries and may be cached for a few minutes.

**Work Shortlist**

- Drops Wi-Fi: its Amenities and Feature ids name only laptop-friendly. "See all N on the map" follows, because the frontend takes the Feature ids from the server. Update the comments and the tests that name both.

### Frontend: which Collections exist

- One small module lists the Ortsteile and themes with their slugs and wording, the published Collections with their Article slugs, and the six popular ones. Adding a Collection means editing it.
- The intros are kept apart and load only with the Collection page, so that other pages don't carry them. A test keeps the two in step: a published Collection has an intro and the reverse.
- One rule, shared by React, the HTML function and the sitemap:

  | State | Page | Robots | Links and sitemap |
  |---|---|---|---|
  | Not published | 404 | – | no |
  | Published, 8 or more Places | 200 | index | yes |
  | Published, under 8 | 200 | `noindex` | no |

- 15 Places is a guideline for opening a new Collection, not code.
- A Collection withdrawn for good gets a 301 to its Neighborhood page in the hosting configuration.

### Frontend: address and wording

- `/cafes/<ortsteil>/<theme>`; `/cafes/<ortsteil>` is a 404. English only.

  | Theme slug | H1 |
  |---|---|
  | `work` | Laptop-friendly cafes in Kreuzberg |
  | `breakfast-brunch` | Breakfast & brunch in Kreuzberg |
  | `dog-friendly` | Dog-friendly cafes in Kreuzberg |
  | `outdoor-seating` | Cafes with outdoor seating in Kreuzberg |

- Title: the H1, then `, Berlin | Berlin Coffee Map`. The count is in the description and on the page, never in the title. The word "best" isn't used.

### Frontend: the Collection page

- Top to bottom:
  1. breadcrumbs: main page → Neighborhood → Collection;
  2. H1 and a line of facts, for example "36 places rated 4.0 or higher, 14 also have Wi-Fi"; the second half is for Work only;
  3. the intro;
  4. the "Show on map" button and the map;
  5. all the Places;
  6. other themes here, this theme elsewhere, the Neighborhood page, "From the Journal".
- A card shows the photo, name as a link, Average rating and count, address, today's hours, description when there is one, and up to three Features useful for the theme: Wi-Fi and Quiet for Work; Outdoor seating for Dog friendly; for the other two, chosen at the prototype. The theme's own Feature isn't repeated on every card.
- Today is the day in Berlin, not in the visitor's time zone. Hours that aren't known are left out, not shown as "Closed".
- The map is loaded on the first press. It shows these Places only, fitted to them, and changes neither the main map nor its Filters. Reuse the existing map feature if it can take its Places from outside without a flag for this page; otherwise compose it from the same map library.
- The card belongs to this page until a second slice needs it. The existing Neighborhood card doesn't get a flag for this.

### Frontend: HTML function and sitemap

- The function of stage 1 learns one more page type: tags, breadcrumbs, `ItemList` (position, name, link), H1, facts, intro, every Place as a link with its address, and the links to other Collections. Today's hours aren't in it.
- It embeds the Collection's data, and React starts from it, so the first paint has the list. The embedded data is anonymous and may be an hour old: React refreshes it in the background, and Favorites and own Ratings come only from that refresh. Until then a card must not claim that a Place isn't a Favorite.
- On moving to a Collection without a reload, React loads the data itself and shows a skeleton.
- Neighborhood and Place pages' crawler HTML gains the same Collection links people see.
- The sitemap gains published Collections with 8 or more Places.

### Frontend: links

- All take the counts from the summary query and hide Collections by the rule above. While it loads or if it fails, the links are left out and the page works as before.
- **Neighborhood page:** under each Shortlist, below "See all N on the map": "Full lists: Kreuzberg (43) · Friedrichshain (35)".
- **Place page:** "More like this in Kreuzberg" under Features, with the themes whose Feature the Place has, at most four. It shows for Places under 4.0 too. With no Collection to offer, it is a link to the Neighborhood.
- **Main page:** "Popular" and six links in one row above the list, scrolling sideways, hidden while Filters, Search or Favorites are on. The six are chosen by hand from published Collections. It is mocked up on a phone and approved by the owner before it is built.
- **Footer:** the seven Ortsteile with their themes. The footer isn't on the main page.
- **Journal:** nothing to build in Articles, ordinary links work. A Collection that names Article slugs shows them as "From the Journal"; a slug that no longer exists is skipped.
- All are real links with an address.

### Intros

- 60–100 words each, in English: how the area differs for this theme, which streets to look at, one or two Places and why. No numbers, which go stale.
- Claude drafts them from the site's data. The owner corrects and approves each one, and adds what only a person who has been there can know. A draft must not claim a visit or a fact the data doesn't hold.
- A Place is named with a link to its page, so the text carries its id.
- A command, run by hand before each batch and after each import, reads the live API and reports named Places that are closed, gone or no longer in that Collection. It isn't part of the test suite, which doesn't depend on live data.
- Batches: Kreuzberg and Prenzlauer Berg (8 pages), then the other 20.

### Analytics

- Events: Collection viewed (Ortsteil, theme, count, source), Place opened, map opened, another Collection opened. The source is one of Neighborhood page, Place page, main page, footer, another Collection, Article, or none for a direct arrival.
- They follow the existing tracking helper and the pattern of the Neighborhood page's events.

### Measuring

- In Search Console, against the 28-day export from stage 1. The eight weeks count from the last batch.

  | Measure | Success | Investigate |
  |---|---|---|
  | Google clicks on `/cafes/…` a day, average of the last two weeks | 5 or more | under 1 |
  | Collections indexed, of 28 | 22 or more | under 14 |
  | Clicks on Place and Neighborhood pages | down by no more than 20% | down by more |

- After three weeks, a technical check only: indexing and errors.
- At eight weeks:
  - 5 or more: add themes or Ortsteile, starting where impressions are highest.
  - 1 to 5: many impressions and few clicks, rewrite titles and descriptions; few impressions, improve texts and links.
  - Under 1, or fewer than 14 indexed: no new pages until the cause is known.
- German pages are reconsidered then, from the share of German queries.

## Testing Decisions

A good test opens an address or runs a query and checks what a person or a search engine gets. The seams are those of stage 1; none is new.

1. **Backend resolver tests against a throwaway mongod** (prior art: the `neighborhoodShortlists` tests):
   - points well inside, just inside and just outside a boundary, and on a shared one;
   - closed Places and those under 4.0 are left out, and so is a Place at 3.96, although it shows as 4.0;
   - the total equals the length of the list and the number in the summary;
   - hours, Features and own Favorite are filled;
   - the Work Shortlist total equals `filteredPlaces` with its Feature ids;
   - in a Neighborhood fully covered by its Ortsteile, their totals add up to the Shortlist's.
2. **The HTML function's handler:** a Collection's tags; every Place and the intro in the HTML; 404 for an unpublished Collection, an unknown theme and an Ortsteil alone; `noindex` at 7 Places and not at 8; embedded data that holds `</script>` is safe; an API failure gives the plain `index.html`.
3. **The sitemap's handler:** published with 8 is in; with 7, or unpublished, is out.
4. **Pages rendered with a mocked Apollo provider** (prior art: the `NeighborhoodPage`, `DetailedPlace` and `MainPage` tests):
   - the Collection page from embedded data and without it; Favorites appear after the refresh; no "no Wi-Fi" anywhere; the map isn't loaded before the button is pressed; hours follow the day in Berlin;
   - Neighborhood page links with counts, none under 8, none where there is no Collection, and the page without them when the summary fails;
   - Place page links by theme, for a Place under 4.0, and the Neighborhood link outside the seven;
   - main page row hidden with Filters, Search and Favorites.
5. **Data check:** published Collections and intros match; intros are 60–100 words; Ortsteil and theme slugs are unique.

After each deploy, by hand: `curl` a Collection, the Rich Results Test, the counts on a Neighborhood page against its Collections, a phone-sized browser for the page, its map and the main page row.

## Out of Scope

- Writing Articles; new kinds of Places such as restaurants.
- German pages; pages for an Ortsteil without a theme; Ortsteile in Filters or on the main map.
- Collections outside the seven Ortsteile and four themes.
- Rating from a Collection's card; sorting or filtering inside a Collection.
- Quotes from Reviews as a reason to pick a Place.
- A top menu entry.

## Further Notes

- Counts on 2026-12-28 run from 19 (Work in Friedrichshain and in Neukölln) to 52 (Outdoor seating in Prenzlauer Berg), so no Collection is near the limit of 8.
- Mitte is both a Neighborhood (138 Places) and an Ortsteil (77). On the Mitte Neighborhood page the Shortlist total and the Collection count differ by design; the link names its count so nobody expects the larger one.
- Themes overlap: in the Neighborhood of Mitte, the breakfast and outdoor lists share 70% of their Places. The intros and the Features on the cards are what sets such pages apart, so they are not optional.
- The demand for Ortsteil names is an assumption; the site's Search Console queries weren't available. If the owner supplies them before this stage starts, check the wording of the H1s and the six popular links against them.
