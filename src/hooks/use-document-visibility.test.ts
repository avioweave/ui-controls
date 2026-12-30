import { act, render, screen } from '@testing-library/react';
import { createElement } from 'react';
import { describe, expect, it } from 'vitest';
import { useDocumentVisibility } from './use-document-visibility.ts';
import { stubProperty } from '../../testing/stub-property.ts';

describe('useDocumentVisibility', () => {
  it('tracks document visibility changes', () => {
    function Harness() {
      const isVisible = useDocumentVisibility();
      return createElement(
        'output',
        undefined,
        isVisible ? 'visible' : 'hidden'
      );
    }

    render(createElement(Harness));

    expect(screen.getByText('visible')).toBeInTheDocument();

    stubProperty(document, 'visibilityState', 'hidden');
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(screen.getByText('hidden')).toBeInTheDocument();

    stubProperty(document, 'visibilityState', 'visible');
    act(() => {
      document.dispatchEvent(new Event('visibilitychange'));
    });
    expect(screen.getByText('visible')).toBeInTheDocument();
  });
});
