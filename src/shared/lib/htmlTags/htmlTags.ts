// The tags the page's HTML came with: the function's or index.html's own. React doesn't know about them and
// doesn't deduplicate head tags, so they have to go when a page renders its own. The mark tells them from React's.
const MARK = 'data-from-html';

/** Every tag of `PageTags`, as the function and index.html write them. */
const PAGE_TAGS =
  'title, meta[name="description"], meta[name="robots"], link[rel="canonical"], meta[property^="og:"], ' +
  'script[type="application/ld+json"]';

/** Marks the tags as the ones of `pathname`. Call it before React renders anything. */
export const markHtmlTags = (pathname: string) => {
  document.head.querySelectorAll(PAGE_TAGS).forEach((tag) => {
    tag.setAttribute(MARK, pathname);
  });
};

/** Whether the head still has the tags that came with the HTML of this address. */
export const hasHtmlTags = (pathname: string) =>
  [...document.head.querySelectorAll(`[${MARK}]`)].some((tag) => tag.getAttribute(MARK) === pathname);

export const removeHtmlTags = () => {
  document.head.querySelectorAll(`[${MARK}]`).forEach((tag) => {
    tag.remove();
  });
};
