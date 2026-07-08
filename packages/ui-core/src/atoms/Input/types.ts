import type { InputHTMLAttributes } from 'react';
import { z } from 'zod';

/**
 * Props for the {@link Input} atom.
 *
 * Extends the native `<input>` element attributes so callers can spread
 * `value`, `onChange`, `disabled`, `readOnly`, `aria-*`, etc. The `invalid`
 * prop is atom-specific and drives the invalid state styling + `aria-invalid`.
 */
export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  /**
   * When `true`, sets `aria-invalid="true"` and applies the `input--invalid`
   * class (red border). Defaults to `false`.
   */
  invalid?: boolean;
}

/**
 * Zod schema for {@link InputProps}, used by {@link inputSpec} and the
 * schema-driven renderer to validate props coming from a `PageSpec`.
 *
 * The `value`, `onChange`, `onFocus`, and `onBlur` fields use
 * `z.any().optional()`: values and event handlers are not Zod-serialisable, so
 * they are left opaque. The renderer forwards them verbatim.
 */
export const inputPropsSchema = z.object({
  value: z.any().optional(),
  defaultValue: z.any().optional(),
  onChange: z.any().optional(),
  onFocus: z.any().optional(),
  onBlur: z.any().optional(),
  type: z.enum(['text', 'email', 'password', 'search', 'url', 'tel', 'number']).optional(),
  placeholder: z.string().optional(),
  disabled: z.boolean().optional(),
  readOnly: z.boolean().optional(),
  invalid: z.boolean().optional(),
  name: z.string().optional(),
  id: z.string().optional(),
  'aria-label': z.string().optional(),
  'aria-labelledby': z.string().optional(),
});
