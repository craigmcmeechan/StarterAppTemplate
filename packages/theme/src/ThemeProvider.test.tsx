import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { ThemeProvider } from './ThemeProvider';
import { useTheme } from './theme-context';

/**
 * Test double for `MediaQueryList` returned by `window.matchMedia`. Only the
 * `matches` field and `addEventListener`/`removeEventListener` stubs are
 * needed; the ThemeProvider reads `matches` once at mount and never subscribes.
 */
interface MockMediaQueryList {
  matches: boolean;
  media: string;
  onchange: null;
  addEventListener: () => void;
  removeEventListener: () => void;
  addListener: () => void;
  removeListener: () => void;
  dispatchEvent: () => boolean;
}

/** The controlled `matches` value for the `(prefers-color-scheme: dark)` query. */
let darkModeMatches = false;

/**
 * Install a manual `window.matchMedia` mock. jsdom does not implement
 * `matchMedia`; a hand-rolled mock avoids adding a helper library. The mock
 * returns the controllable `darkModeMatches` flag for the dark-scheme query and
 * `false` for any other query.
 */
function installMatchMediaMock(): void {
  const matchMedia = vi.fn((query: string): MockMediaQueryList => ({
    matches: query === '(prefers-color-scheme: dark)' ? darkModeMatches : false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
  // jsdom exposes matchMedia on window; assign the mock.
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    writable: true,
    value: matchMedia,
  });
}

/** Reset the DOM, localStorage, and the data-theme attribute between tests. */
function resetDom(): void {
  cleanup();
  localStorage.clear();
  // jsdom retains attributes on document.documentElement across renders.
  document.documentElement.removeAttribute('data-theme');
}

describe('ThemeProvider', () => {
  beforeAll(() => {
    installMatchMediaMock();
  });

  beforeEach(() => {
    darkModeMatches = false;
    resetDom();
  });

  afterEach(() => {
    resetDom();
  });

  it('sets data-theme to defaultTheme and renders children', () => {
    const { getByText } = render(<ThemeProvider defaultTheme="dark">X</ThemeProvider>);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(getByText('X')).toBeInTheDocument();
  });

  it('lets a persisted preference win over defaultTheme', () => {
    localStorage.setItem('starter-theme', 'light');
    render(<ThemeProvider defaultTheme="dark">X</ThemeProvider>);
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('falls back to prefers-color-scheme when no stored value and no defaultTheme', () => {
    darkModeMatches = true;
    render(<ThemeProvider>X</ThemeProvider>);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('falls back to light when prefers-color-scheme is not dark', () => {
    darkModeMatches = false;
    render(<ThemeProvider>X</ThemeProvider>);
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('falls back to defaultTheme when the stored value is invalid', () => {
    localStorage.setItem('starter-theme', 'neon');
    render(<ThemeProvider defaultTheme="dark">X</ThemeProvider>);
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('setTheme flips data-theme and writes localStorage', () => {
    const { result } = renderHook(() => useTheme(), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <ThemeProvider defaultTheme="light">{children}</ThemeProvider>
      ),
    });

    expect(result.current.theme).toBe('light');
    act(() => {
      result.current.setTheme('dark');
    });

    // The effect runs after the state update; re-read on next tick.
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('starter-theme')).toBe('dark');
  });

  it('ignores setTheme calls with unknown theme names', () => {
    const { result } = renderHook(() => useTheme(), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <ThemeProvider defaultTheme="light">{children}</ThemeProvider>
      ),
    });

    const before = result.current.theme;
    act(() => {
      result.current.setTheme('neon');
    });
    expect(result.current.theme).toBe(before);
    expect(document.documentElement.getAttribute('data-theme')).toBe(before);
    expect(localStorage.getItem('starter-theme')).toBeNull();
  });

  it('uses a custom storageKey when persisting', () => {
    const { result } = renderHook(() => useTheme(), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <ThemeProvider defaultTheme="light" storageKey="custom-key">
          {children}
        </ThemeProvider>
      ),
    });
    act(() => {
      result.current.setTheme('dark');
    });
    expect(localStorage.getItem('custom-key')).toBe('dark');
  });

  it('honours a custom themes list and root element', () => {
    const customRoot = document.createElement('div');
    document.body.appendChild(customRoot);

    render(
      <ThemeProvider
        defaultTheme="midnight"
        themes={['light', 'dark', 'midnight']}
        root={customRoot}
      >
        X
      </ThemeProvider>,
    );

    expect(customRoot.getAttribute('data-theme')).toBe('midnight');
    expect(document.documentElement.getAttribute('data-theme')).toBeNull();

    customRoot.remove();
  });

  it('honours the root function form', () => {
    const customRoot = document.createElement('div');
    document.body.appendChild(customRoot);

    render(
      <ThemeProvider defaultTheme="dark" root={() => customRoot}>
        X
      </ThemeProvider>,
    );

    expect(customRoot.getAttribute('data-theme')).toBe('dark');
    customRoot.remove();
  });

  it('exposes the themes list via context', () => {
    const { result } = renderHook(() => useTheme(), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <ThemeProvider defaultTheme="light" themes={['light', 'dark', 'midnight']}>
          {children}
        </ThemeProvider>
      ),
    });
    expect(result.current.themes).toEqual(['light', 'dark', 'midnight']);
  });
});
