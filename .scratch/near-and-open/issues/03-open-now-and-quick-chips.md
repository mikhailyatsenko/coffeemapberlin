# 03: An "Open now" Filter and quick chips under Search

**What to build:** a row of quick chips under Search: Open now, Laptop-friendly, Outdoor seating, Dog-friendly. One press turns a Filter on, another turns it off.

**Blocked by:** 02 (Open status)

**Status:** resolved

## Why

**9, 44.** There is no way to find what is open now, and the common wishes take four steps through the panel. Filters live in the address (`src/shared/lib/mapAddress`, `pages/MainPage/model/useMapAddress.ts`); the row of applied Filters is `pages/MainPage/components/AppliedFilters`, the Collections are in `PopularRow`; both are built on `components/ChipRow`. "Near me" is ticket 04 and joins the same chips: leave it room, don't build it.

## Decisions

Work in two steps, each with its tests and its own commit: first the Open now Filter (address, narrowing, counts, panel, applied value), then the row of quick chips.

**Open now**
- A Filter like the others, in the address as `open=now`; anything else in `open` is ignored. It is in `Filters`, in the applied values ("Open now ×", name "open now"), in the badge on the funnel, in "Clear all", in the panel as a switch above Rating, and in `hasFilters`.
- It is worked out in the browser with the function of ticket 02, from the hours the Places carry. The server isn't told: with Open now alone no request for filtered Places is made, all Places are narrowed; with others, their result is narrowed. It waits for every Place, as Search does.
- Places without known hours are left out.
- Time passes: when a Place closes or opens while the page is open, the list and the number follow. That is the same set (`placesKey` has `open=now`, not the time): neither the map nor the scroll moves. If the minute brings the same Places, return the same array, so that neither the list nor the map renders.
- Numbers must be right with it: the panel's "N places" (`features/FilterPanel/api/useResultCount.ts`) and what a removal would bring in an empty result (`useRemovals.ts`) both use the server's total today. With Open now on, use a second query that asks for the ids of the filtered Places (`no-cache`, like the count) and count those that are open by the hours in the places store, once every Place has loaded. If Open now is the only value left, count the store without a request. In `useFilteredPlaces` the request depends on the Filters the server knows, not on `hasFilters`. Mind the note about the shared cache in those files.
- At night few or none are open. The message for an empty result then works as for other Filters and offers to remove Open now.

**Quick chips**
- Fixed order: Open now, (Near me), Laptop-friendly, Outdoor seating, Dog-friendly. The last three are the Features `laptopFriendly`, `outdoorSeating`, `dogsAllowed`; their ids exist in `FeatureGroups`, but the chips' names are ours and don't wait for that query. An applied Feature with a quick chip has the same name in the row, the panel keeps its own.
- A chip is a toggle (`aria-pressed`), with an icon like the Popular row's; pressed, it is filled and has a cross. Toggling is one history entry, like Apply.
- One row, never two. It is one `ChipRow` that stays mounted in both states, always a `section`, with the quick chips keyed the same; the Collections are a `nav` inside it. Extend `ChipRow` so that a title can stand in the middle. Turning a quick chip off, even the last applied value, leaves the focus on it; only "Clear all" and a removed value without a neighbour send the focus to the Filters button. Nothing applied: the quick chips, then the Collections of today's Popular row, set apart by their "Popular" title; the links and their order stay as they are. Something applied: the number of Places, the applied values that have no quick chip (each with a cross), the quick chips, "Clear all"; no Collections.
- A pressed quick chip isn't repeated among the applied values. A chip keeps the keyboard's focus when pressed, and stays under the finger or pointer as far as the row allows: the row's scroll makes up for what is added before it.
- When an address opens with a pressed chip that is out of sight, the row is scrolled to show it.
- The quick chips show at once, before Places and counts load, in a place whose height is already kept: no shift. The row is hidden where it is now: suggestions of Search, one Place, Favorites. With Search typed and no suggestions the quick chips show.
- The heading "Popular" stays a heading for screen readers.

## Acceptance criteria

- [x] One press on a chip filters the list and the map, a second returns everything; Back, a reload and a shared link keep it
- [x] Open now works alone, with other Filters, with Search and with an empty result; the counts in the row, the panel and the message agree with the list
- [x] The minute's change of the list moves neither the map nor the scroll
- [x] The row at 390, 768 and 1440: nothing applied, one quick chip, several, a quick chip with a Neighborhood; no layout shift
- [x] Keyboard and screen reader: state, number of Places, focus
- [x] `CONTEXT.md`: Filters include being open now
- [x] Tests cover the address, the narrowing, the counts and the row

## Comments

- Open now alone shows the open ones of the first batch at once; the number, the message and the map wait for every Place, as with Search.
- `shared/hooks/useOpenPlaces` gives the open ones of any Places. Its snapshot is their ids, worked out once a minute, so a minute without a change renders nothing at all.
- When the minute closes the Place at the top of the scrolled list, the list keeps the next one that stays where it was on the screen (`toOffsetWithoutAnchor`). Before, a closed Place gave its number to another one and the list jumped by as many cards as closed above. The same now holds for a Favorite taken away.
- Favorites aren't narrowed by Open now, as by no Filter.
- Our names of the three Features are used in the row, in the message for an empty result and in what the screen reader hears, so that they agree. The list of Features isn't asked for when only these are applied.
- "A removed value without a neighbour" means without another value that has a cross of its own: a quick chip isn't a neighbour.
- The row is the region "Filters". With Search typed the Collections stay hidden, as they were.
- The row goes to its start when the last value is cleared; a chip with the keyboard's focus stays in sight even if a pressed one is then out of it.
- Where the row doesn't scroll (1440 with little applied) a pressed chip moves by the width of the number: there is nothing to make up with.
- The pressed chip is `--accent-primary-active`: white on `--accent-primary` has too little contrast.
- The panel's hint under "No places match these filters" names Open now while it is on.
- Checked in the browser at 390, 768 and 1440 with the clock at 11:00, 12:00, 17:00, 18:00 and 4:00 and with the real time at night. No layout shift beyond the map's buttons, which were there before. The start code is 2.5 KB larger gzipped.
- After the review: the list also keeps its place when one Place above closes and another of a different height opens in the same minute, and a name that loads late doesn't scroll the row back once the person has scrolled it. Left as it is: both counts of the panel choose between the server's number and the open ones in the same way, but one asks through hooks and the other through the client.
