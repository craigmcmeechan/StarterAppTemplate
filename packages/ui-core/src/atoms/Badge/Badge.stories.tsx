import { Badge } from './Badge';

/**
 * CSF 3 stories for the {@link Badge} atom.
 *
 * `@storybook/react` types are not installed in this phase, so the default
 * export is a plain object and stories are named function exports (they only
 * need to typecheck, not run Storybook now). See the substep's variation
 * triggers.
 */
export default { component: Badge };

export const Default = () => (
  <div style={{ display: 'flex', gap: '0.5rem' }}>
    <Badge tone="neutral">Neutral</Badge>
    <Badge tone="info">Info</Badge>
    <Badge tone="success">Success</Badge>
    <Badge tone="warning">Warning</Badge>
    <Badge tone="danger">Danger</Badge>
  </div>
);

export const Count = () => <Badge count={3} tone="info" />;

export const Overflow = () => <Badge count={120} max={99} tone="danger" />;

export const DarkTheme = () => (
  <div data-theme="dark" style={{ display: 'inline-block' }}>
    <Badge tone="info">Info</Badge>
  </div>
);
