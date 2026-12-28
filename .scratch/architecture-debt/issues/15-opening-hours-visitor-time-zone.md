# 15: The Place page's "today" follows the visitor's time zone

Status: needs-triage

**Rule:** Duplicated Code (smell baseline in the code-review skill).

**Where:** `src/entities/OpeningHours/ui/OpeningHours.tsx` finds today by the browser's clock, `src/pages/CollectionPage/components/CollectionPlaceCard/lib/getTodayHoursText.ts` by the day in Berlin. For someone in another time zone the two can show different days for one Place.

**Why past the blast radius:** collections ticket 11 doesn't touch the Place page. The fix is a shared "day in Berlin" helper in `shared/lib/openingHours`, used by both.
