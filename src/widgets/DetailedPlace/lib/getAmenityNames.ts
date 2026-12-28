/** Names of the Amenities a Place has, in Google's own spelling and order. `additionalInfo` is untyped JSON. */
export const getAmenityNames = (additionalInfo: unknown): string[] => {
  if (typeof additionalInfo !== 'object' || additionalInfo === null) return [];

  return Object.values(additionalInfo)
    .filter((category): category is unknown[] => Array.isArray(category))
    .flat()
    .filter((item): item is object => typeof item === 'object' && item !== null)
    .flatMap((item) => Object.entries(item))
    .filter(([, value]) => value === true)
    .map(([name]) => name);
};
