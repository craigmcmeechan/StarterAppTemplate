import { describe, expect, it, vi } from 'vitest';
import { getTheme, getThemes, isKnownTheme, registerTheme } from './themes';

describe('themes registry', () => {
  it('ships light and dark as built-in themes', () => {
    expect(getThemes()).toEqual(expect.arrayContaining(['light', 'dark']));
    expect(isKnownTheme('light')).toBe(true);
    expect(isKnownTheme('dark')).toBe(true);
  });

  it('registerTheme adds a custom theme', () => {
    registerTheme({ name: 'solarized' });
    expect(getThemes()).toEqual(expect.arrayContaining(['light', 'dark', 'solarized']));
    expect(isKnownTheme('solarized')).toBe(true);
    expect(getTheme('solarized')).toEqual({ name: 'solarized' });
  });

  it('registerTheme is a no-op (with a warning) on duplicate names', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);

    expect(() => registerTheme({ name: 'light' })).not.toThrow();
    expect(warnSpy).toHaveBeenCalled();

    // Exactly one 'light' entry remains.
    const lightCount = getThemes().filter((name) => name === 'light').length;
    expect(lightCount).toBe(1);

    warnSpy.mockRestore();
  });

  it('getThemes returns a fresh readonly snapshot each call', () => {
    const first = getThemes();
    // Mutating the returned array must not affect the internal registry.
    (first as string[]).push('__mutated_by_test__');

    const second = getThemes();
    expect(second).not.toContain('__mutated_by_test__');
    // The built-ins are still present.
    expect(second).toEqual(expect.arrayContaining(['light', 'dark']));
  });
});
