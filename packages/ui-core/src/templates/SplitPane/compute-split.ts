import type { SplitPaneOrientation } from './types';

/**
 * Computes the split percentage from the pointer position relative to the
 * container.
 *
 * Pure function of `(containerRect, pointerPos, orientation)` — extracted into
 * its own module so it can be unit-tested directly with synthetic
 * rects/positions (jsdom does not lay out real pixels, so the pointer-drag test
 * mocks `getBoundingClientRect` on the container and asserts this function's
 * output is plumbed through to `onSplitChange`; see the substep's variation
 * triggers). Living inside the SplitPane folder (no cross-component util — per
 * the substep's variation trigger) keeps the dependency self-contained. It is
 * an 8th file in this folder (the substep's variation trigger explicitly allows
 * a helper INSIDE the folder); the alternative — exporting `computeSplit` from
 * `SplitPane.tsx` — trips the `react-refresh/only-export-components` lint rule
 * (a file exporting both a component and a non-component breaks Fast Refresh).
 *
 * - `horizontal` → `((pointerPos.x - containerRect.left) / containerRect.width) * 100`
 * - `vertical` → `((pointerPos.y - containerRect.top) / containerRect.height) * 100`
 *
 * @param containerRect - The container element's bounding rect.
 * @param pointerPos - The pointer's client position (`{ x, y }`).
 * @param orientation - Which axis to project the pointer position onto.
 * @returns The unclamped split percentage (the caller clamps to `[min, max]`).
 */
export function computeSplit(
  containerRect: DOMRect,
  pointerPos: { x: number; y: number },
  orientation: SplitPaneOrientation,
): number {
  if (orientation === 'horizontal') {
    return ((pointerPos.x - containerRect.left) / containerRect.width) * 100;
  }
  return ((pointerPos.y - containerRect.top) / containerRect.height) * 100;
}
