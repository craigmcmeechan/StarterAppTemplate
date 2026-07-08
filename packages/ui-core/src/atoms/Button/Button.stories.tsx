import { Button } from './Button';

/**
 * CSF 3 stories for the {@link Button} atom.
 *
 * Authored now; the catalog is aggregated by `@starter/storybook` in Phase 06.
 * `@storybook/react` types are not installed in this phase, so the default
 * export is a plain object and stories are named function exports (they only
 * need to typecheck, not run Storybook now). See the substep's variation
 * triggers.
 */
export default { component: Button };

export const Primary = () => <Button variant="primary">Primary</Button>;
export const Secondary = () => <Button variant="secondary">Secondary</Button>;
export const Ghost = () => <Button variant="ghost">Ghost</Button>;
export const Small = () => <Button size="sm">Small</Button>;
export const Medium = () => <Button size="md">Medium</Button>;
export const Large = () => <Button size="lg">Large</Button>;
export const Loading = () => <Button loading>Loading…</Button>;
export const Disabled = () => <Button disabled>Disabled</Button>;
export const DarkTheme = () => (
  <div data-theme="dark" style={{ display: 'inline-block' }}>
    <Button>Dark theme</Button>
  </div>
);
