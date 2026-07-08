import type { ReactElement } from 'react';
import type { CardProps } from './types';
import { Text } from '../../atoms/Text';
import './card.css';

/**
 * Card organism — a surface with header/body/footer slots.
 *
 * Renders a `<section class="card card--<maxWidth>">` with up to three regions:
 * - `<header class="card__header">` — rendered only when `title` or `header` is
 *   provided. When `title` is set, it is rendered first via the `Text` atom as
 *   `<Text as="h2" variant="title">{title}</Text>`, then `header` content (if
 *   any) follows. Title-then-header precedence is documented.
 * - `<div class="card__body">` — always rendered; contains `body ?? children`
 *   (`body` takes precedence over `children`; the schema-driven renderer
 *   populates `body` via the `body` slot, `children` is a TSX convenience alias).
 * - `<footer class="card__footer">` — rendered only when `footer` is provided.
 *
 * The composed `Text` atom is imported via `../../atoms/Text` and is NOT
 * re-exported from this module (lower-only rule: organisms depend on
 * atoms/molecules only; the organism barrel stays a pure re-export of the
 * organism's own surface).
 *
 * @param props - {@link CardProps}
 */
export function Card({
  title,
  header,
  body,
  children,
  footer,
  maxWidth = 'md',
  className,
}: CardProps): ReactElement {
  const classes = ['card', `card--${maxWidth}`];
  if (className) classes.push(className);

  const showHeader = title !== undefined || header !== undefined;
  // `body` takes precedence over `children` (documented): the schema-driven
  // renderer populates the `body` slot; `children` is a TSX convenience alias.
  const bodyContent = body !== undefined ? body : children;

  return (
    <section className={classes.join(' ')}>
      {showHeader && (
        <header className="card__header">
          {title !== undefined && (
            <Text as="h2" variant="title">
              {title}
            </Text>
          )}
          {header}
        </header>
      )}
      <div className="card__body">{bodyContent}</div>
      {footer !== undefined && <footer className="card__footer">{footer}</footer>}
    </section>
  );
}
