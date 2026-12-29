import { type FocusEvent, useEffect, useRef, useState } from 'react';

/**
 * Whether the person is busy with Search: from the focus in its field until they turn to something outside `areaRef`,
 * which holds Search and its suggestions. A lost focus alone isn't the end: a phone takes it when its keyboard is closed,
 * Safari when a button is pressed.
 */
export const useActiveSearch = () => {
  const areaRef = useRef<HTMLDivElement>(null);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    if (!isActive) return;
    const endOutside = ({ target }: Event) => {
      if (!areaRef.current?.contains(target as Node)) setIsActive(false);
    };
    document.addEventListener('pointerdown', endOutside);
    document.addEventListener('focusin', endOutside);
    return () => {
      document.removeEventListener('pointerdown', endOutside);
      document.removeEventListener('focusin', endOutside);
    };
  }, [isActive]);

  const onFocus = ({ target }: FocusEvent) => {
    if (target instanceof HTMLInputElement) setIsActive(true);
  };

  return {
    isActive,
    /** For when a suggestion is taken: the focus stays in the area then. */
    endSearch: () => {
      setIsActive(false);
    },
    areaProps: { ref: areaRef, onFocus },
  };
};
