import { Card } from './Card';

/**
 * CSF 3 stories for the {@link Card} organism.
 *
 * `@storybook/react` types are not installed in this phase, so the default
 * export is a plain object and stories are named function exports (they only
 * need to typecheck, not run Storybook now). See the substep's variation
 * triggers. The Storybook catalog runs in Phase 06.
 */
export default { component: Card };

export const Default = () => (
  <Card>
    <p>Card body content.</p>
  </Card>
);

export const WithTitle = () => (
  <Card title="Settings">
    <p>Card body content.</p>
  </Card>
);

export const WithHeader = () => (
  <Card header={<span>Custom header</span>}>
    <p>Card body content.</p>
  </Card>
);

export const WithFooter = () => (
  <Card footer={<span>Footer content</span>}>
    <p>Card body content.</p>
  </Card>
);

export const Small = () => (
  <Card maxWidth="sm" title="Login">
    <p>Compact card.</p>
  </Card>
);

export const Medium = () => (
  <Card maxWidth="md" title="Profile">
    <p>Default-sized card.</p>
  </Card>
);

export const Large = () => (
  <Card maxWidth="lg" title="Dashboard">
    <p>Wide card.</p>
  </Card>
);

export const Full = () => (
  <Card maxWidth="full" title="Full width">
    <p>Fluid card.</p>
  </Card>
);

export const DarkTheme = () => (
  <div data-theme="dark" style={{ display: 'inline-block' }}>
    <Card title="Settings">
      <p>Card body content.</p>
    </Card>
  </div>
);
