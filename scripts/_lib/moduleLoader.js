import { createServer } from 'vite';

/**
 * Compiles the site's TypeScript on the fly, for scripts run by Node: `loader.ssrLoadModule('/api/page.ts')`. Without
 * vite.config.ts there are no path aliases, as on Vercel. Close it, or Node keeps running.
 */
export const createModuleLoader = async () =>
  await createServer({
    configFile: false,
    appType: 'custom',
    server: { middlewareMode: true, hmr: false, ws: false },
    optimizeDeps: { noDiscovery: true },
  });
