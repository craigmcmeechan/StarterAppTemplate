import { describe, expect, it, vi } from 'vitest';
import { render } from '@testing-library/react';
import type { ThemeContextValue } from './theme-context';
import { ThemeContext, useTheme } from './theme-context';

/**
 * Props for {@link CaptureConsumer}. The captured hook value is written into
 * `onValue` whenever the consumer renders.
 */
interface CaptureConsumerProps {
  /** Receives the value returned by `useTheme()` on each render. */
  onValue: (value: ThemeContextValue) => void;
}

/**
 * A test consumer that captures the value returned by `useTheme()` via a
 * callback, so tests can assert on it without calling the hook outside a
 * component.
 */
function CaptureConsumer({ onValue }: CaptureConsumerProps): null {
  const value = useTheme();
  onValue(value);
  return null;
}

describe('theme-context / useTheme', () => {
  it('throws when used outside a ThemeProvider', () => {
    // React logs the caught render error via console.error, which pollutes
    // test output. Silence it for the duration of this assertion.
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      expect(() => render(<CaptureConsumer onValue={() => undefined} />)).toThrow(
        'useTheme must be used within a ThemeProvider',
      );
    } finally {
      spy.mockRestore();
    }
  });

  it('reads the context value from a stub provider', () => {
    const setTheme = vi.fn();
    const value: ThemeContextValue = {
      theme: 'dark',
      themes: ['light', 'dark'],
      setTheme,
    };

    let captured: ThemeContextValue | undefined;
    render(
      <ThemeContext.Provider value={value}>
        <CaptureConsumer onValue={(v) => (captured = v)} />
      </ThemeContext.Provider>,
    );

    expect(captured?.theme).toBe('dark');
    expect(captured?.themes).toEqual(['light', 'dark']);
  });

  it('propagates setTheme calls to the provider value', () => {
    const setTheme = vi.fn();
    const value: ThemeContextValue = {
      theme: 'dark',
      themes: ['light', 'dark'],
      setTheme,
    };

    let captured: ThemeContextValue | undefined;
    render(
      <ThemeContext.Provider value={value}>
        <CaptureConsumer onValue={(v) => (captured = v)} />
      </ThemeContext.Provider>,
    );

    captured?.setTheme('light');
    expect(setTheme).toHaveBeenCalledWith('light');
  });
});
