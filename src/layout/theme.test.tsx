import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import {
  LAB_THEME_CLASS_NAME,
  LabThemeProvider,
  tokensToStyle,
} from './theme.tsx';

describe('LabThemeProvider', () => {
  it('wraps children in the shared theme class', () => {
    render(
      <LabThemeProvider>
        <span>Child</span>
      </LabThemeProvider>
    );

    expect(
      screen.getByText('Child').closest(`.${LAB_THEME_CLASS_NAME}`)
    ).toBeInTheDocument();
  });

  it('keeps caller class names alongside the theme class', () => {
    render(
      <LabThemeProvider className="extra">
        <span>Child</span>
      </LabThemeProvider>
    );

    const themed = screen
      .getByText('Child')
      .closest(`.${LAB_THEME_CLASS_NAME}`);
    expect(themed).toHaveClass('extra');
  });

  it('sets data-theme when an explicit theme is provided', () => {
    render(
      <LabThemeProvider theme="light">
        <span>Light</span>
      </LabThemeProvider>
    );

    const wrapper = screen
      .getByText('Light')
      .closest(`.${LAB_THEME_CLASS_NAME}`);
    expect(wrapper).toHaveAttribute('data-theme', 'light');
  });

  it('sets data-theme="dark" to lock the dark palette', () => {
    render(
      <LabThemeProvider theme="dark">
        <span>Dark</span>
      </LabThemeProvider>
    );

    const wrapper = screen
      .getByText('Dark')
      .closest(`.${LAB_THEME_CLASS_NAME}`);
    expect(wrapper).toHaveAttribute('data-theme', 'dark');
  });

  it('omits data-theme for system preference (default)', () => {
    render(
      <LabThemeProvider theme="system">
        <span>System</span>
      </LabThemeProvider>
    );

    const wrapper = screen
      .getByText('System')
      .closest(`.${LAB_THEME_CLASS_NAME}`);
    expect(wrapper).not.toHaveAttribute('data-theme');
  });

  it('omits data-theme when no theme prop is given', () => {
    render(
      <LabThemeProvider>
        <span>Default</span>
      </LabThemeProvider>
    );

    const wrapper = screen
      .getByText('Default')
      .closest(`.${LAB_THEME_CLASS_NAME}`);
    expect(wrapper).not.toHaveAttribute('data-theme');
  });

  it('applies custom token overrides as inline CSS variables', () => {
    render(
      <LabThemeProvider customTokens={{ colorAccent: '#ff0000' }}>
        <span>Custom</span>
      </LabThemeProvider>
    );

    const wrapper = screen
      .getByText('Custom')
      .closest(`.${LAB_THEME_CLASS_NAME}`)!;
    expect(
      (wrapper as HTMLElement).style.getPropertyValue('--kglab-color-accent')
    ).toBe('#ff0000');
  });

  it('does not set inline style when customTokens is empty', () => {
    render(
      <LabThemeProvider customTokens={{}}>
        <span>Empty</span>
      </LabThemeProvider>
    );

    const wrapper = screen
      .getByText('Empty')
      .closest(`.${LAB_THEME_CLASS_NAME}`)!;
    expect(wrapper.getAttribute('style')).toBeNull();
  });

  it('sets dir="rtl" when dir prop is provided', () => {
    render(
      <LabThemeProvider dir="rtl">
        <span>RTL</span>
      </LabThemeProvider>
    );

    const wrapper = screen.getByText('RTL').closest(`.${LAB_THEME_CLASS_NAME}`);
    expect(wrapper).toHaveAttribute('dir', 'rtl');
  });

  it('sets dir="ltr" when dir prop is provided', () => {
    render(
      <LabThemeProvider dir="ltr">
        <span>LTR</span>
      </LabThemeProvider>
    );

    const wrapper = screen.getByText('LTR').closest(`.${LAB_THEME_CLASS_NAME}`);
    expect(wrapper).toHaveAttribute('dir', 'ltr');
  });

  it('omits dir attribute when no dir prop is given', () => {
    render(
      <LabThemeProvider>
        <span>NoDir</span>
      </LabThemeProvider>
    );

    const wrapper = screen
      .getByText('NoDir')
      .closest(`.${LAB_THEME_CLASS_NAME}`);
    expect(wrapper).not.toHaveAttribute('dir');
  });

  it('combines dir with theme and customTokens', () => {
    render(
      <LabThemeProvider
        dir="rtl"
        theme="dark"
        customTokens={{ colorAccent: '#00ff00' }}
      >
        <span>Combined</span>
      </LabThemeProvider>
    );

    const wrapper = screen
      .getByText('Combined')
      .closest(`.${LAB_THEME_CLASS_NAME}`)!;
    expect(wrapper).toHaveAttribute('dir', 'rtl');
    expect(wrapper).toHaveAttribute('data-theme', 'dark');
    expect(
      (wrapper as HTMLElement).style.getPropertyValue('--kglab-color-accent')
    ).toBe('#00ff00');
  });
});

describe('tokensToStyle', () => {
  it('maps camelCase token keys to CSS variable names', () => {
    const result = tokensToStyle({
      colorAccent: 'gold',
      fontBody: 'Helvetica',
    });

    expect(result).toEqual({
      '--kglab-color-accent': 'gold',
      '--kglab-font-body': 'Helvetica',
    });
  });

  it('returns undefined for empty tokens', () => {
    expect(tokensToStyle({})).toBeUndefined();
  });

  it('returns undefined for undefined input', () => {
    expect(tokensToStyle(undefined)).toBeUndefined();
  });
});
