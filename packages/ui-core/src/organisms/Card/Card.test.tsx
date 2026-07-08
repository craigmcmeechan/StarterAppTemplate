import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { componentSpecSchema } from '@starter/ui-spec';
import { clearRegistry, lookup } from '@starter/ui-renderer';
import { Card } from './Card';
import { cardSpec } from './Card.spec';
import { registerAll } from '../../registry';

/**
 * Tests for the {@link Card} organism.
 *
 * a11y invariants are asserted directly via Testing Library because the axe
 * addon runs in Phase 06 (see the substep's variation triggers). The card
 * title is rendered via the `Text` atom as an `<h2>`; the heading's presence
 * (and containment within the section) is the "accessible name" assertion.
 */
describe('Card', () => {
  describe('title', () => {
    it('renders the title as an <h2> heading', () => {
      render(<Card title="Settings">body</Card>);
      const heading = screen.getByRole('heading', { level: 2 });
      expect(heading).toHaveTextContent('Settings');
    });

    it('the heading is inside the card section and carries the title', () => {
      const { container } = render(<Card title="Settings">body</Card>);
      const section = container.querySelector('.card');
      const heading = screen.getByRole('heading', { level: 2 });
      expect(section).not.toBeNull();
      expect(section).toContainElement(heading);
      expect(heading).toHaveTextContent('Settings');
    });
  });

  describe('slots', () => {
    it('renders header content in the header region', () => {
      const { container } = render(<Card header={<span>Header content</span>}>body</Card>);
      const header = container.querySelector('.card__header');
      expect(header).not.toBeNull();
      expect(header).toHaveTextContent('Header content');
    });

    it('renders body content in the body region', () => {
      const { container } = render(<Card body="Body content" />);
      const body = container.querySelector('.card__body');
      expect(body).not.toBeNull();
      expect(body).toHaveTextContent('Body content');
    });

    it('renders footer content in the footer region', () => {
      const { container } = render(<Card footer={<span>Footer content</span>}>body</Card>);
      const footer = container.querySelector('.card__footer');
      expect(footer).not.toBeNull();
      expect(footer).toHaveTextContent('Footer content');
    });

    it('renders title before header content when both are set', () => {
      const { container } = render(
        <Card title="Title" header={<span>Header content</span>}>
          body
        </Card>,
      );
      const header = container.querySelector('.card__header');
      expect(header).not.toBeNull();
      expect(header).toHaveTextContent('TitleHeader content');
    });
  });

  describe('body vs children precedence', () => {
    it('children render into the body when body is absent', () => {
      const { container } = render(<Card>children content</Card>);
      const body = container.querySelector('.card__body');
      expect(body).toHaveTextContent('children content');
    });

    it('body wins when both body and children are set', () => {
      const { container } = render(<Card body="body content">children content</Card>);
      const body = container.querySelector('.card__body');
      expect(body).toHaveTextContent('body content');
      expect(screen.queryByText('children content')).toBeNull();
    });
  });

  describe('maxWidth', () => {
    it('applies the card--sm class', () => {
      const { container } = render(<Card maxWidth="sm">body</Card>);
      expect(container.querySelector('.card')).toHaveClass('card--sm');
    });

    it('applies the card--md class by default', () => {
      const { container } = render(<Card>body</Card>);
      expect(container.querySelector('.card')).toHaveClass('card--md');
    });

    it('applies the card--lg class', () => {
      const { container } = render(<Card maxWidth="lg">body</Card>);
      expect(container.querySelector('.card')).toHaveClass('card--lg');
    });

    it('applies the card--full class', () => {
      const { container } = render(<Card maxWidth="full">body</Card>);
      expect(container.querySelector('.card')).toHaveClass('card--full');
    });
  });

  describe('omitted slots', () => {
    it('does not render a header when neither title nor header is provided', () => {
      const { container } = render(<Card>body</Card>);
      expect(container.querySelector('.card__header')).toBeNull();
    });

    it('renders a header when title is provided', () => {
      const { container } = render(<Card title="T">body</Card>);
      expect(container.querySelector('.card__header')).not.toBeNull();
    });

    it('renders a header when header is provided (even without title)', () => {
      const { container } = render(<Card header={<span>H</span>}>body</Card>);
      expect(container.querySelector('.card__header')).not.toBeNull();
    });

    it('does not render a footer when footer is absent', () => {
      const { container } = render(<Card>body</Card>);
      expect(container.querySelector('.card__footer')).toBeNull();
    });

    it('always renders a body region', () => {
      const { container } = render(<Card />);
      expect(container.querySelector('.card__body')).not.toBeNull();
    });
  });

  describe('a11y', () => {
    it('renders a <section> as the root element', () => {
      const { container } = render(<Card title="T">body</Card>);
      expect(container.firstElementChild?.tagName).toBe('SECTION');
    });

    it('does not render a heading when no title is set', () => {
      render(<Card>body</Card>);
      expect(screen.queryByRole('heading')).toBeNull();
    });
  });

  describe('spec', () => {
    it('componentSpecSchema.parse(cardSpec) does not throw', () => {
      expect(() => componentSpecSchema.parse(cardSpec)).not.toThrow();
    });

    it('has the correct name, level, and package', () => {
      expect(cardSpec.name).toBe('Card');
      expect(cardSpec.level).toBe('organism');
      expect(cardSpec.package).toBe('@starter/ui-core');
    });

    it('has slots header/body/footer', () => {
      expect(cardSpec.slots).toEqual(['header', 'body', 'footer']);
    });
  });

  describe('registration', () => {
    beforeEach(() => {
      clearRegistry();
    });

    it('lookup("Card") resolves after registerAll()', () => {
      registerAll();
      expect(() => lookup('Card')).not.toThrow();
      expect(lookup('Card').Component).toBeDefined();
      expect(lookup('Card').spec.name).toBe('Card');
      expect(lookup('Card').spec.level).toBe('organism');
    });
  });
});
