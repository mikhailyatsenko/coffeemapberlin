import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import toast, { Toaster } from 'react-hot-toast';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { trackEvent } from 'shared/lib/analytics';
import { ShareButton } from './ShareButton';

vi.mock('shared/lib/analytics', () => ({ trackEvent: vi.fn() }));

const PLACE_URL = 'https://3welle.com/place/a';
const share = vi.fn<Navigator['share']>();
const writeText = vi.fn<Clipboard['writeText']>();
const setNavigator = (key: 'share' | 'clipboard', value: unknown) => {
  Object.defineProperty(navigator, key, { configurable: true, value });
};

const button = () => screen.getByRole('button', { name: 'Share' });
const press = async () => {
  await userEvent.click(button());
};
const show = () => {
  // After the setup of userEvent, which brings a clipboard of its own.
  const user = userEvent.setup();
  setNavigator('clipboard', { writeText });
  render(
    <>
      <ShareButton title="Bonanza" page={{ kind: 'place', placeId: 'a' }} />
      <Toaster />
    </>,
  );
  return user;
};
const linkByHand = () => screen.queryByRole<HTMLInputElement>('textbox', { name: 'Link' });
const expectNothingSaid = () => {
  expect(writeText).not.toHaveBeenCalled();
  expect(screen.queryByText('Link copied')).not.toBeInTheDocument();
  expect(linkByHand()).not.toBeInTheDocument();
};

describe('ShareButton', () => {
  beforeEach(() => {
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    window.history.replaceState(null, '', '/place/a?utm_source=x#reviews');
    share.mockResolvedValue();
    writeText.mockResolvedValue();
    setNavigator('share', undefined);
  });

  afterEach(() => {
    act(() => {
      toast.remove();
    });
    vi.clearAllMocks();
    vi.unstubAllGlobals();
  });

  it('opens the browser’s own window with the title and the clean address', async () => {
    setNavigator('share', share);
    const user = show();

    await user.click(button());

    expect(share.mock.calls).toEqual([[{ title: 'Bonanza', url: PLACE_URL }]]);
    expectNothingSaid();
    expect(vi.mocked(trackEvent).mock.calls).toEqual([['share_click', { kind: 'place', place_id: 'a' }]]);
  });

  it('takes closing that window for no error', async () => {
    setNavigator('share', share);
    share.mockRejectedValue(new DOMException('', 'AbortError'));
    const user = show();

    await user.click(button());

    expectNothingSaid();
  });

  it('copies the address where that window is refused', async () => {
    setNavigator('share', share);
    share.mockRejectedValue(new DOMException('', 'NotAllowedError'));
    const user = show();

    await user.click(button());

    expect(writeText.mock.calls).toEqual([[PLACE_URL]]);
    expect(await screen.findByText('Link copied')).toBeInTheDocument();
  });

  it('copies the address where the browser can’t share', async () => {
    const user = show();

    await user.click(button());

    expect(writeText.mock.calls).toEqual([[PLACE_URL]]);
    expect(await screen.findByText('Link copied')).toBeInTheDocument();
    expect(linkByHand()).not.toBeInTheDocument();
  });

  it.each([
    [
      'refused',
      () => {
        writeText.mockRejectedValue(new DOMException('', 'NotAllowedError'));
      },
    ],
    [
      'impossible',
      () => {
        setNavigator('clipboard', undefined);
      },
    ],
  ])('shows the address to copy by hand when copying is %s', async (_, forbid) => {
    const user = show();
    forbid();

    await user.click(button());

    const field = await screen.findByRole<HTMLInputElement>('textbox', { name: 'Link' });
    expect(screen.getByRole('dialog', { name: 'Copy this link' })).toBeInTheDocument();
    expect(field).toHaveValue(PLACE_URL);
    expect(field).toHaveFocus();
    expect([field.selectionStart, field.selectionEnd]).toEqual([0, PLACE_URL.length]);
    expect(screen.queryByText('Link copied')).not.toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(linkByHand()).not.toBeInTheDocument();
    expect(button()).toHaveFocus();
  });

  it('shares a Collection by its path', async () => {
    setNavigator('share', share);
    render(<ShareButton title="Work in Kreuzberg" page={{ kind: 'collection', path: '/cafes/kreuzberg/work' }} />);

    await press();

    expect(share.mock.calls).toEqual([
      [{ title: 'Work in Kreuzberg', url: 'https://3welle.com/cafes/kreuzberg/work' }],
    ]);
    expect(vi.mocked(trackEvent).mock.calls).toEqual([
      ['share_click', { kind: 'collection', path: '/cafes/kreuzberg/work' }],
    ]);
  });
});
