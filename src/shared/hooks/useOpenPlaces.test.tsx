import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WEEK_DAYS } from 'shared/lib/openingHours';
import { useOpenPlaces } from './useOpenPlaces';

const place = (id: string, hours?: string) => ({
  id,
  properties: { openingHours: hours ? WEEK_DAYS.map((day) => ({ day, hours })) : [] },
});
const PLACES = [
  place('day', '8 AM to 7 PM'),
  place('unknown'),
  place('unreadable', 'By appointment'),
  place('evening', '7 PM to 11 PM'),
  place('long', '8 AM to 10 PM'),
];

const advance = (ms: number) => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};

describe('useOpenPlaces', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2027-01-04T18:57:30+01:00'));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const renderOpen = (isOn = true) => {
    const onRender = vi.fn();
    const { result } = renderHook(() => {
      onRender();
      return useOpenPlaces(PLACES, isOn);
    });
    return { onRender, get: () => result.current, ids: () => result.current.map(({ id }) => id) };
  };

  it('gives the open ones in their order, without those whose hours are not known', () => {
    expect(renderOpen().ids()).toEqual(['day', 'long']);
  });

  it('follows the clock, and renders nothing when a minute brings the same ones', () => {
    const open = renderOpen();
    const before = open.get();

    advance(2 * 60_000);
    expect(open.onRender).toHaveBeenCalledTimes(1);
    expect(open.get()).toBe(before);

    advance(30_000);
    expect(open.ids()).toEqual(['evening', 'long']);
    expect(open.onRender).toHaveBeenCalledTimes(2);
  });

  it('gives none unless asked', () => {
    expect(renderOpen(false).ids()).toEqual([]);
  });
});
