import type { ReactNode } from 'react';
import './shell.css';

export type ShellFooterLink = {
  href: string;
  label: ReactNode;
};

export function createKognaboFooterLinks(input: {
  repositoryHref: string;
  repositoryLabel?: ReactNode;
  labControlsRepositoryHref?: string;
  includeLabControlsRepository?: boolean;
  labHref?: string;
  labLabel?: ReactNode;
  homeHref?: string;
  homeLabel?: ReactNode;
}) {
  const links: ShellFooterLink[] = [
    {
      href: input.repositoryHref,
      label: input.repositoryLabel ?? 'Repository',
    },
  ];

  if (input.includeLabControlsRepository !== false) {
    links.push({
      href:
        input.labControlsRepositoryHref ??
        'https://git.lewismoten.com/kognabo/lab-controls',
      label: 'Lab Controls Repo',
    });
  }

  links.push(
    {
      href: input.labHref ?? 'https://lab.kognabo.com',
      label: input.labLabel ?? 'Lab',
    },
    {
      href: input.homeHref ?? 'https://kognabo.com',
      label: input.homeLabel ?? 'Kognabo',
    }
  );

  return links;
}
