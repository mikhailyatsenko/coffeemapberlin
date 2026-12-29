import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { NavigationType, useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { RoutePaths } from 'shared/constants';
import {
  type Filters,
  getMapPath,
  type MapSelection,
  NO_FILTERS,
  parseMapParams,
  withMapParams,
} from 'shared/lib/mapAddress';
import { openMap, setMapPath } from 'shared/stores/lastMap';
import { setShowFavorites } from 'shared/stores/places';

const SEARCH_DEBOUNCE_MS = 300;

/** Marks the entries the main page writes itself, to tell them from links that open it. */
const OWN_ENTRY = { isMapWrite: true };

interface PendingWrite {
  timeout: ReturnType<typeof setTimeout>;
  write: () => void;
}

/**
 * The applied Filters and Search, which live in the address. Filters get a history entry of their own. Search is
 * typed into the state at once and into the present entry when typing stops, or before anything is clicked: a click
 * may lead away from the page, and the entry has to hold the text by then.
 */
export const useMapAddress = () => {
  const { search, key, state } = useLocation();
  const navigationType = useNavigationType();
  const navigate = useNavigate();
  const params = useMemo(() => new URLSearchParams(search), [search]);
  const applied = useMemo(() => parseMapParams(params), [params]);
  const [searchQuery, setSearchQuery] = useState(applied.searchQuery);
  const pendingRef = useRef<PendingWrite | null>(null);
  const isArrivalRef = useRef(true);
  /** What the address holds, a write that the page hasn't rendered yet included. */
  const writtenRef = useRef(applied);

  const cancelPending = useCallback(() => {
    clearTimeout(pendingRef.current?.timeout);
    pendingRef.current = null;
  }, []);

  const flushPending = useCallback(() => {
    const pending = pendingRef.current;
    cancelPending();
    pending?.write();
  }, [cancelPending]);

  const isPop = navigationType === NavigationType.Pop;
  const isOwnEntry = !isPop && Boolean(state?.isMapWrite);
  const isReturnLink = Boolean(state?.isMapReturn);

  // Before the browser paints, so that the text and the Places of the last address don't show.
  useLayoutEffect(() => {
    const isReturn = isArrivalRef.current && (isPop || isReturnLink);
    isArrivalRef.current = false;
    if (isOwnEntry) return;
    cancelPending();
    setSearchQuery(applied.searchQuery);
    // An address shows exactly its Places; only Back or "Back to map" from another page returns to the map as it
    // was left. One Place is never shown as Favorites.
    if (!isReturn || applied.placeId) setShowFavorites(false);
  }, [key, isOwnEntry, isPop, isReturnLink, applied.searchQuery, applied.placeId, cancelPending]);

  useLayoutEffect(() => {
    writtenRef.current = applied;
  }, [applied]);

  useLayoutEffect(() => cancelPending, [cancelPending]);

  useEffect(() => {
    // On the way down, before the click's own handler navigates.
    document.addEventListener('click', flushPending, true);
    return () => {
      document.removeEventListener('click', flushPending, true);
    };
  }, [flushPending]);

  const write = (selection: MapSelection, { replace }: { replace: boolean }) => {
    // The address may hold the same selection in another order.
    if (getMapPath(selection) === getMapPath(writtenRef.current)) return;
    writtenRef.current = selection;
    // Not only once the page renders at the new address: the click that wrote Search may lead away before that.
    if (!applied.placeId) setMapPath(getMapPath(selection));
    // The view of one Place has left the last map as it was, so Search starts a new one; so does the page as it renders.
    else if (selection.searchQuery) openMap(getMapPath(selection));
    const next = withMapParams(params, selection).toString();
    navigate({ pathname: RoutePaths.main, search: next }, { replace, state: OWN_ENTRY });
  };

  const changeSearch = (query: string) => {
    cancelPending();
    setSearchQuery(query);
    const writeSearch = () => {
      // Something to look for ends the view of one Place.
      const placeId = query.trim() ? null : applied.placeId;
      write({ ...applied, searchQuery: query, placeId }, { replace: true });
    };
    if (!query) {
      writeSearch();
      return;
    }
    pendingRef.current = { timeout: setTimeout(flushPending, SEARCH_DEBOUNCE_MS), write: writeSearch };
  };

  const apply = (filters: Filters, query: string) => {
    flushPending();
    setSearchQuery(query);
    write({ ...filters, searchQuery: query, placeId: null }, { replace: false });
  };

  const applyFilters = (filters: Filters) => {
    apply(filters, searchQuery);
  };

  return {
    /** As the address has them: a Place, a Neighborhood or a Feature among them may not exist. */
    addressFilters: applied,
    searchQuery,
    changeSearch,
    applyFilters,
    /** Filters instead of what is typed, which stays in the entry before. */
    applyInsteadOfSearch: (filters: Filters) => {
      apply(filters, '');
    },
    resetFilters: () => {
      applyFilters(NO_FILTERS);
    },
  };
};
