import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LabAppSidebar } from './lab-app-sidebar.tsx';

describe('LabAppSidebar', () => {
  it('wraps children in its package-scoped container', () => {
    render(
      <LabAppSidebar>
        <span>Child</span>
      </LabAppSidebar>
    );

    expect(
      screen.getByText('Child').closest('.kglab-sidebar-main')
    ).toBeInTheDocument();
  });

  it('keeps caller class names', () => {
    render(
      <LabAppSidebar className="extra">
        <span>Child</span>
      </LabAppSidebar>
    );

    const container = screen.getByText('Child').closest('.kglab-sidebar-main');
    expect(container).toHaveClass('extra');
  });
});
