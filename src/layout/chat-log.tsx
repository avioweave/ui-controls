import { memo, useEffect, useRef } from 'react';
import { joinClassNames } from '../internal/join-class-names.ts';
import {
  type FormatLocale,
  dateTimeFormat,
} from '../internal/format-locale.ts';
import './chat-log.css';
import type { ControlVariantSubset } from './control-variant.ts';

export type ChatMessageColorVariant = ControlVariantSubset<
  'neutral' | 'success' | 'warning' | 'danger' | 'info'
>;

/** `'system'` is a message kind, not a colour; it keeps its own styling. */
export type ChatMessageVariant = ChatMessageColorVariant | 'system';

export type ChatMessage = {
  id: string | number;
  author?: string;
  text: string;
  timestamp?: number;
  variant?: ChatMessageVariant;
};

const TIME_OPTIONS: Intl.DateTimeFormatOptions = {
  hour: '2-digit',
  minute: '2-digit',
};

export function ChatLog(props: {
  messages: readonly ChatMessage[];
  maxHeight?: string;
  autoScroll?: boolean;
  ariaLabel?: string;
  /** Locale for message timestamps. Omit to follow the browser. */
  locale?: FormatLocale;
  className?: string;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const atBottomRef = useRef(true);
  const prevCountRef = useRef(0);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    function onScroll() {
      if (!el) return;
      atBottomRef.current =
        el.scrollHeight - el.scrollTop - el.clientHeight < 2;
    }

    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const isNew = props.messages.length > prevCountRef.current;
    prevCountRef.current = props.messages.length;

    if (isNew && props.autoScroll !== false && atBottomRef.current) {
      el.scrollTop = el.scrollHeight;
    }
  }, [props.messages, props.autoScroll]);

  return (
    <div
      ref={scrollRef}
      className={joinClassNames('kglab-chat-log', props.className)}
      role="log"
      aria-label={props.ariaLabel ?? 'Chat'}
      aria-live="polite"
      style={props.maxHeight ? { maxHeight: props.maxHeight } : undefined}
    >
      {props.messages.map((msg) => (
        <ChatEntry key={msg.id} message={msg} locale={props.locale} />
      ))}
    </div>
  );
}

const ChatEntry = memo(function ChatEntry(props: {
  message: ChatMessage;
  locale: FormatLocale;
}) {
  const { message } = props;
  const variant = message.variant ?? 'neutral';
  const isSystem = variant === 'system';

  return (
    <div
      className={joinClassNames(
        'kglab-chat-entry',
        `kglab-chat-entry-${variant}`
      )}
    >
      {message.timestamp != null ? (
        <span className="kglab-chat-time" aria-hidden="true">
          {dateTimeFormat(props.locale, TIME_OPTIONS).format(message.timestamp)}
        </span>
      ) : null}
      {!isSystem && message.author ? (
        <span className="kglab-chat-author">{message.author}</span>
      ) : null}
      <span className="kglab-chat-text">{message.text}</span>
    </div>
  );
});
