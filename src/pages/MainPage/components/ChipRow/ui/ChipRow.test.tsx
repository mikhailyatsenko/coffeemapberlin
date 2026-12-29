import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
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
});
