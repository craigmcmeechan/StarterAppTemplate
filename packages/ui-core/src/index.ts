/**
 * `@starter/ui-core` — public API barrel + registry self-registration entry.
 *
 * SELF-REGISTRATION INVARIANT: importing this package populates
 * `@starter/ui-renderer`'s registry. The side-effect import of `./registry`
 * below runs {@link registerAll} at module load time, registering every
 * component this package exports. Apps `import '@starter/ui-core'` once to
 * populate the registry, then render with `<SchemaUI spec={pageSpec} />`.
 *
 * Public surface:
 * - {@link registerAll} (re-exported for explicit/programmatic registration).
 * - The six atoms and their specs: `Button`, `Icon`, `Input`, `Label`,
 *   `Badge`, `Text` (each with its props type and `*Spec`).
 * - The two molecules and their specs: `FormField`, `MenuItem` (each with its
 *   props type and `*Spec`).
 * - The two organisms and their specs: `Card`, `Dialog` (each with its props
 *   type and `*Spec`).
 * - The two templates and their specs: `PageLayout`, `SplitPane` (each with its
 *   props type and `*Spec`).
 *
 * See `docs/schema-driven-ui.md` for the full flow and `docs/ui-library.md`
 * for the per-component folder pattern.
 */

import './registry';

export { registerAll } from './registry';
export {
  Button,
  type ButtonProps,
  type ButtonVariant,
  type ButtonSize,
  buttonSpec,
} from './atoms/Button';
export { Icon, type IconProps, type IconName, type IconSize, iconSpec } from './atoms/Icon';
export { Input, type InputProps, inputSpec } from './atoms/Input';
export { Label, type LabelProps, labelSpec } from './atoms/Label';
export { Badge, type BadgeProps, type BadgeTone, badgeSpec } from './atoms/Badge';
export {
  Text,
  type TextProps,
  type TextVariant,
  type TextElement,
  type TextAlign,
  textSpec,
} from './atoms/Text';
export {
  FormField,
  type FormFieldProps,
  type FormFieldType,
  formFieldSpec,
} from './molecules/FormField';
export { MenuItem, type MenuItemProps, menuItemSpec } from './molecules/MenuItem';
export { Card, type CardProps, type CardWidth, cardSpec } from './organisms/Card';
export { Dialog, type DialogProps, dialogSpec } from './organisms/Dialog';
export { PageLayout, type PageLayoutProps, pageLayoutSpec } from './templates/PageLayout';
export {
  SplitPane,
  computeSplit,
  type SplitPaneProps,
  type SplitPaneOrientation,
  splitPaneSpec,
} from './templates/SplitPane';
