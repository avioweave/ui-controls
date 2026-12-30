import { act, render, screen } from '@testing-library/react';
import { useState, type FormEvent } from 'react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ToastProvider,
  useToast,
  type ToastPlacement,
} from './notification-toast.tsx';

function ShowButton(props: {
  message: string;
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  duration?: number;
}) {
  const show = useToast();
  return (
    <button
      type="button"
      onClick={() => {
        const opts: {
          variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
          duration?: number;
        } = {};
        if (props.variant != null) opts.variant = props.variant;
        if (props.duration != null) opts.duration = props.duration;
        show(props.message, opts);
      }}
    >
      Show
    </button>
  );
}

describe('NotificationToast', () => {
  // Restore real timers even when an assertion throws, so a failure
  // cannot cascade into every later test in this file.
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows a toast when triggered', async () => {
    const user = userEvent.setup();

    render(
      <ToastProvider>
        <ShowButton message="Item collected" />
      </ToastProvider>
    );

    await user.click(screen.getByText('Show'));

    expect(screen.getByText('Item collected')).toBeInTheDocument();
  });

  it('applies variant class', async () => {
    const user = userEvent.setup();

    render(
      <ToastProvider>
        <ShowButton message="Victory!" variant="success" />
      </ToastProvider>
    );

    await user.click(screen.getByText('Show'));

    const toast = screen.getByText('Victory!').closest('.kglab-toast');
    expect(toast).toHaveClass('kglab-toast-success');
  });

  it('defaults to neutral variant', async () => {
    const user = userEvent.setup();

    render(
      <ToastProvider>
        <ShowButton message="Notice" />
      </ToastProvider>
    );

    await user.click(screen.getByText('Show'));

    const toast = screen.getByText('Notice').closest('.kglab-toast');
    expect(toast).toHaveClass('kglab-toast-neutral');
  });

  it('dismisses when clicking the dismiss button', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    render(
      <ToastProvider>
        <ShowButton message="Dismissable" duration={0} />
      </ToastProvider>
    );

    await user.click(screen.getByText('Show'));
    expect(screen.getByText('Dismissable')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Dismiss' }));

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(screen.queryByText('Dismissable')).not.toBeInTheDocument();
  });

  it('auto-dismisses after duration', () => {
    vi.useFakeTimers();

    function AutoDismiss() {
      const show = useToast();
      return (
        <button onClick={() => show('Fading', { duration: 2000 })}>Show</button>
      );
    }

    render(
      <ToastProvider>
        <AutoDismiss />
      </ToastProvider>
    );

    act(() => {
      screen.getByText('Show').click();
    });

    expect(screen.getByText('Fading')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(screen.queryByText('Fading')).not.toBeInTheDocument();
  });

  it('caps at maxToasts', async () => {
    const user = userEvent.setup();

    function MultiShow() {
      const show = useToast();
      return (
        <>
          <button onClick={() => show('A', { duration: 0 })}>A</button>
          <button onClick={() => show('B', { duration: 0 })}>B</button>
          <button onClick={() => show('C', { duration: 0 })}>C</button>
        </>
      );
    }

    render(
      <ToastProvider maxToasts={2}>
        <MultiShow />
      </ToastProvider>
    );

    await user.click(screen.getByText('A'));
    await user.click(screen.getByText('B'));
    await user.click(screen.getByText('C'));

    const toasts = screen.getAllByRole('status');
    expect(toasts).toHaveLength(2);
  });

  it('renders variant icons', async () => {
    const user = userEvent.setup();

    render(
      <ToastProvider>
        <ShowButton message="Check" variant="success" />
      </ToastProvider>
    );

    await user.click(screen.getByText('Show'));

    expect(screen.getByText('✓')).toBeInTheDocument();
  });

  it('renders the toast region with accessible label', async () => {
    const user = userEvent.setup();

    render(
      <ToastProvider>
        <ShowButton message="Hello" />
      </ToastProvider>
    );

    await user.click(screen.getByText('Show'));

    const region = screen.getByLabelText('Notifications');
    expect(region).toBeInTheDocument();
  });

  it('does not render region when no toasts', () => {
    render(
      <ToastProvider>
        <span>Empty</span>
      </ToastProvider>
    );

    expect(screen.queryByLabelText('Notifications')).not.toBeInTheDocument();
  });

  it('accepts a custom region label', async () => {
    const user = userEvent.setup();

    render(
      <ToastProvider regionLabel="Benachrichtigungen">
        <ShowButton message="Hallo" />
      </ToastProvider>
    );

    await user.click(screen.getByText('Show'));

    expect(screen.getByLabelText('Benachrichtigungen')).toBeInTheDocument();
  });

  it('accepts a custom dismiss label', async () => {
    const user = userEvent.setup();

    render(
      <ToastProvider dismissLabel="Schließen">
        <ShowButton message="Test" duration={0} />
      </ToastProvider>
    );

    await user.click(screen.getByText('Show'));

    expect(
      screen.getByRole('button', { name: 'Schließen' })
    ).toBeInTheDocument();
  });

  it('shows danger variant with × icon', async () => {
    const user = userEvent.setup();

    render(
      <ToastProvider>
        <ShowButton message="Error!" variant="danger" />
      </ToastProvider>
    );

    await user.click(screen.getByText('Show'));

    const toast = screen.getByText('Error!').closest('.kglab-toast');
    expect(toast).toHaveClass('kglab-toast-danger');
    expect(screen.getByText('✕')).toBeInTheDocument();
  });

  it('shows warning variant with ⚠ icon', async () => {
    const user = userEvent.setup();

    render(
      <ToastProvider>
        <ShowButton message="Caution" variant="warning" />
      </ToastProvider>
    );

    await user.click(screen.getByText('Show'));

    expect(screen.getByText('⚠')).toBeInTheDocument();
  });

  it('shows info variant with ℹ icon', async () => {
    const user = userEvent.setup();

    render(
      <ToastProvider>
        <ShowButton message="FYI" variant="info" />
      </ToastProvider>
    );

    await user.click(screen.getByText('Show'));

    expect(screen.getByText('ℹ')).toBeInTheDocument();
  });
});

