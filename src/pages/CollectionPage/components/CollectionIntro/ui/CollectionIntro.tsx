import clsx from 'clsx';
import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { type CollectionIntro as Intro } from 'shared/constants/collectionIntros';
import { getPlacePath } from 'shared/lib/paths';
import cls from './CollectionIntro.module.scss';

interface CollectionIntroProps {
  intro: Intro;
  /** Called when a Place named in the text is opened. */
  onPlaceOpen: (placeId: string) => void;
}

/** The Collection's text. A phone shows its first three lines and "Read more"; the rest is in the page all the same. */
export const CollectionIntro = ({ intro, onPlaceOpen }: CollectionIntroProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const textId = useId();

  return (
    <div className={cls.intro}>
      <p
        id={textId}
        className={clsx(cls.text, !isOpen && cls.folded)}
        // By keyboard one can reach a link in the folded lines.
        onFocus={() => {
          setIsOpen(true);
        }}
      >
        {intro.map((part) =>
          typeof part === 'string' ? (
            part
          ) : (
            <Link
              key={part.placeId}
              to={getPlacePath(part.placeId)}
              onClick={() => {
                onPlaceOpen(part.placeId);
              }}
            >
              {part.name}
            </Link>
          ),
        )}
      </p>
      <button
        type="button"
        className={cls.toggle}
        aria-expanded={isOpen}
        aria-controls={textId}
        onClick={() => {
          setIsOpen(!isOpen);
        }}
      >
        {isOpen ? 'Show less' : 'Read more'}
      </button>
    </div>
  );
};
