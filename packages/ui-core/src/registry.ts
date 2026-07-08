/**
 * @file Registry self-registration for `@starter/ui-core`.
 *
 * Implements the "self-registration" contract from `docs/schema-driven-ui.md`
 * and `docs/ui-library.md`: importing `@starter/ui-core` (via `src/index.ts`)
 * triggers {@link registerAll} as a module side effect, which populates
 * `@starter/ui-renderer`'s registry with every component this package exports.
 * An app then renders pages with `<SchemaUI spec={pageSpec} />` against the
 * populated registry.
 *
 * HEADLESS DEPENDENCY: this module imports `register` from
 * `@starter/ui-renderer` (the headless registry) — it does NOT import the
 * renderer's `<SchemaUI>` component, keeping ui-core's coupling to
 * ui-renderer limited to the registry API.
 */

import { register } from '@starter/ui-renderer';
import { Button, buttonSpec } from './atoms/Button';
import { Icon, iconSpec } from './atoms/Icon';
import { Input, inputSpec } from './atoms/Input';
import { Label, labelSpec } from './atoms/Label';
import { Badge, badgeSpec } from './atoms/Badge';
import { Text, textSpec } from './atoms/Text';
import { FormField, formFieldSpec } from './molecules/FormField';
import { MenuItem, menuItemSpec } from './molecules/MenuItem';
import { Card, cardSpec } from './organisms/Card';
import { Dialog, dialogSpec } from './organisms/Dialog';
import { PageLayout, pageLayoutSpec } from './templates/PageLayout';
import { SplitPane, splitPaneSpec } from './templates/SplitPane';

/**
 * Registers every `@starter/ui-core` component into `@starter/ui-renderer`'s
 * registry by calling `register(spec, component)` for each.
 *
 * SELF-REGISTRATION INVARIANT: an app `import '@starter/ui-core'` triggers this
 * function as a module side effect — `src/index.ts` does `import './registry'`,
 * and this module calls {@link registerAll} at the end of its top level (see
 * the call below), populating the renderer registry so `<SchemaUI>` can resolve
 * components by name. No further call from the consumer is required. The
 * registry is a module-level `Map` in `@starter/ui-renderer`; re-importing
 * this package during HMR/tests re-registers (overwriting with a `console.warn`
 * — see `@starter/ui-renderer`'s `register`), so registration is idempotent.
 *
 * Currently registers the six atoms (`Button`, `Icon`, `Input`, `Label`,
 * `Badge`, `Text`), the two molecules (`FormField`, `MenuItem`), the two
 * organisms (`Card`, `Dialog`), and the two templates (`PageLayout`,
 * `SplitPane`) — 12 components total.
 */
export function registerAll(): void {
  register(buttonSpec, Button);
  register(iconSpec, Icon);
  register(inputSpec, Input);
  register(labelSpec, Label);
  register(badgeSpec, Badge);
  register(textSpec, Text);
  register(formFieldSpec, FormField);
  register(menuItemSpec, MenuItem);
  register(cardSpec, Card);
  register(dialogSpec, Dialog);
  register(pageLayoutSpec, PageLayout);
  register(splitPaneSpec, SplitPane);
}

// SELF-REGISTRATION SIDE EFFECT: run registerAll() at module load so that a
// bare `import '@starter/ui-core'` (whose barrel `src/index.ts` contains
// `import './registry'`) populates `@starter/ui-renderer`'s registry without
// any further calls from the consumer. This makes the self-registration
// invariant documented in `src/index.ts` literally true. Re-imports during
// HMR/tests are idempotent (see {@link registerAll} JSDoc above).
registerAll();
