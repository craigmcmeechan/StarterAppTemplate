/**
 * @file Proves the `@starter/ui-core` self-registration side-effect contract.
 *
 * The invariant documented in `src/index.ts` is: a bare
 * `import '@starter/ui-core'` (with no further calls) populates
 * `@starter/ui-renderer`'s registry with all twelve component specs. This file
 * exercises that contract through the source-form barrel `src/index.ts`.
 *
 * WHY A SEPARATE FILE: vitest isolates module state per test file, so this file
 * gets a fresh module load and the `import './index'` side effect runs fresh
 * (populating the registry once at module load). The sibling `registry.test.ts`
 * uses `beforeEach(clearRegistry)`, which would empty the registry before any
 * test in that file and defeat the side-effect assertion — the side effect does
 * NOT re-run per test. Placing the bare-import assertion here, with NO
 * `clearRegistry()` anywhere, lets us observe the registry exactly as a
 * consumer's first import leaves it.
 *
 * SOURCE-FORM NOTE: `packages/ui-core/package.json` `exports['.']` resolves to
 * `./dist/index.js` (the built output), not `./src/index.ts`. A source-form test
 * cannot rely on a fresh `tsup` build, so this file imports the source barrel
 * `./index` (i.e. `src/index.ts`) directly. The source barrel is the exact
 * module the build bundles into `dist/index.js`, so the side-effect behaviour
 * proved here is identical to what `import '@starter/ui-core'` exhibits against
 * the built package. (If `exports['.']` resolved to source, we would use
 * `import '@starter/ui-core'` instead — see the substep's variation trigger.)
 */
import './index';
import { getRegistry, lookup } from '@starter/ui-renderer';
import { describe, expect, it } from 'vitest';

/**
 * The twelve component names registered by `registerAll()` — six atoms
 * (`Button`, `Icon`, `Input`, `Label`, `Badge`, `Text`), two molecules
 * (`FormField`, `MenuItem`), two organisms (`Card`, `Dialog`), and two
 * templates (`PageLayout`, `SplitPane`).
 */
const COMPONENT_NAMES = [
  'Button',
  'Icon',
  'Input',
  'Label',
  'Badge',
  'Text',
  'FormField',
  'MenuItem',
  'Card',
  'Dialog',
  'PageLayout',
  'SplitPane',
] as const;

describe('ui-core barrel self-registration side effect', () => {
  it('a bare import populates the registry with all twelve components (no registerAll() call)', () => {
    // No registerAll() call here — the module-load side effect alone must
    // populate the registry. This is the load-bearing contract.
    expect(getRegistry().size).toBe(12);

    for (const name of COMPONENT_NAMES) {
      const entry = lookup(name);
      expect(entry.spec.name).toBe(name);
      expect(entry.Component).toBeDefined();
    }
  });

  it('the side effect registers the correct spec.level for each atomic tier', () => {
    for (const name of ['Button', 'Icon', 'Input', 'Label', 'Badge', 'Text']) {
      expect(lookup(name).spec.level).toBe('atom');
    }
    for (const name of ['FormField', 'MenuItem']) {
      expect(lookup(name).spec.level).toBe('molecule');
    }
    for (const name of ['Card', 'Dialog']) {
      expect(lookup(name).spec.level).toBe('organism');
    }
    for (const name of ['PageLayout', 'SplitPane']) {
      expect(lookup(name).spec.level).toBe('template');
    }
  });
});
