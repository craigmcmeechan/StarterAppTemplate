import { useState } from 'react';
import { SplitPane } from './SplitPane';

/**
 * CSF 3 stories for the {@link SplitPane} template.
 *
 * `@storybook/react` types are not installed in this phase, so the default
 * export is a plain object and stories are named function exports (they only
 * need to typecheck, not run Storybook now). See the substep's variation
 * triggers. The Storybook catalog runs in Phase 06.
 *
 * The `Controlled`/`WithMin`/`WithMax` stories use a small wrapper component
 * holding `split` state + `onSplitChange` so the story is interactive (the
 * splitter responds to keyboard + pointer drag and the state tracks it).
 */

/** Small wrapper holding controlled split state so stories are interactive. */
function ControlledSplitPane({
  initial = 50,
  min,
  max,
}: {
  initial?: number;
  min?: number;
  max?: number;
}) {
  const [split, setSplit] = useState(initial);
  return (
    <SplitPane
      split={split}
      onSplitChange={setSplit}
      min={min}
      max={max}
      start={<div style={{ padding: '1rem' }}>Start pane (split {Math.round(split)}%)</div>}
      end={<div style={{ padding: '1rem' }}>End pane</div>}
    />
  );
}

export default { component: SplitPane };

export const Horizontal = () => (
  <SplitPane
    start={<div style={{ padding: '1rem' }}>Start</div>}
    end={<div style={{ padding: '1rem' }}>End</div>}
  />
);

export const Vertical = () => (
  <SplitPane
    orientation="vertical"
    start={<div style={{ padding: '1rem' }}>Top</div>}
    end={<div style={{ padding: '1rem' }}>Bottom</div>}
  />
);

export const Controlled = () => <ControlledSplitPane initial={50} />;

export const WithMin = () => <ControlledSplitPane initial={50} min={20} />;

export const WithMax = () => <ControlledSplitPane initial={50} max={80} />;

export const DarkTheme = () => (
  <div data-theme="dark" style={{ height: '200px' }}>
    <SplitPane
      start={<div style={{ padding: '1rem' }}>Start</div>}
      end={<div style={{ padding: '1rem' }}>End</div>}
    />
  </div>
);
