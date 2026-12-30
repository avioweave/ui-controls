import {
  createContext,
  memo,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PropsWithChildren,
  type ReactNode,
} from 'react';
import { useLatestRef } from '../hooks/use-latest-ref.ts';
import { joinClassNames } from '../internal/join-class-names.ts';
import './notification-toast.css';
import type { ControlVariantSubset } from './control-variant.ts';

export type ToastVariant = ControlVariantSubset<
  'success' | 'warning' | 'danger' | 'info' | 'neutral'
>;

/**
 * Where the toast stack sits. Defaults to `bottom-end`. Pick a `top-*`
 * placement when the app owns the bottom edge (a sticky control bar, a
 * mobile D-pad) so notices never cover the controls.
 */
export type ToastPlacement =
  | 'bottom-end'
  | 'bottom-start'
  | 'bottom-center'
  | 'top-end'
  | 'top-start'
  | 'top-center';

const PLACEMENT_CLASSES: Record<ToastPlacement, string | undefined> = {
  'bottom-end': undefined,
  'bottom-start': 'kglab-toast-region-start',
  'bottom-center': 'kglab-toast-region-center',
  'top-end': 'kglab-toast-region-top',
  'top-start': 'kglab-toast-region-top kglab-toast-region-start',
  'top-center': 'kglab-toast-region-top kglab-toast-region-center',
};

type ToastEntry = {
  id: number;
  message: ReactNode;
  variant: ToastVariant;
  duration: number;
  exiting: boolean;
};

export type ShowToast = (
  message: ReactNode,
  options?: { variant?: ToastVariant; duration?: number }
) => void;

const VARIANT_ICONS: Record<ToastVariant, string> = {
  success: '✓',
  warning: '⚠',
  danger: '✕',
  info: 'ℹ',
  neutral: '•',
};

const EXIT_DURATION = 200;

const noop: ShowToast = () => undefined;
const ToastContext = createContext<ShowToast>(noop);

export function useToast(): ShowToast {
  return useContext(ToastContext);
}

const ToastItem = memo(function ToastItem(props: {
  entry: ToastEntry;
  onDismiss: (id: number) => void;
  dismissLabel?: string;
}) {
  const { entry, onDismiss } = props;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // The dismissal timer holds a deadline, and a restart moves that deadline to
  // now. `onDismiss` is read through a ref rather than depended on so the
  // deadline belongs to the toast: the provider's own `dismiss` is stable, but
  // that is this file's arrangement and not something the timer should rest on.
  const onDismissRef = useLatestRef(onDismiss);

  useEffect(() => {
    if (entry.duration > 0 && !entry.exiting) {
      const { id } = entry;
      timerRef.current = setTimeout(
        () => onDismissRef.current(id),
        entry.duration
      );
    }

    return () => {
      if (timerRef.current != null) {
        clearTimeout(timerRef.current);
      }
    };
  }, [entry.id, entry.duration, entry.exiting, onDismissRef]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={joinClassNames(
        'kglab-toast',
        `kglab-toast-${entry.variant}`,
        entry.exiting ? 'kglab-toast-exiting' : undefined
      )}
    >
      <span className="kglab-toast-icon" aria-hidden="true">
        {VARIANT_ICONS[entry.variant]}
      </span>
      <span className="kglab-toast-body">{entry.message}</span>
      <button
        type="button"
        className="kglab-toast-dismiss"
        onClick={() => onDismiss(entry.id)}
        aria-label={props.dismissLabel ?? 'Dismiss'}
      >
        ×
      </button>
    </div>
  );
});

export function ToastProvider(
  props: PropsWithChildren<{
    maxToasts?: number;
    dismissLabel?: string;
    regionLabel?: string;
    /** Defaults to `bottom-end`. */
    placement?: ToastPlacement;
    /**
     * Extra gap between the stack and its edge, e.g. the height of a sticky
     * bottom control bar. Any CSS length; numbers are treated as pixels.
     */
    offset?: string | number;
  }>
) {
  const maxToasts = props.maxToasts ?? 5;
  const placement = props.placement ?? 'bottom-end';
  const offset =
    typeof props.offset === 'number' ? `${props.offset}px` : props.offset;
  const [toasts, setToasts] = useState<ToastEntry[]>([]);
  const nextIdRef = useRef(1);
  const exitTimersRef = useRef(
    new Map<number, ReturnType<typeof setTimeout>>()
  );

  useEffect(() => {
    const timers = exitTimersRef.current;
    return () => {
      for (const timer of timers.values()) clearTimeout(timer);
      timers.clear();
    };
  }, []);

  const dismiss = useCallback((id: number) => {
    setToasts((current) =>
      current.map((t) =>
        t.id === id && !t.exiting ? { ...t, exiting: true } : t
      )
    );

    const existing = exitTimersRef.current.get(id);
    if (existing != null) clearTimeout(existing);

    const timer = setTimeout(() => {
      exitTimersRef.current.delete(id);
      setToasts((current) => current.filter((t) => t.id !== id));
    }, EXIT_DURATION);
    exitTimersRef.current.set(id, timer);
  }, []);

  const show: ShowToast = useCallback(
    (message, options) => {
      const id = nextIdRef.current++;
      const entry: ToastEntry = {
        id,
        message,
        variant: options?.variant ?? 'neutral',
        duration: options?.duration ?? 4000,
        exiting: false,
      };

      setToasts((current) => {
        const next = [...current, entry];
        if (next.length > maxToasts) {
          return next.slice(next.length - maxToasts);
        }
        return next;
      });
    },
    [maxToasts]
  );

  return (
    <ToastContext.Provider value={show}>
      {props.children}
      {toasts.length > 0 ? (
        <div
          className={joinClassNames(
            'kglab-toast-region',
            PLACEMENT_CLASSES[placement]
          )}
          aria-label={props.regionLabel ?? 'Notifications'}
          {...(offset === undefined
            ? {}
            : {
                style: {
                  '--kglab-toast-offset': offset,
                } as CSSProperties,
              })}
        >
          {toasts.map((entry) => (
            <ToastItem
              key={entry.id}
              entry={entry}
              onDismiss={dismiss}
              {...(props.dismissLabel != null
                ? { dismissLabel: props.dismissLabel }
                : undefined)}
            />
          ))}
        </div>
      ) : null}
    </ToastContext.Provider>
  );
}
