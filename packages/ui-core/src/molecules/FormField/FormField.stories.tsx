import { FormField } from './FormField';

/**
 * CSF 3 stories for the {@link FormField} molecule.
 *
 * `@storybook/react` types are not installed in this phase, so the default
 * export is a plain object and stories are named function exports (they only
 * need to typecheck, not run Storybook now). See the substep's variation
 * triggers. The Storybook catalog runs in Phase 06.
 */
export default { component: FormField };

export const Default = () => <FormField label="Email" name="email" type="email" />;

export const WithPlaceholder = () => (
  <FormField label="Email" name="email" type="email" placeholder="you@example.com" />
);

export const Required = () => <FormField label="Email" name="email" type="email" required />;

export const WithError = () => (
  <FormField label="Email" name="email" type="email" error="Please enter a valid email." />
);

export const WithHint = () => (
  <FormField label="Email" name="email" type="email" hint="We will never share your email." />
);

export const Disabled = () => <FormField label="Email" name="email" type="email" disabled />;

export const DarkTheme = () => (
  <div data-theme="dark" style={{ display: 'inline-block' }}>
    <FormField label="Email" name="email" type="email" />
  </div>
);
