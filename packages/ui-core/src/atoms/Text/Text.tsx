import { createElement, type ElementType, type ReactElement } from 'react';
import type { TextProps } from './types';
import './text.css';

/**
 * Text atom — a typographic primitive.
 *
 * Renders the `as` element (default `'p'`) with content from `value` (preferred)
 * or `children`, and a class `text text--<variant> text--<align>`. If both
 * `value` and `children` are provided, `value` wins — the schema-driven
 * renderer populates `value` (it sets props, not children, by default);
 * `children` is a slot fallback for hand-written TSX. `createElement` is used
 * (rather than a dynamic `<Tag>` JSX expression) so the polymorphic element
 * typechecks cleanly across the full {@link TextElement} union.
 *
 * @param props - {@link TextProps}
 */
export function Text({
  variant = 'body',
  as = 'p',
  align = 'left',
  value,
  children,
  className,
}: TextProps): ReactElement {
  const classes = ['text', `text--${variant}`, `text--${align}`];
  if (className) classes.push(className);
  const content = value !== undefined ? value : children;
  return createElement(as as ElementType, { className: classes.join(' ') }, content);
}
