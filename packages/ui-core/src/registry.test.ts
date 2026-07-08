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
 * The six atoms (`Button`, `Icon`, `Input`, `Label`, `Badge`, `Text`) are
 * registered; the 04.1 placeholder `Sample` atom is removed.
 */
describe('ui-core registry self-registration', () => {
  beforeEach(() => {
    clearRegistry();
  });

  it('registerAll() populates the registry with all six atoms', () => {
    registerAll();
    expect(getRegistry().size).toBe(6);
    for (const name of ['Button', 'Icon', 'Input', 'Label', 'Badge', 'Text']) {
      const entry = lookup(name);
      expect(entry.spec.name).toBe(name);
      expect(entry.spec.level).toBe('atom');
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
    expect(getRegistry().size).toBe(6);
    expect(lookup('Button').spec.name).toBe('Button');
  });
});
