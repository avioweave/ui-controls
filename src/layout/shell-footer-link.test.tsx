import { describe, expect, it } from 'vitest';
import { createKognaboFooterLinks } from './shell-footer-link.tsx';

describe('createKognaboFooterLinks', () => {
  it('builds standard kognabo footer links', () => {
    const links = createKognaboFooterLinks({
      repositoryHref: 'https://example.com/repo',
      repositoryLabel: 'Foundation Repo',
    });

    expect(links).toEqual([
      {
        href: 'https://example.com/repo',
        label: 'Foundation Repo',
      },
      {
        href: 'https://git.lewismoten.com/kognabo/lab-controls',
        label: 'Lab Controls Repo',
      },
      {
        href: 'https://lab.kognabo.com',
        label: 'Lab',
      },
      {
        href: 'https://kognabo.com',
        label: 'Kognabo',
      },
    ]);
  });
});
