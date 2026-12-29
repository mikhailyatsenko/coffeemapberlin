import { CARD_MARGIN } from '../constants';

export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

const grow = ({ left, top, right, bottom }: Box, by: number): Box => ({
  left: left - by,
  top: top - by,
  right: right + by,
  bottom: bottom + by,
});

export const overlap = (a: Box, b: Box) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

/** The shortest move that brings the card into the area and off the obstacles. Without room for it the start counts. */
const getShift = (card: Box, area: Box, obstacles: Box[]) => {
  const keepX = (x: number) => Math.max(area.left - card.left, Math.min(x, area.right - card.right));
  const keepY = (y: number) => Math.max(area.top - card.top, Math.min(y, area.bottom - card.bottom));
  // The shortest way ends at a side of the area or of an obstacle.
  const xs = [0, ...obstacles.flatMap(({ left, right }) => [left - card.right, right - card.left])].map(keepX);
  const ys = [0, ...obstacles.flatMap(({ top, bottom }) => [top - card.bottom, bottom - card.top])].map(keepY);

  const isFree = ({ x, y }: { x: number; y: number }) => {
    const moved = { left: card.left + x, right: card.right + x, top: card.top + y, bottom: card.bottom + y };
    return !obstacles.some((obstacle) => overlap(moved, obstacle));
  };
  const [shortest] = xs
    .flatMap((x) => ys.map((y) => ({ x, y })))
    .filter(isFree)
    .sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y));
  return shortest ?? { x: xs[0], y: ys[0] };
};

/** How far to move a card so that all of it is seen: nowhere if it is, otherwise with a margin around it. */
export const getCardShift = (card: Box, area: Box, obstacles: Box[]) => {
  const { x, y } = getShift(card, area, obstacles);
  if (x === 0 && y === 0) return { x: 0, y: 0 };
  return getShift(
    card,
    grow(area, -CARD_MARGIN),
    obstacles.map((obstacle) => grow(obstacle, CARD_MARGIN)),
  );
};
