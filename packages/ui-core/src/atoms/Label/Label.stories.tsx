import { Label } from './Label';

/**
 * CSF 3 stories for the {@link Label} atom.
 *
 * `@storybook/react` types are not installed in this phase, so the default
 * export is a plain object and stories are named function exports (they only
 * need to typecheck, not run Storybook now). See the substep's variation
 * triggers.
 */
export default { component: Label };

export const Default = () => <Label htmlFor="field">Email</Label>;
export const Required = () => (
  <Label htmlFor="field" required>
    Email
  </Label>
);
export const WithHint = () => (
  <Label htmlFor="field">
    Password <span style={{ opacity: 0.6 }}>(min 8 chars)</span>
  </Label>
);
export const DarkTheme = () => (
  <div data-theme="dark" style={{ display: 'inline-block' }}>
    <Label htmlFor="field">Email</Label>
  </div>
);
