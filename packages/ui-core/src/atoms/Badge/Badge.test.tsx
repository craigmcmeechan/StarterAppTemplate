import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { componentSpecSchema } from '@starter/ui-spec';
import { clearRegistry, lookup } from '@starter/ui-renderer';
import { Badge } from './Badge';
import { badgeSpec } from './Badge.spec';
import { registerAll } from '../../registry';

/**
 * Tests for the {@link Badge} atom.
 *
 * a11y invariants (role, aria-label) are asserted directly via Testing Library
 * because the axe addon runs in Phase 06 (see the substep's variation
 * triggers).
 */
describe('Badge', () => {
  describe('pill mode (children)', () => {
    it('renders children as a status pill', () => {
      render(<Badge>Active</Badge>);
      expect(screen.getByText('Active')).toBeInTheDocument();
    });

    it('does not set role="status" in pill mode', () => {
      render(<Badge>Active</Badge>);
      expect(screen.getByText('Active')).not.toHaveAttribute('role', 'status');
    });

    it('applies the neutral tone class by default', () => {
      render(<Badge>Active</Badge>);
      expect(screen.getByText('Active')).toHaveClass('badge', 'badge--neutral');
    });
  });

  describe('count mode', () => {
    it('renders the count', () => {
      render(<Badge count={3} />);
      expect(screen.getByText('3')).toBeInTheDocument();
    });

    it('sets role="status" and an aria-label describing the count', () => {
      render(<Badge count={3} />);
      const badge = screen.getByText('3');
      expect(badge).toHaveAttribute('role', 'status');
      expect(badge).toHaveAttribute('aria-label');
    });

    it('renders {max}+ when count exceeds max', () => {
      render(<Badge count={120} max={99} />);
      expect(screen.getByText('99+')).toBeInTheDocument();
    });

    it('renders the count (not {max}+) when count equals max', () => {
      render(<Badge count={99} max={99} />);
      expect(screen.getByText('99')).toBeInTheDocument();
      expect(screen.queryByText('99+')).toBeNull();
    });

    it('renders 0 when count is 0', () => {
      render(<Badge count={0} />);
      expect(screen.getByText('0')).toBeInTheDocument();
    });

    it('applies the danger tone class', () => {
      render(<Badge count={3} tone="danger" />);
      expect(screen.getByText('3')).toHaveClass('badge--danger');
    });
  });

  describe('a11y', () => {
    it('count badge has role="status" with a non-empty aria-label', () => {
      render(<Badge count={5} />);
      const badge = screen.getByText('5');
      expect(badge).toHaveAttribute('role', 'status');
      expect(badge.getAttribute('aria-label')).not.toBe('');
    });
  });

  describe('spec', () => {
    it('componentSpecSchema.parse(badgeSpec) does not throw', () => {
      expect(() => componentSpecSchema.parse(badgeSpec)).not.toThrow();
    });

    it('has the correct name, level, and package', () => {
      expect(badgeSpec.name).toBe('Badge');
      expect(badgeSpec.level).toBe('atom');
      expect(badgeSpec.package).toBe('@starter/ui-core');
    });
  });

  describe('registration', () => {
    beforeEach(() => {
      clearRegistry();
    });

    it('lookup("Badge") resolves after registerAll()', () => {
      registerAll();
      expect(() => lookup('Badge')).not.toThrow();
      expect(lookup('Badge').Component).toBeDefined();
      expect(lookup('Badge').spec.name).toBe('Badge');
    });
  });
});
