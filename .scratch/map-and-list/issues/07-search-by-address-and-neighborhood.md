# 07: Search finds Places by street, postcode and Neighborhood

**What to build:** Search looks at a Place's name, address and Neighborhood, and suggests a matching Neighborhood or Collection.

**Blocked by:** 02 (Search in the address), 05 (the row of chips)

**Status:** ready-for-agent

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

- [ ] "Kreuzberg", "Neukoelln", "Oranienstr", "10999" and "rost" (Röststätte) find what they should; the name still works as before
- [ ] A Neighborhood and a Collection are suggested and lead where they say
- [ ] No match: the message no longer speaks of names only, "Suggest it" stays
- [ ] The strip and the list are not covered at 390 with the keyboard open (`useKeyboardInset`)
- [ ] Tests cover the matching, the order and the suggestions
