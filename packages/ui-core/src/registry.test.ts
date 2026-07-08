import { beforeEach, describe, expect, it } from 'vitest';
import { clearRegistry, getRegistry, lookup } from '@starter/ui-renderer';
import { registerAll } from './registry';

/**
 * Smoke test for the registry self-registration pattern.
 *
 * `clearRegistry()` (from `@starter/ui-renderer`) empties the module-level
 * `Map` for test isolation. Because `import { registerAll } from './registry'`
 * runs its side effect exactly once at module load (populating the registry
 * before the first test), `beforeEach` must `clearRegistry()` and then each
 * test must call `registerAll()` again to re-populate it — mirroring how an
 * app's `import '@starter/ui-core'` repopulates the registry on each fresh
 * import. See the substep's variation trigger on `clearRegistry` + module
 * side effects.
 *
 * The six atoms (`Button`, `Icon`, `Input`, `Label`, `Badge`, `Text`), two
 * molecules (`FormField`, `MenuItem`), two organisms (`Card`, `Dialog`), and
 * two templates (`PageLayout`, `SplitPane`) are registered (12 total).
 */
describe('ui-core registry self-registration', () => {
  beforeEach(() => {
    clearRegistry();
  });

  it('registerAll() populates the registry with all twelve components (6 atoms + 2 molecules + 2 organisms + 2 templates)', () => {
    registerAll();
    expect(getRegistry().size).toBe(12);
    for (const name of ['Button', 'Icon', 'Input', 'Label', 'Badge', 'Text']) {
      const entry = lookup(name);
      expect(entry.spec.name).toBe(name);
      expect(entry.spec.level).toBe('atom');
      expect(entry.Component).toBeDefined();
    }
    for (const name of ['FormField', 'MenuItem']) {
      const entry = lookup(name);
      expect(entry.spec.name).toBe(name);
      expect(entry.spec.level).toBe('molecule');
      expect(entry.Component).toBeDefined();
    }
    for (const name of ['Card', 'Dialog']) {
      const entry = lookup(name);
      expect(entry.spec.name).toBe(name);
      expect(entry.spec.level).toBe('organism');
      expect(entry.Component).toBeDefined();
    }
    for (const name of ['PageLayout', 'SplitPane']) {
      const entry = lookup(name);
      expect(entry.spec.name).toBe(name);
      expect(entry.spec.level).toBe('template');
      expect(entry.Component).toBeDefined();
    }
  });

  it('lookup("Button") throws before registerAll() runs (registry is cleared)', () => {
    expect(getRegistry().size).toBe(0);
    expect(() => lookup('Button')).toThrow(/Unknown component "Button"/);
  });

  it('registerAll() is idempotent (re-registering overwrites with a warning)', () => {
    registerAll();
    registerAll();
    expect(getRegistry().size).toBe(12);
    expect(lookup('Button').spec.name).toBe('Button');
    expect(lookup('FormField').spec.name).toBe('FormField');
    expect(lookup('MenuItem').spec.name).toBe('MenuItem');
    expect(lookup('Card').spec.name).toBe('Card');
    expect(lookup('Dialog').spec.name).toBe('Dialog');
    expect(lookup('PageLayout').spec.name).toBe('PageLayout');
    expect(lookup('SplitPane').spec.name).toBe('SplitPane');
  });
});
