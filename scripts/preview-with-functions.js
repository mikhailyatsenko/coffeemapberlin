// Serves the built site with /place/:id answered by the function, as on Vercel. See README.md.
import { existsSync } from 'node:fs';
import dotenv from 'dotenv';
import { createServer, preview } from 'vite';

dotenv.config();

if (!existsSync('dist/index.html')) {
  console.error('No dist/index.html: run `npm run build` first.');
  process.exit(1);
}

process.env.PLACE_API_URL ??= process.env.VITE_API_URL;

// Compiles the function on the fly. Without vite.config.ts there are no path aliases, as on Vercel.
const functions = await createServer({
  configFile: false,
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true },
});

const site = await preview({
  preview: { port: 4173, strictPort: true },
  plugins: [
    {
      name: 'place-function',
      configurePreviewServer({ middlewares }) {
        middlewares.use((req, res, next) => {
          const url = new URL(req.url, 'http://localhost:4173');
          if (!/^\/place\/[^/]+\/?$/.test(url.pathname)) {
            next();
            return;
          }
          functions
            .ssrLoadModule('/api/place.ts')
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
console.log(`  The function asks ${process.env.PLACE_API_URL ?? 'the production API'}`);
