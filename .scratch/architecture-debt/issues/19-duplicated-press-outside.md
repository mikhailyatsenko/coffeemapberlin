# 19: Closing by a press outside is written four times

Status: needs-triage

- **Rule:** `docs/agents/architecture.md`, review baseline: Duplicated Code (a judgement call). App-wide hooks belong in `shared/hooks/`.
- **Files:** `src/features/AuthIndicator/ui/AuthIndicator.tsx`, `src/features/NeighborhoodDropdown/hooks/useNeighborhoodPanel.ts`, `src/pages/MainPage/model/useActiveSearch.ts` and `src/widgets/DetailedPlace/components/Directions/model/useMenu.ts` each listen on `document` and close what is open when the press isn't inside it. Only the last one also closes with Escape and gives the focus back.
- **Why it wasn't fixed in place:** a shared hook means editing three slices that ticket 05 of `.scratch/place-and-reviews/` doesn't touch.
