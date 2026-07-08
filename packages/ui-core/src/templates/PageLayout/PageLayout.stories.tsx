import { PageLayout } from './PageLayout';

/**
 * CSF 3 stories for the {@link PageLayout} template.
 *
 * `@storybook/react` types are not installed in this phase, so the default
 * export is a plain object and stories are named function exports (they only
 * need to typecheck, not run Storybook now). See the substep's variation
 * triggers. The Storybook catalog runs in Phase 06.
 */
export default { component: PageLayout };

export const Default = () => (
  <PageLayout
    header={<span>Header</span>}
    main={<p>Main content.</p>}
    aside={<span>Sidebar</span>}
    footer={<span>Footer</span>}
  />
);

export const WithoutAside = () => (
  <PageLayout
    header={<span>Header</span>}
    main={<p>Main content.</p>}
    footer={<span>Footer</span>}
  />
);

export const WithoutFooter = () => (
  <PageLayout
    header={<span>Header</span>}
    main={<p>Main content.</p>}
    aside={<span>Sidebar</span>}
  />
);

export const NarrowContent = () => (
  <PageLayout maxWidth="sm" header={<span>Header</span>} main={<p>Narrow content.</p>} />
);

export const DarkTheme = () => (
  <div data-theme="dark">
    <PageLayout
      header={<span>Header</span>}
      main={<p>Main content.</p>}
      aside={<span>Sidebar</span>}
      footer={<span>Footer</span>}
    />
  </div>
);
