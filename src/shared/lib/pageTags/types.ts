import type { StructuredData } from './structuredData.js';

/** Everything a page puts in the document head, for the HTML function and React alike. */
export interface PageTags {
  title: string;
  description?: string;
  /** A page that has one also gets Open Graph tags, made from its title, description and image. */
  canonical?: string;
  robots?: string;
  /** Full address of the picture in share previews. */
  image?: string;
  /** What the page tells search engines about itself, each piece in a script of its own. */
  structuredData?: StructuredData[];
}
