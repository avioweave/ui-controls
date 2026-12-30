import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { ChartFrame } from './chart-frame.tsx';

describe('ChartFrame', () => {
  it('wraps chart content and keeps caller class names', () => {
    render(
      <ChartFrame className="extra">
        <span>Chart body</span>
      </ChartFrame>
    );

    expect(
      screen.getByText('Chart body').closest('.extra')
    ).toBeInTheDocument();
  });

  it('forwards a frame ref', () => {
    const frameRef = createRef<HTMLDivElement>();

    render(
      <ChartFrame frameRef={frameRef}>
        <span>Chart body</span>
      </ChartFrame>
    );

    expect(frameRef.current).toBeInstanceOf(HTMLDivElement);
  });
});
