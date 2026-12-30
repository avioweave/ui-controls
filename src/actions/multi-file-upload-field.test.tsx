import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { FileEntry } from './multi-file-upload-field.tsx';
import { MultiFileUploadField } from './multi-file-upload-field.tsx';
import { AudioCueProvider } from '../audio/audio-cue-provider.tsx';

function makeFile(name: string, content = 'data', type = 'text/plain'): File {
  return new File([content], name, { type });
}

function getInput(container: HTMLElement): HTMLInputElement {
  return container.querySelector<HTMLInputElement>('input[type="file"]')!;
}

describe('MultiFileUploadField', () => {
  it('renders a file input with multiple attribute', () => {
    const { container } = render(<MultiFileUploadField label="Upload files" />);

    const input = getInput(container);
    expect(input).toHaveAttribute('type', 'file');
    expect(input).toHaveAttribute('multiple');
  });

  it('shows file entries after selection', async () => {
    const user = userEvent.setup();
    const { container } = render(<MultiFileUploadField label="Upload files" />);

    await user.upload(getInput(container), [
      makeFile('alpha.txt'),
      makeFile('beta.txt'),
    ]);

    expect(screen.getByText('alpha.txt')).toBeInTheDocument();
    expect(screen.getByText('beta.txt')).toBeInTheDocument();
  });

  it('calls onChange with file entries', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn<(files: FileEntry[]) => void>();
    const { container } = render(
      <MultiFileUploadField label="Upload" onChange={onChange} />
    );

    await user.upload(getInput(container), [makeFile('a.txt')]);

    expect(onChange).toHaveBeenCalledTimes(1);
    const entries = onChange.mock.calls[0]![0];
    expect(entries).toHaveLength(1);
    expect(entries[0]!.file.name).toBe('a.txt');
  });

  it('accumulates files across multiple selections', async () => {
    const user = userEvent.setup();
    const { container } = render(<MultiFileUploadField label="Upload" />);

    await user.upload(getInput(container), [makeFile('first.txt')]);
    await user.upload(getInput(container), [makeFile('second.txt')]);

    expect(screen.getByText('first.txt')).toBeInTheDocument();
    expect(screen.getByText('second.txt')).toBeInTheDocument();
  });

  it('removes a single file entry', async () => {
    const user = userEvent.setup();
    const { container } = render(<MultiFileUploadField label="Upload" />);

    await user.upload(getInput(container), [
      makeFile('keep.txt'),
      makeFile('remove.txt'),
    ]);

    await user.click(screen.getByLabelText('Remove remove.txt'));
    expect(screen.queryByText('remove.txt')).not.toBeInTheDocument();
    expect(screen.getByText('keep.txt')).toBeInTheDocument();
  });

  it('clears all files', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn<(files: FileEntry[]) => void>();
    const { container } = render(
      <MultiFileUploadField label="Upload" onChange={onChange} />
    );

    await user.upload(getInput(container), [
      makeFile('a.txt'),
      makeFile('b.txt'),
    ]);

    await user.click(screen.getByText('Clear all'));
    expect(screen.queryByText('a.txt')).not.toBeInTheDocument();
    expect(screen.queryByText('b.txt')).not.toBeInTheDocument();
    expect(onChange).toHaveBeenLastCalledWith([]);
  });

  describe('showFileSize', () => {
    it('shows file sizes', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <MultiFileUploadField label="Upload" showFileSize />
      );

      await user.upload(getInput(container), [
        new File(['x'.repeat(2048)], 'big.bin', {
          type: 'application/octet-stream',
        }),
      ]);

      expect(screen.getByText('2 KB')).toBeInTheDocument();
    });
  });

  describe('showFileIcon', () => {
    it('shows file extension icons', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <MultiFileUploadField label="Upload" showFileIcon />
      );

      await user.upload(getInput(container), [
        makeFile('data.json', '{}', 'application/json'),
      ]);
      expect(screen.getByText('json')).toBeInTheDocument();
    });
  });

  describe('showTotalSize', () => {
    it('shows total file count and size', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <MultiFileUploadField label="Upload" showTotalSize />
      );

      await user.upload(getInput(container), [
        makeFile('a.txt'),
        makeFile('b.txt'),
      ]);

      expect(screen.getByText(/2 files/)).toBeInTheDocument();
    });

    it('uses singular for one file', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <MultiFileUploadField label="Upload" showTotalSize />
      );

      await user.upload(getInput(container), [makeFile('solo.txt')]);
      expect(screen.getByText(/1 file ·/)).toBeInTheDocument();
    });
  });

  describe('warnDuplicates', () => {
    it('warns about duplicate file names', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <MultiFileUploadField label="Upload" warnDuplicates />
      );

      await user.upload(getInput(container), [
        makeFile('same.txt', 'v1'),
        makeFile('same.txt', 'v2'),
      ]);

      const warnings = screen.getAllByText('Duplicate file name');
      expect(warnings.length).toBe(2);
    });

    it('uses custom warning text', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <MultiFileUploadField
          label="Upload"
          warnDuplicates
          duplicateWarning="Name conflict"
        />
      );

      await user.upload(getInput(container), [
        makeFile('dup.txt', 'a'),
        makeFile('dup.txt', 'b'),
      ]);

      expect(screen.getAllByText('Name conflict').length).toBe(2);
    });
  });

  describe('maxVisible', () => {
    it('limits visible entries and shows count of hidden', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <MultiFileUploadField label="Upload" maxVisible={2} />
      );

      await user.upload(getInput(container), [
        makeFile('a.txt'),
        makeFile('b.txt'),
        makeFile('c.txt'),
        makeFile('d.txt'),
      ]);

      expect(screen.getByText('a.txt')).toBeInTheDocument();
      expect(screen.getByText('b.txt')).toBeInTheDocument();
      expect(screen.queryByText('c.txt')).not.toBeInTheDocument();
      expect(screen.getByText('+2 more')).toBeInTheDocument();
    });
  });

  describe('maxFileNameLength', () => {
    it('truncates file names from the beginning', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <MultiFileUploadField label="Upload" maxFileNameLength={10} />
      );

      await user.upload(getInput(container), [
        makeFile('long-file-name-here.txt'),
      ]);

      expect(screen.getByText('…-here.txt')).toBeInTheDocument();
    });
  });

  describe('checkbox', () => {
    it('renders a checkbox when label is provided', () => {
      const onCheck = vi.fn<(checked: boolean) => void>();
      render(
        <MultiFileUploadField
          label="Upload"
          checkboxLabel="Overwrite existing"
          checkboxChecked={false}
          onCheckboxChange={onCheck}
        />
      );

      expect(screen.getByLabelText('Overwrite existing')).toBeInTheDocument();
    });

    it('calls onCheckboxChange when toggled', async () => {
      const user = userEvent.setup();
      const onCheck = vi.fn<(checked: boolean) => void>();
      render(
        <MultiFileUploadField
          label="Upload"
          checkboxLabel="Replace"
          checkboxChecked={false}
          onCheckboxChange={onCheck}
        />
      );

      await user.click(screen.getByLabelText('Replace'));
      expect(onCheck).toHaveBeenCalledWith(true);
    });
  });

  describe('drag and drop', () => {
    it('renders a drop zone by default', () => {
      const { container } = render(<MultiFileUploadField label="Upload" />);

      expect(
        container.querySelector('.kglab-file-upload-dropzone')
      ).toBeInTheDocument();
    });

    it('accepts dropped files', () => {
      const onChange = vi.fn<(files: FileEntry[]) => void>();
      const { container } = render(
        <MultiFileUploadField label="Upload" onChange={onChange} />
      );

      const dropzone = container.querySelector('.kglab-file-upload-dropzone')!;
      fireEvent.drop(dropzone, {
        dataTransfer: { files: [makeFile('dropped.txt')] },
      });

      const droppedEntries = onChange.mock.calls[0]![0];
      expect(droppedEntries).toHaveLength(1);
      expect(droppedEntries[0]!.file.name).toBe('dropped.txt');
    });

    it('filters dropped files by accept', () => {
      const onChange = vi.fn<(files: FileEntry[]) => void>();
      const { container } = render(
        <MultiFileUploadField
          label="Upload"
          accept=".json"
          onChange={onChange}
        />
      );

      const dropzone = container.querySelector('.kglab-file-upload-dropzone')!;
      fireEvent.drop(dropzone, {
        dataTransfer: {
          files: [
            makeFile('skip.txt'),
            makeFile('keep.json', '{}', 'application/json'),
          ],
        },
      });

      const entries = onChange.mock.calls[0]![0];
      expect(entries).toHaveLength(1);
      expect(entries[0]!.file.name).toBe('keep.json');
    });

    it('highlights on dragover', () => {
      const { container } = render(<MultiFileUploadField label="Upload" />);

      const dropzone = container.querySelector('.kglab-file-upload-dropzone')!;
      fireEvent.dragOver(dropzone, { dataTransfer: { files: [] } });
      expect(dropzone).toHaveClass('kglab-file-upload-dropzone-active');

      fireEvent.dragLeave(dropzone);
      expect(dropzone).not.toHaveClass('kglab-file-upload-dropzone-active');
    });
  });

  describe('checkbox without checkboxChecked', () => {
    it('defaults to unchecked when checkboxChecked is not provided', () => {
      render(<MultiFileUploadField label="Upload" checkboxLabel="Confirm" />);

      const checkbox = screen.getByLabelText('Confirm');
      expect(checkbox).not.toBeChecked();
    });
  });

  describe('accept filter', () => {
    it('passes accept to the input element', () => {
      const { container } = render(
        <MultiFileUploadField label="Upload" accept="image/*,.pdf" />
      );

      expect(getInput(container)).toHaveAttribute('accept', 'image/*,.pdf');
    });
  });

  describe('variant', () => {
    it('passes the variant to the styled label', () => {
      render(<MultiFileUploadField label="Upload" variant="primary" />);

      expect(screen.getByText('Upload')).toHaveClass(
        'kglab-action-button--primary'
      );
    });
  });

  describe('localization', () => {
    it('uses custom labels', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <MultiFileUploadField
          label="Upload"
          clearAllLabel="Remove all"
          clearLabel="Delete"
          dropLabel="Drag here"
        />
      );

      expect(screen.getByText('Drag here')).toBeInTheDocument();

      await user.upload(getInput(container), [makeFile('x.txt')]);
      expect(screen.getByLabelText('Delete x.txt')).toBeInTheDocument();
      expect(screen.getByText('Remove all')).toBeInTheDocument();
    });
  });

  describe('enableDragDrop false', () => {
    it('renders without a drop zone', () => {
      const { container } = render(
        <MultiFileUploadField label="Upload" enableDragDrop={false} />
      );

      expect(
        container.querySelector('.kglab-file-upload-dropzone')
      ).not.toBeInTheDocument();
    });
  });

  describe('accept wildcard matching', () => {
    it('accepts files matching wildcard MIME type', () => {
      const onChange = vi.fn<(files: FileEntry[]) => void>();
      const { container } = render(
        <MultiFileUploadField
          label="Upload"
          accept="image/*"
          onChange={onChange}
        />
      );

      const dropzone = container.querySelector('.kglab-file-upload-dropzone')!;
      fireEvent.drop(dropzone, {
        dataTransfer: {
          files: [
            new File(['img'], 'photo.png', { type: 'image/png' }),
            makeFile('readme.txt'),
          ],
        },
      });

      const entries = onChange.mock.calls[0]![0];
      expect(entries).toHaveLength(1);
      expect(entries[0]!.file.name).toBe('photo.png');
    });

    it('accepts files matching exact MIME type', () => {
      const onChange = vi.fn<(files: FileEntry[]) => void>();
      const { container } = render(
        <MultiFileUploadField
          label="Upload"
          accept="application/json"
          onChange={onChange}
        />
      );

      const dropzone = container.querySelector('.kglab-file-upload-dropzone')!;
      fireEvent.drop(dropzone, {
        dataTransfer: {
          files: [new File(['{}'], 'data.json', { type: 'application/json' })],
        },
      });

      const entries = onChange.mock.calls[0]![0];
      expect(entries).toHaveLength(1);
      expect(entries[0]!.file.name).toBe('data.json');
    });
  });

  describe('keyboard navigation', () => {
    it('opens file dialog on Enter key in drop zone', () => {
      const { container } = render(<MultiFileUploadField label="Upload" />);

      const input = getInput(container);
      const clickSpy = vi.spyOn(input, 'click');

      const dropzone = container.querySelector('.kglab-file-upload-dropzone')!;
      fireEvent.keyDown(dropzone, { key: 'Enter' });
      expect(clickSpy).toHaveBeenCalled();
      clickSpy.mockRestore();
    });

    it('opens file dialog on Space key in drop zone', () => {
      const { container } = render(<MultiFileUploadField label="Upload" />);

      const input = getInput(container);
      const clickSpy = vi.spyOn(input, 'click');

      const dropzone = container.querySelector('.kglab-file-upload-dropzone')!;
      fireEvent.keyDown(dropzone, { key: ' ' });
      expect(clickSpy).toHaveBeenCalled();
      clickSpy.mockRestore();
    });

    it('ignores other keys in drop zone', () => {
      const { container } = render(<MultiFileUploadField label="Upload" />);

      const input = getInput(container);
      const clickSpy = vi.spyOn(input, 'click');

      const dropzone = container.querySelector('.kglab-file-upload-dropzone')!;
      fireEvent.keyDown(dropzone, { key: 'Tab' });
      expect(clickSpy).not.toHaveBeenCalled();
      clickSpy.mockRestore();
    });
  });

  describe('overall progress', () => {
    it('shows overall progress bar when enabled and files present', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <MultiFileUploadField label="Upload" showOverallProgress />
      );

      await user.upload(getInput(container), [makeFile('a.txt')]);

      const bar = container.querySelector(
        '.kglab-multi-file-overall-progress [role="progressbar"]'
      );
      expect(bar).toBeInTheDocument();
    });
  });

  describe('file icon without extension', () => {
    it('does not show icon for extensionless files', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <MultiFileUploadField label="Upload" showFileIcon />
      );

      await user.upload(getInput(container), [
        new File(['data'], 'Makefile', { type: 'application/octet-stream' }),
      ]);

      expect(
        container.querySelector('.kglab-file-upload-icon')
      ).not.toBeInTheDocument();
    });
  });

  describe('empty drop', () => {
    it('does nothing when no files are dropped', () => {
      const onChange = vi.fn<(files: FileEntry[]) => void>();
      const { container } = render(
        <MultiFileUploadField label="Upload" onChange={onChange} />
      );

      const dropzone = container.querySelector('.kglab-file-upload-dropzone')!;
      fireEvent.drop(dropzone, {
        dataTransfer: { files: [] },
      });

      expect(onChange).not.toHaveBeenCalled();
    });
  });

  describe('warnDuplicates disabled', () => {
    it('does not warn about duplicate names when disabled', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <MultiFileUploadField label="Upload" warnDuplicates={false} />
      );

      await user.upload(getInput(container), [
        makeFile('same.txt', 'v1'),
        makeFile('same.txt', 'v2'),
      ]);

      expect(screen.queryByText('Duplicate file name')).not.toBeInTheDocument();
    });
  });

  describe('showClearAll disabled', () => {
    it('hides clear all button when disabled', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <MultiFileUploadField label="Upload" showClearAll={false} />
      );

      await user.upload(getInput(container), [makeFile('a.txt')]);
      expect(screen.queryByText('Clear all')).not.toBeInTheDocument();
    });
  });

  describe('showTotalSize disabled', () => {
    it('hides total size when disabled', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <MultiFileUploadField label="Upload" showTotalSize={false} />
      );

      await user.upload(getInput(container), [makeFile('a.txt')]);
      expect(screen.queryByText(/1 file/)).not.toBeInTheDocument();
    });
  });

  describe('showFileSize disabled', () => {
    it('hides file sizes when disabled', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <MultiFileUploadField label="Upload" showFileSize={false} />
      );

      await user.upload(getInput(container), [makeFile('a.txt')]);
      expect(
        container.querySelector('.kglab-file-upload-size')
      ).not.toBeInTheDocument();
    });
  });

  describe('showFileIcon disabled', () => {
    it('hides file icons when disabled', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <MultiFileUploadField label="Upload" showFileIcon={false} />
      );

      await user.upload(getInput(container), [
        makeFile('a.json', '{}', 'application/json'),
      ]);
      expect(
        container.querySelector('.kglab-file-upload-icon')
      ).not.toBeInTheDocument();
    });
    /** `Ctrl+Enter` and `Alt+Space` belong to the browser, not the drop zone. */
    it('leaves a modified activation to the browser', () => {
      const { container } = render(<MultiFileUploadField label="Upload" />);

      const input = getInput(container);
      const clickSpy = vi.spyOn(input, 'click');

      const dropzone = container.querySelector('.kglab-file-upload-dropzone')!;
      fireEvent.keyDown(dropzone, { key: 'Enter', ctrlKey: true });

      expect(clickSpy).not.toHaveBeenCalled();
      clickSpy.mockRestore();
    });
  });
});

