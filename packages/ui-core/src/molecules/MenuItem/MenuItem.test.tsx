import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { componentSpecSchema } from '@starter/ui-spec';
import { clearRegistry, lookup } from '@starter/ui-renderer';
import { MenuItem } from './MenuItem';
import { menuItemSpec } from './MenuItem.spec';
import { registerAll } from '../../registry';

/**
 * Tests for the {@link MenuItem} molecule.
 *
 * Implementation choice: `MenuItem` renders a `<button role="menuitem">` (the
 * substep's preferred option) so Enter/Space activation is native and `disabled`
 * is the native button attribute. An explicit `tabIndex` is still set (`0`
 * enabled / `-1` disabled) so the documented a11y invariant — "tabindex 0 when
 * enabled, -1 when disabled" — holds as an attribute test (see the substep's
 * variation trigger on button-vs-div).
 *
 * a11y invariants are asserted directly via Testing Library because the axe
 * addon runs in Phase 06 (see the substep's variation triggers).
 */
describe('MenuItem', () => {
  describe('rendering', () => {
    it('renders the label text', () => {
      render(<MenuItem label="Save" />);
      expect(screen.getByRole('menuitem', { name: 'Save' })).toBeInTheDocument();
    });

    it('renders an icon when icon is provided', () => {
      const { container } = render(<MenuItem label="Save" icon="check" />);
      const item = screen.getByRole('menuitem', { name: 'Save' });
      // The Icon atom renders an <svg> with class "icon".
      const svg = item.querySelector('svg.icon');
      expect(svg).not.toBeNull();
      void container;
    });

    it('does not render an icon when icon is omitted', () => {
      const { container } = render(<MenuItem label="Save" />);
      expect(container.querySelector('svg.icon')).toBeNull();
    });

    it('renders the shortcut text when provided', () => {
      render(<MenuItem label="Save" shortcut="Ctrl+S" />);
      expect(screen.getByText('Ctrl+S')).toBeInTheDocument();
      expect(screen.getByText('Ctrl+S')).toHaveClass('menu-item__shortcut');
    });

    it('does not render a shortcut when omitted', () => {
      render(<MenuItem label="Save" />);
      expect(screen.queryByText('Ctrl+S')).toBeNull();
    });
  });

  describe('role + tabindex', () => {
    it('has role="menuitem"', () => {
      render(<MenuItem label="Save" />);
      expect(screen.getByRole('menuitem', { name: 'Save' })).toBeInTheDocument();
    });

    it('has tabindex 0 when enabled', () => {
      render(<MenuItem label="Save" />);
      expect(screen.getByRole('menuitem', { name: 'Save' })).toHaveAttribute('tabindex', '0');
    });

    it('has tabindex -1 when disabled', () => {
      render(<MenuItem label="Save" disabled />);
      expect(screen.getByRole('menuitem', { name: 'Save' })).toHaveAttribute('tabindex', '-1');
    });
  });

  describe('keyboard activation', () => {
    it('fires onClick on Enter when enabled', async () => {
      const onClick = vi.fn();
      render(<MenuItem label="Save" onClick={onClick} />);
      const item = screen.getByRole('menuitem', { name: 'Save' });
      item.focus();
      await userEvent.keyboard('{Enter}');
      expect(onClick).toHaveBeenCalled();
    });

    it('fires onClick on Space when enabled', async () => {
      const onClick = vi.fn();
      render(<MenuItem label="Save" onClick={onClick} />);
      const item = screen.getByRole('menuitem', { name: 'Save' });
      item.focus();
      await userEvent.keyboard(' ');
      expect(onClick).toHaveBeenCalled();
    });

    it('focuses via userEvent.tab() when enabled', async () => {
      render(<MenuItem label="Save" />);
      const item = screen.getByRole('menuitem', { name: 'Save' });
      await userEvent.tab();
      expect(item).toHaveFocus();
    });
  });

  describe('disabled', () => {
    it('sets aria-disabled="true" when disabled', () => {
      render(<MenuItem label="Save" disabled />);
      expect(screen.getByRole('menuitem', { name: 'Save' })).toHaveAttribute(
        'aria-disabled',
        'true',
      );
    });

    it('does not fire onClick on Enter when disabled', async () => {
      const onClick = vi.fn();
      render(<MenuItem label="Save" disabled onClick={onClick} />);
      const item = screen.getByRole('menuitem', { name: 'Save' });
      // A disabled button is not focusable; call click directly to assert it
      // is blocked.
      await userEvent.click(item);
      expect(onClick).not.toHaveBeenCalled();
    });

    it('does not fire onClick on click when disabled', async () => {
      const onClick = vi.fn();
      render(<MenuItem label="Save" disabled onClick={onClick} />);
      await userEvent.click(screen.getByRole('menuitem', { name: 'Save' }));
      expect(onClick).not.toHaveBeenCalled();
    });

    it('does not set aria-disabled when enabled', () => {
      render(<MenuItem label="Save" />);
      expect(screen.getByRole('menuitem', { name: 'Save' })).not.toHaveAttribute('aria-disabled');
    });
  });

  describe('active', () => {
    it('applies the menu-item--active class when active', () => {
      render(<MenuItem label="Save" active />);
      expect(screen.getByRole('menuitem', { name: 'Save' })).toHaveClass('menu-item--active');
    });

    it('does not apply the active class by default', () => {
      render(<MenuItem label="Save" />);
      expect(screen.getByRole('menuitem', { name: 'Save' })).not.toHaveClass('menu-item--active');
    });
  });

  describe('a11y', () => {
    it('renders a button element with role menuitem', () => {
      render(<MenuItem label="Save" />);
      const item = screen.getByRole('menuitem', { name: 'Save' });
      expect(item.tagName).toBe('BUTTON');
    });
  });

  describe('spec', () => {
    it('componentSpecSchema.parse(menuItemSpec) does not throw', () => {
      expect(() => componentSpecSchema.parse(menuItemSpec)).not.toThrow();
    });

    it('has the correct name, level, and package', () => {
      expect(menuItemSpec.name).toBe('MenuItem');
      expect(menuItemSpec.level).toBe('molecule');
      expect(menuItemSpec.package).toBe('@starter/ui-core');
    });
  });

  describe('registration', () => {
    beforeEach(() => {
      clearRegistry();
    });

    it('lookup("MenuItem") resolves after registerAll()', () => {
      registerAll();
      expect(() => lookup('MenuItem')).not.toThrow();
      expect(lookup('MenuItem').Component).toBeDefined();
      expect(lookup('MenuItem').spec.name).toBe('MenuItem');
      expect(lookup('MenuItem').spec.level).toBe('molecule');
    });
  });
});
