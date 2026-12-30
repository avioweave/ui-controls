import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Accordion, CollapsibleSection } from './accordion.tsx';

const ITEMS = [
  { id: 'a', title: 'Section A', content: 'Content A' },
  { id: 'b', title: 'Section B', content: 'Content B' },
  { id: 'c', title: 'Section C', content: 'Content C' },
];

describe('Accordion', () => {
  it('renders all items collapsed by default', () => {
    render(<Accordion items={ITEMS} />);

    for (const item of ITEMS) {
      const trigger = screen.getByRole('button', { name: item.title });
      expect(trigger).toHaveAttribute('aria-expanded', 'false');
    }
  });

  it('expands a section on click', async () => {
    const user = userEvent.setup();
    render(<Accordion items={ITEMS} />);

    const trigger = screen.getByRole('button', { name: 'Section A' });
    await user.click(trigger);

    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });

  it('collapses other sections when not in multiple mode', async () => {
    const user = userEvent.setup();
    render(<Accordion items={ITEMS} />);

    await user.click(screen.getByRole('button', { name: 'Section A' }));
    await user.click(screen.getByRole('button', { name: 'Section B' }));

    expect(screen.getByRole('button', { name: 'Section A' })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
    expect(screen.getByRole('button', { name: 'Section B' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
  });

  it('allows multiple sections open when multiple is true', async () => {
    const user = userEvent.setup();
    render(<Accordion items={ITEMS} multiple />);

    await user.click(screen.getByRole('button', { name: 'Section A' }));
    await user.click(screen.getByRole('button', { name: 'Section B' }));

    expect(screen.getByRole('button', { name: 'Section A' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    expect(screen.getByRole('button', { name: 'Section B' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
  });

  it('respects defaultOpen', () => {
    render(<Accordion items={ITEMS} defaultOpen={['b']} />);

    expect(screen.getByRole('button', { name: 'Section A' })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
    expect(screen.getByRole('button', { name: 'Section B' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
  });

  it('toggles a section off when clicking it again', async () => {
    const user = userEvent.setup();
    render(<Accordion items={ITEMS} />);

    const trigger = screen.getByRole('button', { name: 'Section A' });
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('links trigger and panel with aria-controls', () => {
    render(<Accordion items={ITEMS} />);

    const trigger = screen.getByRole('button', { name: 'Section A' });
    const panelId = trigger.getAttribute('aria-controls');
    expect(panelId).toBeTruthy();

    const panel = document.getElementById(panelId!);
    expect(panel).toHaveAttribute('role', 'region');
    expect(panel).toHaveAttribute('aria-labelledby', trigger.id);
  });
});

describe('CollapsibleSection', () => {
  it('starts collapsed by default', () => {
    render(
      <CollapsibleSection title="Settings">
        <p>Content</p>
      </CollapsibleSection>
    );

    const trigger = screen.getByRole('button', { name: 'Settings' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('starts expanded when defaultOpen is true', () => {
    render(
      <CollapsibleSection title="Settings" defaultOpen>
        <p>Content</p>
      </CollapsibleSection>
    );

    const trigger = screen.getByRole('button', { name: 'Settings' });
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });

  it('toggles on click', async () => {
    const user = userEvent.setup();
    render(
      <CollapsibleSection title="Settings">
        <p>Content</p>
      </CollapsibleSection>
    );

    const trigger = screen.getByRole('button', { name: 'Settings' });
    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'true');

    await user.click(trigger);
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });
});
