import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { componentSpecSchema } from '@starter/ui-spec';
import { clearRegistry, lookup } from '@starter/ui-renderer';
import { FormField } from './FormField';
import { formFieldSpec } from './FormField.spec';
import { registerAll } from '../../registry';

/**
 * Tests for the {@link FormField} molecule.
 *
 * a11y invariants are asserted directly via Testing Library because the axe
 * addon runs in Phase 06 (see the substep's variation triggers). The
 * label-association test uses `userEvent.click(label)` because jsdom's raw
 * `fireEvent.click` does not forward label→control activation/focus, while
 * `@testing-library/user-event` v14 simulates the browser's label-activation
 * behaviour (04.2 documented this; see the substep's variation trigger).
 */
describe('FormField', () => {
  describe('rendering', () => {
    it('renders a label and an input', () => {
      render(<FormField label="Email" name="email" />);
      expect(screen.getByText('Email')).toBeInTheDocument();
      expect(screen.getByRole('textbox', { name: 'Email' })).toBeInTheDocument();
    });

    it('associates the label with the input via htmlFor ↔ id (explicit id)', () => {
      render(<FormField label="Email" id="email-field" name="email" />);
      const label = screen.getByText('Email').closest('label');
      const input = screen.getByRole('textbox', { name: 'Email' });
      expect(label).toHaveAttribute('for', 'email-field');
      expect(input).toHaveAttribute('id', 'email-field');
    });

    it('derives a stable id when none is provided (label still associates)', () => {
      render(<FormField label="Email" name="email" />);
      const label = screen.getByText('Email').closest('label');
      const input = screen.getByRole('textbox', { name: 'Email' });
      const htmlFor = label?.getAttribute('for');
      const inputId = input.getAttribute('id');
      expect(htmlFor).toBeTruthy();
      expect(htmlFor).toBe(inputId);
    });
  });

  describe('label association', () => {
    it('clicking the label focuses the input', async () => {
      render(<FormField label="Email" id="email" name="email" />);
      const label = screen.getByText('Email').closest('label');
      const input = screen.getByRole('textbox', { name: 'Email' });
      await userEvent.click(label!);
      expect(document.activeElement).toBe(input);
    });
  });

  describe('error', () => {
    it('renders the error message with role="alert"', () => {
      render(<FormField label="Email" name="email" error="Invalid email" />);
      const alert = screen.getByRole('alert');
      expect(alert).toHaveTextContent('Invalid email');
      expect(alert).toHaveClass('form-field__error');
    });

    it('marks the input aria-invalid="true" and aria-describedby → error', () => {
      render(<FormField label="Email" id="email" name="email" error="Invalid email" />);
      const input = screen.getByRole('textbox', { name: 'Email' });
      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(input).toHaveClass('input--invalid');
      const describedBy = input.getAttribute('aria-describedby');
      expect(describedBy).toBeTruthy();
      const errorEl = document.getElementById(describedBy!);
      expect(errorEl).not.toBeNull();
      expect(errorEl).toHaveTextContent('Invalid email');
    });

    it('does not render the hint when error is set', () => {
      const { container } = render(
        <FormField label="Email" name="email" error="Invalid" hint="Enter a valid email" />,
      );
      expect(container.querySelector('.form-field__hint')).toBeNull();
      expect(container.querySelector('.form-field__error')).not.toBeNull();
    });
  });

  describe('hint', () => {
    it('renders the hint and wires aria-describedby → hint (no error)', () => {
      render(<FormField label="Email" id="email" name="email" hint="We will not share it" />);
      const input = screen.getByRole('textbox', { name: 'Email' });
      const hint = screen.getByText('We will not share it');
      expect(hint).toHaveClass('form-field__hint');
      const describedBy = input.getAttribute('aria-describedby');
      expect(describedBy).toBeTruthy();
      const hintEl = document.getElementById(describedBy!);
      expect(hintEl).not.toBeNull();
      expect(hintEl).toHaveTextContent('We will not share it');
    });

    it('does not set aria-invalid when only hint is provided', () => {
      render(<FormField label="Email" name="email" hint="Help text" />);
      const input = screen.getByRole('textbox', { name: 'Email' });
      expect(input).not.toHaveAttribute('aria-invalid', 'true');
    });
  });

  describe('required', () => {
    it('renders the * indicator on the label and sets aria-required', () => {
      const { container } = render(<FormField label="Email" name="email" required />);
      expect(container.querySelector('.label__required')).toHaveTextContent('*');
      const label = screen.getByText('Email').closest('label');
      expect(label).toHaveAttribute('aria-required', 'true');
    });

    it('sets the required attribute on the input', () => {
      render(<FormField label="Email" name="email" required />);
      const input = screen.getByRole('textbox', { name: 'Email' });
      expect(input).toHaveAttribute('required');
    });
  });

  describe('disabled', () => {
    it('disables the input', () => {
      render(<FormField label="Email" name="email" disabled />);
      const input = screen.getByRole('textbox', { name: 'Email' });
      expect(input).toBeDisabled();
    });
  });

  describe('forwarded handlers', () => {
    it('forwards onChange to the input', async () => {
      const onChange = vi.fn();
      render(<FormField label="Email" name="email" onChange={onChange} />);
      const input = screen.getByRole('textbox', { name: 'Email' });
      await userEvent.type(input, 'a');
      expect(onChange).toHaveBeenCalled();
    });

    it('forwards onFocus and onBlur', async () => {
      const onFocus = vi.fn();
      const onBlur = vi.fn();
      render(<FormField label="Email" name="email" onFocus={onFocus} onBlur={onBlur} />);
      const input = screen.getByRole('textbox', { name: 'Email' });
      await userEvent.click(input);
      expect(onFocus).toHaveBeenCalled();
      await userEvent.tab();
      expect(onBlur).toHaveBeenCalled();
    });
  });

  describe('a11y', () => {
    it('renders a label element (not a div) for the field', () => {
      render(<FormField label="Email" name="email" />);
      expect(screen.getByText('Email').tagName).toBe('LABEL');
    });

    it('does not set role="alert" when there is no error', () => {
      render(<FormField label="Email" name="email" hint="Help" />);
      expect(screen.queryByRole('alert')).toBeNull();
    });
  });

  describe('spec', () => {
    it('componentSpecSchema.parse(formFieldSpec) does not throw', () => {
      expect(() => componentSpecSchema.parse(formFieldSpec)).not.toThrow();
    });

    it('has the correct name, level, and package', () => {
      expect(formFieldSpec.name).toBe('FormField');
      expect(formFieldSpec.level).toBe('molecule');
      expect(formFieldSpec.package).toBe('@starter/ui-core');
    });
  });

  describe('registration', () => {
    beforeEach(() => {
      clearRegistry();
    });

    it('lookup("FormField") resolves after registerAll()', () => {
      registerAll();
      expect(() => lookup('FormField')).not.toThrow();
      expect(lookup('FormField').Component).toBeDefined();
      expect(lookup('FormField').spec.name).toBe('FormField');
      expect(lookup('FormField').spec.level).toBe('molecule');
    });
  });
});
