import { MockedProvider, type MockedResponse } from '@apollo/client/testing';
import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { CollectionTotalsDocument } from 'shared/generated/graphql';
import { Footer } from './Footer';

vi.mock('shared/constants/collections', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  PUBLISHED_COLLECTIONS: [
    { ortsteil: 'neukoelln', theme: 'work' },
    { ortsteil: 'kreuzberg', theme: 'dog-friendly' },
    { ortsteil: 'kreuzberg', theme: 'work' },
    { ortsteil: 'schoeneberg', theme: 'work' },
  ],
}));

const request = { query: CollectionTotalsDocument };

const totalsMock = (totals: Array<[ortsteil: string, theme: string, total: number]>): MockedResponse => ({
  request,
  result: {
    data: {
      collections: totals.map(([id, theme, total]) => ({
        __typename: 'CollectionSummary',
        ortsteil: { __typename: 'Ortsteil', id },
        theme,
        total,
      })),
    },
  },
});

/** Mitte isn't published, and Schöneberg has too few Places. */
const TOTALS = totalsMock([
  ['mitte', 'work', 35],
  ['kreuzberg', 'work', 26],
  ['kreuzberg', 'dogFriendly', 36],
  ['neukoelln', 'work', 19],
  ['schoeneberg', 'work', 7],
]);

const Address = () => {
  const { pathname, state } = useLocation();
  return (
    <p>
      {pathname} from {state?.source}
    </p>
  );
};

const renderFooter = (totals: MockedResponse) =>
  render(
    <MockedProvider mocks={[totals]}>
      <MemoryRouter initialEntries={['/about']}>
        <Address />
        <Footer />
      </MemoryRouter>
    </MockedProvider>,
  );

const findCollections = async () => within(await screen.findByRole('navigation', { name: 'Collections' }));

describe('Footer', () => {
  it('lists the Ortsteile with their themes, without unpublished and hidden Collections', async () => {
    renderFooter(TOTALS);

    const collections = await findCollections();
    expect(collections.getAllByRole('heading').map(({ textContent }) => textContent)).toEqual([
      'Kreuzberg',
      'Neukölln',
    ]);
    const linksOf = (ortsteil: string) =>
      within(collections.getByRole('list', { name: ortsteil }))
        .getAllByRole('link')
        .map((link) => [link.textContent, link.getAttribute('href')]);
    expect(linksOf('Kreuzberg')).toEqual([
      ['Laptop-friendly', '/cafes/kreuzberg/work'],
      ['Dog-friendly', '/cafes/kreuzberg/dog-friendly'],
    ]);
    expect(linksOf('Neukölln')).toEqual([['Laptop-friendly', '/cafes/neukoelln/work']]);
  });

  it('tells the Collection that the visit comes from the footer', async () => {
    renderFooter(TOTALS);

    await userEvent.click((await findCollections()).getByRole('link', { name: 'Dog-friendly' }));

    expect(screen.getByText('/cafes/kreuzberg/dog-friendly from footer')).toBeTruthy();
  });

  it.each<[string, MockedResponse]>([
    ['there are none', totalsMock([])],
    ['the counts fail', { request, error: new Error('Failed') }],
  ])('looks as it does without Collections when %s', async (_, totals) => {
    renderFooter(totals);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
    });

    expect(screen.getAllByRole('navigation')).toHaveLength(1);
    expect(screen.getAllByRole('link').map(({ textContent }) => textContent)).toEqual([
      'Privacy Policy',
      'Disclaimer',
      'Open source · Contributions welcome',
    ]);
  });
});
