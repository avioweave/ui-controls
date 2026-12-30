import { Component, type ErrorInfo, type PropsWithChildren } from 'react';
import './error-boundary.css';
import { ErrorFallbackPanel } from './error-fallback-panel.tsx';

export class LabErrorBoundary extends Component<
  LabErrorBoundaryProps,
  LabErrorBoundaryState
> {
  override state: LabErrorBoundaryState = {
    error: null,
  };

  static getDerivedStateFromError(error: Error): LabErrorBoundaryState {
    return {
      error,
    };
  }

  override componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.props.onError?.(error, errorInfo);
  }

  private readonly handleRetry = () => {
    this.setState({ error: null });
  };

  override render() {
    if (this.state.error) {
      return (
        <ErrorFallbackPanel
          error={this.state.error}
          {...(this.props.title ? { title: this.props.title } : {})}
          {...(this.props.eyebrow ? { eyebrow: this.props.eyebrow } : {})}
          {...(this.props.summary ? { summary: this.props.summary } : {})}
          {...(this.props.retryLabel
            ? { retryLabel: this.props.retryLabel }
            : {})}
          {...(this.props.detailsTitle
            ? { detailsTitle: this.props.detailsTitle }
            : {})}
          {...(this.props.detailsButtonLabel
            ? { detailsButtonLabel: this.props.detailsButtonLabel }
            : {})}
          {...(this.props.copyButtonLabel
            ? { copyButtonLabel: this.props.copyButtonLabel }
            : {})}
          onRetry={this.handleRetry}
        />
      );
    }

    return this.props.children;
  }
}

type LabErrorBoundaryProps = PropsWithChildren<{
  title?: string;
  eyebrow?: string;
  summary?: string;
  retryLabel?: string;
  detailsTitle?: string;
  detailsButtonLabel?: string;
  copyButtonLabel?: string;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}>;

type LabErrorBoundaryState = {
  error: Error | null;
};
