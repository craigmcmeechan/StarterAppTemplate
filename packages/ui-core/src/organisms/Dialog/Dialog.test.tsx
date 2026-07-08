import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState, type ReactElement } from 'react';
import { componentSpecSchema } from '@starter/ui-spec';
import { clearRegistry, lookup } from '@starter/ui-renderer';
import { Dialog } from './Dialog';
import { dialogSpec } from './Dialog.spec';
import { registerAll } from '../../registry';

/**
 * Tests for the {@link Dialog} organism, including the load-bearing focus
 * trap + focus restore.
 *
 * JSDOM LIMITATION (substep's variation trigger): jsdom has limited tabstop
 * resolution and `userEvent.tab()` does not reliably exercise a custom
 * document-level focus-trap (userEvent computes its own tab order and may
 * move focus independently of the trap's `preventDefault()`). The trap logic
 * is therefore tested two ways:
 * 1. A best-effort DOM test using `userEvent.tab()` where it works.
 * 2. Direct unit tests that dispatch a synthetic `KeyboardEvent('keydown')` on
 *    `document` (which IS what the trap listens to) and assert focus moved /
 *    wrapped. This exercises the real handler logic without relying on
 *    userEvent's tab-order simulation.
 *
 * `aria-modal="true"` is correct in real browsers and is kept even though jsdom
 * does not model the modal semantics (the substep's variation trigger
 * anticipates this — we assert a11y invariants directly via Testing Library).
 */
