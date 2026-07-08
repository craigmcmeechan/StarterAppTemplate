import type { ChangeEvent, FocusEvent } from 'react';
import { z } from 'zod';

/**
 * The input types supported by a {@link FormField} (forwarded to the composed
 * `Input` atom). Mirrors the `Input` atom's `type` union so the molecule does
 * not widen the atom's surface.
 */
export type FormFieldType = 'text' | 'email' | 'password' | 'search' | 'url' | 'tel' | 'number';

/**
 * Props for the {@link FormField} molecule.
 *
 * `FormField` composes the `Label` + `Input` atoms (plus an optional error or
 * hint message) into a single labelled field unit. It does not re-implement
 * the atoms — it imports them via `../../atoms/Input` and `../../atoms/Label`.
 *
 * The `onChange`/`onFocus`/`onBlur` handlers are forwarded verbatim to the
 * `Input` atom.
 */
export interface FormFieldProps {
  /** The label text shown in the composed `Label`. Required. */
  label: string;
  /** The `name` attribute forwarded to the `Input`; also seeds `fieldId` when no `id` is given. */
  name?: string;
  /** Explicit id for the field; when omitted, a stable id is derived via `React.useId`. */
  id?: string;
  /** Controlled value forwarded to the `Input`. */
  value?: string;
  /** Uncontrolled initial value forwarded to the `Input`. */
  defaultValue?: string;
  /** Fired on input changes; forwarded to the `Input`. */
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  /** Fired on input focus; forwarded to the `Input`. */
  onFocus?: (e: FocusEvent<HTMLInputElement>) => void;
  /** Fired on input blur; forwarded to the `Input`. */
  onBlur?: (e: FocusEvent<HTMLInputElement>) => void;
  /** The input `type`. Defaults to `'text'` (the `Input` atom's default). */
  type?: FormFieldType;
  /** Placeholder text forwarded to the `Input`. */
  placeholder?: string;
  /** When `true`, the `Input` is disabled and the label still renders. */
  disabled?: boolean;
  /** When `true`, the `Label` renders the `*` indicator + `aria-required`, and `required` is set on the `Input`. */
  required?: boolean;
  /** When set, renders the error message with `role="alert"` and marks the `Input` invalid. Takes precedence over `hint`. */
  error?: string;
  /** When set (and `error` is not), renders a hint message wired to the input via `aria-describedby`. */
  hint?: string;
  /** Optional extra class names appended to the field wrapper. */
  className?: string;
}

/**
 * Zod schema for {@link FormFieldProps}, used by {@link formFieldSpec} and the
 * schema-driven renderer to validate props coming from a `PageSpec`.
 *
 * The `onChange`/`onFocus`/`onBlur` fields use `z.any().optional()`: event
 * handlers are not Zod-serialisable, so they are left opaque. The renderer
 * forwards them verbatim. This is the documented, justified `any` exception
 * (handlers are not serialisable; see the substep's conventions).
 */
export const formFieldPropsSchema = z.object({
  label: z.string(),
  name: z.string().optional(),
  id: z.string().optional(),
  value: z.string().optional(),
  defaultValue: z.string().optional(),
  /** Event handler — opaque to Zod (handlers are not serialisable). */
  onChange: z.any().optional(),
  /** Event handler — opaque to Zod (handlers are not serialisable). */
  onFocus: z.any().optional(),
  /** Event handler — opaque to Zod (handlers are not serialisable). */
  onBlur: z.any().optional(),
  type: z.enum(['text', 'email', 'password', 'search', 'url', 'tel', 'number']).optional(),
  placeholder: z.string().optional(),
  disabled: z.boolean().optional(),
  required: z.boolean().optional(),
  error: z.string().optional(),
  hint: z.string().optional(),
  className: z.string().optional(),
});
