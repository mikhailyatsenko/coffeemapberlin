import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

/**
 * An Article's text by the same library and plugin as on its page, so raw HTML and unsafe links are harmless in the
 * same way. Without pictures: before the styles load they would come in at full size.
 */
export const renderMarkdown = (markdown: string) =>
  renderToStaticMarkup(
    createElement(ReactMarkdown, { remarkPlugins: [remarkGfm], disallowedElements: ['img'] }, markdown),
  );
