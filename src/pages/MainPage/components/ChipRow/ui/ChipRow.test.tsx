import { createEvent, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ChipList } from './ChipList';
import { ChipRow } from './ChipRow';
import { ChipTitle } from './ChipTitle';

/** jsdom lays nothing out, so the row gets its sizes here. */
const renderRow = (contentWidth: number) => {
  render(
    <ChipRow label="Filters" contentKey="Mitte">
      <ChipTitle>22 places</ChipTitle>
      <ChipList>
        <li>
          <button type="button">Mitte</button>
        </li>
      </ChipList>
    </ChipRow>,
  );
  const row = screen.getByRole('region', { name: 'Filters' });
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
    const row = screen.getByRole('region', { name: 'Filters' });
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
    const row = screen.getByRole('region', { name: 'Filters' });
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
        <ChipRow label="Filters" contentKey={names.join()}>
          <ChipList>{names.map(chip)}</ChipList>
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

  describe('when its content changes', () => {
    const WIDTH = 100;
    /** Each chip and the title is as wide as another, and the row shows two of them. */
    const layOut = () => {
      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
        const row = this.closest('section');
        const all = row ? [...row.querySelectorAll('button, .title')] : [];
        const left = this === row ? 0 : all.indexOf(this) * WIDTH - (row?.scrollLeft ?? 0);
        return new DOMRect(left, 0, WIDTH);
      });
      vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(2 * WIDTH);
    };
    const getRow = (names: string[], pressed: string[] = []) => (
      <ChipRow label="Filters" contentKey={[...names, ...pressed].join()}>
        {pressed.length > 0 && <ChipTitle>22 places</ChipTitle>}
        <ChipList>
          {names.map((name) => (
            <li key={name}>
              <button type="button" aria-pressed={pressed.includes(name)}>
                {name}
              </button>
            </li>
          ))}
        </ChipList>
      </ChipRow>
    );
    const row = () => screen.getByRole('region', { name: 'Filters' });
    const CHIPS = ['a', 'b', 'c', 'd'];

    beforeEach(layOut);

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('keeps the pressed chip under the pointer', () => {
      const { rerender } = render(getRow(CHIPS));
      row().scrollLeft = 50;

      fireEvent.click(screen.getByRole('button', { name: 'b' }));
      rerender(getRow(CHIPS, ['b']));
      expect(row().scrollLeft).toBe(50 + WIDTH);

      fireEvent.click(screen.getByRole('button', { name: 'b' }));
      rerender(getRow(CHIPS));
      expect(row().scrollLeft).toBe(50);
    });

    it.each([
      ['under the pointer when what it was pressed for takes time', undefined, 50 + WIDTH],
      ['just in sight when the person scrolled the row meanwhile', 80, WIDTH],
    ])('keeps the chip %s', async (_, scrolledTo, expected) => {
      const { rerender } = render(getRow(CHIPS));
      row().scrollLeft = 50;
      const chip = screen.getByRole('button', { name: 'b' });
      chip.setAttribute('aria-busy', 'true');
      fireEvent.click(chip);
      await new Promise((resolve) => setTimeout(resolve, 5));
      if (scrolledTo !== undefined) row().scrollLeft = scrolledTo;

      rerender(getRow(CHIPS, ['b']));
      expect(row().scrollLeft).toBe(expected);
    });

    it('stays when a pressed chip goes', () => {
      const { rerender } = render(getRow(CHIPS, ['d']));
      row().scrollLeft = 150;

      fireEvent.click(screen.getByRole('button', { name: 'c' }));
      rerender(getRow(['a', 'b', 'd'], ['d']));

      expect(row().scrollLeft).toBe(150);
    });

    it('goes to its start when the last pressed chip is cleared by another that goes', () => {
      const { rerender } = render(getRow(CHIPS, ['b']));
      row().scrollLeft = 150;

      fireEvent.click(screen.getByRole('button', { name: 'd' }));
      rerender(getRow(['a', 'b', 'c']));

      expect(row().scrollLeft).toBe(0);
    });

    it('opens with a pressed chip in sight, and the first of several', () => {
      const { unmount } = render(getRow(CHIPS, ['d']));
      // The end of the title and four chips, less the two in sight.
      expect(row().scrollLeft).toBe(5 * WIDTH - 2 * WIDTH);
      unmount();

      render(getRow(CHIPS, ['a', 'd']));
      expect(row().scrollLeft).toBe(WIDTH);
    });

    it.each([
      ['shows the pressed chip again when a name loads', undefined, 3 * WIDTH],
      ['stays where the person scrolled it when a name loads', 50, 50],
    ])('%s', (_, scrolledTo, expected) => {
      const getNamed = (labelsKey: string) => <ChipRow {...getRow(CHIPS, ['d']).props} labelsKey={labelsKey} />;
      const { rerender } = render(getNamed('Feature'));
      if (scrolledTo !== undefined) row().scrollLeft = scrolledTo;

      rerender(getNamed('Kid-friendly'));

      expect(row().scrollLeft).toBe(expected);
    });

    it('shows a chip that something else pressed, but not because of an old press', async () => {
      const { rerender } = render(getRow(CHIPS));
      fireEvent.click(screen.getByRole('button', { name: 'a' }));
      await new Promise((resolve) => setTimeout(resolve, 5));

      rerender(getRow(CHIPS, ['d']));

      expect(row().scrollLeft).toBe(5 * WIDTH - 2 * WIDTH);
    });
  });
});
