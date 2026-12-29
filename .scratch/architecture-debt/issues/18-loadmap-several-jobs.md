# 18: LoadMap does several jobs

Status: resolved

**Rule:** Component doing several jobs (`docs/agents/architecture.md`, SOLID heuristics).

**Where:** `src/features/LoadMap/ui/LoadMap.tsx`: flies to a Place, handles clicks on clusters and markers, picks the Place for the card, keeps the map's view and holds the markup.

**Why not in map-and-list ticket 03:** it only added the kept view. Tickets 04 and 06 of `.scratch/map-and-list/` rewrite the flight and the card, so a hook in `model/` is best made with them.

**Update (map-and-list ticket 04):** the camera (the flight to a Place, the fit to a set, the kept view) is now in `model/useMapCamera.ts`. Clicks and the choice of the Place for the card remain in `ui/`; ticket 06 changes them.

**Resolved (map-and-list ticket 06):** clicks are in `model/useMapClicks.ts`, the open card and the move that brings it into sight in `model/useOpenCard.ts`; `ui/` keeps the markup.
