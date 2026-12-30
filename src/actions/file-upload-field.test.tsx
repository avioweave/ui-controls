import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FileUploadField } from './file-upload-field.tsx';
import { AudioCueProvider } from '../audio/audio-cue-provider.tsx';

function makeFile(name: string, content = 'data', type = 'text/plain'): File {
  return new File([content], name, { type });
}

function makeImageFile(name = 'photo.png'): File {
  return new File(['img-data'], name, { type: 'image/png' });
}

function getInput(container: HTMLElement): HTMLInputElement {
  return container.querySelector<HTMLInputElement>('input[type="file"]')!;
}

describe('FileUploadField', () => {
  it('renders a button-styled label wrapping a file input', () => {
    render(<FileUploadField label="Upload JSON" />);

    const label = screen.getByText('Upload JSON');
    expect(label).toHaveClass('kglab-action-button');
    expect(label.querySelector('input[type="file"]')).toBeInTheDocument();
  });

  it('accepts every file type unless told otherwise', () => {
    const { container } = render(<FileUploadField label="Upload" />);

    expect(getInput(container)).not.toHaveAttribute('accept');
  });

  it('narrows the accepted file types when asked', () => {
    const { container } = render(
      <FileUploadField label="Upload" accept="application/json,.json" />
    );

    expect(getInput(container)).toHaveAttribute(
      'accept',
      'application/json,.json'
    );
  });

  it('reports the chosen file to onChange', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    const { container } = render(
      <FileUploadField label="Upload" onChange={onChange} />
    );

    const input = getInput(container);
    await user.upload(input, makeFile('pack.json'));

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(input.files?.[0]?.name).toBe('pack.json');
  });

  it('keeps caller class names on the container', () => {
    const { container } = render(
      <FileUploadField label="Upload" className="extra" />
    );

    expect(container.firstElementChild).toHaveClass(
      'kglab-file-upload',
      'extra'
    );
  });

  it('calls onFile callback with the selected file', async () => {
    const user = userEvent.setup();
    const onFile = vi.fn();

    const { container } = render(
      <FileUploadField label="Upload" onFile={onFile} />
    );

    await user.upload(getInput(container), makeFile('test.txt'));
    expect(onFile).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'test.txt' })
    );
  });

  describe('showFileName', () => {
    it('shows the file name after selection', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <FileUploadField label="Upload" showFileName />
      );

      await user.upload(getInput(container), makeFile('report.pdf'));
      expect(screen.getByText('report.pdf')).toBeInTheDocument();
    });

    it('is enabled by default', async () => {
      const user = userEvent.setup();
      const { container } = render(<FileUploadField label="Upload" />);

      await user.upload(getInput(container), makeFile('doc.txt'));
      expect(screen.getByText('doc.txt')).toBeInTheDocument();
    });

    it('hides the file name when disabled', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <FileUploadField label="Upload" showFileName={false} showFileSize />
      );

      await user.upload(getInput(container), makeFile('doc.txt'));
      expect(screen.queryByText('doc.txt')).not.toBeInTheDocument();
    });
  });

  describe('showFileSize', () => {
    it('shows the file size', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <FileUploadField label="Upload" showFileSize />
      );

      await user.upload(
        getInput(container),
        new File(['x'.repeat(1024)], 'data.bin', {
          type: 'application/octet-stream',
        })
      );

      expect(screen.getByText('1 KB')).toBeInTheDocument();
    });
  });

  describe('showFileIcon', () => {
    it('shows the file extension as an icon', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <FileUploadField label="Upload" showFileIcon />
      );

      await user.upload(getInput(container), makeFile('archive.zip'));
      expect(screen.getByText('zip')).toBeInTheDocument();
    });
  });

  describe('maxFileNameLength', () => {
    it('truncates the file name from the beginning', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <FileUploadField label="Upload" maxFileNameLength={10} />
      );

      await user.upload(
        getInput(container),
        makeFile('very-long-file-name.txt')
      );

      expect(screen.getByText('…-name.txt')).toBeInTheDocument();
    });
  });

  describe('showClearButton', () => {
    it('clears the selection', async () => {
      const user = userEvent.setup();
      const onFile = vi.fn();
      const { container } = render(
        <FileUploadField label="Upload" showClearButton onFile={onFile} />
      );

      await user.upload(getInput(container), makeFile('doc.txt'));
      expect(screen.getByText('doc.txt')).toBeInTheDocument();

      await user.click(screen.getByLabelText('Clear'));
      expect(screen.queryByText('doc.txt')).not.toBeInTheDocument();
      expect(onFile).toHaveBeenLastCalledWith(null);
    });

    it('uses a custom clear label', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <FileUploadField label="Upload" showClearButton clearLabel="Remove" />
      );

      await user.upload(getInput(container), makeFile('a.txt'));
      expect(screen.getByLabelText('Remove')).toBeInTheDocument();
    });
  });

  describe('showPreview', () => {
    it('renders a preview image for image files', async () => {
      const createSpy = vi
        .spyOn(URL, 'createObjectURL')
        .mockReturnValue('blob:preview-url');
      const revokeSpy = vi
        .spyOn(URL, 'revokeObjectURL')
        .mockReturnValue(undefined);

      const user = userEvent.setup();
      const { container } = render(
        <FileUploadField label="Upload" showPreview />
      );

      await user.upload(getInput(container), makeImageFile());

      const img = container.querySelector<HTMLImageElement>(
        '.kglab-file-upload-preview'
      );
      expect(img).toBeInTheDocument();
      expect(img?.src).toContain('blob:preview-url');

      createSpy.mockRestore();
      revokeSpy.mockRestore();
    });

    it('does not render a preview for non-image files', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <FileUploadField label="Upload" showPreview showFileIcon />
      );

      await user.upload(getInput(container), makeFile('readme.md'));

      expect(
        container.querySelector('.kglab-file-upload-preview')
      ).not.toBeInTheDocument();
    });
  });

  describe('upload status', () => {
    it('shows the status text', () => {
      render(<FileUploadField label="Upload" uploadStatus="queued" />);

      expect(screen.getByText('queued')).toBeInTheDocument();
    });

    it('shows a progress bar during upload', () => {
      const { container } = render(
        <FileUploadField
          label="Upload"
          uploadStatus="uploading"
          uploadProgress={45}
        />
      );

      const bar = container.querySelector('[role="progressbar"]');
      expect(bar).toBeInTheDocument();
      expect(bar).toHaveAttribute('aria-valuenow', '45');
    });

    it('shows a warning-colored bar when paused', () => {
      const { container } = render(
        <FileUploadField
          label="Upload"
          uploadStatus="paused"
          uploadProgress={30}
        />
      );

      const bar = container.querySelector('[role="progressbar"]');
      expect(bar).toHaveClass('kglab-progress-bar-warning');
    });

    it('uses success styling for success status', () => {
      const { container } = render(
        <FileUploadField label="Upload" uploadStatus="success" />
      );

      const status = container.querySelector('.kglab-file-upload-status');
      expect(status).toHaveClass('kglab-file-upload-status-success');
    });

    it('uses failure styling for failure status', () => {
      const { container } = render(
        <FileUploadField label="Upload" uploadStatus="failure" />
      );

      const status = container.querySelector('.kglab-file-upload-status');
      expect(status).toHaveClass('kglab-file-upload-status-failure');
    });

    it('accepts custom status labels', () => {
      render(
        <FileUploadField
          label="Upload"
          uploadStatus="uploading"
          uploadProgress={50}
          statusLabels={{ uploading: 'Sending…' }}
        />
      );

      expect(screen.getByText('Sending…')).toBeInTheDocument();
    });

    it('hides progress when idle', () => {
      const { container } = render(
        <FileUploadField label="Upload" uploadStatus="idle" />
      );

      expect(
        container.querySelector('.kglab-file-upload-progress')
      ).not.toBeInTheDocument();
    });
  });

  describe('drag and drop', () => {
    it('renders a drop zone when enabled', () => {
      const { container } = render(
        <FileUploadField label="Upload" enableDragDrop />
      );

      expect(
        container.querySelector('.kglab-file-upload-dropzone')
      ).toBeInTheDocument();
    });

    it('shows custom drop label', () => {
      render(
        <FileUploadField
          label="Upload"
          enableDragDrop
          dropLabel="Drag it here"
        />
      );

      expect(screen.getByText('Drag it here')).toBeInTheDocument();
    });

    it('highlights on dragover', () => {
      const { container } = render(
        <FileUploadField label="Upload" enableDragDrop />
      );

      const dropzone = container.querySelector('.kglab-file-upload-dropzone')!;
      fireEvent.dragOver(dropzone, { dataTransfer: { files: [] } });
      expect(dropzone).toHaveClass('kglab-file-upload-dropzone-active');

      fireEvent.dragLeave(dropzone);
      expect(dropzone).not.toHaveClass('kglab-file-upload-dropzone-active');
    });

    it('accepts a dropped file', () => {
      const onFile = vi.fn();
      const { container } = render(
        <FileUploadField label="Upload" enableDragDrop onFile={onFile} />
      );

      const dropzone = container.querySelector('.kglab-file-upload-dropzone')!;
      const file = makeFile('dropped.txt');

      fireEvent.drop(dropzone, {
        dataTransfer: { files: [file] },
      });

      expect(onFile).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'dropped.txt' })
      );
    });

    it('rejects dropped files that do not match accept', () => {
      const onFile = vi.fn();
      const { container } = render(
        <FileUploadField
          label="Upload"
          enableDragDrop
          accept=".json"
          onFile={onFile}
        />
      );

      const dropzone = container.querySelector('.kglab-file-upload-dropzone')!;
      fireEvent.drop(dropzone, {
        dataTransfer: {
          files: [makeFile('nope.txt')],
        },
      });

      expect(onFile).not.toHaveBeenCalled();
    });

    it('opens the file dialog on click', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <FileUploadField label="Upload" enableDragDrop />
      );

      const input = getInput(container);
      const clickHandler = vi.fn();
      input.addEventListener('click', clickHandler);

      const dropzone = container.querySelector('.kglab-file-upload-dropzone')!;
      await user.click(dropzone);

      expect(clickHandler).toHaveBeenCalled();
      input.removeEventListener('click', clickHandler);
    });

    it('opens the file dialog on Enter key', () => {
      const { container } = render(
        <FileUploadField label="Upload" enableDragDrop />
      );

      const input = getInput(container);
      const clickSpy = vi.spyOn(input, 'click');

      const dropzone = container.querySelector('.kglab-file-upload-dropzone')!;
      fireEvent.keyDown(dropzone, { key: 'Enter' });

      expect(clickSpy).toHaveBeenCalled();
      clickSpy.mockRestore();
    });

    /** `Ctrl+Enter` and `Alt+Space` belong to the browser, not the drop zone. */
    it('leaves a modified activation to the browser', () => {
      const { container } = render(
        <FileUploadField label="Upload" enableDragDrop />
      );

      const input = getInput(container);
      const clickSpy = vi.spyOn(input, 'click');

      const dropzone = container.querySelector('.kglab-file-upload-dropzone')!;
      fireEvent.keyDown(dropzone, { key: 'Enter', ctrlKey: true });

      expect(clickSpy).not.toHaveBeenCalled();
      clickSpy.mockRestore();
    });
  });

  describe('variant', () => {
    it('passes the variant to the styled label', () => {
      render(<FileUploadField label="Upload" variant="primary" />);

      expect(screen.getByText('Upload')).toHaveClass(
        'kglab-action-button--primary'
      );
    });
  });

  describe('accept wildcard matching in drag and drop', () => {
    it('accepts files matching wildcard MIME type', () => {
      const onFile = vi.fn();
      const { container } = render(
        <FileUploadField
          label="Upload"
          enableDragDrop
          accept="image/*"
          onFile={onFile}
        />
      );

      const dropzone = container.querySelector('.kglab-file-upload-dropzone')!;
      fireEvent.drop(dropzone, {
        dataTransfer: {
          files: [new File(['img'], 'photo.jpg', { type: 'image/jpeg' })],
        },
      });

      expect(onFile).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'photo.jpg' })
      );
    });

    it('accepts files matching exact MIME type', () => {
      const onFile = vi.fn();
      const { container } = render(
        <FileUploadField
          label="Upload"
          enableDragDrop
          accept="application/pdf"
          onFile={onFile}
        />
      );

      const dropzone = container.querySelector('.kglab-file-upload-dropzone')!;
      fireEvent.drop(dropzone, {
        dataTransfer: {
          files: [new File(['pdf'], 'doc.pdf', { type: 'application/pdf' })],
        },
      });

      expect(onFile).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'doc.pdf' })
      );
    });

    it('rejects files not matching exact MIME type', () => {
      const onFile = vi.fn();
      const { container } = render(
        <FileUploadField
          label="Upload"
          enableDragDrop
          accept="application/pdf"
          onFile={onFile}
        />
      );

      const dropzone = container.querySelector('.kglab-file-upload-dropzone')!;
      fireEvent.drop(dropzone, {
        dataTransfer: {
          files: [makeFile('doc.txt')],
        },
      });

      expect(onFile).not.toHaveBeenCalled();
    });
  });

  describe('ignores other keys on drag and drop', () => {
    it('does not open file dialog on Tab key', () => {
      const { container } = render(
        <FileUploadField label="Upload" enableDragDrop />
      );

      const input = getInput(container);
      const clickSpy = vi.spyOn(input, 'click');

      const dropzone = container.querySelector('.kglab-file-upload-dropzone')!;
      fireEvent.keyDown(dropzone, { key: 'Tab' });
      expect(clickSpy).not.toHaveBeenCalled();
      clickSpy.mockRestore();
    });
  });

  describe('Space key on drag and drop', () => {
    it('opens the file dialog on Space key', () => {
      const { container } = render(
        <FileUploadField label="Upload" enableDragDrop />
      );

      const input = getInput(container);
      const clickSpy = vi.spyOn(input, 'click');

      const dropzone = container.querySelector('.kglab-file-upload-dropzone')!;
      fireEvent.keyDown(dropzone, { key: ' ' });
      expect(clickSpy).toHaveBeenCalled();
      clickSpy.mockRestore();
    });
  });

  describe('queued status', () => {
    it('shows queued status without a progress bar', () => {
      const { container } = render(
        <FileUploadField label="Upload" uploadStatus="queued" />
      );

      expect(screen.getByText('queued')).toBeInTheDocument();
      expect(
        container.querySelector('[role="progressbar"]')
      ).not.toBeInTheDocument();
    });
  });

  describe('uploading without explicit progress', () => {
    it('defaults progress to 0 when not provided', () => {
      const { container } = render(
        <FileUploadField label="Upload" uploadStatus="uploading" />
      );

      const bar = container.querySelector('[role="progressbar"]');
      expect(bar).toBeInTheDocument();
      expect(bar).toHaveAttribute('aria-valuenow', '0');
    });
  });

  describe('paused status in drag drop mode', () => {
    it('shows paused progress in drag drop layout', () => {
      const { container } = render(
        <FileUploadField
          label="Upload"
          enableDragDrop
          uploadStatus="paused"
          uploadProgress={42}
        />
      );

      const bar = container.querySelector('[role="progressbar"]');
      expect(bar).toHaveClass('kglab-progress-bar-warning');
    });
  });

  describe('no file selected', () => {
    it('does not show file info when no file is selected', () => {
      const { container } = render(
        <FileUploadField
          label="Upload"
          showFileName
          showFileSize
          showFileIcon
          showClearButton
        />
      );

      expect(
        container.querySelector('.kglab-file-upload-info')
      ).not.toBeInTheDocument();
    });
  });

  describe('showFileName false with showClearButton', () => {
    it('does not render file info when only clear is enabled', () => {
      const { container } = render(
        <FileUploadField
          label="Upload"
          showFileName={false}
          showFileSize={false}
          showPreview={false}
          showFileIcon={false}
          showClearButton
        />
      );

      expect(
        container.querySelector('.kglab-file-upload-info')
      ).not.toBeInTheDocument();
    });
  });

  describe('drag and drop with file info and progress', () => {
    it('shows file info and progress inside drop zone layout', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <FileUploadField
          label="Upload"
          enableDragDrop
          showFileName
          showFileSize
          showFileIcon
          showClearButton
          uploadStatus="uploading"
          uploadProgress={60}
        />
      );

      await user.upload(getInput(container), makeFile('map.dat'));

      expect(screen.getByText('map.dat')).toBeInTheDocument();
      expect(
        container.querySelector('[role="progressbar"]')
      ).toBeInTheDocument();
      expect(
        container.querySelector('.kglab-file-upload-dropzone')
      ).toBeInTheDocument();
    });

    it('shows file icon when preview is not available in drag mode', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <FileUploadField
          label="Upload"
          enableDragDrop
          showFileIcon
          showPreview
        />
      );

      await user.upload(getInput(container), makeFile('data.csv'));

      expect(screen.getByText('csv')).toBeInTheDocument();
      expect(
        container.querySelector('.kglab-file-upload-preview')
      ).not.toBeInTheDocument();
    });
  });

  describe('drop with empty dataTransfer', () => {
    it('does nothing when no files are dropped', () => {
      const onFile = vi.fn();
      const { container } = render(
        <FileUploadField label="Upload" enableDragDrop onFile={onFile} />
      );

      const dropzone = container.querySelector('.kglab-file-upload-dropzone')!;
      fireEvent.drop(dropzone, {
        dataTransfer: { files: [] },
      });

      expect(onFile).not.toHaveBeenCalled();
    });
  });

  describe('displayName without truncation', () => {
    it('shows full name without maxFileNameLength', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <FileUploadField label="Upload" showFileName />
      );

      await user.upload(getInput(container), makeFile('short.txt'));
      expect(screen.getByText('short.txt')).toBeInTheDocument();
    });
  });

  describe('RTL rendering', () => {
    it('renders inside a dir="rtl" container', () => {
      const { container } = render(
        <div dir="rtl">
          <FileUploadField label="Upload RTL" />
        </div>
      );

      expect(getInput(container)).toBeInTheDocument();
    });

    it('keeps the file name element direction for truncation', async () => {
      const user = userEvent.setup();
      const { container } = render(
        <div dir="rtl">
          <FileUploadField label="Upload RTL" showFileName />
        </div>
      );

      await user.upload(getInput(container), makeFile('document.pdf'));
      const nameEl = container.querySelector('.kglab-file-upload-name');
      expect(nameEl).toBeInTheDocument();
      expect(nameEl).toHaveTextContent('document.pdf');
    });
  });
});

describe('FileUploadField audio cues', () => {
  it('emits selection and clear cues', async () => {
    const onCue = vi.fn();
    const user = userEvent.setup();
    const { container } = render(
      <AudioCueProvider onCue={onCue}>
        <FileUploadField label="Upload" showClearButton />
      </AudioCueProvider>
    );
    await user.upload(getInput(container), makeFile('doc.txt'));
    expect(onCue).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'ui.file-select' })
    );
    await user.click(screen.getByLabelText('Clear'));
    expect(onCue).toHaveBeenLastCalledWith(
      expect.objectContaining({ name: 'ui.file-clear' })
    );
  });

  it('prevents the browser default when a drop is blocked', () => {
    const { container } = render(
      <AudioCueProvider onCue={vi.fn()}>
        <FileUploadField label="Upload" enableDragDrop disabled />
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

  it('blocks disabled input, drop, and keyboard activation', () => {
    const onCue = vi.fn();
    const { container } = render(
      <AudioCueProvider onCue={onCue}>
        <FileUploadField label="Upload" disabled enableDragDrop />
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
