import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { componentSpecSchema } from '@starter/ui-spec';
import { clearRegistry, lookup } from '@starter/ui-renderer';
import { PageLayout } from './PageLayout';
import { pageLayoutSpec } from './PageLayout.spec';
import { registerAll } from '../../registry';

/**
 * Tests for the {@link PageLayout} template.
 *
 * a11y invariants are asserted directly via Testing Library because the axe
 * addon runs in Phase 06 (see the substep's variation triggers). The landmark
 * roles (`banner` for `<header>`, `main` for `<main>`, `contentinfo` for
 * `<footer>`, `complementary` for `<aside>`) are jsdom-computed implicit roles;
 * the responsive aside-collapse media query is NOT evaluated by jsdom, so the
 * collapse test asserts the `<aside>` element exists rather than the computed
 * layout (see the substep's variation trigger).
 */
describe('PageLayout', () => {
  describe('slots', () => {
    it('renders header content in the header region', () => {
      const { container } = render(
        <PageLayout header={<span>Header content</span>}>body</PageLayout>,
      );
      const header = container.querySelector('.page-layout__header');
      expect(header).not.toBeNull();
      expect(header).toHaveTextContent('Header content');
    });

    it('renders main content in the main region', () => {
      const { container } = render(<PageLayout main={<span>Main content</span>} />);
      const main = container.querySelector('.page-layout__main');
      expect(main).not.toBeNull();
      expect(main).toHaveTextContent('Main content');
    });

    it('renders footer content in the footer region', () => {
      const { container } = render(
        <PageLayout footer={<span>Footer content</span>}>body</PageLayout>,
      );
      const footer = container.querySelector('.page-layout__footer');
      expect(footer).not.toBeNull();
      expect(footer).toHaveTextContent('Footer content');
    });

    it('renders aside content in the aside region when provided', () => {
      const { container } = render(<PageLayout aside={<span>Sidebar</span>}>body</PageLayout>);
      const aside = container.querySelector('.page-layout__aside');
      expect(aside).not.toBeNull();
      expect(aside).toHaveTextContent('Sidebar');
    });

    it('does not render an aside region when aside is absent', () => {
      const { container } = render(<PageLayout>body</PageLayout>);
      expect(container.querySelector('.page-layout__aside')).toBeNull();
    });

    it('does not render a header region when header is absent', () => {
      const { container } = render(<PageLayout>body</PageLayout>);
      expect(container.querySelector('.page-layout__header')).toBeNull();
    });

    it('does not render a footer region when footer is absent', () => {
      const { container } = render(<PageLayout>body</PageLayout>);
      expect(container.querySelector('.page-layout__footer')).toBeNull();
    });

    it('always renders a main region', () => {
      const { container } = render(<PageLayout />);
      expect(container.querySelector('.page-layout__main')).not.toBeNull();
    });
  });

  describe('main vs children precedence', () => {
    it('children render into main when main is absent', () => {
      const { container } = render(<PageLayout>children content</PageLayout>);
      const main = container.querySelector('.page-layout__main');
      expect(main).toHaveTextContent('children content');
    });

    it('main wins when both main and children are set', () => {
      const { container } = render(
        <PageLayout main={<span>main content</span>}>children content</PageLayout>,
      );
      const main = container.querySelector('.page-layout__main');
      expect(main).toHaveTextContent('main content');
      expect(screen.queryByText('children content')).toBeNull();
    });
  });

  describe('maxWidth', () => {
    it('applies the page-layout--sm class', () => {
      const { container } = render(<PageLayout maxWidth="sm">body</PageLayout>);
      expect(container.querySelector('.page-layout')).toHaveClass('page-layout--sm');
    });

    it('applies the page-layout--md class', () => {
      const { container } = render(<PageLayout maxWidth="md">body</PageLayout>);
      expect(container.querySelector('.page-layout')).toHaveClass('page-layout--md');
    });

    it('applies the page-layout--lg class by default', () => {
      const { container } = render(<PageLayout>body</PageLayout>);
      expect(container.querySelector('.page-layout')).toHaveClass('page-layout--lg');
    });

    it('applies the page-layout--full class', () => {
      const { container } = render(<PageLayout maxWidth="full">body</PageLayout>);
      expect(container.querySelector('.page-layout')).toHaveClass('page-layout--full');
    });
  });

  describe('a11y landmarks', () => {
    it('renders a <header> landmark when header is provided', () => {
      render(<PageLayout header={<span>H</span>}>body</PageLayout>);
      // <header> has implicit role "banner" when not within sectioning content.
      expect(screen.getByRole('banner')).toHaveTextContent('H');
    });

    it('does not render a banner landmark when header is absent', () => {
      render(<PageLayout>body</PageLayout>);
      expect(screen.queryByRole('banner')).toBeNull();
    });

    it('renders a <main> landmark', () => {
      render(<PageLayout main={<span>M</span>} />);
      expect(screen.getByRole('main')).toHaveTextContent('M');
    });

    it('renders an <aside> complementary landmark when aside is provided', () => {
      render(<PageLayout aside={<span>Sidebar</span>}>body</PageLayout>);
      const aside = screen.getByRole('complementary');
      expect(aside).toHaveTextContent('Sidebar');
      // aria-label="Sidebar" gives the complementary landmark an accessible name
      // (a bare <aside> without an accessible name is flagged by axe — see the
      // substep's variation trigger).
      expect(aside).toHaveAttribute('aria-label', 'Sidebar');
    });

    it('does not render a complementary landmark when aside is absent', () => {
      render(<PageLayout>body</PageLayout>);
      expect(screen.queryByRole('complementary')).toBeNull();
    });

    it('renders a <footer> landmark when footer is provided', () => {
      render(<PageLayout footer={<span>F</span>}>body</PageLayout>);
      // <footer> has implicit role "contentinfo" when not within sectioning content.
      expect(screen.getByRole('contentinfo')).toHaveTextContent('F');
    });

    it('does not render a contentinfo landmark when footer is absent', () => {
      render(<PageLayout>body</PageLayout>);
      expect(screen.queryByRole('contentinfo')).toBeNull();
    });
  });

  describe('spec', () => {
    it('componentSpecSchema.parse(pageLayoutSpec) does not throw', () => {
      expect(() => componentSpecSchema.parse(pageLayoutSpec)).not.toThrow();
    });

    it('has the correct name, level, and package', () => {
      expect(pageLayoutSpec.name).toBe('PageLayout');
      expect(pageLayoutSpec.level).toBe('template');
      expect(pageLayoutSpec.package).toBe('@starter/ui-core');
    });

    it('has slots header/main/aside/footer', () => {
      expect(pageLayoutSpec.slots).toEqual(['header', 'main', 'aside', 'footer']);
    });

    it('has no events', () => {
      expect(pageLayoutSpec.events).toEqual([]);
    });
  });

  describe('registration', () => {
    beforeEach(() => {
      clearRegistry();
    });

    it('lookup("PageLayout") resolves after registerAll()', () => {
      registerAll();
      expect(() => lookup('PageLayout')).not.toThrow();
      expect(lookup('PageLayout').Component).toBeDefined();
      expect(lookup('PageLayout').spec.name).toBe('PageLayout');
      expect(lookup('PageLayout').spec.level).toBe('template');
    });
  });
});
