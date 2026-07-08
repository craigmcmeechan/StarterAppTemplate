import type { ReactNode } from 'react';
import { z } from 'zod';

/**
 * Props for the {@link PageLayout} template.
 *
 * `PageLayout` is a page shell with four named slots (`header`, `main`,
 * `aside`, `footer`). It is purely structural — it renders its own landmark
 * elements (`<header>`, `<main>`, `<aside>`, `<footer>`) and does not compose
 * any lower-level `ui-core` component (see {@link PageLayout}'s JSDoc for the
 * structural choice and the landmark-collision note). `main` takes precedence
 * over `children` when both are set.
 */
export interface PageLayoutProps {
  /**
   * Optional header content. The header region renders only when this is
   * provided, as a `<header>` landmark element.
   */
  header?: ReactNode;
  /**
   * Main content. Takes precedence over `children` when both are set — the
   * schema-driven renderer populates `main` via the `main` slot (it does not
   * set `children`); `children` is a TSX convenience alias for hand-written
   * JSX. The `<main>` landmark is always rendered.
   */
  main?: ReactNode;
  /**
   * Optional aside (sidebar) content. The aside region renders only when
   * provided, as an `<aside>` landmark with `aria-label="Sidebar"` (so the
   * complementary landmark has an accessible name).
   */
  aside?: ReactNode;
  /**
   * Optional footer content. The footer region renders only when provided,
   * as a `<footer>` landmark element.
   */
  footer?: ReactNode;
  /**
   * Fallback main content when `main` is not provided. Used by hand-written
   * TSX; the schema-driven renderer uses the `main` slot instead.
   */
  children?: ReactNode;
  /**
   * Max-width preset. Defaults to `'lg'` (see {@link pageLayoutSpec}). The
   * theme defines NO max-width tokens, so the size classes map to literal
   * `rem`/`%` values in `page-layout.css` — the documented exception.
   */
  maxWidth?: 'sm' | 'md' | 'lg' | 'full';
  /** Optional extra class names appended to the page-layout class list. */
  className?: string;
}

/**
 * Zod schema for {@link PageLayoutProps}, used by {@link pageLayoutSpec} and
 * the schema-driven renderer to validate props coming from a `PageSpec`.
 *
 * The `header`/`main`/`aside`/`footer`/`children` fields use
 * `z.any().optional()`: React nodes are not Zod-serialisable, so they are left
 * opaque. The renderer forwards them verbatim. This is the documented,
 * justified `any` exception (React nodes are not serialisable; see the
 * substep's conventions).
 */
export const pageLayoutPropsSchema = z.object({
  /** React node — opaque to Zod (React nodes are not serialisable). */
  header: z.any().optional(),
  /** React node — opaque to Zod (React nodes are not serialisable). */
  main: z.any().optional(),
  /** React node — opaque to Zod (React nodes are not serialisable). */
  aside: z.any().optional(),
  /** React node — opaque to Zod (React nodes are not serialisable). */
  footer: z.any().optional(),
  /** React node — opaque to Zod (React nodes are not serialisable). */
  children: z.any().optional(),
  maxWidth: z.enum(['sm', 'md', 'lg', 'full']).optional(),
  className: z.string().optional(),
});
