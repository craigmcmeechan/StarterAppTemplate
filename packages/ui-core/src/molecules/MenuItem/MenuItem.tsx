import { type KeyboardEvent, type MouseEvent, type ReactElement } from 'react';
import type { MenuItemProps } from './types';
import { Icon } from '../../atoms/Icon';
import { Text } from '../../atoms/Text';
import './menu-item.css';

/**
 * MenuItem molecule — a single menu entry with icon, label, and optional
 * shortcut.
 *
 * Composes the `Icon` + `Text` atoms (from 04.2). Rendered as a `<button>` with
 * `role="menuitem"`: the button element is preferred over a `<div>` because it
 * gives native keyboard activation (Enter and Space both fire `click`) and a
 * native `disabled` attribute that removes it from the tab order and prevents
 * activation (see the substep's variation trigger on button-vs-div). An
 * explicit `tabIndex` is still set (`0` when enabled, `-1` when disabled) so
 * the documented a11y invariant — "tabindex 0 when enabled, -1 when disabled"
 * — holds as an attribute test, and disabled items are not tab-reachable.
 *
 * `disabled` sets the native `disabled` attribute (prevents click + keyboard
 * activation natively), `aria-disabled="true"`, and `tabIndex={-1}`, and
 * guards `onClick` defensively (the native attribute already prevents
 * activation; the guard is belt-and-braces). `active` applies the
 * `menu-item--active` class.
 *
 * The composed atoms are imported via internal relative paths and are NOT
 * re-exported from this module (lower-only rule: molecules depend on atoms
 * only; the molecule barrel stays a pure re-export of the molecule's own
 * surface).
 *
 * @param props - {@link MenuItemProps}
 */
export function MenuItem({
  icon,
  label,
  shortcut,
  disabled = false,
  active = false,
  onClick,
  onFocus,
  onBlur,
  className,
}: MenuItemProps): ReactElement {
  const classes = ['menu-item'];
  if (active) classes.push('menu-item--active');
  if (disabled) classes.push('menu-item--disabled');
  if (className) classes.push(className);

  /**
   * Native `disabled` already prevents click + keyboard activation; this
   * guard is defensive (belt-and-braces) so a caller passing `onClick` cannot
   * observe it fire while `disabled` is true.
   */
  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    onClick?.(e);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    // Native button activation already fires click for Enter/Space; nothing
    // extra is needed. This handler exists so future div-based variants could
    // hook here without changing the public surface.
    void e;
  };

  return (
    <button
      type="button"
      role="menuitem"
      className={classes.join(' ')}
      tabIndex={disabled ? -1 : 0}
      disabled={disabled}
      aria-disabled={disabled || undefined}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      onFocus={onFocus}
      onBlur={onBlur}
    >
      {icon && <Icon name={icon} />}
      <Text variant="body">{label}</Text>
      {shortcut && (
        <Text variant="caption" className="menu-item__shortcut">
          {shortcut}
        </Text>
      )}
    </button>
  );
}
