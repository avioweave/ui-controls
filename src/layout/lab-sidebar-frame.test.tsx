import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LabSidebarFrame } from './lab-sidebar-frame.tsx';

describe('LabSidebarFrame', () => {
  it('renders shared sidebar main and footer composition', () => {
    render(
      <LabSidebarFrame
        main={<div>Sidebar main</div>}
        footer={<div>Sidebar footer</div>}
      />
    );

    expect(screen.getByText('Sidebar main')).toBeInTheDocument();
    expect(screen.getByText('Sidebar footer')).toBeInTheDocument();
    expect(
      screen.getByText('Sidebar main').closest('.kglab-sidebar-main')
    ).toBeInTheDocument();
  });

  it('passes className to the sidebar', () => {
    const { container } = render(
      <LabSidebarFrame main={<div>Main</div>} className="custom-sidebar" />
    );

    expect(container.querySelector('.custom-sidebar')).toBeInTheDocument();
  });

  it('renders without footer', () => {
    render(<LabSidebarFrame main={<div>Main only</div>} />);

    expect(screen.getByText('Main only')).toBeInTheDocument();
  });
});
