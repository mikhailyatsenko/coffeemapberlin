import { act, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type Place } from 'shared/stores/places';
import { useListPositionStore } from '../model/listPositionStore';
import { VirtualizedList } from './VirtualizedList';

// The real card needs the router, Apollo and the stores; the list only positions it
vi.mock('features/PlaceCard', () => ({
  PlaceCard: ({ index }: { index: number }) => <div data-place>Place {index}</div>,
}));

const places = Array.from(
  { length: 5 },
  (_, i) => ({ id: String(i), properties: {}, geometry: { coordinates: [0, 0] } }) as unknown as Place,
);

const mobileSize = { width: 375, height: 200 };
const desktopSize = { width: 400, height: 800 };

const advance = (ms: number) => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};

const getScrollContainer = (container: HTMLElement) => container.querySelector<HTMLElement>('.virtualizedList')!;

describe('VirtualizedList swipe hint (mobile)', () => {
  let scrollTo: ReturnType<typeof vi.fn>;
  let reducedMotion: boolean;

  const renderList = (containerSize = mobileSize) => {
    const result = render(
      <VirtualizedList position={null} places={places} placesKey="/" containerSize={containerSize} />,
    );
    advance(0);
    return result;
  };

  beforeEach(() => {
    vi.useFakeTimers();
    sessionStorage.clear();
    useListPositionStore.setState({ position: null });
    reducedMotion = false;
    vi.stubGlobal('innerWidth', 375);
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)' && reducedMotion,
        media: query,
      })),
    );
    // jsdom has no Element.scrollTo
    scrollTo = vi.fn();
    Element.prototype.scrollTo = scrollTo;
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    // @ts-expect-error restore jsdom's missing method
    delete Element.prototype.scrollTo;
  });

  it('starts at the left edge, then scrolls to 80px and back to 0 after a second', () => {
    const { container } = renderList();

    expect(getScrollContainer(container).scrollLeft).toBe(0);
    advance(999);
    expect(scrollTo).not.toHaveBeenCalled();

    advance(1);
    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 80, behavior: 'smooth' });

    advance(400);
    expect(scrollTo).toHaveBeenCalledTimes(2);
    expect(scrollTo).toHaveBeenLastCalledWith({ left: 0, behavior: 'smooth' });

    advance(5000);
    expect(scrollTo).toHaveBeenCalledTimes(2);
    expect(getScrollContainer(container).scrollLeft).toBe(0);
  });

  it('plays the hint once: not on a return, where the strip is as it was left', () => {
    const { container, unmount } = renderList();
    const list = getScrollContainer(container);
    vi.spyOn(list, 'scrollWidth', 'get').mockReturnValue(5000);
    list.scrollLeft = 812;
    fireEvent.scroll(list);
    unmount();

    expect(getScrollContainer(renderList().container).scrollLeft).toBe(812);
    advance(5000);
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('plays no hint when the system asks for reduced motion', () => {
    reducedMotion = true;

    renderList();
    advance(5000);

    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('plays no hint on desktop', () => {
    vi.stubGlobal('innerWidth', 1280);

    renderList(desktopSize);
    advance(5000);

    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('skips the hint when the list was already scrolled', () => {
    const { container } = renderList();
    const list = getScrollContainer(container);

    list.scrollLeft = 150;
    fireEvent.scroll(list);
    advance(5000);

    expect(scrollTo).not.toHaveBeenCalled();
  });

  it.each(['touchStart', 'pointerDown'] as const)('does not pull the list back after a %s during the hint', (event) => {
    const { container } = renderList();
    advance(1000);
    expect(scrollTo).toHaveBeenCalledTimes(1);

    fireEvent[event](getScrollContainer(container));
    advance(5000);

    expect(scrollTo).toHaveBeenCalledTimes(1);
  });

  it('scrolls nothing after unmounting before the hint', () => {
    const { unmount } = renderList();

    advance(500);
    unmount();
    vi.advanceTimersByTime(5000);

    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('scrolls nothing after unmounting during the hint', () => {
    const { unmount } = renderList();

    advance(1000);
    unmount();
    vi.advanceTimersByTime(5000);

    expect(scrollTo).toHaveBeenCalledTimes(1);
  });
});

describe('VirtualizedList position', () => {
  const many = Array.from(
    { length: 40 },
    (_, i) => ({ id: String(i), properties: {}, geometry: { coordinates: [0, 0] } }) as unknown as Place,
  );
  const strip = (items: Place[]) => (
    <VirtualizedList position={null} places={items} placesKey="/" containerSize={mobileSize} />
  );
  const CARD = 406;

  beforeEach(() => {
    vi.stubGlobal('innerWidth', 375);
    vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(100_000);
    useListPositionStore.setState({ position: null });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('keeps the card of a Place, also when another one comes before it', () => {
    const { container, rerender } = render(strip(many.slice(1)));
    const cards = [...container.querySelectorAll('[data-place]')];
    expect(cards.length).toBeGreaterThan(1);

    rerender(strip(many));

    const kept = [...container.querySelectorAll('[data-place]')];
    expect(kept).toContain(cards[0]);
    expect(kept[1]).toBe(cards[0]);
  });

  it('stays on its Place when the rest of the Places arrives before the first ones', () => {
    const { container, unmount } = render(strip(many));
    getScrollContainer(container).scrollLeft = 30 * CARD;
    fireEvent.scroll(getScrollContainer(container));
    unmount();

    const returned = render(strip(many.slice(20)));
    expect(getScrollContainer(returned.container).scrollLeft).toBe(10 * CARD);
    returned.rerender(strip(many));

    expect(getScrollContainer(returned.container).scrollLeft).toBe(30 * CARD);
  });

  describe('when Places close while the list is open', () => {
    const closeAll = (closed: number[]) => {
      const { container, rerender } = render(strip(many));
      getScrollContainer(container).scrollLeft = 30 * CARD + 100;
      fireEvent.scroll(getScrollContainer(container));
      rerender(strip(many.filter((_, i) => !closed.includes(i))));
      return getScrollContainer(container).scrollLeft;
    };

    it('stays on its Place when others above and below close', () => {
      expect(closeAll([3, 35])).toBe(29 * CARD + 100);
    });

    it('leaves the next one that stays where it is when its Place closes too', () => {
      // 32 was two cards after 30; now 29 cards are before it.
      expect(closeAll([3, 30, 31])).toBe(29 * CARD - (2 * CARD - 100));
    });

    it('stays on its Place when one above closes and another of a different height opens', () => {
      vi.stubGlobal('innerWidth', 1280);
      vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockReturnValue(100_000);
      useListPositionStore.setState({ heights: new Map() });
      const column = (items: Place[]) => (
        <VirtualizedList position={null} places={items} placesKey="/" containerSize={desktopSize} />
      );
      const { container, rerender } = render(column(many.slice(0, 30)));
      const list = getScrollContainer(container);
      list.scrollTop = 2000;
      fireEvent.scroll(list);
      const before = list.scrollTop;

      rerender(column([...many.slice(0, 3), many[35], ...many.slice(4, 30)]));

      // jsdom measures a card that was shown as nothing but its gap of 8; one not shown yet counts as 149.
      expect(list.scrollTop).toBe(before + 149 - 8);
    });

    it('goes to the top when every Place closes', () => {
      expect(closeAll(many.map((_, i) => i))).toBe(0);
    });
  });
});
