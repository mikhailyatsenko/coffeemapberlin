import { useLayoutEffect, useState } from 'react';
import { NavigationType, useNavigationType } from 'react-router-dom';

/**
 * Opens the page at the top, whatever the scroll of the page before. On the way back and on a reload the browser
 * itself returns the person to where they were. Before the other effects, which may take the person further down.
 */
export const useStartAtTop = () => {
  const navigationType = useNavigationType();
  // As it was on opening: taking the state out of the history counts as a navigation too.
  const [isReturn] = useState(navigationType === NavigationType.Pop);

  useLayoutEffect(() => {
    if (!isReturn) window.scrollTo(0, 0);
  }, [isReturn]);
};
