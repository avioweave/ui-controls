import './error-boundary.css';
import { ErrorFallbackPanel } from './error-fallback-panel.tsx';
import { getErrorSummary } from './error-details.tsx';

export function RouteErrorPanel(props: {
  error: unknown;
  eyebrow?: string;
  title?: string;
  summary?: string;
  detailsTitle?: string;
  detailsButtonLabel?: string;
  copyButtonLabel?: string;
}) {
  return (
    <ErrorFallbackPanel
      error={props.error}
      eyebrow={props.eyebrow ?? 'Route Error'}
      title={props.title ?? 'This tool page crashed'}
      summary={
        props.summary ??
        getErrorSummary(
          props.error,
          'The selected tool page failed while loading or rendering.'
        )
      }
      detailsTitle={props.detailsTitle ?? 'Route error details'}
      detailsButtonLabel={props.detailsButtonLabel ?? 'View route error'}
      copyButtonLabel={props.copyButtonLabel ?? 'Copy route error'}
    />
  );
}
