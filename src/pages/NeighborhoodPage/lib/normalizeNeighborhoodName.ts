/** A display name from the slug, as the router decoded it, for when no Place has told us the real one. */
export const normalizeNeighborhoodName = (slug: string) => slug.charAt(0).toUpperCase() + slug.slice(1).toLowerCase();
