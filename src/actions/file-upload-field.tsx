import type { DragEvent, ChangeEvent, KeyboardEvent } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ActionButtonVariant } from './action-button.tsx';
import { ActionLabel } from './action-label.tsx';
import { joinClassNames } from '../internal/join-class-names.ts';
import { matchesAccept } from '../internal/matches-accept.ts';
import {
  formatFileSize,
  getFileExtension,
  truncateFileName,
} from '../utils/format-file-size.ts';
import { ProgressBar } from '../layout/progress-bar.tsx';
import './file-upload-field.css';
import { hasCommandModifier } from '../internal/keyboard-modifiers.ts';
import { useAudioCue } from '../audio/audio-cue-provider.tsx';
import {
  CUE_BLOCKED,
  CUE_FILE_CLEAR,
  CUE_FILE_DROP,
  CUE_FILE_SELECT,
} from '../audio/audio-cue-names.ts';

export type FileUploadStatus =
  'idle' | 'queued' | 'uploading' | 'paused' | 'success' | 'failure';

export function FileUploadField(props: {
  label: string;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  onFile?: (file: File | null) => void;
  accept?: string;
  variant?: ActionButtonVariant;
  className?: string;
  showFileName?: boolean;
  showFileSize?: boolean;
  showPreview?: boolean;
  showFileIcon?: boolean;
  showClearButton?: boolean;
  maxFileNameLength?: number;
  clearLabel?: string;
  dropLabel?: string;
  enableDragDrop?: boolean;
  uploadStatus?: FileUploadStatus;
  uploadProgress?: number;
  statusLabels?: Partial<Record<FileUploadStatus, string>>;
  disabled?: boolean;
}) {
  const {
    showFileName = true,
    showFileSize = false,
    showPreview = false,
    showFileIcon = false,
    showClearButton = false,
    enableDragDrop = false,
    maxFileNameLength,
    clearLabel = 'Clear',
    dropLabel = 'Drop file here',
    uploadStatus,
    uploadProgress,
    statusLabels,
    disabled = false,
  } = props;

  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const publish = useAudioCue();

  useEffect(() => {
    if (!showPreview || !file?.type.startsWith('image/')) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file, showPreview]);

  const handleFile = useCallback(
    (newFile: File | null) => {
      setFile(newFile);
      props.onFile?.(newFile);
    },
    [props.onFile]
  );

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      if (disabled) {
        publish({ name: CUE_BLOCKED });
        return;
      }
      const selected = event.target.files?.[0] ?? null;
      if (selected) publish({ name: CUE_FILE_SELECT });
      handleFile(selected);
      props.onChange?.(event);
    },
    [disabled, handleFile, props.onChange, publish]
  );

  const handleClear = useCallback(() => {
    if (disabled) {
      publish({ name: CUE_BLOCKED });
      return;
    }
    if (inputRef.current) inputRef.current.value = '';
    handleFile(null);
    publish({ name: CUE_FILE_CLEAR });
  }, [disabled, handleFile, publish]);

  const handleDragOver = useCallback((event: DragEvent) => {
    event.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => setDragOver(false), []);

  const handleDrop = useCallback(
    (event: DragEvent) => {
      // Before the disabled check: returning without preventDefault leaves the
      // browser's own drop handling in place, and it opens the dropped file.
      event.preventDefault();
      setDragOver(false);
      if (disabled) {
        publish({ name: CUE_BLOCKED });
        return;
      }
      const dropped = event.dataTransfer.files[0];
      if (!dropped) return;

      if (props.accept && !matchesAccept(dropped, props.accept)) {
        publish({ name: CUE_BLOCKED });
        return;
      }

      handleFile(dropped);
      publish({ name: CUE_FILE_DROP });
    },
    [disabled, handleFile, props.accept, publish]
  );

  const handleDropZoneKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (hasCommandModifier(event)) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (disabled) {
          publish({ name: CUE_BLOCKED });
          return;
        }
        inputRef.current?.click();
      }
    },
    [disabled, publish]
  );

  const hasFileInfo =
    file && (showFileName || showFileSize || showPreview || showFileIcon);
  const displayName =
    file && maxFileNameLength
      ? truncateFileName(file.name, maxFileNameLength)
      : file?.name;
  const extension = file ? getFileExtension(file.name) : '';
  const statusText = uploadStatus
    ? (statusLabels?.[uploadStatus] ?? uploadStatus)
    : null;

  const inputElement = (
    <input
      ref={inputRef}
      className="kglab-file-upload-input"
      type="file"
      onChange={handleChange}
      {...(props.accept === undefined ? {} : { accept: props.accept })}
      disabled={disabled}
      {...(enableDragDrop
        ? { tabIndex: -1, 'aria-hidden': true as const }
        : {})}
    />
  );

  const fileInfoElement = hasFileInfo ? (
    <span className="kglab-file-upload-info">
      {showPreview && previewUrl ? (
        <img
          className="kglab-file-upload-preview"
          src={previewUrl}
          alt=""
          aria-hidden="true"
        />
      ) : null}
      {showFileIcon && extension && !previewUrl ? (
        <span className="kglab-file-upload-icon" aria-hidden="true">
          {extension.slice(0, 4)}
        </span>
      ) : null}
      {showFileName && displayName ? (
        <span className="kglab-file-upload-name" title={file.name}>
          {displayName}
        </span>
      ) : null}
      {showFileSize && file ? (
        <span className="kglab-file-upload-size">
          {formatFileSize(file.size)}
        </span>
      ) : null}
      {showClearButton ? (
        <button
          type="button"
          className="kglab-file-upload-clear"
          onClick={handleClear}
          aria-label={clearLabel}
          disabled={disabled}
        >
          ✕
        </button>
      ) : null}
    </span>
  ) : null;

  const progressElement =
    uploadStatus && uploadStatus !== 'idle' ? (
      <div className="kglab-file-upload-progress">
        {uploadStatus === 'uploading' || uploadStatus === 'paused' ? (
          <ProgressBar
            value={uploadProgress ?? 0}
            size="sm"
            variant={uploadStatus === 'paused' ? 'warning' : 'accent'}
            animated={uploadStatus === 'uploading'}
          />
        ) : null}
        <span
          className={joinClassNames(
            'kglab-file-upload-status',
            uploadStatus === 'success'
              ? 'kglab-file-upload-status-success'
              : undefined,
            uploadStatus === 'failure'
              ? 'kglab-file-upload-status-failure'
              : undefined
          )}
        >
          {statusText}
        </span>
      </div>
    ) : null;

  if (enableDragDrop) {
    return (
      <div className={joinClassNames('kglab-file-upload', props.className)}>
        <ActionLabel
          {...(props.variant === undefined ? {} : { variant: props.variant })}
          className={joinClassNames(
            'kglab-file-upload-dropzone',
            dragOver ? 'kglab-file-upload-dropzone-active' : undefined
          )}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onKeyDown={handleDropZoneKeyDown}
          tabIndex={0}
          aria-label={dropLabel}
          aria-disabled={disabled || undefined}
        >
          {props.label}
          {inputElement}
          <span className="kglab-file-upload-drop-label">{dropLabel}</span>
        </ActionLabel>
        <div className="kglab-file-upload-row">{fileInfoElement}</div>
        {progressElement}
      </div>
    );
  }

  return (
    <div className={joinClassNames('kglab-file-upload', props.className)}>
      <div className="kglab-file-upload-row">
        <ActionLabel
          {...(props.variant === undefined ? {} : { variant: props.variant })}
          aria-disabled={disabled || undefined}
        >
          {props.label}
          {inputElement}
        </ActionLabel>
        {fileInfoElement}
      </div>
      {progressElement}
    </div>
  );
}
