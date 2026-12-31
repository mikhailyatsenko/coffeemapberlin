# 02: Cards and the Place page say whether a Place is open now

**What to build:** "Open now · until 7 PM" or "Closed · opens 9 AM" on every card and on the Place page.

**Blocked by:** 01 (One order of Places)

**Status:** ready-for-agent

## Why

**9.** Nobody can see what is open now. Cards of the main page, of a Neighborhood and on the map say nothing about hours; the Place page says "Today open: 8:30 AM to 7 PM" (`src/entities/OpeningHours/ui/OpeningHours.tsx`) and takes the day from the visitor's own time zone (`.scratch/architecture-debt/issues/15-opening-hours-visitor-time-zone.md`). A Collection's card says "Today 8 AM to 6 PM" (`CollectionPlaceCard/lib/getTodayHoursText.ts`). The API now fills `openingHours` in `places`, `filteredPlaces` and `neighborhoodShortlists`; `collection` and `place` had it already.

## Decisions

- One pure function in `src/shared/lib/openingHours`, on top of `parseHours`: hours and a moment in, the status out. Berlin time always, whatever the visitor's zone.
- It handles: several periods in a day (between them the Place is closed and opens again today), a period past midnight (at 1 AM the period of yesterday counts), "Open 24 hours", a day off, the last minute (at closing time it is closed), both changes of the clock. Hours that are missing or that `parseHours` isn't certain about give no status: nothing is shown, never "Closed". `parseHours` returns 00:00–23:59 for "Open 24 hours", and structured data relies on that, so don't change it: recognise the text itself and treat the day as open until midnight. Periods that touch at midnight are one: a Place open round the clock today and tomorrow never closes. If today's hours, or yesterday's when they could still run, are missing or unreadable, there is no status. When looking for the next opening, stop at an unknown day and say just "Closed".
- Texts: "Open now · until 7 PM", "Open 24 hours", "Closed · opens 2 PM" (later today), "Closed · opens tomorrow 9 AM", "Closed · opens Mon 9 AM". Within 60 minutes of closing: "Closes soon · 7 PM". Times as Google writes them ("7 PM", "8:30 AM").
- Open, closing soon and closed differ by words and by colour; the contrast is at least 4.5. Colours come from tokens.
- One small component for all cards: main page list and strip, the card on the map, a Neighborhood's cards and rows, a Collection's card (instead of "Today …"), so they can't differ. It lives in `shared/ui/OpenStatus`. The shared timer is a module in `shared/hooks` read with `useSyncExternalStore`, not a Zustand store: ESLint forbids `shared/stores` in `shared/ui` and in entities. The hook's snapshot is the status text, so a tick with the same text renders nothing. On the Place page it replaces "Today open: …"; today's hours stay beside it in full, with the button for the week. The list of the week marks today by Berlin's day. Resolve debt note 15.
- The status follows the clock: at most a minute late, through one shared timer, not one per card; also when a tab comes back from the background. A tick must not re-render cards whose status is the same, and doesn't move the map or the list.
- In `VirtualizedList` move the item renderer out of the component, pass the Places through `itemData` and set `itemKey` to the Place's id: an inline renderer is a new component type on every render, so react-window remounts every visible card.
- At ≤767 the strip stays 150px high. The status stands at the left of the card's footer, where the address is hidden, on at most two lines within the height of the buttons. Tickets 04 and 06 use other places: the distance goes on the line of the Neighborhood's badge, the Amenity icons over the bottom of the photo. In the vertical list the status is a line of its own; update `DEFAULT_CARD_SIZE` in `useListPosition.ts`. Add the line to `NeighborhoodPlaceCardSkeleton`.
- The queries `GetPlaces`, `FilteredPlaces`, `NeighborhoodShortlists` ask for `openingHours`. Hours come together with the Place, so nothing jumps when they load. The height of the status line is the same for every state; a Place without hours may lack the line.
- A Place closed for good or for now shows no hours, as today.
- The HTML function (`api/`) doesn't get the status: its answers are cached for an hour. Its weekly hours stay.
- Hours are the regular ones; holidays aren't known. Say nothing about it on cards; in the week's list one line: "Hours may differ on public holidays".

## Acceptance criteria

- [ ] The status is right for: open, closing soon, a break, before opening, after closing, a day off, past midnight, round the clock, unknown; tests cover each, with a visitor in another time zone, and the days the clock changes
- [ ] All five kinds of cards and the Place page show it at 390, 768 and 1440; long names, badges and buttons aren't pushed out
- [ ] The strip on the phone and the vertical list keep their scroll position and measured heights
- [ ] A minute's tick with the same statuses renders no card
- [ ] The first load of the main page asks no more requests than before
