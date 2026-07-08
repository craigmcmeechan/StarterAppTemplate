import type { ReactNode } from 'react';
import { z } from 'zod';

/**
 * The orientation of a {@link SplitPane} — which axis the panes are laid out
 * along.
 *
 * - `horizontal` — panes are side-by-side (start on the left, end on the
 *   right); the splitter bar is vertical and the split is a percentage of the
 *   container width.
 * - `vertical` — panes are stacked (start on top, end on the bottom); the
 *   splitter bar is horizontal and the split is a percentage of the container
 *   height.
 *
 * NOTE on `aria-orientation`: per WAI-ARIA, a separator's `aria-orientation`
 * defaults to and is conventionally `'horizontal'` for a splitter bar that is
 * itself horizontal. This component sets `aria-orientation` to the
 * {@link SplitPaneOrientation} prop value (i.e. the *pane* orientation), per
 * the substep's literal instruction `aria-orientation={orientation}`. This
 * means a `horizontal` SplitPane (side-by-side panes) reports
 * `aria-orientation="horizontal"` even though its splitter bar is visually
 * vertical — the prop describes the pane layout axis, not the bar's shape.
 * Documented for callers; see the substep's variation trigger.
 */
export type SplitPaneOrientation = 'horizontal' | 'vertical';

/**
 * Props for the {@link SplitPane} template.
 *
 * `SplitPane` is a resizable two-pane layout (`start`/`end` named slots)
 * separated by a splitter that is operable by both keyboard (Arrow keys) and
 * pointer drag. It supports a controlled/uncontrolled mirror for the split
 * value: uncontrolled via `initialSplit`/`currentSplit` state, controlled via
 * `split`/`onSplitChange`. The effective split is
 * `split !== undefined ? split : currentSplit` (see {@link SplitPane}'s JSDoc).
 * `SplitPane` depends on no other `ui-core` component.
 */
export interface SplitPaneProps {
  /**
   * Start pane content. In `horizontal` orientation this is the left pane; in
   * `vertical` it is the top pane.
   */
  start?: ReactNode;
  /** End pane content. In `horizontal` orientation this is the right pane. */
  end?: ReactNode;
  /** Pane orientation. Defaults to `'horizontal'` (see {@link splitPaneSpec}). */
  orientation?: SplitPaneOrientation;
  /**
   * Initial split percentage for the uncontrolled path (clamped to
   * `[min, max]`). Used only when `split` is `undefined`. Defaults to `50`.
   */
  initialSplit?: number;
  /**
   * Controlled split percentage. When set, the component is controlled: the
   * rendered split reflects this value and `onSplitChange` is the only way the
   * parent updates it. When `undefined`, the component is uncontrolled and
   * manages `currentSplit` internally.
   */
  split?: number;
  /**
   * Called with the new (clamped) split percentage whenever the split changes
   * — via keyboard or pointer drag. Fires in BOTH controlled and uncontrolled
   * mode (so controlled callers observe every change). See the substep's
   * variation trigger on controlled/uncontrolled mirroring.
   */
  onSplitChange?: (split: number) => void;
  /** Minimum split percentage. Defaults to `0`. */
  min?: number;
  /** Maximum split percentage. Defaults to `100`. */
  max?: number;
  /** Optional extra class names appended to the split-pane class list. */
  className?: string;
}

/**
 * Zod schema for {@link SplitPaneProps}, used by {@link splitPaneSpec} and the
 * schema-driven renderer to validate props coming from a `PageSpec`.
 *
 * The `start`/`end` fields use `z.any().optional()`: React nodes are not
 * Zod-serialisable, so they are left opaque. `onSplitChange` likewise uses
 * `z.any().optional()` because functions are not Zod-serialisable. The renderer
 * forwards them verbatim. These are the documented, justified `any` exceptions
 * (React nodes/handlers are not serialisable; see the substep's conventions).
 */
export const splitPanePropsSchema = z.object({
  /** React node — opaque to Zod (React nodes are not serialisable). */
  start: z.any().optional(),
  /** React node — opaque to Zod (React nodes are not serialisable). */
  end: z.any().optional(),
  orientation: z.enum(['horizontal', 'vertical']).optional(),
  initialSplit: z.number().min(0).max(100).optional(),
  split: z.number().min(0).max(100).optional(),
  /** Function — opaque to Zod (handlers are not serialisable). */
  onSplitChange: z.any().optional(),
  min: z.number().min(0).max(100).optional(),
  max: z.number().min(0).max(100).optional(),
  className: z.string().optional(),
});
