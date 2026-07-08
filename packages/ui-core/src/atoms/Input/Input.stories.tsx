import { Input } from './Input';

/**
 * CSF 3 stories for the {@link Input} atom.
 *
 * `@storybook/react` types are not installed in this phase, so the default
 * export is a plain object and stories are named function exports (they only
 * need to typecheck, not run Storybook now). See the substep's variation
 * triggers.
 */
export default { component: Input };

export const Default = () => <Input aria-label="Default" />;
export const WithPlaceholder = () => <Input placeholder="Enter text…" aria-label="Placeholder" />;
export const Disabled = () => <Input disabled aria-label="Disabled" />;
export const ReadOnly = () => <Input readOnly value="locked" aria-label="Read only" />;
export const Invalid = () => <Input invalid aria-label="Invalid" />;
export const DarkTheme = () => (
  <div data-theme="dark" style={{ display: 'inline-block' }}>
    <Input aria-label="Dark" />
  </div>
);
