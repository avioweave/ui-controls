import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Chip } from './chip.tsx';

describe('Chip', () => {
  it('renders children', () => {
    render(<Chip>Fire</Chip>);
    expect(screen.getByText('Fire')).toBeInTheDocument();
  });

  it('renders as a span by default', () => {
    render(<Chip>Tag</Chip>);
    expect(screen.getByText('Tag').tagName).toBe('SPAN');
  });

  it('renders as a button when onClick is provided', () => {
    render(<Chip onClick={() => undefined}>Click me</Chip>);
    expect(
      screen.getByRole('button', { name: 'Click me' })
    ).toBeInTheDocument();
  });

  it('calls onClick when clicked', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(<Chip onClick={onClick}>Clickable</Chip>);
    await user.click(screen.getByRole('button', { name: 'Clickable' }));

    expect(onClick).toHaveBeenCalledOnce();
  });

  it('applies variant class', () => {
    render(<Chip variant="danger">Alert</Chip>);
    expect(screen.getByText('Alert')).toHaveClass('kglab-chip-danger');
  });

  it('does not apply variant class for neutral', () => {
    render(<Chip variant="neutral">Plain</Chip>);
    const el = screen.getByText('Plain');
    expect(el).toHaveClass('kglab-chip');
    expect(el).not.toHaveClass('kglab-chip-neutral');
  });

  it('applies selected class', () => {
    render(
      <Chip onClick={() => undefined} selected>
        Active
      </Chip>
    );
    expect(screen.getByRole('button')).toHaveClass('kglab-chip-selected');
  });

  it('sets aria-pressed when clickable and selected', () => {
    render(
      <Chip onClick={() => undefined} selected>
        Pressed
      </Chip>
    );
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
  });

  it('does not set aria-pressed when selected is not provided', () => {
    render(<Chip onClick={() => undefined}>Not toggle</Chip>);
    expect(screen.getByRole('button')).not.toHaveAttribute('aria-pressed');
  });

  it('sets aria-pressed to false when selected is explicitly false', () => {
    render(
      <Chip onClick={() => undefined} selected={false}>
        Deselected
      </Chip>
    );
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false');
  });

  it('renders icon', () => {
    render(<Chip icon="🔥">Fire</Chip>);
    expect(screen.getByText('🔥')).toBeInTheDocument();
  });

  it('hides icon from screen readers', () => {
    render(<Chip icon="⚡">Zap</Chip>);
    expect(screen.getByText('⚡')).toHaveAttribute('aria-hidden', 'true');
  });

  it('renders dismiss button when onDismiss is provided', () => {
    render(<Chip onDismiss={() => undefined}>Remove me</Chip>);
    expect(screen.getByRole('button', { name: 'Remove' })).toBeInTheDocument();
  });

  it('calls onDismiss when dismiss button is clicked', async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();

    render(<Chip onDismiss={onDismiss}>Removable</Chip>);
    await user.click(screen.getByRole('button', { name: 'Remove' }));

    expect(onDismiss).toHaveBeenCalledOnce();
  });

  it('does not fire onClick when dismiss is clicked', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onDismiss = vi.fn();

    render(
      <Chip onClick={onClick} onDismiss={onDismiss}>
        Both
      </Chip>
    );
    await user.click(screen.getByRole('button', { name: 'Remove' }));

    expect(onDismiss).toHaveBeenCalledOnce();
    expect(onClick).not.toHaveBeenCalled();
  });

  it('avoids nested buttons when onClick and onDismiss are both set', () => {
    const { container } = render(
      <Chip onClick={() => undefined} onDismiss={() => undefined}>
        Combo
      </Chip>
    );

    const outer = container.querySelector('.kglab-chip')!;
    expect(outer.tagName).toBe('SPAN');
    expect(outer).toHaveAttribute('role', 'button');
    expect(outer.querySelector('button')).toBeInTheDocument();
  });

  it('activates via keyboard when using span with role=button', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <Chip onClick={onClick} onDismiss={() => undefined}>
        Keyboard
      </Chip>
    );

    const chip = screen.getByRole('button', { name: /Keyboard/ });
    chip.focus();
    await user.keyboard('{Enter}');

    expect(onClick).toHaveBeenCalledOnce();
  });

  it('activates via space key when using span with role=button', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <Chip onClick={onClick} onDismiss={() => undefined}>
        Spaceable
      </Chip>
    );

    const chip = screen.getByRole('button', { name: /Spaceable/ });
    chip.focus();
    await user.keyboard(' ');

    expect(onClick).toHaveBeenCalledOnce();
  });

  it('accepts a custom dismiss label', () => {
    render(
      <Chip onDismiss={() => undefined} dismissLabel="Entfernen">
        Tag
      </Chip>
    );
    expect(
      screen.getByRole('button', { name: 'Entfernen' })
    ).toBeInTheDocument();
  });

  it('applies custom className', () => {
    render(<Chip className="my-chip">Custom</Chip>);
    expect(screen.getByText('Custom')).toHaveClass('kglab-chip', 'my-chip');
  });
  /** `Ctrl+Enter` belongs to the browser, not the chip. */
  it('leaves a modified activation to the browser', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    render(
      <Chip onClick={onClick} onDismiss={() => undefined}>
        Keyboard
      </Chip>
    );

    const chip = screen.getByRole('button', { name: /Keyboard/ });
    chip.focus();
    await user.keyboard('{Control>}{Enter}{/Control}');

    expect(onClick).not.toHaveBeenCalled();
  });
});
