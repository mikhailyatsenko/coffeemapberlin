import clsx from 'clsx';
import { type ReactNode, type Ref } from 'react';
import { Link } from 'react-router-dom';
import { NeighborhoodPlaceCard } from 'entities/NeighborhoodPlaceCard';
import { type NeighborhoodPlace } from '../../../types';
import { type ShelfColumns } from '../types';
import cls from './Shelf.module.scss';

interface ShelfProps {
  /** The section's `id`, so a URL hash can land on it. */
  id: string;
  title: string;
  places: readonly NeighborhoodPlace[];
  columns: ShelfColumns;
  /** How many Places "See all N on the map" shows. */
  mapCount: number;
  /** The map's address with these Places. */
  mapPath: string;
  /** Called on "See all N on the map", before the map opens. */
  onMapOpen: () => void;
  onCardOpen: () => void;
  ref?: Ref<HTMLElement>;
  /** Shown below the map link. */
  children?: ReactNode;
}

/** A titled grid of compact Place cards, a carousel on a phone, with "See all N on the map" under it. */
export const Shelf = ({
  id,
  title,
  places,
  columns,
  mapCount,
  mapPath,
  onMapOpen,
  onCardOpen,
  ref,
  children,
}: ShelfProps) => (
  <section ref={ref} id={id} tabIndex={-1} className={cls.section} aria-labelledby={`${id}-title`}>
    <h2 id={`${id}-title`} className={cls.title}>
      {title}
    </h2>
    <ul className={clsx(cls.list, cls[`columns${columns}`])}>
      {places.map((place) => (
        <li
          key={place.id}
          className={cls.item}
          // The browser scrolls only the focused link into view; a carousel shows the whole card.
          onFocus={(event) => {
            event.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
          }}
        >
          <NeighborhoodPlaceCard place={place} onOpen={onCardOpen} />
        </li>
      ))}
    </ul>
    <div className={cls.seeAll}>
      <Link to={mapPath} className={cls.seeAllLink} onClick={onMapOpen}>
        See all {mapCount} on the map
      </Link>
    </div>
    {children}
  </section>
);
