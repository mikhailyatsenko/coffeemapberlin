import { act, render, screen } from '@testing-library/react';
import { Profiler } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OpenStatus } from './OpenStatus';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const everyDay = (hours: string) => DAYS.map((day) => ({ day, hours }));

const advance = (ms: number) => {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
};

describe('OpenStatus', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2027-01-04T18:58:30+01:00'));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('says whether a Place is open and until when', () => {
    render(<OpenStatus openingHours={everyDay('8 AM to 10 PM')} />);

    expect(screen.getByText('Open now · until 10 PM')).toBeInTheDocument();
  });

  it('shows nothing for a Place whose hours are not known', () => {
    const { container } = render(
      <>
        <OpenStatus openingHours={null} />
        <OpenStatus openingHours={[]} />
        <OpenStatus openingHours={everyDay('By appointment')} />
      </>,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('follows the clock at the turn of the minute, rendering only what changed', () => {
    const renders = { early: 0, late: 0 };
    render(
      <>
        <Profiler id="early" onRender={() => (renders.early += 1)}>
          <OpenStatus openingHours={everyDay('8 AM to 7 PM')} />
        </Profiler>
        <Profiler id="late" onRender={() => (renders.late += 1)}>
          <OpenStatus openingHours={everyDay('8 AM to 10 PM')} />
        </Profiler>
      </>,
    );
    expect(screen.getByText('Closes soon · 7 PM')).toBeInTheDocument();

    advance(60_000);
    expect(renders).toEqual({ early: 1, late: 1 });

    advance(30_000);
    expect(screen.getByText('Closed · opens tomorrow 8 AM')).toBeInTheDocument();
    expect(renders).toEqual({ early: 2, late: 1 });
  });

  it('is right at once when the tab comes back from the background', () => {
    render(<OpenStatus openingHours={everyDay('8 AM to 7 PM')} />);
    // The clock goes on while the browser holds the timers back.
    vi.setSystemTime(new Date('2027-01-05T07:00:00+01:00'));

    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });

    expect(screen.getByText('Closed · opens 8 AM')).toBeInTheDocument();
  });

  it('has one timer for all, and none when nothing is left to tell', () => {
    const { unmount } = render(
      <>
        <OpenStatus openingHours={everyDay('8 AM to 7 PM')} />
        <OpenStatus openingHours={everyDay('8 AM to 10 PM')} />
      </>,
    );
    expect(vi.getTimerCount()).toBe(1);

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
