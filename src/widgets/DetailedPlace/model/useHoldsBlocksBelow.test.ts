import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { clearGuestIdentity, writeGuestIdentity } from 'shared/lib/guest';
import { setUser } from 'shared/stores/auth';
import { useHoldsBlocksBelow } from './useHoldsBlocksBelow';

const WAITING = { placeId: 'a', hasPlace: true, showsRateBlock: false };

describe('useHoldsBlocksBelow', () => {
  afterEach(() => {
    clearGuestIdentity();
    act(() => {
      setUser(null);
    });
  });

  it('holds nothing for a person who can’t have a Rating', () => {
    const { result } = renderHook(useHoldsBlocksBelow, { initialProps: WAITING });

    expect(result.current).toBe(false);
  });

  it('holds the blocks until the rate block shows for a person who may have one', () => {
    writeGuestIdentity({ guestId: 'guest-1', guestSecret: 'secret-1' });
    const { result, rerender } = renderHook(useHoldsBlocksBelow, { initialProps: WAITING });
    expect(result.current).toBe(true);

    rerender({ ...WAITING, showsRateBlock: true });
    expect(result.current).toBe(false);
  });

  it('never takes back blocks that are seen, but decides anew for another Place', () => {
    const { result, rerender } = renderHook(useHoldsBlocksBelow, { initialProps: WAITING });

    act(() => {
      setUser({
        id: 'user-1',
        displayName: 'Ada',
        email: 'ada@example.com',
        isGoogleUserUserWithoutPassword: false,
      });
    });
    expect(result.current).toBe(false);

    rerender({ ...WAITING, placeId: 'b' });
    expect(result.current).toBe(true);
  });
});
