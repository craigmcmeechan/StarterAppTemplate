import type { FocusEvent, MouseEvent, KeyboardEvent } from 'react';
import type { IconName } from '../../atoms/Icon';
import { z } from 'zod';

/**
 * Props for the {@link MenuItem} molecule.
 *
 * `MenuItem` composes the `Icon` + `Text` atoms into a single focusable menu
 * entry with an optional trailing shortcut. It does not re-implement the
 * atoms — it imports them via `../../atoms/Icon` and `../../atoms/Text`.
 */
export interface MenuItemProps {
  /** Optional leading icon, keyed by {@link IconName} (the atom's starter set). */
  icon?: IconName;
  /** The label text shown in the composed `Text` (variant `body`). Required. */
  label: string;
  /** Optional trailing shortcut hint (e.g. `Ctrl+K`), shown in a caption `Text`. */
  shortcut?: string;
  /** When `true`, the item is not focusable, not activatable, and `aria-disabled` is set. */
  disabled?: boolean;
  /** When `true`, the `menu-item--active` class is applied (visual active state). */
  active?: boolean;
  /** Fired on click or keyboard activation (Enter/Space); not fired when `disabled`. */
  onClick?: (e: MouseEvent | KeyboardEvent) => void;
  /** Fired on focus; forwarded to the rendered element. */
  onFocus?: (e: FocusEvent) => void;
  /** Fired on blur; forwarded to the rendered element. */
  onBlur?: (e: FocusEvent) => void;
  /** Optional extra class names appended to the item class list. */
  className?: string;
}

/**
 * Zod schema for {@link MenuItemProps}, used by {@link menuItemSpec} and the
 * schema-driven renderer to validate props coming from a `PageSpec`.
 *
 * `icon` uses `z.string().optional()` (not the `IconName` union) so the
 * registry's generic `props` validation is permissive — the TS union stays for
 * editor autocomplete, the schema accepts any string (mirroring the 04.2 `Icon`
 * atom's schema pattern). The `onClick`/`onFocus`/`onBlur` fields use
 * `z.any().optional()`: event handlers are not Zod-serialisable, so they are
 * left opaque. The renderer forwards them verbatim. This is the documented,
 * justified `any` exception (handlers are not serialisable; see the substep's
 * conventions).
 */
export const menuItemPropsSchema = z.object({
  icon: z.string().optional(),
  label: z.string(),
  shortcut: z.string().optional(),
  disabled: z.boolean().optional(),
  active: z.boolean().optional(),
  /** Event handler — opaque to Zod (handlers are not serialisable). */
  onClick: z.any().optional(),
  /** Event handler — opaque to Zod (handlers are not serialisable). */
  onFocus: z.any().optional(),
  /** Event handler — opaque to Zod (handlers are not serialisable). */
  onBlur: z.any().optional(),
  className: z.string().optional(),
});
