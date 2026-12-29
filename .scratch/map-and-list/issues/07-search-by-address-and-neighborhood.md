# 07: Search finds Places by street, postcode and Neighborhood

**What to build:** Search looks at a Place's name, address and Neighborhood, and suggests a matching Neighborhood or Collection.

**Blocked by:** 02 (Search in the address), 05 (the row of chips)

**Status:** resolved

## Why

Finding 13: "Kreuzberg" finds 1 Place of 633; streets and postcodes aren't searched (`src/features/SearchPlaces/lib/filterPlacesByName.ts`). An earlier audit called Search fine; the owner has since decided otherwise. `address` and `neighborhood` are already in `GetPlaces`. The Ortsteil is not (null in lists) and the backend isn't changed here.

## Decisions
- Every word of the query must be found in the name, the address or the Neighborhood; the words may be in different fields. The present normalization stays (case, diacritics, ß); also "strasse", "straße" and "str." match each other, and "ue/oe/ae" match "ü/ö/ä" (Neukoelln).
- Matches in the name come first, then the rest; within each the present order stays.
- "Kreuzberg" finds the Places of Friedrichshain-Kreuzberg through the Neighborhood: say in the hint which Neighborhood it is, don't pretend it is the Ortsteil.
- Suggestions appear while typing (from 2 letters), at most three, above the results and without covering them: "Neighborhood: Mitte" applies that Filter and clears Search; "Laptop-friendly cafes in Kreuzberg" links to a published Collection with its page (data in `src/shared/constants/collections.ts` and `shared/lib/collections`; use `getLinkedCollections` with `CollectionTotals`, asked at the first typed letters if it isn't cached; without it no Collection is suggested). They can be reached by keyboard.
- The placeholder and label say what can be searched, and the placeholder isn't cut off at 390.
- Update the definition of Search in `CONTEXT.md`: it now matches name, address and Neighborhood.
- Typing stays smooth with 633 Places: prepare the searchable text once, not on each letter.
- Search gets a new function. `filterPlacesByName` keeps matching names only for `useSimilarPlaces` (Suggest a Place), whose query has no address and whose behaviour doesn't change; share the normalization through `shared/lib` (see `.scratch/architecture-debt/issues/06-*`).
- Suggestions lie in the row under or beside Search; with applied Filters they replace the chips while typing.

## Acceptance criteria

- [x] "Kreuzberg", "Neukoelln", "Oranienstr", "10999" and "rost" (Röststätte) find what they should; the name still works as before
- [x] A Neighborhood and a Collection are suggested and lead where they say
- [x] No match: the message no longer speaks of names only, "Suggest it" stays
- [x] The strip and the list are not covered at 390 with the keyboard open (`useKeyboardInset`)
- [x] Tests cover the matching, the order and the suggestions

## Comments

2026-12-29, implementation:

- The matching is `pages/MainPage/lib/searchPlaces.ts`, the suggestions `lib/getSuggestions.ts` beside it. Both take the spellings from `shared/lib/searchText`. The text of a Place is prepared once and kept for as long as the Place object lives.
- `filterPlacesByName` moved to `SimilarPlaces` of Suggest a Place, its only user; it matches as before. This settles `architecture-debt/issues/06-*`.
- "str." is a whole "strasse"; "str" without the dot is just its beginning, so "strud" still finds "Strudel". An address stored as "Kantstr 12", without the dot, would be found only by "Kantstr"; there is none today.
- A Place counts as a match in the name only when every word is in the name.
- "Prenzlauer Berg" is an Ortsteil, not a Neighborhood, so it finds only the Places with those words in the name or address, and suggests its Collections. More needs the Ortsteil in the lists, a change of the backend.
- A suggestion is found where a word begins, not in its middle. "Cafe" or "in" alone suggest no Collection: they are in most headings. The names of Neighborhoods come from the loaded Places, without a request.
- A suggested Neighborhood takes the place of the chosen ones; rating and Features stay. It adds a history entry, so Back returns to the text. It turns Favorites off, and isn't suggested when it is the only one applied already.
- Suggestions show from the focus in Search until the person turns to something outside it: a phone takes the focus away as its keyboard closes, and they must not go with it. An address that is only opened shows none and asks for nothing more. Their number is announced.
- A visit from a suggested Collection counts as one from the main page (`source: 'main'`).
- The placeholder is "Name, address, neighborhood": 220 of the 232 pixels there are at 390. On narrower phones its end is cut. The label is a whole sentence.
- "Suggestion" here isn't a Place suggestion. `CONTEXT.md` has no term for it yet.
- Checked in the browser on the build with the local API at 390, 768 and 1440: the queries of the ticket, the suggestions by keyboard with Filters on, no layout shift while typing, and at 390 the strip and the message above a keyboard of 336 pixels (its height set by hand, not a real phone). A letter takes 5-30 ms to the next frame with 633 Places. The local data has no Place on Oranienstrasse, so "Oranienstr" finds none there; tests cover it. In the build the map stays in its own lazy chunk.
- Code review: Back brought the suggestions back in place of the applied Filters, commas alone suggested Neighborhoods, and in Favorites the applied Neighborhood wasn't suggested. All three are fixed and tested. The handling of the buttons over the map moved from `MainPage.tsx` to `model/useFilterActions.ts`.
