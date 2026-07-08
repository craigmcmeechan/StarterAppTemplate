import type { ReactNode } from 'react';
import { z } from 'zod';

/**
 * Max-width preset of a {@link Card}.
 *
 * - `sm` — 24rem (compact, e.g. a login card).
 * - `md` — 36rem (default).
 * - `lg` — 48rem (wide content).
 * - `full` — 100% (fluid).
 *
 * NOTE: the theme defines NO max-width tokens, so these sizes map to literal
 * `rem` values in `card.css` — the documented exception (a layout constraint,
 * not a design token the theme carries; see the substep's variation triggers).
 * {@link cardSpec}`.themeKeys` lists `maxwidth.card.sm/md/lg` as documentation
 * of the conceptual sizes even though they currently fall back to literals.
 */
export type CardWidth = 'sm' | 'md' | 'lg' | 'full';

/**
 * Props for the {@link Card} organism.
 *
 * `Card` is a surface with three named slots (`header`, `body`, `footer`). It
 * composes the `Text` atom for its title (rendered as `<h2 variant="title">`
 * inside the header). The composed `Text` atom is imported via
 * `../../atoms/Text` and is NOT re-exported from this barrel (lower-only rule:
 * organisms depend on atoms/molecules only).
 */
export interface CardProps {
  /**
   * Optional card title. When set, rendered via the `Text` atom as
   * `<Text as="h2" variant="title">{title}</Text>` inside the header (before
   * any `header` content). Provides the card's heading.
   */
  title?: ReactNode;
  /**
   * Optional header content rendered after the `title` (when both are set,
   * `title` is rendered first, then `header`). The header region renders only
   * when `title` or `header` is provided.
   */
  header?: ReactNode;
  /**
   * Body content. Takes precedence over `children` when both are set — the
   * schema-driven renderer populates `body` via the `body` slot (it does not
   * set `children`); `children` is a TSX convenience alias for hand-written
   * JSX. See the substep's variation trigger on `body` vs `children`.
   */
  body?: ReactNode;
  /**
   * Fallback body content when `body` is not provided. Used by hand-written
   * TSX; the schema-driven renderer uses the `body` slot instead.
   */
  children?: ReactNode;
  /** Optional footer content. The footer region renders only when provided. */
  footer?: ReactNode;
  /** Max-width preset. Defaults to `'md'` (see {@link cardSpec}). */
  maxWidth?: CardWidth;
  /** Optional extra class names appended to the card class list. */
  className?: string;
}

/**
 * Zod schema for {@link CardProps}, used by {@link cardSpec} and the
 * schema-driven renderer to validate props coming from a `PageSpec`.
 *
 * The `title`/`header`/`body`/`children`/`footer` fields use `z.any().optional()`:
 * React nodes are not Zod-serialisable, so they are left opaque. The renderer
 * forwards them verbatim. This is the documented, justified `any` exception
 * (React nodes are not serialisable; see the substep's conventions).
 */
export const cardPropsSchema = z.object({
  /** React node — opaque to Zod (React nodes are not serialisable). */
  title: z.any().optional(),
  /** React node — opaque to Zod (React nodes are not serialisable). */
  header: z.any().optional(),
  /** React node — opaque to Zod (React nodes are not serialisable). */
  body: z.any().optional(),
  /** React node — opaque to Zod (React nodes are not serialisable). */
  children: z.any().optional(),
  /** React node — opaque to Zod (React nodes are not serialisable). */
  footer: z.any().optional(),
  maxWidth: z.enum(['sm', 'md', 'lg', 'full']).optional(),
  className: z.string().optional(),
});
