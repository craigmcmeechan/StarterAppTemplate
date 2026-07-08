import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { componentSpecSchema } from '@starter/ui-spec';
import { clearRegistry, lookup } from '@starter/ui-renderer';
import { Input } from './Input';
import { inputSpec } from './Input.spec';
import { registerAll } from '../../registry';

/**
 * Tests for the {@link Input} atom.
 *
 * a11y invariants are asserted directly via Testing Library because the axe
 * addon runs in Phase 06 (see the substep's variation triggers). The focus ring
 * is asserted via the always-present `input--focus-ring` class, not a computed
 * outline, because jsdom cannot resolve `:focus-visible` computed styles (see
 * the substep's variation trigger).
 */
describe('Input', () => {
  describe('rendering', () => {
    it('renders an input with type text by default', () => {
      render(<Input aria-label="Field" />);
      const input = screen.getByRole('textbox', { name: 'Field' });
      expect(input).toHaveAttribute('type', 'text');
      expect(input).toHaveClass('input', 'input--focus-ring');
    });

    it('renders a placeholder when provided', () => {
      render(<Input placeholder="Enter email" aria-label="Email" />);
      expect(screen.getByPlaceholderText('Enter email')).toBeInTheDocument();
    });
  });

  describe('interactions', () => {
    it('fires onChange with the typed characters', async () => {
      const onChange = vi.fn();
      render(<Input aria-label="Field" onChange={onChange} />);
      const input = screen.getByRole('textbox', { name: 'Field' });
      await userEvent.type(input, 'abc');
      expect(onChange).toHaveBeenCalled();
      expect(input).toHaveValue('abc');
    });

    it('blocks typing when disabled', async () => {
      const onChange = vi.fn();
      render(<Input disabled aria-label="Field" onChange={onChange} />);
      const input = screen.getByRole('textbox', { name: 'Field' });
      expect(input).toBeDisabled();
      await userEvent.type(input, 'abc');
      expect(onChange).not.toHaveBeenCalled();
    });

    it('blocks typing when readOnly and shows the value', async () => {
      const onChange = vi.fn();
      render(<Input readOnly value="locked" aria-label="Field" onChange={onChange} />);
      const input = screen.getByRole('textbox', { name: 'Field' });
      expect(input).toHaveValue('locked');
      await userEvent.type(input, 'xyz');
      expect(onChange).not.toHaveBeenCalled();
      expect(input).toHaveValue('locked');
    });
  });

  describe('states', () => {
    it('sets aria-invalid="true" and the input--invalid class when invalid', () => {
      render(<Input invalid aria-label="Field" />);
      const input = screen.getByRole('textbox', { name: 'Field' });
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(input).toHaveClass('input--invalid');
    });

    it('applies the input--disabled class when disabled', () => {
      render(<Input disabled aria-label="Field" />);
      expect(screen.getByRole('textbox', { name: 'Field' })).toHaveClass('input--disabled');
    });

    it('applies the input--readonly class when readOnly', () => {
      render(<Input readOnly aria-label="Field" />);
      expect(screen.getByRole('textbox', { name: 'Field' })).toHaveClass('input--readonly');
    });

    it('exposes the focus-ring class so the CSS ring can target it', () => {
      render(<Input aria-label="Field" />);
      expect(screen.getByRole('textbox', { name: 'Field' })).toHaveClass('input--focus-ring');
    });
  });

  describe('a11y', () => {
    it('is labelled via aria-label', () => {
      render(<Input aria-label="Email address" />);
      expect(screen.getByRole('textbox', { name: 'Email address' })).toBeInTheDocument();
    });
  });

  describe('spec', () => {
    it('componentSpecSchema.parse(inputSpec) does not throw', () => {
      expect(() => componentSpecSchema.parse(inputSpec)).not.toThrow();
    });

    it('has the correct name, level, and package', () => {
      expect(inputSpec.name).toBe('Input');
      expect(inputSpec.level).toBe('atom');
      expect(inputSpec.package).toBe('@starter/ui-core');
    });
  });

  describe('registration', () => {
    beforeEach(() => {
      clearRegistry();
    });

    it('lookup("Input") resolves after registerAll()', () => {
      registerAll();
      expect(() => lookup('Input')).not.toThrow();
      expect(lookup('Input').Component).toBeDefined();
      expect(lookup('Input').spec.name).toBe('Input');
    });
  });
});
