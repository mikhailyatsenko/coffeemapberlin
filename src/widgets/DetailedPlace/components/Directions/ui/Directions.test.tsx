import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { trackEvent } from 'shared/lib/analytics';
import { setLocated, useLocatedStore } from 'shared/stores/located';
import { useFoundStore } from '../model/foundStore';
import { Directions } from './Directions';

vi.mock('shared/lib/analytics', () => ({ trackEvent: vi.fn() }));

const DESTINATION = { name: "Q & A's", address: 'Teststr. 1', coordinates: [13.4, 52.5], googleId: 'ChIJ1' };
/** 731 m south of the Place in a straight line. */
const NEAR: [number, number] = [13.4, 52.493426];
const NEAR_TEXT = 'About 12 min on foot · 950 m';

const getCurrentPosition = vi.fn<Geolocation['getCurrentPosition']>();
const answerWith = async ([longitude, latitude]: [number, number]) => {
  await act(async () => {
    getCurrentPosition.mock.lastCall![0]({ coords: { longitude, latitude } } as unknown as GeolocationPosition);
  });
};
const failWith = async (code: number) => {
  await act(async () => {
    getCurrentPosition.mock.lastCall![1]?.({ code } as unknown as GeolocationPositionError);
  });
};

const setUserAgent = (userAgent: string) => vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(userAgent);

const button = () => screen.getByRole('button', { name: 'Directions' });
const links = () => screen.queryAllByRole('link').map((link) => link.textContent);
const walkButton = () => screen.queryByRole('button', { name: /walking time|Locating/ });
const show = () =>
  render(
    <>
      <Directions placeId="a" destination={DESTINATION} />
      <p>Elsewhere</p>
      <input aria-label="Field" />
    </>,
  );
const open = async () => {
  show();
  await userEvent.click(button());
};
const expectClosed = () => {
  expect(links()).toEqual([]);
  expect(button()).toHaveAttribute('aria-expanded', 'false');
};

