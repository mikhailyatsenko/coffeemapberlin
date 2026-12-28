import { expect, it, vi } from 'vitest';
import { preloadPage } from './preloadPage';

vi.mock('pages/CollectionPage', () => ({
  preloadCollectionPage: async () => {
    throw new TypeError('Failed to fetch dynamically imported module');
  },
}));

it("lets React start when the page's code fails to load", async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});

  await expect(preloadPage('/cafes/kreuzberg/work')).resolves.toBeUndefined();
});