describe('Dialog', () => {
  describe('open === false', () => {
    it('is not in the document when open is false', () => {
      render(<Dialog open={false} onClose={vi.fn()} />);
      expect(screen.queryByRole('dialog')).toBeNull();
    });
  });

  describe('open === true', () => {
    it('renders a panel with role="dialog" and aria-modal="true"', () => {
      render(<Dialog open onClose={vi.fn()} title="Confirm" />);
      const panel = screen.getByRole('dialog');
      expect(panel).toHaveAttribute('aria-modal', 'true');
    });

    it('moves focus into the dialog (panel) on open', () => {
      render(<Dialog open onClose={vi.fn()} title="Confirm" />);
      const panel = screen.getByRole('dialog');
      expect(document.activeElement).toBe(panel);
    });

    it('renders the title text via the Text atom as an h2', () => {
      render(<Dialog open onClose={vi.fn()} title="Confirm" />);
      const heading = screen.getByRole('heading', { level: 2 });
      expect(heading).toHaveTextContent('Confirm');
    });

    it('aria-labelledby points to an element containing the title', () => {
      render(<Dialog open onClose={vi.fn()} title="Confirm" />);
      const panel = screen.getByRole('dialog');
      const labelledBy = panel.getAttribute('aria-labelledby');
      expect(labelledBy).toBeTruthy();
      const labelEl = document.getElementById(labelledBy!);
      expect(labelEl).not.toBeNull();
      expect(labelEl).toHaveTextContent('Confirm');
    });

    it('does not set aria-labelledby when no title is provided', () => {
      render(<Dialog open onClose={vi.fn()} />);
      const panel = screen.getByRole('dialog');
      expect(panel).not.toHaveAttribute('aria-labelledby');
    });

    it('renders content in the body when content is set', () => {
      render(<Dialog open onClose={vi.fn()} content="Body content" />);
      expect(screen.getByText('Body content')).toBeInTheDocument();
    });

    it('renders children in the body when content is absent', () => {
      render(
        <Dialog open onClose={vi.fn()}>
          children content
        </Dialog>,
      );
      expect(screen.getByText('children content')).toBeInTheDocument();
    });

    it('content takes precedence over children', () => {
      render(
        <Dialog open onClose={vi.fn()} content="content wins">
          children lose
        </Dialog>,
      );
      expect(screen.getByText('content wins')).toBeInTheDocument();
      expect(screen.queryByText('children lose')).toBeNull();
    });

    it('renders the close button with the close label', () => {
      render(<Dialog open onClose={vi.fn()} closeLabel="Dismiss" />);
      expect(screen.getByRole('button', { name: 'Dismiss' })).toBeInTheDocument();
    });

    it('defaults the close label to "Close"', () => {
      render(<Dialog open onClose={vi.fn()} />);
      expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    });
  });

  describe('close behaviour', () => {
    it('calls onClose when Escape is pressed', () => {
      const onClose = vi.fn();
      render(<Dialog open onClose={onClose} title="Confirm" />);
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('calls onClose when the overlay is clicked', async () => {
      const onClose = vi.fn();
      render(<Dialog open onClose={onClose} title="Confirm" />);
      const panel = screen.getByRole('dialog');
      const overlay = panel.parentElement;
      expect(overlay).not.toBeNull();
      await userEvent.click(overlay!);
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('does not call onClose when the panel is clicked', async () => {
      const onClose = vi.fn();
      render(<Dialog open onClose={onClose} title="Confirm" />);
      const panel = screen.getByRole('dialog');
      await userEvent.click(panel);
      expect(onClose).not.toHaveBeenCalled();
    });

    it('calls onClose when the close button is clicked', async () => {
      const onClose = vi.fn();
      render(<Dialog open onClose={onClose} title="Confirm" />);
      const closeBtn = screen.getByRole('button', { name: 'Close' });
      await userEvent.click(closeBtn);
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  describe('focus trap', () => {
    /**
     * Focusable set inside the dialog: [input, close button] (DOM order — the
     * input is in the body, the close button is in the footer). The input is
     * the first tabstop; the close button is the last.
     */
    function renderTrap() {
      return render(
        <Dialog open onClose={vi.fn()} title="Confirm">
          <input type="text" />
        </Dialog>,
      );
    }

    it('wraps Tab from the last focusable to the first', () => {
      renderTrap();
      const input = screen.getByRole('textbox');
      const closeBtn = screen.getByRole('button', { name: 'Close' });
      // Focus the last focusable (close button); Tab should wrap to the input.
      closeBtn.focus();
      expect(document.activeElement).toBe(closeBtn);
      document.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }),
      );
      expect(document.activeElement).toBe(input);
    });

    it('wraps Shift+Tab from the first focusable to the last', () => {
      renderTrap();
      const input = screen.getByRole('textbox');
      const closeBtn = screen.getByRole('button', { name: 'Close' });
      // Focus the first focusable (input); Shift+Tab should wrap to the close button.
      input.focus();
      expect(document.activeElement).toBe(input);
      document.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Tab',
          shiftKey: true,
          bubbles: true,
          cancelable: true,
        }),
      );
      expect(document.activeElement).toBe(closeBtn);
    });

    it('does not wrap Tab from a middle focusable (lets native tab proceed)', () => {
      // With two focusables there is no middle; assert Tab from the first (not
      // the last) does NOT call preventDefault + wrap — focus would move to the
      // second natively. We assert the handler does not force focus back to the
      // first (i.e. activeElement is NOT the first after Tab from the first).
      renderTrap();
      const input = screen.getByRole('textbox');
      input.focus();
      document.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }),
      );
      // Native tab in jsdom would move focus to the next focusable (close
      // button) — but jsdom's native tab does not run on a dispatched event. The
      // trap only wraps at the boundaries, so from the first (not last) it does
      // nothing; focus stays on the input (no preventDefault). Assert the
      // handler did not wrap to the close button via the trap.
      expect(document.activeElement).toBe(input);
    });

    it('keeps focus within the dialog on Tab (best-effort userEvent.tab)', async () => {
      // Best-effort: jsdom's userEvent.tab() may not fully exercise the trap,
      // but focus should remain within the dialog's focusable set.
      renderTrap();
      const panel = screen.getByRole('dialog');
      panel.focus();
      await userEvent.tab();
      // Focus should have moved to a focusable element inside the dialog.
      const input = screen.getByRole('textbox');
      const closeBtn = screen.getByRole('button', { name: 'Close' });
      expect([input, closeBtn, panel]).toContain(document.activeElement);
    });
  });

  describe('focus restore', () => {
    /**
     * Harness that holds `open` state, a trigger button, and a `Dialog`. Used
     * to assert focus returns to the trigger when the dialog closes.
     */
    function Harness(): ReactElement {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Open
          </button>
          <Dialog open={open} onClose={() => setOpen(false)} title="Confirm" />
        </>
      );
    }

    it('restores focus to the trigger when the dialog closes', async () => {
      render(<Harness />);
      const trigger = screen.getByRole('button', { name: 'Open' });
      // Open the dialog: clicking the trigger focuses it, then the effect
      // captures it as the element to restore.
      await userEvent.click(trigger);
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      // Close via the close button.
      const closeBtn = screen.getByRole('button', { name: 'Close' });
      await userEvent.click(closeBtn);
      // Focus should have been restored to the trigger.
      expect(document.activeElement).toBe(trigger);
    });
  });

  describe('spec', () => {
    it('componentSpecSchema.parse(dialogSpec) does not throw', () => {
      expect(() => componentSpecSchema.parse(dialogSpec)).not.toThrow();
    });

    it('has the correct name, level, and package', () => {
      expect(dialogSpec.name).toBe('Dialog');
      expect(dialogSpec.level).toBe('organism');
      expect(dialogSpec.package).toBe('@starter/ui-core');
    });

    it('has slots ["content"] and events ["onClose"]', () => {
      expect(dialogSpec.slots).toEqual(['content']);
      expect(dialogSpec.events).toEqual(['onClose']);
    });
  });

  describe('registration', () => {
    beforeEach(() => {
      clearRegistry();
    });

    it('lookup("Dialog") resolves after registerAll()', () => {
      registerAll();
      expect(() => lookup('Dialog')).not.toThrow();
      expect(lookup('Dialog').Component).toBeDefined();
      expect(lookup('Dialog').spec.name).toBe('Dialog');
      expect(lookup('Dialog').spec.level).toBe('organism');
    });
  });
});
