import type { ChangeEvent } from 'react';
import { TextareaField } from '../form/textarea-field.tsx';
import { joinClassNames } from '../internal/join-class-names.ts';
import { NoteText } from '../layout/notices.tsx';
import { ActionButtonGroup } from './action-button-group.tsx';
import type { ActionButtonGroupItem } from './action-button-group.tsx';
import { FileUploadField } from './file-upload-field.tsx';
import './actions.css';

export function JsonSourceEditor(props: {
  actions: readonly ActionButtonGroupItem[];
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  fileAccept?: string;
  uploadLabel?: string;
  textareaLabel?: string;
  textareaHint: string;
  textareaValue: string;
  setTextareaValue: (value: string) => void;
  textareaRows?: number;
  textareaPlaceholder?: string;
  loadedFileName?: string;
  className?: string;
  uploadClassName?: string;
}) {
  return (
    <div className={joinClassNames('poi-json-editor', props.className)}>
      <ActionButtonGroup actions={props.actions}>
        <FileUploadField
          label={props.uploadLabel ?? 'Upload JSON'}
          className={joinClassNames('poi-file-button', props.uploadClassName)}
          accept={props.fileAccept ?? 'application/json,.json'}
          onChange={props.onFileChange}
        />
      </ActionButtonGroup>
      <TextareaField
        label={props.textareaLabel ?? 'JSON input'}
        hint={props.textareaHint}
        value={props.textareaValue}
        setValue={props.setTextareaValue}
        {...(props.textareaRows !== undefined
          ? { rows: props.textareaRows }
          : {})}
        {...(props.textareaPlaceholder
          ? { placeholder: props.textareaPlaceholder }
          : {})}
      />
      {props.loadedFileName ? (
        <NoteText>
          Loaded file: <strong>{props.loadedFileName}</strong>
        </NoteText>
      ) : null}
    </div>
  );
}
