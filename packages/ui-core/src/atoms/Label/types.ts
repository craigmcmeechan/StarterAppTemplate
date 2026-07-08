import type { LabelHTMLAttributes } from 'react';
import { z } from 'zod';

/**
 * Props for the {@link Label} atom.
 *
 * Extends the native `<label>` element attributes so callers can spread
 * `htmlFor`, `className`, event handlers, etc. The `required` prop is
 * atom-specific and drives the required indicator (`*`) and `aria-required`.
 */
export interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  /**
   * When `true`, renders a `<span class="label__required" aria-hidden="true">*
   * </span>` after the text and sets `aria-required="true"` on the label,
   * signalling requiredness for the associated control (see {@link Label}).
   * Defaults to `false`.
   */
  required?: boolean;
}

/**
 * Zod schema for {@link LabelProps}, used by {@link labelSpec} and the
 * schema-driven renderer to validate props coming from a `PageSpec`.
 *
 * The `children` field uses `z.any().optional()`: React nodes are not
 * Zod-serialisable, so they are left opaque. The renderer forwards them
 * verbatim.
 */
export const labelPropsSchema = z.object({
  htmlFor: z.string().optional(),
  required: z.boolean().optional(),
  /** React node — opaque to Zod (React nodes are not serialisable). */
  children: z.any().optional(),
  className: z.string().optional(),
});
