/** The first visible Place of the list and how far it is scrolled out of sight. */
export interface ListAnchor {
  placeId: string;
  index: number;
  offset: number;
}

export type ListLayout = 'horizontal' | 'vertical';
