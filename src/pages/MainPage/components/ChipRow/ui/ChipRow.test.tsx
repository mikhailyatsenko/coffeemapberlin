import { createEvent, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ChipRow } from './ChipRow';

/** jsdom lays nothing out, so the row gets its sizes here. */
const renderRow = (contentWidth: number) => {
  render(
    <ChipRow as="section" label="Applied filters" title="22 places">
      <li>
        <button type="button">Mitte</button>
      </li>
    </ChipRow>,
  );
  const row = screen.getByRole('region', { name: 'Applied filters' });
  Object.defineProperties(row, { clientWidth: { value: 216 }, scrollWidth: { value: contentWidth } });
  return (scrollLeft: number) => {
    row.scrollLeft = scrollLeft;
    fireEvent.scroll(row);
    return { start: row.classList.contains('fadeStart'), end: row.classList.contains('fadeEnd') };
  };
};

describe('ChipRow', () => {
  it('fades only on the sides where more is hidden', () => {
    const scrollTo = renderRow(400);

    expect(scrollTo(0)).toEqual({ start: false, end: true });
    expect(scrollTo(90)).toEqual({ start: true, end: true });
    expect(scrollTo(183.5)).toEqual({ start: true, end: false });
  });

  it('does not fade when everything fits', () => {
    expect(renderRow(216)(0)).toEqual({ start: false, end: false });
  });

  /** Returns how far the row went, and whether the wheel was kept from the page. */
  const turnWheel = (contentWidth: number, wheel: WheelEventInit) => {
    renderRow(contentWidth);
    const row = screen.getByRole('region', { name: 'Applied filters' });
    const event = createEvent.wheel(row, wheel);
    fireEvent(row, event);
    return { scrollLeft: row.scrollLeft, isTaken: event.defaultPrevented };
  };

  it('goes sideways with the wheel of a mouse', () => {
    expect(turnWheel(400, { deltaY: 100 })).toEqual({ scrollLeft: 100, isTaken: true });
  });

  it('counts the lines some browsers report as more than pixels', () => {
    expect(turnWheel(400, { deltaY: 3, deltaMode: WheelEvent.DOM_DELTA_LINE }).scrollLeft).toBeGreaterThan(30);
  });

  it('leaves the wheel to the page at its end', () => {
    const scrollTo = renderRow(400);
    scrollTo(184);
    const row = screen.getByRole('region', { name: 'Applied filters' });
    const event = createEvent.wheel(row, { deltaY: 100 });
    fireEvent(row, event);
    expect(event.defaultPrevented).toBe(false);
  });

  it.each([
    ['a sideways swipe on a touchpad', 400, { deltaX: 40, deltaY: 5 }],
    ['a pinch', 400, { deltaY: 10, ctrlKey: true }],
    ['the wheel when everything fits', 216, { deltaY: 100 }],
  ])('leaves %s to the browser', (_, contentWidth, wheel) => {
    expect(turnWheel(contentWidth, wheel)).toEqual({ scrollLeft: 0, isTaken: false });
  });

  describe('focus', () => {
    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('brings the whole chip into sight when the keyboard gets to it', async () => {
      const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView');
      renderRow(400);
      await userEvent.tab();

      expect(screen.getByRole('button', { name: 'Mitte' })).toHaveFocus();
      expect(scrollIntoView).toHaveBeenCalledWith({ block: 'nearest', inline: 'nearest' });
    });

    it('shows the beginning of a chip that is wider than the row', async () => {
      const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView');
      renderRow(400);
      Object.defineProperty(screen.getByRole('button', { name: 'Mitte' }), 'offsetWidth', { value: 260 });
      await userEvent.tab();

      expect(scrollIntoView).toHaveBeenCalledWith({ block: 'nearest', inline: 'start' });
    });

    it('stays with the chip when one before it goes', async () => {
      const chip = (name: string) => (
        <li key={name}>
          <button type="button">{name}</button>
        </li>
      );
      const getRow = (names: string[]) => (
        <ChipRow as="section" label="Applied filters" title="22 places">
          {names.map(chip)}
        </ChipRow>
      );
      const { rerender } = render(getRow(['Mitte', 'Pankow']));
      await userEvent.tab({ shift: true });
      // jsdom forgets after a render that the focus came from the keyboard.
      const pankow = screen.getByRole('button', { name: 'Pankow' });
      vi.spyOn(pankow, 'matches').mockReturnValue(true);
      const scrollIntoView = vi.spyOn(Element.prototype, 'scrollIntoView');
      rerender(getRow(['Pankow']));

      expect(scrollIntoView.mock.contexts).toEqual([pankow]);
    });
  });
});
