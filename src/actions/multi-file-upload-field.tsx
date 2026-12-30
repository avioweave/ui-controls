import type { DragEvent, ChangeEvent, KeyboardEvent } from 'react';
import { useCallback, useMemo, useRef, useState } from 'react';
import type { ActionButtonVariant } from './action-button.tsx';
import type { FileUploadStatus } from './file-upload-field.tsx';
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
  CUE_FILE_REMOVE,
  CUE_FILE_SELECT,
} from '../audio/audio-cue-names.ts';

export type FileEntry = {
  file: File;
  id: string;
  status?: FileUploadStatus;
  progress?: number;
};

export function MultiFileUploadField(props: {
  label: string;
  onChange?: (files: FileEntry[]) => void;
  accept?: string;
  variant?: ActionButtonVariant;
  className?: string;
  maxFileNameLength?: number;
  showFileSize?: boolean;
  showFileIcon?: boolean;
  showClearAll?: boolean;
  showTotalSize?: boolean;
  showOverallProgress?: boolean;
  warnDuplicates?: boolean;
  maxVisible?: number;
  enableDragDrop?: boolean;
  dropLabel?: string;
  clearAllLabel?: string;
  clearLabel?: string;
  duplicateWarning?: string;
  overallProgressLabel?: string;
  moreLabel?: (count: number) => string;
  totalLabel?: (count: number, size: string) => string;
  checkboxLabel?: string;
  checkboxChecked?: boolean;
  onCheckboxChange?: (checked: boolean) => void;
  disabled?: boolean;
}) {
  const {
    showFileSize = true,
    showFileIcon = true,
    showClearAll = true,
    showTotalSize = true,
    showOverallProgress = false,
    warnDuplicates = true,
    maxVisible,
    enableDragDrop = true,
    maxFileNameLength,
    dropLabel = 'Drop files here',
    clearAllLabel = 'Clear all',
    clearLabel = 'Remove',
    duplicateWarning = 'Duplicate file name',
    overallProgressLabel = 'Overall progress',
    checkboxLabel,
  } = props;

  const inputRef = useRef<HTMLInputElement>(null);
  const [entries, setEntries] = useState<FileEntry[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const publish = useAudioCue();

  const nextId = useRef(0);
  const makeId = useCallback(() => {
    nextId.current += 1;
    return `f-${nextId.current}`;
  }, []);

  const duplicateNames = useMemo(() => {
    if (!warnDuplicates) return new Set<string>();
    const counts = new Map<string, number>();
    for (const e of entries) {
      const n = e.file.name.toLowerCase();
      counts.set(n, (counts.get(n) ?? 0) + 1);
    }
    const dupes = new Set<string>();
    for (const [name, count] of counts) {
      if (count > 1) dupes.add(name);
    }
    return dupes;
  }, [entries, warnDuplicates]);

  const totalSize = useMemo(
    () => entries.reduce((sum, e) => sum + e.file.size, 0),
    [entries]
  );

  const overallProgress = useMemo(() => {
    if (entries.length === 0) return 0;
    const sum = entries.reduce((s, e) => s + (e.progress ?? 0), 0);
    return Math.round(sum / entries.length);
  }, [entries]);

  const addFiles = useCallback(
    (fileList: File[]) => {
      const newEntries = fileList.map((f) => ({
        file: f,
        id: makeId(),
      }));
      setEntries((prev) => {
        const next = [...prev, ...newEntries];
        props.onChange?.(next);
        return next;
      });
    },
    [makeId, props.onChange]
  );

  const removeFile = useCallback(
    (id: string) => {
      if (props.disabled) {
        publish({ name: CUE_BLOCKED });
        return;
      }
      setEntries((prev) => {
        const next = prev.filter((e) => e.id !== id);
        props.onChange?.(next);
        return next;
      });
      // Outside the updater: React may invoke it more than once per click.
      publish({ name: CUE_FILE_REMOVE });
    },
    [props.disabled, props.onChange, publish]
  );

  const clearAll = useCallback(() => {
    if (props.disabled) {
      publish({ name: CUE_BLOCKED });
      return;
    }
    if (inputRef.current) inputRef.current.value = '';
    setEntries([]);
    props.onChange?.([]);
    publish({ name: CUE_FILE_CLEAR });
  }, [props.disabled, props.onChange, publish]);

  const handleChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files;
      if (!files || files.length === 0) return;
      if (props.disabled) {
        publish({ name: CUE_BLOCKED });
        return;
      }
      publish({ name: CUE_FILE_SELECT });
      addFiles(Array.from(files));
      if (inputRef.current) inputRef.current.value = '';
    },
    [addFiles, props.disabled, publish]
  );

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
      if (props.disabled) {
        publish({ name: CUE_BLOCKED });
        return;
      }
      const files = Array.from(event.dataTransfer.files);
      if (files.length === 0) return;

      const filtered = props.accept
        ? files.filter((f) => matchesAccept(f, props.accept!))
        : files;
      if (filtered.length > 0) {
        addFiles(filtered);
        publish({ name: CUE_FILE_DROP });
      } else publish({ name: CUE_BLOCKED });
    },
    [addFiles, props.accept, props.disabled, publish]
  );

  const handleDropZoneKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (hasCommandModifier(event)) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (props.disabled) {
          publish({ name: CUE_BLOCKED });
          return;
        }
        inputRef.current?.click();
      }
    },
    [props.disabled, publish]
  );

  const visibleEntries = maxVisible ? entries.slice(0, maxVisible) : entries;
  const hiddenCount = maxVisible ? Math.max(0, entries.length - maxVisible) : 0;

  const inputElement = (
    <input
      ref={inputRef}
      className="kglab-file-upload-input"
      type="file"
      multiple
      onChange={handleChange}
      disabled={props.disabled}
      {...(props.accept === undefined ? {} : { accept: props.accept })}
      {...(enableDragDrop
        ? { tabIndex: -1, 'aria-hidden': true as const }
        : {})}
    />
  );

  return (
    <div className={joinClassNames('kglab-multi-file-upload', props.className)}>
      {enableDragDrop ? (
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
          aria-disabled={props.disabled ?? undefined}
        >
          {props.label}
          {inputElement}
          <span className="kglab-file-upload-drop-label">{dropLabel}</span>
        </ActionLabel>
      ) : (
        <ActionLabel
          {...(props.variant === undefined ? {} : { variant: props.variant })}
        >
          {props.label}
          {inputElement}
        </ActionLabel>
      )}

      {entries.length > 0 ? (
        <div className="kglab-multi-file-list" role="list">
          {visibleEntries.map((entry) => {
            const ext = getFileExtension(entry.file.name);
            const name = maxFileNameLength
              ? truncateFileName(entry.file.name, maxFileNameLength)
              : entry.file.name;
            const isDuplicate = duplicateNames.has(
              entry.file.name.toLowerCase()
            );

            return (
              <div
                key={entry.id}
                className={joinClassNames(
                  'kglab-multi-file-item',
                  isDuplicate ? 'kglab-multi-file-item-warn' : undefined
                )}
                role="listitem"
              >
                {showFileIcon && ext ? (
                  <span className="kglab-file-upload-icon" aria-hidden="true">
                    {ext.slice(0, 4)}
                  </span>
                ) : null}
                <span className="kglab-multi-file-name" title={entry.file.name}>
                  {name}
                </span>
                {showFileSize ? (
                  <span className="kglab-file-upload-size">
                    {formatFileSize(entry.file.size)}
                  </span>
                ) : null}
                {isDuplicate ? (
                  <span className="kglab-multi-file-warn-text" role="alert">
                    {duplicateWarning}
                  </span>
                ) : null}
                <button
                  type="button"
                  className="kglab-file-upload-clear"
                  onClick={() => removeFile(entry.id)}
                  aria-label={`${clearLabel} ${entry.file.name}`}
                  disabled={props.disabled}
                >
                  ✕
                </button>
              </div>
            );
          })}
          {hiddenCount > 0 ? (
            <div className="kglab-multi-file-hidden">
              {props.moreLabel?.(hiddenCount) ?? `+${hiddenCount} more`}
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="kglab-multi-file-footer">
        {showTotalSize && entries.length > 0 ? (
          <span className="kglab-multi-file-total">
            {props.totalLabel?.(entries.length, formatFileSize(totalSize)) ??
              `${entries.length} file${entries.length !== 1 ? 's' : ''} · ${formatFileSize(totalSize)}`}
          </span>
        ) : null}
        {showOverallProgress && entries.length > 0 ? (
          <div className="kglab-multi-file-overall-progress">
            <ProgressBar
              value={overallProgress}
              size="sm"
              ariaLabel={overallProgressLabel}
            />
          </div>
        ) : null}
        {checkboxLabel !== undefined ? (
          <label className="kglab-multi-file-checkbox">
            <input
              className="kglab-multi-file-checkbox-input"
              type="checkbox"
              checked={props.checkboxChecked ?? false}
              onChange={(e) => props.onCheckboxChange?.(e.target.checked)}
            />
            {checkboxLabel}
          </label>
        ) : null}
        {showClearAll && entries.length > 0 ? (
          <button
            type="button"
            className="kglab-multi-file-clear-all"
            onClick={clearAll}
            aria-label={clearAllLabel}
            disabled={props.disabled}
          >
            {clearAllLabel}
          </button>
        ) : null}
      </div>
    </div>
  );
}
