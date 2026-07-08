import type { ReactElement } from 'react';
import type { PageLayoutProps } from './types';
import './page-layout.css';

/**
 * PageLayout template — a page shell with header/main/aside/footer slots.
 *
 * Renders a `<div class="page-layout page-layout--<maxWidth>">` with up to four
 * regions:
 * - `<header class="page-layout__header">` — rendered only when `header` is
 *   provided.
 * - `<main class="page-layout__main">` — always rendered; contains
 *   `main ?? children` (`main` takes precedence over `children`; the
 *   schema-driven renderer populates the `main` slot, `children` is a TSX
 *   convenience alias).
 * - `<aside class="page-layout__aside" aria-label="Sidebar">` — rendered only
 *   when `aside` is provided. The `aria-label` gives the landmark an accessible
 *   name (a bare `<aside>` without an accessible name is flagged by axe — see
 *   the substep's variation trigger).
 * - `<footer class="page-layout__footer">` — rendered only when `footer` is
 *   provided.
 *
 * STRUCTURAL CHOICE (no Card framing): PageLayout renders its own landmark
 * elements and is purely structural — it does NOT wrap its slots in the `Card`
 * organism. A template that renders its own landmarks should not also impose a
 * Card surface on every slot (the slots decide their own framing). Callers that
 * want a card-framed region can place a `Card` inside a slot themselves.
 *
 * LANDMARK COLLISION NOTE: PageLayout renders its own `<main>`, `<header>`, and
 * `<footer>` landmark elements. Apps should NOT nest another `<main>` (or a
 * second `PageLayout`) inside — doing so produces multiple `main` landmarks,
 * which violates the WAI-ARIA "main landmark should be unique" expectation.
 * Use `PageLayout` once as the page's outermost shell (see the substep's
 * variation trigger on landmark collision).
 *
 * @param props - {@link PageLayoutProps}
 */
export function PageLayout({
  header,
  main,
  aside,
  footer,
  children,
  maxWidth = 'lg',
  className,
}: PageLayoutProps): ReactElement {
  const classes = ['page-layout', `page-layout--${maxWidth}`];
  if (className) classes.push(className);

  // `main` takes precedence over `children` (documented): the schema-driven
  // renderer populates the `main` slot; `children` is a TSX convenience alias.
  const mainContent = main !== undefined ? main : children;

  return (
    <div className={classes.join(' ')}>
      {header !== undefined && <header className="page-layout__header">{header}</header>}
      <main className="page-layout__main">{mainContent}</main>
      {aside !== undefined && (
        <aside className="page-layout__aside" aria-label="Sidebar">
          {aside}
        </aside>
      )}
      {footer !== undefined && <footer className="page-layout__footer">{footer}</footer>}
    </div>
  );
}
