import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { componentSpecSchema } from '@starter/ui-spec';
import { clearRegistry, lookup } from '@starter/ui-renderer';
import { Label } from './Label';
import { labelSpec } from './Label.spec';
import { registerAll } from '../../registry';

/**
 * Tests for the {@link Label} atom.
 *
 * a11y invariants are asserted directly via Testing Library because the axe
 * addon runs in Phase 06 (see the substep's variation triggers). The
 * label-association test uses `userEvent.click(label)` because jsdom's raw
 * `fireEvent.click` does not forward label→control activation/focus, while
 * `@testing-library/user-event` v14 simulates the browser's label-activation
 * behaviour (see the substep's variation trigger on jsdom focus behaviour).
 */
describe('Label', () => {
  describe('rendering', () => {
    it('renders the label text', () => {
      render(<Label>Email</Label>);
      expect(screen.getByText('Email')).toBeInTheDocument();
    });

    it('sets htmlFor on the label element', () => {
      render(<Label htmlFor="email">Email</Label>);
      const label = screen.getByText('Email').closest('label');
      expect(label).toHaveAttribute('for', 'email');
    });
  });

  describe('required', () => {
    it('renders the * indicator when required', () => {
      const { container } = render(<Label required>Email</Label>);
      expect(container.querySelector('.label__required')).toBeInTheDocument();
      expect(container.querySelector('.label__required')).toHaveTextContent('*');
    });

    it('sets aria-required="true" when required', () => {
      render(<Label required>Email</Label>);
      const label = screen.getByText('Email').closest('label');
      expect(label).toHaveAttribute('aria-required', 'true');
    });

    it('does not render the * indicator when not required', () => {
      const { container } = render(<Label>Email</Label>);
      expect(container.querySelector('.label__required')).toBeNull();
    });
  });

  describe('association', () => {
    it('clicking the label focuses the associated input', async () => {
      render(
        <>
          <Label htmlFor="email">Email</Label>
          <input id="email" />
        </>,
      );
      const label = screen.getByText('Email').closest('label');
      const input = document.getElementById('email');
      expect(label).not.toBeNull();
      await userEvent.click(label!);
      expect(document.activeElement).toBe(input);
    });
  });

  describe('a11y', () => {
    it('renders a label element', () => {
      render(<Label>Field</Label>);
      expect(screen.getByText('Field').tagName).toBe('LABEL');
    });
  });

  describe('spec', () => {
    it('componentSpecSchema.parse(labelSpec) does not throw', () => {
      expect(() => componentSpecSchema.parse(labelSpec)).not.toThrow();
    });

    it('has the correct name, level, and package', () => {
      expect(labelSpec.name).toBe('Label');
      expect(labelSpec.level).toBe('atom');
      expect(labelSpec.package).toBe('@starter/ui-core');
    });
  });

  describe('registration', () => {
    beforeEach(() => {
      clearRegistry();
    });

    it('lookup("Label") resolves after registerAll()', () => {
      registerAll();
      expect(() => lookup('Label')).not.toThrow();
      expect(lookup('Label').Component).toBeDefined();
      expect(lookup('Label').spec.name).toBe('Label');
    });
  });
});