describe('ToastProvider placement and offset', () => {
  async function showIn(props: {
    placement?: ToastPlacement;
    offset?: string | number;
  }) {
    const user = userEvent.setup();
    render(
      <ToastProvider {...props}>
        <ShowButton message="Hi" />
      </ToastProvider>
    );
    await user.click(screen.getByRole('button', { name: 'Show' }));
    return screen.getByLabelText('Notifications');
  }

  it('defaults to bottom-end with no placement modifier', async () => {
    const region = await showIn({});
    expect(region.className).toBe('kglab-toast-region');
    expect(region.style.getPropertyValue('--kglab-toast-offset')).toBe('');
  });

  it.each([
    ['bottom-start', ['kglab-toast-region-start']],
    ['bottom-center', ['kglab-toast-region-center']],
    ['top-end', ['kglab-toast-region-top']],
    ['top-start', ['kglab-toast-region-top', 'kglab-toast-region-start']],
    ['top-center', ['kglab-toast-region-top', 'kglab-toast-region-center']],
  ] as const)('applies %s classes', async (placement, expected) => {
    const region = await showIn({ placement });
    for (const cls of expected) expect(region).toHaveClass(cls);
  });

  it('sets a CSS length offset verbatim', async () => {
    const region = await showIn({ offset: '4.5rem' });
    expect(region.style.getPropertyValue('--kglab-toast-offset')).toBe(
      '4.5rem'
    );
  });

  it('treats a numeric offset as pixels', async () => {
    const region = await showIn({ offset: 72 });
    expect(region.style.getPropertyValue('--kglab-toast-offset')).toBe('72px');
  });

  it('keeps a zero offset rather than dropping it', async () => {
    const region = await showIn({ offset: 0 });
    expect(region.style.getPropertyValue('--kglab-toast-offset')).toBe('0px');
  });

  it('keeps its dismissal deadline while the host re-renders', () => {
    // The timer holds a deadline and a restart moves that deadline to now. The
    // provider's own `dismiss` is stable and the item is memoised, so this
    // passed before the fix too - but that was this file's arrangement rather
    // than something the deadline should rest on, so the guard is here.
    vi.useFakeTimers();

    try {
      function Host() {
        const toast = useToast();
        const [nonce, setNonce] = useState(0);

        return (
          <div>
            <button
              type="button"
              onClick={() => toast('Saved', { duration: 1000 })}
            >
              show
            </button>
            <button type="button" onClick={() => setNonce((one) => one + 1)}>
              {`repaint ${nonce}`}
            </button>
          </div>
        );
      }

      render(
        <ToastProvider>
          <Host />
        </ToastProvider>
      );

      act(() => {
        screen.getByText('show').click();
      });
      expect(screen.getByText('Saved')).toBeInTheDocument();

      // Ten repaints spread across the toast's second, each one an opportunity
      // to push the deadline out by another hundred milliseconds.
      for (let repaint = 0; repaint < 10; repaint += 1) {
        act(() => {
          screen.getByText(`repaint ${repaint}`).click();
          vi.advanceTimersByTime(100);
        });
      }

      act(() => {
        vi.advanceTimersByTime(500);
      });

      expect(screen.queryByText('Saved')).not.toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });
  it('does not submit a host form when a toast is dismissed', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());

    render(
      <form onSubmit={onSubmit}>
        <ToastProvider>
          <ShowButton message="Embedded" duration={0} />
        </ToastProvider>
      </form>
    );

    await user.click(screen.getByText('Show'));
    await user.click(screen.getByRole('button', { name: 'Dismiss' }));

    expect(onSubmit).not.toHaveBeenCalled();
  });
});
