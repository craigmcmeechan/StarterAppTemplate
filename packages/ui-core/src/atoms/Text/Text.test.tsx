import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { componentSpecSchema } from '@starter/ui-spec';
import { clearRegistry, lookup } from '@starter/ui-renderer';
import { Text } from './Text';
import { textSpec } from './Text.spec';
import { registerAll } from '../../registry';

/**
 * Tests for the {@link Text} atom.
 *
 * a11y invariants (heading role for h1–h6) are asserted directly via Testing
 * Library because the axe addon runs in Phase 06 (see the substep's variation
 * triggers).
 */
describe('Text', () => {
  describe('content', () => {
    it('renders value', () => {
      render(<Text value="hello" />);
      expect(screen.getByText('hello')).toBeInTheDocument();
    });

    it('renders children when value is absent', () => {
      render(<Text>world</Text>);
      expect(screen.getByText('world')).toBeInTheDocument();
    });

    it('prefers value when both value and children are provided', () => {
      render(<Text value="yes">no</Text>);
      expect(screen.getByText('yes')).toBeInTheDocument();
      expect(screen.queryByText('no')).toBeNull();
    });
  });

  describe('variant', () => {
    it('applies the body variant class by default', () => {
      render(<Text value="x" />);
      expect(screen.getByText('x')).toHaveClass('text', 'text--body', 'text--left');
    });

    it('applies the caption variant class', () => {
      render(<Text variant="caption" value="x" />);
      expect(screen.getByText('x')).toHaveClass('text--caption');
    });

    it('applies the display variant class', () => {
      render(<Text variant="display" value="x" />);
      expect(screen.getByText('x')).toHaveClass('text--display');
    });
  });

  describe('as', () => {
    it('renders a p element by default', () => {
      render(<Text value="hello" />);
      expect(screen.getByText('hello').tagName).toBe('P');
    });

    it('renders the as element (h2)', () => {
      render(<Text as="h2" value="title" />);
      expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
      expect(screen.getByRole('heading', { level: 2 }).tagName).toBe('H2');
    });
  });

  describe('align', () => {
    it('applies the center align class', () => {
      render(<Text align="center" value="x" />);
      expect(screen.getByText('x')).toHaveClass('text--center');
    });

    it('applies the right align class', () => {
      render(<Text align="right" value="x" />);
      expect(screen.getByText('x')).toHaveClass('text--right');
    });
  });

  describe('a11y', () => {
    it('renders a heading role when as is h1', () => {
      render(<Text as="h1" value="Title" />);
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    });

    it('renders a heading role when as is h3', () => {
      render(<Text as="h3" value="Subtitle" />);
      expect(screen.getByRole('heading', { level: 3 })).toBeInTheDocument();
    });
  });

  describe('spec', () => {
    it('componentSpecSchema.parse(textSpec) does not throw', () => {
      expect(() => componentSpecSchema.parse(textSpec)).not.toThrow();
    });

    it('has the correct name, level, and package', () => {
      expect(textSpec.name).toBe('Text');
      expect(textSpec.level).toBe('atom');
      expect(textSpec.package).toBe('@starter/ui-core');
    });
  });

  describe('registration', () => {
    beforeEach(() => {
      clearRegistry();
    });

    it('lookup("Text") resolves after registerAll()', () => {
      registerAll();
      expect(() => lookup('Text')).not.toThrow();
      expect(lookup('Text').Component).toBeDefined();
      expect(lookup('Text').spec.name).toBe('Text');
    });
  });
});