describe('MultiFileUploadField audio cues', () => {
  it('emits selection and removal cues', async () => {
    const onCue = vi.fn();
    const user = userEvent.setup();
    const { container } = render(
      <AudioCueProvider onCue={onCue}>
        <MultiFileUploadField label="Upload" />
      </AudioCueProvider>
    );
    await user.upload(getInput(container), makeFile('doc.txt'));
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.file-select' })
    );
    await user.click(screen.getByRole('button', { name: /Remove doc.txt/ }));
    expect(onCue).toHaveBeenLastCalledWith(
      expect.objectContaining({ name: 'ui.file-remove' })
    );
  });

  it('prevents the browser default when a drop is blocked', () => {
    const { container } = render(
      <AudioCueProvider onCue={vi.fn()}>
        <MultiFileUploadField label="Upload" disabled />
      </AudioCueProvider>
    );

    const dropzone = container.querySelector('.kglab-file-upload-dropzone')!;
    const drop = new Event('drop', { bubbles: true, cancelable: true });
    Object.defineProperty(drop, 'dataTransfer', {
      value: { files: [makeFile('dropped.txt')] },
    });
    fireEvent(dropzone, drop);

    expect(drop.defaultPrevented).toBe(true);
  });

  it('honours disabled changes before handling a drop', async () => {
    const onCue = vi.fn();
    const user = userEvent.setup();
    const { container, rerender } = render(
      <AudioCueProvider onCue={onCue}>
        <MultiFileUploadField label="Upload" />
      </AudioCueProvider>
    );
    await user.upload(getInput(container), makeFile('existing.txt'));
    rerender(
      <AudioCueProvider onCue={onCue}>
        <MultiFileUploadField label="Upload" disabled />
      </AudioCueProvider>
    );

    const dropzone = container.querySelector('.kglab-file-upload-dropzone')!;
    fireEvent.drop(dropzone, {
      dataTransfer: { files: [makeFile('late.txt')] },
    });

    expect(screen.getByText('existing.txt')).toBeInTheDocument();
    expect(screen.queryByText('late.txt')).not.toBeInTheDocument();
    expect(onCue).toHaveBeenLastCalledWith(
      expect.objectContaining({ name: 'ui.blocked' })
    );
  });

  it('emits one removal cue per click when updaters are double-invoked', async () => {
    const onCue = vi.fn();
    const user = userEvent.setup();
    const { container } = render(
      <StrictMode>
        <AudioCueProvider onCue={onCue}>
          <MultiFileUploadField label="Upload" />
        </AudioCueProvider>
      </StrictMode>
    );
    await user.upload(getInput(container), makeFile('doc.txt'));
    onCue.mockClear();

    await user.click(screen.getByRole('button', { name: /Remove doc.txt/ }));

    const removals = onCue.mock.calls.filter(
      (call) => (call[0] as { name: string }).name === 'ui.file-remove'
    );
    expect(removals).toHaveLength(1);
  });

  it('blocks a drop after disabled turns on', () => {
    const { container, rerender } = render(
      <AudioCueProvider onCue={vi.fn()}>
        <MultiFileUploadField label="Upload" />
      </AudioCueProvider>
    );
    rerender(
      <AudioCueProvider onCue={vi.fn()}>
        <MultiFileUploadField label="Upload" disabled />
      </AudioCueProvider>
    );

    const dropzone = container.querySelector('.kglab-file-upload-dropzone')!;
    fireEvent.drop(dropzone, {
      dataTransfer: { files: [makeFile('late.txt')] },
    });

    expect(screen.queryByText('late.txt')).toBeNull();
  });

  it('accepts a selection and a clear after disabled turns off', async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(
      <AudioCueProvider onCue={vi.fn()}>
        <MultiFileUploadField label="Upload" disabled />
      </AudioCueProvider>
    );
    rerender(
      <AudioCueProvider onCue={vi.fn()}>
        <MultiFileUploadField label="Upload" />
      </AudioCueProvider>
    );

    await user.upload(getInput(container), makeFile('freed.txt'));
    expect(screen.getByText('freed.txt')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Clear all' }));
    expect(screen.queryByText('freed.txt')).toBeNull();
  });

  it('blocks disabled input, drop, and keyboard activation', () => {
    const onCue = vi.fn();
    const { container } = render(
      <AudioCueProvider onCue={onCue}>
        <MultiFileUploadField label="Upload" disabled />
      </AudioCueProvider>
    );
    const input = getInput(container);
    const dropzone = container.querySelector('.kglab-file-upload-dropzone')!;

    fireEvent.change(input, { target: { files: [makeFile('doc.txt')] } });
    fireEvent.drop(dropzone, {
      dataTransfer: { files: [makeFile('doc.txt')] },
    });
    fireEvent.keyDown(dropzone, { key: 'Enter' });

    expect(onCue).toHaveBeenCalledTimes(3);
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.blocked' })
    );
  });
});
