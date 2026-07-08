import { MenuItem } from './MenuItem';

/**
 * CSF 3 stories for the {@link MenuItem} molecule.
 *
 * `@storybook/react` types are not installed in this phase, so the default
 * export is a plain object and stories are named function exports (they only
 * need to typecheck, not run Storybook now). See the substep's variation
 * triggers. The Storybook catalog runs in Phase 06. Icon names use the
 * `IconName` starter set (`'check'`, `'close'`, `'chevron-down'`, `'search'`,
 * `'plus'`, `'info'`).
 */
export default { component: MenuItem };

export const Default = () => <MenuItem label="Save" />;

export const WithIcon = () => <MenuItem label="Save" icon="check" />;

export const WithShortcut = () => <MenuItem label="Save" shortcut="Ctrl+S" />;

export const WithIconAndShortcut = () => (
  <MenuItem label="Search" icon="search" shortcut="Ctrl+K" />
);

export const Active = () => <MenuItem label="Save" active />;

export const Disabled = () => <MenuItem label="Save" disabled />;

export const DarkTheme = () => (
  <div data-theme="dark" style={{ display: 'inline-block' }}>
    <MenuItem label="Save" icon="check" shortcut="Ctrl+S" />
  </div>
);