describe('Directions', () => {
  beforeEach(() => {
    Object.defineProperty(navigator, 'geolocation', { configurable: true, value: { getCurrentPosition } });
  });

  afterEach(() => {
    useLocatedStore.setState({ located: null });
    useFoundStore.setState({ position: null });
    vi.clearAllMocks();
    vi.restoreAllMocks();
  });

  it('offer both map services in a new tab, without asking where the person is', async () => {
    show();
    expectClosed();

    await userEvent.click(button());

    expect(button()).toHaveAttribute('aria-expanded', 'true');
    expect(links()).toEqual(['Google Maps', 'Apple Maps']);
    screen.getAllByRole('link').forEach((link) => {
      expect(link).toHaveAttribute('target', '_blank');
    });
    const google = new URL(screen.getByRole<HTMLAnchorElement>('link', { name: 'Google Maps' }).href);
    expect(google.searchParams.get('destination')).toBe("Q & A's, Teststr. 1");
    const apple = new URL(screen.getByRole<HTMLAnchorElement>('link', { name: 'Apple Maps' }).href);
    expect(apple.searchParams.get('q')).toBe("Q & A's");
    expect(getCurrentPosition).not.toHaveBeenCalled();
  });

  it.each(['Macintosh; Intel Mac OS X 10_15_7', 'iPhone; CPU iPhone OS 18_0 like Mac OS X'])(
    'put Apple Maps first on %s',
    async (system) => {
      setUserAgent(`Mozilla/5.0 (${system})`);
      await open();

      expect(links()).toEqual(['Apple Maps', 'Google Maps']);
    },
  );

  it('close with Escape, a press outside and the button itself, and give the focus back', async () => {
    await open();
    await userEvent.tab();
    expect(screen.getByRole('link', { name: 'Google Maps' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expectClosed();
    expect(button()).toHaveFocus();

    await userEvent.click(button());
    await userEvent.click(screen.getByText('Elsewhere'));
    expectClosed();
    await vi.waitFor(() => {
      expect(button()).toHaveFocus();
    });

    await userEvent.click(button());
    await userEvent.click(button());
    expectClosed();
  });

  it('leave the focus to a field that was pressed or reached by keyboard', async () => {
    await open();
    await userEvent.click(screen.getByLabelText('Field'));
    expectClosed();
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
    });
    expect(screen.getByLabelText('Field')).toHaveFocus();

    await userEvent.click(button());
    await userEvent.tab();
    await userEvent.tab();
    await userEvent.tab();
    expect(walkButton()).toHaveFocus();
    await userEvent.tab();
    expectClosed();
    expect(screen.getByLabelText('Field')).toHaveFocus();
  });

  it.each([
    ['Google Maps', 'google'],
    ['Apple Maps', 'apple'],
  ])('close with the choice of %s, counted once', async (name, service) => {
    await open();

    await userEvent.click(screen.getByRole('link', { name }));

    expectClosed();
    expect(button()).toHaveFocus();
    expect(vi.mocked(trackEvent).mock.calls).toEqual([['directions_click', { place_id: 'a', service }]]);
  });

  it('take a middle click for a choice too, and a right one for none', async () => {
    await open();
    const link = screen.getByRole('link', { name: 'Google Maps' });

    await userEvent.pointer({ keys: '[MouseRight]', target: link });
    expect(links()).toHaveLength(2);
    expect(trackEvent).not.toHaveBeenCalled();

    await userEvent.pointer({ keys: '[MouseMiddle]', target: link });
    expectClosed();
    expect(vi.mocked(trackEvent).mock.calls).toEqual([['directions_click', { place_id: 'a', service: 'google' }]]);
  });

  it('say how long the walk is once the person asks and is found', async () => {
    await open();

    await userEvent.click(walkButton()!);
    expect(walkButton()).toHaveTextContent('Locating…');
    await userEvent.click(walkButton()!);
    expect(getCurrentPosition).toHaveBeenCalledOnce();
    await answerWith(NEAR);

    expect(screen.getByText(NEAR_TEXT)).toBeInTheDocument();
    expect(walkButton()).not.toBeInTheDocument();
    // The button is gone, the focus stays in the menu, and Escape still works there.
    expect(screen.getByRole('group', { name: 'Directions' })).toHaveFocus();
    expect(links()).toHaveLength(2);
    // Near me takes only a position near some Place, which nobody has checked here.
    expect(useLocatedStore.getState().located).toBeNull();
    expect(trackEvent).not.toHaveBeenCalled();
  });

  it('remember the person for the next Place', async () => {
    await open();
    await userEvent.click(walkButton()!);
    await answerWith([9.99, 53.55]);
    expect(screen.getByText(/^About \d+ h( \d+ min)? on foot · \d+ km$/)).toBeInTheDocument();

    render(<Directions placeId="b" destination={DESTINATION} />);
    await userEvent.click(screen.getAllByRole('button', { name: 'Directions' })[1]);

    expect(screen.getByText(/^About \d+ h( \d+ min)? on foot · \d+ km$/)).toBeInTheDocument();
    expect(getCurrentPosition).toHaveBeenCalledOnce();
  });

  it('know the walk at once from Near me', async () => {
    setLocated(NEAR);
    await open();

    expect(screen.getByText(NEAR_TEXT)).toBeInTheDocument();
    expect(walkButton()).not.toBeInTheDocument();
    expect(getCurrentPosition).not.toHaveBeenCalled();
  });

  it.each([
    [1, 'We can’t see your location. You can allow it in your browser’s settings.'],
    [2, 'Your location isn’t available right now. Please try again.'],
    [3, 'Finding your location took too long. Please try again.'],
  ])('say why the person was not found (%d), keep the links and can ask again', async (code, message) => {
    await open();
    await userEvent.click(walkButton()!);
    await failWith(code);

    expect(screen.getByRole('status')).toHaveTextContent(message);
    expect(links()).toHaveLength(2);

    await userEvent.click(walkButton()!);
    expect(screen.queryByText(message)).not.toBeInTheDocument();
    await answerWith(NEAR);
    expect(screen.getByText(NEAR_TEXT)).toBeInTheDocument();
  });

  it('say nothing of an old failure when opened again', async () => {
    await open();
    await userEvent.click(walkButton()!);
    await failWith(3);

    await userEvent.click(button());
    await userEvent.click(button());

    expect(screen.getByRole('status')).toBeEmptyDOMElement();
    expect(walkButton()).toHaveTextContent('Show walking time');
  });
});
