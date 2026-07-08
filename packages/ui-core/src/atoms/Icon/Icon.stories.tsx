import { Icon } from './Icon';
import type { IconName } from './types';

/**
 * CSF 3 stories for the {@link Icon} atom.
 *
 * `@storybook/react` types are not installed in this phase, so the default
 * export is a plain object and stories are named function exports (they only
 * need to typecheck, not run Storybook now). See the substep's variation
 * triggers.
 */
export default { component: Icon };

const NAMES: IconName[] = ['check', 'close', 'chevron-down', 'search', 'plus', 'info'];

export const Default = () => (
  <div style={{ display: 'flex', gap: '0.5rem' }}>
    {NAMES.map((name) => (
      <Icon key={name} name={name} />
    ))}
  </div>
);

export const Small = () => (
  <div style={{ display: 'flex', gap: '0.5rem' }}>
    {NAMES.map((name) => (
      <Icon key={name} name={name} size="sm" />
    ))}
  </div>
);

export const Medium = () => (
  <div style={{ display: 'flex', gap: '0.5rem' }}>
    {NAMES.map((name) => (
      <Icon key={name} name={name} size="md" />
    ))}
  </div>
);

export const Large = () => (
  <div style={{ display: 'flex', gap: '0.5rem' }}>
    {NAMES.map((name) => (
      <Icon key={name} name={name} size="lg" />
    ))}
  </div>
);

export const WithTitle = () => <Icon name="info" title="Information" />;

export const DarkTheme = () => (
  <div data-theme="dark" style={{ display: 'inline-block', color: 'white' }}>
    <Icon name="check" />
  </div>
);
