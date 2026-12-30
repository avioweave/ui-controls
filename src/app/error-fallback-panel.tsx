import { ModalDialog } from '../dialog/dialog.tsx';
import './error-boundary.css';
import { useId, useMemo, useState } from 'react';
import { formatErrorDetails, getErrorSummary } from './error-details.tsx';

function copyTextFallback(text: string) {
  if (typeof document === 'undefined') {
    return false;
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', 'true');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();

  try {
    return document.execCommand('copy');
  } finally {
    document.body.removeChild(textarea);
  }
}

export function ErrorFallbackPanel(props: {
  error: unknown;
  title?: string;
  eyebrow?: string;
  summary?: string;
  retryLabel?: string;
  onRetry?: () => void;
  detailsTitle?: string;
  detailsButtonLabel?: string;
  copyButtonLabel?: string;
  copyingLabel?: string;
  copiedMessage?: string;
  copyFailedMessage?: string;
}) {
  const detailsTitleId = useId();
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [copyState, setCopyState] = useState<
    'idle' | 'copying' | 'copied' | 'failed'
  >('idle');
  const details = useMemo(() => formatErrorDetails(props.error), [props.error]);
  const summary = props.summary ?? getErrorSummary(props.error);

  async function handleCopy() {
    setCopyState('copying');

    try {
      const copied = await copyTextToClipboard(details);
      setCopyState(copied ? 'copied' : 'failed');
    } catch {
      setCopyState('failed');
    }
  }

  return (
    <>
      <section className="kglab-error-panel">
        <div>
          <p className="kglab-eyebrow">{props.eyebrow ?? 'Error'}</p>
          <h3>{props.title ?? 'Something went wrong'}</h3>
          <p>{summary}</p>
        </div>
        <div className="kglab-error-actions">
          <button
            type="button"
            className="kglab-error-button"
            onClick={() => setIsDetailsOpen(true)}
          >
            {props.detailsButtonLabel ?? 'View details'}
          </button>
          <button
            type="button"
            className="kglab-error-button"
            onClick={() => {
              if (copyState === 'copying') return;
              void handleCopy();
            }}
            aria-disabled={copyState === 'copying' || undefined}
          >
            {copyState === 'copying'
              ? (props.copyingLabel ?? 'Copying...')
              : (props.copyButtonLabel ?? 'Copy details')}
          </button>
          {props.onRetry ? (
            <button
              type="button"
              className="kglab-error-button"
              onClick={props.onRetry}
            >
              {props.retryLabel ?? 'Retry'}
            </button>
          ) : null}
        </div>
        {copyState === 'copied' ? (
          <p className="kglab-error-copy">
            {props.copiedMessage ?? 'Error details copied to clipboard.'}
          </p>
        ) : copyState === 'failed' ? (
          <p className="kglab-error-copy">
            {props.copyFailedMessage ??
              'Clipboard access failed. Open the details dialog and copy manually.'}
          </p>
        ) : null}
      </section>
      {isDetailsOpen ? (
        <ModalDialog
          onClose={() => setIsDetailsOpen(false)}
          title={props.detailsTitle ?? 'Error details'}
          titleId={detailsTitleId}
        >
          <pre className="kglab-error-details">{details}</pre>
        </ModalDialog>
      ) : null}
    </>
  );
}

async function copyTextToClipboard(text: string) {
  if (
    typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === 'function'
  ) {
    await navigator.clipboard.writeText(text);
    return true;
  }

  return copyTextFallback(text);
}
