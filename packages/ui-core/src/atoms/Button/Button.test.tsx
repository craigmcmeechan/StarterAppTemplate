import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { componentSpecSchema } from '@starter/ui-spec';
import { clearRegistry, lookup } from '@starter/ui-renderer';
import { Button } from './Button';
import { buttonSpec } from './Button.spec';
import { registerAll } from '../../registry';

/**
 * Tests for the {@link Button} atom.
 *
 * Covers rendering, variant/size/loading classes, interactions (click +
 * keyboard activation), a11y invariants (role, disabled state, aria
 * attributes), spec validity, and registry self-registration. a11y invariants
 * are asserted directly via Testing Library because the axe addon runs in
 * Phase 06 (see the substep's variation triggers).
 */
describe('Button', () => {
  describe('rendering', () => {
    it('renders a button with the default variant and size classes', () => {
      render(<Button>Click</Button>);
      const button = screen.getByRole('button', { name: 'Click' });
      expect(button).toHaveClass('btn', 'btn--primary', 'btn--md');
    });

    it('applies the secondary variant class', () => {
      render(<Button variant="secondary">Secondary</Button>);
      expect(screen.getByRole('button')).toHaveClass('btn--secondary');
    });

    it('applies the ghost variant class', () => {
      render(<Button variant="ghost">Ghost</Button>);
      expect(screen.getByRole('button')).toHaveClass('btn--ghost');
    });

    it('applies size classes', () => {
      render(<Button size="sm">S</Button>);
      expect(screen.getByRole('button')).toHaveClass('btn--sm');
      render(<Button size="lg">L</Button>);
      expect(screen.getAllByRole('button')[1]).toHaveClass('btn--lg');
    });

    it('renders the provided text content', () => {
      render(<Button>Save</Button>);
      expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
    });
  });

  describe('loading and disabled', () => {
    it('renders a spinner when loading', () => {
      const { container } = render(<Button loading>Save</Button>);
      expect(container.querySelector('.btn__spinner')).toBeInTheDocument();
    });

    it('forces disabled when loading', () => {
      render(<Button loading>Save</Button>);
      expect(screen.getByRole('button')).toBeDisabled();
      expect(screen.getByRole('button')).toHaveAttribute('aria-disabled', 'true');
    });

    it('does not fire onClick when loading', async () => {
      const onClick = vi.fn();
      render(
        <Button loading onClick={onClick}>
          Save
        </Button>,
      );
      await userEvent.click(screen.getByRole('button'));
      expect(onClick).not.toHaveBeenCalled();
    });

    it('sets the disabled attribute and aria-disabled when disabled', () => {
      render(<Button disabled>Save</Button>);
      const button = screen.getByRole('button');
      expect(button).toBeDisabled();
      expect(button).toHaveAttribute('aria-disabled', 'true');
    });

    it('does not fire onClick when disabled', async () => {
      const onClick = vi.fn();
      render(
        <Button disabled onClick={onClick}>
          Save
        </Button>,
      );
      await userEvent.click(screen.getByRole('button'));
      expect(onClick).not.toHaveBeenCalled();
    });
  });

  describe('interactions', () => {
    it('fires onClick on click when enabled', async () => {
      const onClick = vi.fn();
      render(<Button onClick={onClick}>Click</Button>);
      await userEvent.click(screen.getByRole('button'));
      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('fires onClick on Enter when focused and enabled', async () => {
      const onClick = vi.fn();
      render(<Button onClick={onClick}>Click</Button>);
      const button = screen.getByRole('button');
      button.focus();
      await userEvent.keyboard('{Enter}');
      expect(onClick).toHaveBeenCalled();
    });

    it('fires onClick on Space when focused and enabled', async () => {
      const onClick = vi.fn();
      render(<Button onClick={onClick}>Click</Button>);
      const button = screen.getByRole('button');
      button.focus();
      await userEvent.keyboard(' ');
      expect(onClick).toHaveBeenCalled();
    });
  });

  describe('a11y', () => {
    it('has role="button"', () => {
      render(<Button>Click</Button>);
      expect(screen.getByRole('button')).toBeInTheDocument();
    });

    it('exposes aria-busy when loading', () => {
      render(<Button loading>Save</Button>);
      expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true');
    });
  });

  describe('spec', () => {
    it('componentSpecSchema.parse(buttonSpec) does not throw', () => {
      expect(() => componentSpecSchema.parse(buttonSpec)).not.toThrow();
    });

    it('has the correct name, level, and package', () => {
      expect(buttonSpec.name).toBe('Button');
      expect(buttonSpec.level).toBe('atom');
      expect(buttonSpec.package).toBe('@starter/ui-core');
    });
  });

  describe('registration', () => {
    beforeEach(() => {
      clearRegistry();
    });

    it('lookup("Button") resolves after registerAll()', () => {
      registerAll();
      expect(() => lookup('Button')).not.toThrow();
      expect(lookup('Button').Component).toBeDefined();
      expect(lookup('Button').spec.name).toBe('Button');
    });
  });
});
