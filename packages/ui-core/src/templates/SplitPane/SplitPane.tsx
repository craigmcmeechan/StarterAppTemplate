import { useRef, useState, type KeyboardEvent, type PointerEvent, type ReactElement } from 'react';
import type { SplitPaneProps } from './types';
import { computeSplit } from './compute-split';
import './split-pane.css';

/**
 * The keyboard step (in percent) by which Arrow keys move the split.
 */
const STEP = 2;

/**
 * SplitPane template — a resizable two-pane layout.
 *
 * Renders a `<div class="split-pane split-pane--<orientation>">` containing:
 * - `<div class="split-pane__start">{start}</div>` — the start pane.
 * - A focusable `<div role="separator" aria-orientation={orientation}
 *   tabIndex={0} aria-valuemin={min} aria-valuemax={max}
 *   aria-valuenow={Math.round(effectiveSplit)} aria-valuetext="...%"
 *   class="split-pane__splitter" />` — the splitter, operable by both keyboard
 *   (Arrow keys) and pointer drag.
 * - `<div class="split-pane__end">{end}</div>` — the end pane.
 *
 * CONTROLLED / UNCONTROLD MIRROR (documented): the split value is uncontrolled
 * by default — `useState(initialSplit ?? 50)` holds `currentSplit`. When
 * `split` is provided (not `undefined`) the component is controlled: the
 * effective split is `split !== undefined ? split : currentSplit`, so the
 * rendered `aria-valuenow` reflects the controlled `split`. The
 * {@link applySplit} helper clamps the next value to `[min, max]`, then in
 * uncontrolled mode calls `setCurrentSplit(clamped)` AND always calls
 * `onSplitChange?.(clamped)` (so controlled callers observe every change).
 * This is the standard controlled/uncontrolled mirror — see the substep's
 * variation trigger.
 *
 * KEYBOARD (load-bearing a11y): `onKeyDown` on the splitter. Step = {@link STEP}
 * (%). Horizontal: `ArrowLeft` decreases the split, `ArrowRight` increases it.
 * Vertical: `ArrowUp` decreases the split, `ArrowDown` increases it. (Axis
 * mapping: for vertical, "up" = more space to the start pane = smaller split
 * percentage for the start pane — i.e. pressing Up shrinks the split value;
 * documented.) `Home` → `min`, `End` → `max` (optional per the substep;
 * implemented — cheap and useful). Every result is clamped to `[min, max]` and
 * passed to {@link applySplit}. `preventDefault` is called on handled keys so
 * the page does not also scroll.
 *
 * POINTER DRAG (load-bearing): `onPointerDown` on the splitter calls
 * `setPointerCapture` so subsequent `pointermove`/`pointerup` events fire on
 * the splitter even when the pointer leaves it. `onPointerMove` (while
 * dragging) computes the new split via {@link computeSplit} (imported from
 * `./compute-split` so this file exports only the component — the
 * `react-refresh/only-export-components` lint rule requires component files to
 * export only components) from the pointer's client position relative to the
 * container's `getBoundingClientRect()`, clamps, and calls {@link applySplit}.
 * `onPointerUp` releases capture and ends the drag. jsdom does not lay out
 * real pixels, so the pointer-drag test mocks `getBoundingClientRect` on the
 * container and uses `fireEvent.pointerDown/Move/Up` (user-event may not fully
 * simulate Pointer Events — see the substep's variation trigger).
 *
 * SplitPane depends on NO other `ui-core` component.
 *
 * @param props - {@link SplitPaneProps}
 */
export function SplitPane({
  start,
  end,
  orientation = 'horizontal',
  initialSplit = 50,
  split,
  onSplitChange,
  min = 0,
  max = 100,
  className,
}: SplitPaneProps): ReactElement {
  const [currentSplit, setCurrentSplit] = useState<number>(initialSplit);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  // Effective split: controlled `split` wins over uncontrolled `currentSplit`.
  const effectiveSplit = split !== undefined ? split : currentSplit;

  /**
   * Clamps `next` to `[min, max]`, then: in uncontrolled mode updates
   * `currentSplit`, and ALWAYS calls `onSplitChange` (so controlled callers
   * observe every change). This is the controlled/uncontrolled mirror.
   */
  const applySplit = (next: number) => {
    const clamped = Math.min(max, Math.max(min, next));
    setCurrentSplit(clamped);
    onSplitChange?.(clamped);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    let next: number;
    switch (e.key) {
      case 'ArrowLeft':
      case 'ArrowUp':
        next = effectiveSplit - STEP;
        break;
      case 'ArrowRight':
      case 'ArrowDown':
        next = effectiveSplit + STEP;
        break;
      case 'Home':
        next = min;
        break;
      case 'End':
        next = max;
        break;
      default:
        return;
    }
    e.preventDefault();
    applySplit(next);
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const splitter = e.currentTarget;
    // setPointerCapture routes subsequent pointer events to the splitter even
    // when the pointer leaves it. Guarded: jsdom may not fully implement
    // pointer capture, but calling it must not throw.
    try {
      splitter.setPointerCapture(e.pointerId);
    } catch {
      // jsdom may not implement pointer capture fully; drag still works in
      // tests via fireEvent dispatched directly on the splitter.
    }
    draggingRef.current = true;
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const container = containerRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const next = computeSplit(rect, { x: e.clientX, y: e.clientY }, orientation);
    applySplit(next);
  };

  const handlePointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const splitter = e.currentTarget;
    try {
      splitter.releasePointerCapture(e.pointerId);
    } catch {
      // No pointer capture was established (or jsdom lacks it); safe to ignore.
    }
    draggingRef.current = false;
  };

  const classes = ['split-pane', `split-pane--${orientation}`];
  if (className) classes.push(className);

  return (
    <div ref={containerRef} className={classes.join(' ')}>
      <div className="split-pane__start">{start}</div>
      {/*
       * A focusable, resizable `role="separator"` IS interactive per WAI-ARIA
       * (a separator with aria-valuenow that the user can change is a
       * focusable, operable control). jsx-a11y's
       * `no-noninteractive-element-interactions` / `no-noninteractive-tabindex`
       * treat `role="separator"` as non-interactive by default — a false
       * positive here. The targeted block disable below matches the Dialog
       * precedent (`jsx-a11y/click-events-have-key-events` disable in
       * `organisms/Dialog/Dialog.tsx`). See the substep's variation trigger.
       */}
      {/* eslint-disable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex */}
      <div
        role="separator"
        aria-orientation={orientation}
        tabIndex={0}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={Math.round(effectiveSplit)}
        aria-valuetext={`${Math.round(effectiveSplit)}%`}
        className="split-pane__splitter"
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      />
      {/* eslint-enable jsx-a11y/no-noninteractive-element-interactions, jsx-a11y/no-noninteractive-tabindex */}
      <div className="split-pane__end">{end}</div>
    </div>
  );
}
