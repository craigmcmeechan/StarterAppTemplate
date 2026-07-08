import { z } from 'zod';
import { defineComponentSpec } from '@starter/ui-spec';
import { Sample } from './Sample';

/**
 * The `ComponentSpec` for the {@link Sample} atom — the single source of truth
 * for its registry entry and (later) its docs.
 *
 * `props` is a Zod schema; prop types derive via `z.infer<typeof sampleSpec.props>`,
 * which matches {@link SampleProps} in `./types.ts`. Kept minimal to prove the
 * self-registration pattern; 04.2 introduces the real atoms' specs.
 */
export const sampleSpec = defineComponentSpec({
  name: 'Sample',
  level: 'atom',
  package: '@starter/ui-core',
  category: 'sample',
  summary: 'A trivial sample atom proving the registry self-registration pattern.',
  component: Sample,
  props: z.object({
    label: z.string(),
    children: z.any().optional(),
  }),
  slots: ['children'],
  events: [],
  defaults: { label: '' },
  themeKeys: ['color.text'],
  version: 1,
});
