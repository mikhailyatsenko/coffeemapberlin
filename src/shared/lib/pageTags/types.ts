export interface OpenGraphTags {
  title: string;
  description: string;
  url: string;
  image?: string;
}

/** Everything a page puts in the document head, for the HTML function and React alike. */
export interface PageTags {
  title: string;
  description?: string;
  canonical?: string;
  robots?: string;
  openGraph?: OpenGraphTags;
}
