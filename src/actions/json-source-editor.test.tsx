import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { JsonSourceEditor } from './json-source-editor.tsx';

describe('JsonSourceEditor', () => {
  it('renders actions, upload field, textarea, and loaded file note', () => {
    render(
      <JsonSourceEditor
        actions={[{ label: 'Reset', onClick: vi.fn() }]}
        onFileChange={vi.fn()}
        textareaHint="Paste raw JSON."
        textareaValue='{"ok":true}'
        setTextareaValue={vi.fn()}
        loadedFileName="pack.json"
      />
    );

    expect(screen.getByRole('button', { name: 'Reset' })).toBeInTheDocument();
    expect(screen.getByText('Loaded file:')).toBeInTheDocument();
    expect(screen.getByDisplayValue('{"ok":true}')).toBeInTheDocument();
    expect(screen.getByText('Upload JSON')).toBeInTheDocument();
  });

  it('omits the loaded file note when no file is loaded', () => {
    render(
      <JsonSourceEditor
        actions={[]}
        onFileChange={vi.fn()}
        textareaHint="Paste raw JSON."
        textareaValue=""
        setTextareaValue={vi.fn()}
      />
    );

    expect(screen.queryByText('Loaded file:')).not.toBeInTheDocument();
  });
});

describe('JsonSourceEditor optional props', () => {
  it('applies custom accept, labels, rows, and placeholder', () => {
    const { container } = render(
      <JsonSourceEditor
        actions={[{ label: 'Clear', onClick: vi.fn() }]}
        onFileChange={vi.fn()}
        fileAccept="text/plain"
        uploadLabel="Load file"
        textareaLabel="Source"
        textareaHint="Paste JSON"
        textareaValue="{}"
        setTextareaValue={vi.fn()}
        textareaRows={12}
        textareaPlaceholder="Paste here"
        className="json-editor"
        uploadClassName="upload"
      />
    );

    const textarea = screen.getByRole('textbox');

    expect(container.querySelector('input[type="file"]')).toHaveAttribute(
      'accept',
      'text/plain'
    );
    expect(screen.getByText('Load file')).toBeInTheDocument();
    expect(textarea).toHaveAttribute('rows', '12');
    expect(textarea).toHaveAttribute('placeholder', 'Paste here');
    expect(container.querySelector('.json-editor')).toBeInTheDocument();
    expect(container.querySelector('.upload')).toBeInTheDocument();
  });
});
