import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Field } from './field.tsx';

describe('Field', () => {
  it('labels its child control and renders an optional hint', () => {
    render(
      <Field label="Name" hint="Any free text.">
        <input />
      </Field>
    );

    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Any free text.')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('shows an error message instead of the hint when invalid', () => {
    render(
      <Field label="Email" hint="Enter your email" error="Required field">
        <input />
      </Field>
    );

    expect(screen.getByText('Required field')).toBeInTheDocument();
    expect(screen.queryByText('Enter your email')).not.toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Required field');
  });

  it('applies the invalid class when error is present', () => {
    const { container } = render(
      <Field label="Email" error="Invalid">
        <input />
      </Field>
    );

    expect(container.querySelector('.kglab-field-invalid')).toBeInTheDocument();
  });

  it('shows a required indicator when required is true', () => {
    render(
      <Field label="Name" required>
        <input />
      </Field>
    );

    expect(screen.getByText('*')).toBeInTheDocument();
  });

  it('does not show error or required by default', () => {
    const { container } = render(
      <Field label="Name">
        <input />
      </Field>
    );

    expect(container.querySelector('.kglab-field-invalid')).toBeNull();
    expect(container.querySelector('.kglab-field-required')).toBeNull();
    expect(container.querySelector('.kglab-field-error')).toBeNull();
  });
  it('names the control from the label alone, not from the hint beside it', () => {
    render(
      <Field label="Name" hint="Any free text." descriptionId="name-hint">
        <input />
      </Field>
    );

    // The hint used to sit inside the `<label>`, where a wrapping label reads
    // it into the name it computes from its text content (#366).
    expect(screen.getByRole('textbox')).toHaveAccessibleName('Name');
    expect(screen.getByText('Any free text.')).toHaveAttribute(
      'id',
      'name-hint'
    );
  });

  it('keeps the description outside the labelling element', () => {
    const { container } = render(
      <Field label="Name" hint="Any free text." descriptionId="name-hint">
        <input />
      </Field>
    );

    expect(container.querySelector('label .kglab-field-hint')).toBeNull();
    expect(
      container.querySelector('.kglab-field > .kglab-field-hint')
    ).not.toBeNull();
  });

  it('gives the error the same id, so one reference covers both', () => {
    render(
      <Field
        label="Email"
        hint="Enter your email"
        error="Required field"
        descriptionId="email-note"
      >
        <input />
      </Field>
    );

    expect(screen.getByRole('alert')).toHaveAttribute('id', 'email-note');
  });
});
