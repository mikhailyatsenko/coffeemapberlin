import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { EmptySearchResults } from './EmptySearchResults';
import { SearchPlaces } from './SearchPlaces';

const getInput = () => screen.getByRole('searchbox', { name: /search coffee shops by name, address or neighborhood/i });

/** Holds the text as the main page does. */
const Search = ({ initialQuery = '', resultsCount = 0 }: { initialQuery?: string; resultsCount?: number }) => {
  const [query, setQuery] = useState(initialQuery);
  return <SearchPlaces query={query} onQueryChange={setQuery} resultsCount={resultsCount} />;
};

describe('SearchPlaces', () => {
  it('passes on what is typed', async () => {
    render(<Search />);

    await userEvent.type(getInput(), 'bonanza');

    expect(getInput()).toHaveValue('bonanza');
  });

  it('shows the results count only while searching, once it is known', () => {
    const props = { onQueryChange: vi.fn() };
    const { rerender } = render(<SearchPlaces {...props} query="" resultsCount={42} />);
    expect(screen.queryByText(/found/)).not.toBeInTheDocument();

    rerender(<SearchPlaces {...props} query="   " resultsCount={42} />);
    expect(screen.queryByText(/found/)).not.toBeInTheDocument();

    rerender(<SearchPlaces {...props} query="bon" />);
    expect(screen.queryByText(/found/)).not.toBeInTheDocument();

    rerender(<SearchPlaces {...props} query="bon" resultsCount={4} />);
    expect(screen.getByText('4 found')).toBeInTheDocument();

    rerender(<SearchPlaces {...props} query="bon" resultsCount={0} />);
    expect(screen.getByText('0 found')).toBeInTheDocument();
  });

  it('clears the query with the clear button', async () => {
    render(<Search initialQuery="bonanza" resultsCount={4} />);

    await userEvent.click(screen.getByRole('button', { name: /clear search/i }));

    expect(getInput()).toHaveValue('');
    expect(screen.queryByRole('button', { name: /clear search/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/found/)).not.toBeInTheDocument();
  });

  it('clears the query on Escape', async () => {
    render(<Search />);

    await userEvent.type(getInput(), 'barn{Escape}');

    expect(getInput()).toHaveValue('');
  });
});

describe('EmptySearchResults', () => {
  const renderEmpty = (query: string, onClear = vi.fn()) =>
    render(
      <MemoryRouter>
        <EmptySearchResults query={query} onClear={onClear} />
      </MemoryRouter>,
    );

  it('shows the trimmed query and clears it on click', async () => {
    const onClear = vi.fn();
    renderEmpty('  zzz  ', onClear);

    expect(screen.getByText('“zzz”').parentElement).toHaveTextContent(
      'No coffee shops found for “zzz” by name, address or neighborhood',
    );

    await userEvent.click(screen.getByRole('button', { name: /clear search/i }));

    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('offers to suggest the missing Place', () => {
    renderEmpty('zzz');

    expect(screen.getByRole('link', { name: 'Suggest it' })).toHaveAttribute('href', '/suggest');
  });
});

describe('SearchPlaces keyboard inset', () => {
  // jsdom has no visualViewport, so emulate one the keyboard can shrink
  class FakeVisualViewport extends EventTarget {
    height = 800;
    offsetTop = 0;

    openKeyboard(keyboardHeight: number, offsetTop = 0) {
      this.height = 800 - keyboardHeight;
      this.offsetTop = offsetTop;
      this.dispatchEvent(new Event('resize'));
    }
  }

  let viewport: FakeVisualViewport;
  const getInset = () => document.documentElement.style.getPropertyValue('--keyboard-inset');

  beforeEach(() => {
    viewport = new FakeVisualViewport();
    vi.stubGlobal('visualViewport', viewport);
    vi.stubGlobal('innerHeight', 800);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    document.documentElement.style.removeProperty('--keyboard-inset');
  });

  it('exposes the keyboard height while the input is focused', async () => {
    render(<Search />);
    expect(getInset()).toBe('');

    await userEvent.click(getInput());
    expect(getInset()).toBe('0px');

    act(() => {
      viewport.openKeyboard(300);
    });
    expect(getInset()).toBe('300px');
  });

  it('accounts for the visual viewport being scrolled (iOS)', async () => {
    render(<Search />);
    await userEvent.click(getInput());

    act(() => {
      viewport.openKeyboard(300, 50);
    });
    expect(getInset()).toBe('250px');
  });

  it('removes the inset when the input loses focus', async () => {
    render(<Search />);
    await userEvent.click(getInput());
    act(() => {
      viewport.openKeyboard(300);
    });

    await userEvent.tab();

    expect(getInset()).toBe('');
    act(() => {
      viewport.openKeyboard(200);
    });
    expect(getInset()).toBe('');
  });

  it('does nothing when visualViewport is unsupported', async () => {
    vi.stubGlobal('visualViewport', undefined);
    render(<Search />);

    await userEvent.click(getInput());

    expect(getInset()).toBe('');
  });
});
