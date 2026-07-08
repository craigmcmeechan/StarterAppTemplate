import type { ReactNode } from 'react';
import { z } from 'zod';

/**
 * Props for the {@link Dialog} organism.
 *
 * `Dialog` is an accessible modal dialog with `open`/`onClose` control, a focus
 * trap, `role="dialog"` + `aria-modal="true"`, an optional `title` (rendered
 * via the `Text` atom), a content slot (`content` takes precedence over
 * `children`), and a close affordance (the `Button` atom). It returns `null`
 * when `!open`.
 */
export interface DialogProps {
  /** Whether the dialog is open. When `false`, the dialog renders `null`. */
  open: boolean;
  /**
   * Called when the dialog requests close — Escape key, overlay click, or the
   * close button. The caller toggles `open` to `false` in response.
   */
  onClose: () => void;
  /**
   * Optional dialog title. When set, rendered via the `Text` atom as
   * `<Text as="h2" variant="title">{title}</Text>` inside the header, and the
   * panel's `aria-labelledby` points at the header region so the dialog has an
   * accessible name.
   */
  title?: ReactNode;
  /**
   * Body content. Takes precedence over `children` when both are set — the
   * schema-driven renderer populates `content` via the `content` slot (it does
   * not set `children`); `children` is a TSX convenience alias for hand-written
   * JSX. See the substep's variation trigger on slot precedence.
   */
  content?: ReactNode;
  /** Fallback body content when `content` is not provided (TSX convenience). */
  children?: ReactNode;
  /** Accessible label for the close button. Defaults to `'Close'`. */
  closeLabel?: string;
  /** Optional extra class names appended to the dialog class list. */
  className?: string;
}

/**
 * Zod schema for {@link DialogProps}, used by {@link dialogSpec} and the
 * schema-driven renderer to validate props coming from a `PageSpec`.
 *
 * The `onClose`/`title`/`content`/`children` fields use `z.any().optional()`:
 * React nodes and event handlers are not Zod-serialisable, so they are left
 * opaque. The renderer forwards them verbatim. This is the documented,
 * justified `any` exception (React nodes/handlers are not serialisable; see
 * the substep's conventions).
 */
export const dialogPropsSchema = z.object({
  open: z.boolean(),
  /** Event handler — opaque to Zod (functions are not serialisable). */
  onClose: z.any(),
  /** React node — opaque to Zod (React nodes are not serialisable). */
  title: z.any().optional(),
  /** React node — opaque to Zod (React nodes are not serialisable). */
  content: z.any().optional(),
  /** React node — opaque to Zod (React nodes are not serialisable). */
  children: z.any().optional(),
  closeLabel: z.string().optional(),
  className: z.string().optional(),
});
