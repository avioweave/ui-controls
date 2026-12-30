import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LabAppShell } from './lab-app-shell.tsx';
import { LabAppSidebar } from './lab-app-sidebar.tsx';

describe('LabAppShell', () => {
  it('renders the shell frame with sidebar and main content', () => {
    render(
      <LabAppShell
        sidebar={
          <LabAppSidebar>
            <div>Side nav</div>
          </LabAppSidebar>
        }
      >
        <div>Main panel</div>
      </LabAppShell>
    );

    expect(screen.getByText('Side nav')).toBeInTheDocument();
    expect(screen.getByText('Main panel')).toBeInTheDocument();
    expect(
      screen.getByText('Main panel').closest('.kglab-app-main')
    ).toBeInTheDocument();
  });
});
