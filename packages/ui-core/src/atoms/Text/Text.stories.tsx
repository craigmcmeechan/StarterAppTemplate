import { Text } from './Text';

/**
 * CSF 3 stories for the {@link Text} atom.
 *
 * `@storybook/react` types are not installed in this phase, so the default
 * export is a plain object and stories are named function exports (they only
 * need to typecheck, not run Storybook now). See the substep's variation
 * triggers.
 */
export default { component: Text };

export const Caption = () => <Text variant="caption" value="Caption text" />;
export const Body = () => <Text variant="body" value="Body text" />;
export const Subtitle = () => <Text variant="subtitle" value="Subtitle text" />;
export const Title = () => <Text variant="title" value="Title text" />;
export const Heading = () => <Text variant="heading" value="Heading text" />;
export const Display = () => <Text variant="display" value="Display text" />;
export const AsHeading = () => <Text as="h2" variant="title" value="Section heading" />;
export const Align = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
    <Text align="left" value="Left aligned" />
    <Text align="center" value="Center aligned" />
    <Text align="right" value="Right aligned" />
  </div>
);
export const DarkTheme = () => (
  <div data-theme="dark" style={{ display: 'inline-block' }}>
    <Text value="Dark theme text" />
  </div>
);
