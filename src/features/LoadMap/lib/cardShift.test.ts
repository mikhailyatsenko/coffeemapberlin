import { describe, expect, it } from 'vitest';
import { type Box, getCardShift } from './cardShift';

const box = (left: number, top: number, width: number, height: number): Box => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
});
/** What is free on a phone of 390 between Search with its row and the strip of cards. */
const AREA = box(0, 92, 390, 500);

describe('getCardShift', () => {
  it('leaves a card that is in sight where it is, even at the very edge', () => {
    expect(getCardShift(box(40, 200, 320, 120), AREA, [])).toEqual({ x: 0, y: 0 });
    expect(getCardShift(box(0, 92, 320, 120), AREA, [])).toEqual({ x: 0, y: 0 });
  });

  it.each([
    ['right', box(156, 200, 320, 120), { x: -94, y: 0 }],
    ['left', box(-140, 200, 320, 120), { x: 148, y: 0 }],
    ['top', box(40, 60, 320, 120), { x: 0, y: 40 }],
    ['bottom', box(40, 550, 320, 120), { x: 0, y: -86 }],
  ])('moves a card that is cut off at the %s inside, with a margin of 8', (_, card, shift) => {
    expect(getCardShift(card, AREA, [])).toEqual(shift);
  });

  it('goes the shortest way around a button', () => {
    const heart = box(338, 100, 34, 34);
    expect(getCardShift(box(40, 100, 320, 120), AREA, [heart])).toEqual({ x: -30, y: 0 });
    expect(getCardShift(box(20, 100, 340, 120), AREA, [heart])).toEqual({ x: 0, y: 42 });
  });

  it('shows the beginning of a card that has no room', () => {
    expect(getCardShift(box(100, 100, 500, 700), AREA, [])).toEqual({ x: -92, y: 0 });
  });
});
