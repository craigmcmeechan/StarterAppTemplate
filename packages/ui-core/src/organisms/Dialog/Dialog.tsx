import { useEffect, useId, useRef, type ReactElement } from 'react';
import { createPortal } from 'react-dom';
import type { DialogProps } from './types';
import { Text } from '../../atoms/Text';
import { Button } from '../../atoms/Button';
import './dialog.css';

/**
 * CSS selector matching focusable elements inside the dialog panel. Used by
 * the focus trap to enumerate tabstops and wrap Tab/Shift+Tab. The panel
 * itself carries `tabindex="-1"` so it is the trap boundary (not a tabstop).
 */
const FOCUSABLE_SELECTOR =
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Returns the enabled focusable elements inside `panel`, in DOM order. Used by
 * the focus trap to identify the first/last tabstops for wrap-around. Kept
 * inside the Dialog folder (no cross-component util — per the substep's
 * variation trigger).
 *
 * @param panel - The dialog panel element to search within.
 * @returns Enabled focusable descendants, in DOM order (possibly empty).
 */
function getFocusable(panel: HTMLElement): HTMLElement[] {
  return Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hasAttribute('disabled'),
  );
}

/**
 * Dialog organism — an accessible modal dialog.
 *
 * Renders `null` when `!open`. When open, renders a fixed overlay + a panel
 * (`role="dialog"` + `aria-modal="true"`) via a React portal to `document.body`
 * (the conventional choice for a modal: the overlay covers the page and focus
 * management works against `document.body`; jsdom supports `createPortal`).
 *
 * COMPOSED ATOMS: `Text` (title, rendered as `<Text as="h2" variant="title">`
 * inside the header) and `Button` (close affordance, `variant="ghost"`). Both
 * are imported via internal relative paths and NOT re-exported from this
 * module (lower-only rule).
 *
 * FOCUS TRAP (load-bearing a11y): on open, focus moves to the panel
 * (`tabindex={-1}` makes it programmatically focusable as the trap boundary).
 * A document-level `keydown` listener handles Tab wrap-around: Tab from the
 * last focusable → first; Shift+Tab from the first focusable → last. Escape →
 * `onClose()`. The trap queries focusable elements via {@link getFocusable} and
 * wraps using `preventDefault()` + `focus()` so focus never leaves the dialog.
 *
 * FOCUS RESTORE (load-bearing a11y): the element that was focused immediately
 * before the dialog opened (the trigger) is captured in a ref on open; on
 * close (effect cleanup), focus is restored to it.
 *
 * OVERLAY CLICK: clicking the overlay (not the panel) calls `onClose()`. The
 * panel stops click propagation so a click inside the panel does not bubble to
 * the overlay.
 *
 * @param props - {@link DialogProps}
 */
export function Dialog({
  open,
  onClose,
  title,
  content,
  children,
  closeLabel = 'Close',
  className,
}: DialogProps): ReactElement | null {
  const panelRef = useRef<HTMLDivElement>(null);
  /** Holds the element focused immediately before the dialog opened; restored on close. */
  const triggerRef = useRef<Element | null>(null);
  // Stable unique id for the title region; used as `aria-labelledby` on the
  // panel when a title is set. (The `Text` atom does not accept an `id` prop —
  // a 04.2 API deviation — so the id is placed on the header container that
  // wraps the `Text`-rendered `<h2>`; the container's text content is the
  // title, giving the dialog a correct accessible name. See the substep's
  // variation trigger on the `Text` atom API.)
  const titleId = useId();

  useEffect(() => {
    if (!open) return;

    // Capture the trigger (current active element) before moving focus into
    // the dialog; restored on close. The effect runs after the DOM commit but
    // before any focus move, so `document.activeElement` is still the trigger.
    triggerRef.current = document.activeElement;

    // Move focus into the dialog: focus the panel (the trap boundary).
    panelRef.current?.focus();

    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = getFocusable(panel);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (e.shiftKey) {
        // Shift+Tab: wrap from the first (or the boundary panel) back to last.
        if (active === first || active === panel) {
          e.preventDefault();
          last.focus();
        }
      } else {
        // Tab: wrap from the last (or the boundary panel) forward to first.
        if (active === last || active === panel) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      // Restore focus to the trigger when the dialog closes.
      if (triggerRef.current instanceof HTMLElement) {
        triggerRef.current.focus();
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  const classes = ['dialog'];
  if (className) classes.push(className);

  // `content` takes precedence over `children`: the schema-driven renderer
  // populates the `content` slot; `children` is a TSX convenience alias.
  const bodyContent = content !== undefined ? content : children;

  return createPortal(
    // The overlay is a presentational backdrop; clicking the scrim (not the
    // panel) dismisses the dialog. Escape (handled at the document level above)
    // is the keyboard-equivalent path. The target-check (`e.target ===
    // e.currentTarget`) ensures a click on the panel or its children does not
    // dismiss — without needing a stopPropagation handler on the panel.
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
    <div
      className="dialog__overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title !== undefined ? titleId : undefined}
        className={classes.join(' ')}
        tabIndex={-1}
      >
        {title !== undefined && (
          <div className="dialog__header" id={titleId}>
            <Text as="h2" variant="title">
              {title}
            </Text>
          </div>
        )}
        <div className="dialog__body">{bodyContent}</div>
        <div className="dialog__footer">
          <Button type="button" variant="ghost" onClick={onClose} aria-label={closeLabel}>
            {closeLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
