// Serves the built site with the sitemap, the public pages and unknown addresses answered by functions, as on Vercel.
// See README.md.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import dotenv from 'dotenv';
import { createServer, preview } from 'vite';

dotenv.config();

if (!existsSync('dist/index.html')) {
  console.error('No dist/index.html: run `npm run build` first.');
  process.exit(1);
}

process.env.HTML_API_URL ??= process.env.VITE_API_URL;

// Compiles the functions on the fly. Without vite.config.ts there are no path aliases, as on Vercel.
const functions = await createServer({
  configFile: false,
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true },
});

/** The app pages, which vercel.json sends to the static index.html. */
const appPages = JSON.parse(readFileSync('vercel.json', 'utf8'))
  .rewrites.filter(({ destination, has }) => destination === '/index.html' && !has)
  .map(({ source }) => new RegExp(`^${source.replace('{/}?', '/?').replace(/:\w+/g, '[^/]+')}$`));

const isStatic = ({ pathname, searchParams }) =>
  searchParams.has('token') ||
  pathname === '/' ||
  appPages.some((page) => page.test(pathname)) ||
  statSync(join('dist', pathname), { throwIfNoEntry: false })?.isFile();

const site = await preview({
  preview: { port: 4173, strictPort: true },
  plugins: [
    {
      name: 'functions',
      configurePreviewServer({ middlewares }) {
        middlewares.use((req, res, next) => {
          const url = new URL(req.url, 'http://localhost:4173');
          if (isStatic(url)) {
            next();
            return;
          }
          functions
            .ssrLoadModule(url.pathname === '/sitemap.xml' ? '/api/sitemap.ts' : '/api/page.ts')
            .then(async (module) => await module.default.fetch(new Request(url, { headers: req.headers })))
            .then(async (response) => {
              res.writeHead(response.status, Object.fromEntries(response.headers));
              res.end(await response.text());
            })
            .catch(next);
        });
      },
    },
  ],
});

site.printUrls();
console.log(`  The functions ask ${process.env.HTML_API_URL ?? 'the production API'}`);
