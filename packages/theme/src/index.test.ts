import { describe, expect, it } from 'vitest';

// Import from the RELATIVE barrel (`./index`), not the package name
// (`@starter/theme`). The gate order runs `test` BEFORE `build`, so `dist/`
// is not built when tests run; the package-name import would resolve via the
// exports map to `dist/index.js` and fail pre-build. The relative import
// exercises the barrel against source. The exports map itself is verified by
// the build step + a manual `ls dist/`, not by this unit test.
import { ThemeProvider, useTheme, registerTheme, getThemes, lightTheme, darkTheme } from './index';

describe('@starter/theme barrel', () => {
  it('exports ThemeProvider as a function', () => {
    expect(typeof ThemeProvider).toBe('function');
  });

  it('exports useTheme as a function', () => {
    expect(typeof useTheme).toBe('function');
  });

  it('exports registerTheme as a function', () => {
    expect(typeof registerTheme).toBe('function');
  });

  it('registers both light and dark themes', () => {
    const names = getThemes();
    expect(names).toContain('light');
    expect(names).toContain('dark');
  });

  it('exposes lightTheme and darkTheme with their names', () => {
    expect(lightTheme.name).toBe('light');
    expect(darkTheme.name).toBe('dark');
  });
});
