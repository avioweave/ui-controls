import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ChatMessage } from './chat-log.tsx';
import { ChatLog } from './chat-log.tsx';

function msg(
  id: number,
  text: string,
  overrides?: Partial<ChatMessage>
): ChatMessage {
  return { id, text, author: 'Player', ...overrides };
}

describe('ChatLog', () => {
  it('renders messages', () => {
    render(<ChatLog messages={[msg(1, 'Hello'), msg(2, 'World')]} />);

    const log = screen.getByRole('log');
    expect(within(log).getByText('Hello')).toBeInTheDocument();
    expect(within(log).getByText('World')).toBeInTheDocument();
  });

  it('renders author names', () => {
    render(<ChatLog messages={[msg(1, 'Hi', { author: 'Alice' })]} />);

    expect(screen.getByText('Alice')).toBeInTheDocument();
  });

  it('renders timestamps when provided', () => {
    const ts = new Date(2025, 0, 15, 14, 30).getTime();
    render(<ChatLog messages={[msg(1, 'Hi', { timestamp: ts })]} />);

    const log = screen.getByRole('log');
    expect(log.querySelector('.kglab-chat-time')).toBeInTheDocument();
  });

  it('omits timestamp element when not provided', () => {
    render(<ChatLog messages={[msg(1, 'Hi')]} />);

    const log = screen.getByRole('log');
    expect(log.querySelector('.kglab-chat-time')).not.toBeInTheDocument();
  });

  it('hides author for system messages', () => {
    render(
      <ChatLog
        messages={[
          msg(1, 'Server restarting', { variant: 'system', author: 'System' }),
        ]}
      />
    );

    expect(screen.queryByText('System')).not.toBeInTheDocument();
    expect(screen.getByText('Server restarting')).toBeInTheDocument();
  });

  it('applies variant class', () => {
    render(<ChatLog messages={[msg(1, 'Ouch', { variant: 'danger' })]} />);

    const entry = screen.getByText('Ouch').closest('.kglab-chat-entry');
    expect(entry).toHaveClass('kglab-chat-entry-danger');
  });

  it('applies system variant class', () => {
    render(<ChatLog messages={[msg(1, 'Joined', { variant: 'system' })]} />);

    const entry = screen.getByText('Joined').closest('.kglab-chat-entry');
    expect(entry).toHaveClass('kglab-chat-entry-system');
  });

  it('has role="log" with aria-live', () => {
    render(<ChatLog messages={[]} />);

    const log = screen.getByRole('log');
    expect(log).toHaveAttribute('aria-live', 'polite');
  });

  it('uses default aria-label', () => {
    render(<ChatLog messages={[]} />);

    expect(screen.getByLabelText('Chat')).toBeInTheDocument();
  });

  it('accepts custom aria-label', () => {
    render(<ChatLog messages={[]} ariaLabel="Party chat" />);

    expect(screen.getByLabelText('Party chat')).toBeInTheDocument();
  });

  it('applies maxHeight style', () => {
    render(<ChatLog messages={[]} maxHeight="300px" />);

    const log = screen.getByRole('log');
    expect(log.style.maxHeight).toBe('300px');
  });

  it('passes through className', () => {
    render(<ChatLog messages={[]} className="custom" />);

    expect(screen.getByRole('log')).toHaveClass('custom');
  });

  it('renders without author when omitted', () => {
    render(<ChatLog messages={[{ id: 1, text: 'Anonymous message' }]} />);

    expect(screen.getByText('Anonymous message')).toBeInTheDocument();
    expect(
      screen.getByRole('log').querySelector('.kglab-chat-author')
    ).not.toBeInTheDocument();
  });

  it('does not apply maxHeight style when not provided', () => {
    render(<ChatLog messages={[]} />);

    const log = screen.getByRole('log');
    expect(log.style.maxHeight).toBe('');
  });

  it('auto-scrolls when new messages arrive', () => {
    const { rerender } = render(
      <ChatLog messages={[msg(1, 'First')]} autoScroll />
    );

    const log = screen.getByRole('log');
    Object.defineProperty(log, 'scrollHeight', { value: 500, writable: true });
    Object.defineProperty(log, 'scrollTop', { value: 0, writable: true });

    rerender(
      <ChatLog messages={[msg(1, 'First'), msg(2, 'Second')]} autoScroll />
    );

    expect(log.scrollTop).toBe(500);
  });

  it('renders multiple variants together', () => {
    render(
      <ChatLog
        messages={[
          msg(1, 'Normal'),
          msg(2, 'Loot acquired', { variant: 'success' }),
          msg(3, 'Low health', { variant: 'warning' }),
          msg(4, 'You died', { variant: 'danger' }),
          msg(5, 'Server notice', { variant: 'system' }),
        ]}
      />
    );

    const log = screen.getByRole('log');
    const entries = log.querySelectorAll('.kglab-chat-entry');
    expect(entries).toHaveLength(5);
    expect(entries[1]).toHaveClass('kglab-chat-entry-success');
    expect(entries[2]).toHaveClass('kglab-chat-entry-warning');
    expect(entries[3]).toHaveClass('kglab-chat-entry-danger');
    expect(entries[4]).toHaveClass('kglab-chat-entry-system');
  });

  it('tracks scroll position via the scroll listener', () => {
    render(<ChatLog messages={[msg(1, 'Hello')]} />);

    const log = screen.getByRole('log');
    Object.defineProperty(log, 'scrollHeight', { value: 500 });
    Object.defineProperty(log, 'clientHeight', { value: 200 });
    Object.defineProperty(log, 'scrollTop', {
      value: 100,
      writable: true,
    });

    log.dispatchEvent(new Event('scroll'));

    expect(log.scrollTop).toBe(100);
  });

  it('applies info variant class', () => {
    render(<ChatLog messages={[msg(1, 'Update', { variant: 'info' })]} />);

    const entry = screen.getByText('Update').closest('.kglab-chat-entry');
    expect(entry).toHaveClass('kglab-chat-entry-info');
  });
});

describe('ChatLog locale', () => {
  it('formats timestamps for the locale it is given', () => {
    const at = Date.UTC(2026, 0, 2, 15, 4);

    render(
      <ChatLog messages={[msg(1, 'hi', { timestamp: at })]} locale="en-US" />
    );

    const shown = screen.getByText(/\d{1,2}:\d{2}/).textContent ?? '';
    expect(shown).toBe(
      new Intl.DateTimeFormat('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      }).format(at)
    );
  });
});
