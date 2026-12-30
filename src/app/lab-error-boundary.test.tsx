import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LabErrorBoundary } from './lab-error-boundary.tsx';

function Boom(props: { shouldThrow: boolean }) {
  if (props.shouldThrow) {
    throw new Error('Render exploded');
  }

  return <p>Recovered content</p>;
}

describe('LabErrorBoundary', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders its children while nothing throws', () => {
    render(
      <LabErrorBoundary>
        <p>Healthy content</p>
      </LabErrorBoundary>
    );

    expect(screen.getByText('Healthy content')).toBeInTheDocument();
  });

  it('reports the error and renders the fallback with every supplied label', () => {
    const onError = vi.fn();

    render(
      <LabErrorBoundary
        title="Lab failed"
        eyebrow="Fatal"
        summary="The lab could not render."
        retryLabel="Try again"
        detailsTitle="Raw error"
        detailsButtonLabel="Show details"
        copyButtonLabel="Copy report"
        onError={onError}
      >
        <Boom shouldThrow />
      </LabErrorBoundary>
    );

    expect(screen.getByText('Lab failed')).toBeInTheDocument();
    expect(screen.getByText('Fatal')).toBeInTheDocument();
    expect(screen.getByText('The lab could not render.')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Show details' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Copy report' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Try again' })
    ).toBeInTheDocument();
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0]?.[0]).toBeInstanceOf(Error);
  });

  it('clears the captured error when retried', async () => {
    const user = userEvent.setup();

    function Harness() {
      const [shouldThrow, setShouldThrow] = useState(true);

      return (
        <>
          <button type="button" onClick={() => setShouldThrow(false)}>
            Fix it
          </button>
          <LabErrorBoundary>
            <Boom shouldThrow={shouldThrow} />
          </LabErrorBoundary>
        </>
      );
    }

    render(<Harness />);

    expect(screen.getByText('Something went wrong')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Fix it' }));
    await user.click(screen.getByRole('button', { name: 'Retry' }));

    expect(screen.getByText('Recovered content')).toBeInTheDocument();
  });
});
