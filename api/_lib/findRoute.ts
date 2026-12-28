import { type AppRoutes, RoutePaths } from '../../src/shared/constants/routes.js';

const toSegments = (path: string) => path.replace(/^\//, '').replace(/\/+$/, '').split('/');

const decodeSegments = (pathname: string) => {
  try {
    return toSegments(pathname).map(decodeURIComponent);
  } catch {
    return null;
  }
};

/**
 * The route of an address among `routes`, and the parts of the address that vary, in order. Reads it as React Router does, so
 * that both show the same page: any letter case, with or without slashes at the end.
 */
export const findRoute = (pathname: string, routes: AppRoutes[]) => {
  const segments = decodeSegments(pathname);
  if (!segments) return null;

  for (const route of routes) {
    const pattern = toSegments(RoutePaths[route]);
    const isParameter = (index: number) => pattern[index].startsWith(':');
    const matches =
      pattern.length === segments.length &&
      segments.every((segment, index) =>
        isParameter(index) ? segment !== '' : segment.toLowerCase() === pattern[index].toLowerCase(),
      );
    if (matches) return { route, parameters: segments.filter((_, index) => isParameter(index)) };
  }
  return null;
};
