import { useLayoutEffect } from 'react';
import { removeHtmlTags } from 'shared/lib/htmlTags';
import { getMetaTags, type PageTags } from 'shared/lib/pageTags';
import { toScriptJson } from 'shared/lib/scriptJson';

/**
 * A page's head tags, which React puts into <head>, and its structured data, which stays where the page renders this.
 * React doesn't deduplicate them, so a page renders this once. The tags that came with the HTML go in the same step,
 * before the browser paints.
 */
export const PageHead = ({ tags }: { tags: PageTags }) => {
  useLayoutEffect(removeHtmlTags, []);

  return (
    <>
      <title>{tags.title}</title>
      {tags.canonical && <link rel="canonical" href={tags.canonical} />}
      {getMetaTags(tags).map((meta) => (
        <meta key={meta.name ?? meta.property} {...meta} />
      ))}
      {tags.structuredData?.map((data) => (
        <script key={data['@type']} type="application/ld+json">
          {toScriptJson(data)}
        </script>
      ))}
    </>
  );
};
