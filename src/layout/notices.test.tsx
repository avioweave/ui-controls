import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ErrorText, NoteText, StatusText } from './notices.tsx';

describe('inline notices', () => {
  it('renders each notice tone with its own class', () => {
    render(
      <>
        <StatusText>Good</StatusText>
        <NoteText>Watch</NoteText>
        <ErrorText>Bad</ErrorText>
      </>
    );

    expect(screen.getByText('Good')).toHaveClass('kglab-inline-status');
    expect(screen.getByText('Watch')).toHaveClass('kglab-inline-note');
    expect(screen.getByText('Bad')).toHaveClass('kglab-inline-error');
  });
});

describe('inline notices with custom class names', () => {
  it('joins a custom class name onto each tone', () => {
    const { container } = render(
      <>
        <StatusText className="status-extra">Running</StatusText>
        <NoteText className="note-extra">Heads up</NoteText>
        <ErrorText className="error-extra">Failed</ErrorText>
      </>
    );

    expect(container.querySelector('.kglab-inline-status')).toHaveClass(
      'status-extra'
    );
    expect(container.querySelector('.kglab-inline-note')).toHaveClass(
      'note-extra'
    );
    expect(container.querySelector('.kglab-inline-error')).toHaveClass(
      'error-extra'
    );
  });
});
