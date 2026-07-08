import { describe, it, expect, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import { componentSpecSchema } from '@starter/ui-spec';
import { clearRegistry, lookup } from '@starter/ui-renderer';
import { Icon } from './Icon';
import type { IconName } from './types';
import { iconSpec } from './Icon.spec';
import { registerAll } from '../../registry';

/**
 * Tests for the {@link Icon} atom.
 *
 * a11y invariants (role, aria-label, aria-hidden, focusable) are asserted
 * directly via Testing Library because the axe addon runs in Phase 06 (see
 * the substep's variation triggers).
 */
describe('Icon', () => {
  describe('rendering', () => {
    it('renders an svg for a known icon name', () => {
      const { container } = render(<Icon name="check" />);
      expect(container.querySelector('svg')).toBeInTheDocument();
    });

    it('renders the path content for a known icon', () => {
      const { container } = render(<Icon name="search" />);
      expect(container.querySelector('path')).toBeInTheDocument();
    });
  });

  describe('unknown name', () => {
    it('does not throw for an unknown name', () => {
      expect(() => render(<Icon name={'unknown' as IconName} />)).not.toThrow();
    });

    it('renders nothing for an unknown name', () => {
      const { container } = render(<Icon name={'unknown' as IconName} />);
      expect(container.querySelector('svg')).toBeNull();
    });
  });

  describe('size', () => {
    it('applies the sm size class', () => {
      const { container } = render(<Icon name="check" size="sm" />);
      expect(container.querySelector('svg')).toHaveClass('icon--sm');
    });

    it('applies the md size class by default', () => {
      const { container } = render(<Icon name="check" />);
      expect(container.querySelector('svg')).toHaveClass('icon--md');
    });

    it('applies the lg size class', () => {
      const { container } = render(<Icon name="check" size="lg" />);
      expect(container.querySelector('svg')).toHaveClass('icon--lg');
    });
  });

  describe('a11y', () => {
    it('sets role="img" and aria-label when title is provided', () => {
      const { container } = render(<Icon name="info" title="Information" />);
      const svg = container.querySelector('svg');
      expect(svg).toHaveAttribute('role', 'img');
      expect(svg).toHaveAttribute('aria-label', 'Information');
    });

    it('sets aria-hidden="true" and focusable="false" when no title', () => {
      const { container } = render(<Icon name="info" />);
      const svg = container.querySelector('svg');
      expect(svg).toHaveAttribute('aria-hidden', 'true');
      expect(svg).toHaveAttribute('focusable', 'false');
    });

    it('does not set aria-hidden when a title is provided', () => {
      const { container } = render(<Icon name="info" title="Info" />);
      expect(container.querySelector('svg')).not.toHaveAttribute('aria-hidden');
    });
  });

  describe('spec', () => {
    it('componentSpecSchema.parse(iconSpec) does not throw', () => {
      expect(() => componentSpecSchema.parse(iconSpec)).not.toThrow();
    });

    it('has the correct name, level, and package', () => {
      expect(iconSpec.name).toBe('Icon');
      expect(iconSpec.level).toBe('atom');
      expect(iconSpec.package).toBe('@starter/ui-core');
    });
  });

  describe('registration', () => {
    beforeEach(() => {
      clearRegistry();
    });

    it('lookup("Icon") resolves after registerAll()', () => {
      registerAll();
      expect(() => lookup('Icon')).not.toThrow();
      expect(lookup('Icon').Component).toBeDefined();
      expect(lookup('Icon').spec.name).toBe('Icon');
    });
  });
});
