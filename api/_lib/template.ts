import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { renderHeadTags } from './html.js';
import type { Page } from './pages.js';

/** The index.html built in the same deployment; vercel.json puts it into the function's bundle. */
export const readTemplate = async () => await readFile(join(process.cwd(), 'dist/index.html'), 'utf8');

const replaceOnce = (html: string, part: RegExp, replacement: string) => {
  if (!part.test(html)) throw new Error(`index.html has no ${part.source}`);
  // A function, because a replacement string would give `$&` in a Place's name a special meaning.
  return html.replace(part, () => replacement);
};

/** Puts the page's tags in place of the template's own, its content where React will start and its data after that. */
export const fillTemplate = (template: string, { tags, content, embeddedDataHtml = '' }: Omit<Page, 'totals'>) => {
  // The template's description goes first: the page's own comes in with the title.
  let html = replaceOnce(template, /<meta\s+name="description"[^>]*>\s*/, '');
  html = replaceOnce(html, /<title>[^<]*<\/title>/, renderHeadTags(tags));
  return replaceOnce(html, /<div id="root"><\/div>/, `<div id="root">${content}</div>${embeddedDataHtml}`);
};
