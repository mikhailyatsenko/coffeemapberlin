/** An empty control: the library finds it a place among its own ones, React fills it. */
export const createControl = () => {
  const element = document.createElement('div');
  element.className = 'maplibregl-ctrl maplibregl-ctrl-group';
  return {
    element,
    onAdd: () => element,
    onRemove: () => {
      element.remove();
    },
  };
};
