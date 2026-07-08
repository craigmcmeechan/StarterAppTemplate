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
 */
describe('ui-core registry self-registration', () => {
  beforeEach(() => {
    clearRegistry();
  });

  it('registerAll() populates the registry with the Sample atom', () => {
    registerAll();
    expect(getRegistry().size).toBeGreaterThanOrEqual(1);
    const entry = lookup('Sample');
    expect(entry.spec.name).toBe('Sample');
    expect(entry.spec.level).toBe('atom');
    expect(entry.Component).toBeDefined();
  });

  it('lookup("Sample") throws before registerAll() runs (registry is cleared)', () => {
    expect(getRegistry().size).toBe(0);
    expect(() => lookup('Sample')).toThrow(/Unknown component "Sample"/);
  });

  it('registerAll() is idempotent (re-registering overwrites with a warning)', () => {
    registerAll();
    registerAll();
    expect(getRegistry().size).toBe(1);
    expect(lookup('Sample').spec.name).toBe('Sample');
  });
});
