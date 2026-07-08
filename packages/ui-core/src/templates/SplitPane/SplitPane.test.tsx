import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { componentSpecSchema } from '@starter/ui-spec';
import { clearRegistry, lookup } from '@starter/ui-renderer';
import { SplitPane } from './SplitPane';
import { computeSplit } from './compute-split';
import { splitPaneSpec } from './SplitPane.spec';
import { registerAll } from '../../registry';

/**
 * Tests for the {@link SplitPane} template.
 *
 * a11y invariants are asserted directly via Testing Library because the axe
 * addon runs in Phase 06 (see the substep's variation triggers).
 *
 * POINTER-DRAG TESTING (jsdom limitation — see the substep's variation trigger):
 * jsdom does not lay out real pixels, so a real drag cannot be simulated by
 * moving the mouse. The split computation is implemented as a PURE function
 * {@link computeSplit}(containerRect, pointerPos, orientation) (exported from
 * `SplitPane.tsx`) and unit-tested directly with synthetic rects/positions
 * (the real logic). A separate DOM test then mocks `getBoundingClientRect` on
 * the container element, dispatches `fireEvent.pointerDown` + `pointerMove` +
 * `pointerUp` on the splitter (Pointer Events may not be fully simulated by
 * `user-event`, so `fireEvent.pointer*` is used per the substep's variation
 * trigger), and asserts `onSplitChange` fired with the computed value.
 */

/** A synthetic `DOMRect` for tests (cast to satisfy the `DOMRect` type). */
function mockRect(overrides: Partial<DOMRect> = {}): DOMRect {
  return {
    left: 0,
    top: 0,
    width: 400,
    height: 200,
    right: 400,
    bottom: 200,
    x: 0,
    y: 0,
    toJSON: () => ({}),
    ...overrides,
  } as DOMRect;
}

describe('SplitPane', () => {
  describe('rendering', () => {
    it('renders start and end content in their pane regions', () => {
      const { container } = render(
        <SplitPane start={<span>Start content</span>} end={<span>End content</span>} />,
      );
      const start = container.querySelector('.split-pane__start');
      const end = container.querySelector('.split-pane__end');
      expect(start).toHaveTextContent('Start content');
      expect(end).toHaveTextContent('End content');
    });

    it('applies the split-pane--horizontal class by default', () => {
      const { container } = render(<SplitPane start="s" end="e" />);
      expect(container.querySelector('.split-pane')).toHaveClass('split-pane--horizontal');
    });

    it('applies the split-pane--vertical class when orientation="vertical"', () => {
      const { container } = render(<SplitPane orientation="vertical" start="s" end="e" />);
      expect(container.querySelector('.split-pane')).toHaveClass('split-pane--vertical');
    });
  });

  describe('splitter a11y invariants', () => {
    it('renders a separator with the correct role and aria attributes', () => {
      render(<SplitPane start="s" end="e" />);
      const splitter = screen.getByRole('separator');
      expect(splitter).toHaveAttribute('aria-orientation', 'horizontal');
      expect(splitter).toHaveAttribute('aria-valuemin', '0');
      expect(splitter).toHaveAttribute('aria-valuemax', '100');
      // default initialSplit = 50
      expect(splitter).toHaveAttribute('aria-valuenow', '50');
      expect(splitter).toHaveAttribute('aria-valuetext', '50%');
      expect(splitter).toHaveAttribute('tabindex', '0');
    });

    it('reflects initialSplit in aria-valuenow', () => {
      render(<SplitPane initialSplit={30} start="s" end="e" />);
      expect(screen.getByRole('separator')).toHaveAttribute('aria-valuenow', '30');
      expect(screen.getByRole('separator')).toHaveAttribute('aria-valuetext', '30%');
    });

    it('reflects min/max in aria-valuemin/aria-valuemax', () => {
      render(<SplitPane min={10} max={90} start="s" end="e" />);
      const splitter = screen.getByRole('separator');
      expect(splitter).toHaveAttribute('aria-valuemin', '10');
      expect(splitter).toHaveAttribute('aria-valuemax', '90');
    });

    it('uses the orientation prop value for aria-orientation', () => {
      render(<SplitPane orientation="vertical" start="s" end="e" />);
      expect(screen.getByRole('separator')).toHaveAttribute('aria-orientation', 'vertical');
    });
  });

  describe('keyboard', () => {
    it('ArrowRight increases the split by the step (2%)', async () => {
      const user = userEvent.setup();
      render(<SplitPane initialSplit={50} start="s" end="e" />);
      const splitter = screen.getByRole('separator');
      splitter.focus();
      await user.keyboard('{ArrowRight}');
      expect(splitter).toHaveAttribute('aria-valuenow', '52');
    });

    it('ArrowLeft decreases the split by the step (2%)', async () => {
      const user = userEvent.setup();
      render(<SplitPane initialSplit={50} start="s" end="e" />);
      const splitter = screen.getByRole('separator');
      splitter.focus();
      await user.keyboard('{ArrowLeft}');
      expect(splitter).toHaveAttribute('aria-valuenow', '48');
    });

    it('ArrowDown increases the split for vertical orientation', async () => {
      const user = userEvent.setup();
      render(<SplitPane orientation="vertical" initialSplit={50} start="s" end="e" />);
      const splitter = screen.getByRole('separator');
      splitter.focus();
      await user.keyboard('{ArrowDown}');
      expect(splitter).toHaveAttribute('aria-valuenow', '52');
    });

    it('ArrowUp decreases the split for vertical orientation', async () => {
      const user = userEvent.setup();
      render(<SplitPane orientation="vertical" initialSplit={50} start="s" end="e" />);
      const splitter = screen.getByRole('separator');
      splitter.focus();
      await user.keyboard('{ArrowUp}');
      expect(splitter).toHaveAttribute('aria-valuenow', '48');
    });

    it('clamps at max on ArrowRight', async () => {
      const user = userEvent.setup();
      render(<SplitPane initialSplit={99} max={100} start="s" end="e" />);
      const splitter = screen.getByRole('separator');
      splitter.focus();
      await user.keyboard('{ArrowRight}');
      expect(splitter).toHaveAttribute('aria-valuenow', '100');
    });

    it('clamps at min on ArrowLeft', async () => {
      const user = userEvent.setup();
      render(<SplitPane initialSplit={1} min={0} start="s" end="e" />);
      const splitter = screen.getByRole('separator');
      splitter.focus();
      await user.keyboard('{ArrowLeft}');
      expect(splitter).toHaveAttribute('aria-valuenow', '0');
    });

    it('Home sets the split to min', async () => {
      const user = userEvent.setup();
      render(<SplitPane initialSplit={50} min={10} max={90} start="s" end="e" />);
      const splitter = screen.getByRole('separator');
      splitter.focus();
      await user.keyboard('{Home}');
      expect(splitter).toHaveAttribute('aria-valuenow', '10');
    });

    it('End sets the split to max', async () => {
      const user = userEvent.setup();
      render(<SplitPane initialSplit={50} min={10} max={90} start="s" end="e" />);
      const splitter = screen.getByRole('separator');
      splitter.focus();
      await user.keyboard('{End}');
      expect(splitter).toHaveAttribute('aria-valuenow', '90');
    });

    it('does not change the split on an unhandled key', async () => {
      const user = userEvent.setup();
      render(<SplitPane initialSplit={50} start="s" end="e" />);
      const splitter = screen.getByRole('separator');
      splitter.focus();
      await user.keyboard('{Enter}');
      expect(splitter).toHaveAttribute('aria-valuenow', '50');
    });

    it('keyboard fires onSplitChange with the new value (uncontrolled)', async () => {
      const user = userEvent.setup();
      const onSplitChange = vi.fn();
      render(<SplitPane initialSplit={50} onSplitChange={onSplitChange} start="s" end="e" />);
      const splitter = screen.getByRole('separator');
      splitter.focus();
      await user.keyboard('{ArrowRight}');
      expect(onSplitChange).toHaveBeenCalledWith(52);
    });
  });

  describe('controlled split', () => {
    it('renders the controlled split value, not the uncontrolled state', () => {
      render(<SplitPane split={30} start="s" end="e" />);
      // split (30) wins over the uncontrolled initialSplit default (50).
      expect(screen.getByRole('separator')).toHaveAttribute('aria-valuenow', '30');
    });

    it('keyboard fires onSplitChange with the new value AND aria-valuenow stays the controlled split', async () => {
      const user = userEvent.setup();
      const onSplitChange = vi.fn();
      render(<SplitPane split={30} onSplitChange={onSplitChange} start="s" end="e" />);
      const splitter = screen.getByRole('separator');
      splitter.focus();
      await user.keyboard('{ArrowRight}');
      // The parent-controlled `split` (30) is what the renderer shows; the
      // component reports the new value via onSplitChange (32) for the parent
      // to apply.
      expect(onSplitChange).toHaveBeenCalledWith(32);
      expect(splitter).toHaveAttribute('aria-valuenow', '30');
    });
  });

  describe('computeSplit (pure function)', () => {
    it('horizontal: projects the pointer x onto the container width', () => {
      const rect = mockRect({ left: 0, top: 0, width: 400, height: 200 });
      expect(computeSplit(rect, { x: 100, y: 0 }, 'horizontal')).toBe(25);
      expect(computeSplit(rect, { x: 200, y: 0 }, 'horizontal')).toBe(50);
      expect(computeSplit(rect, { x: 400, y: 0 }, 'horizontal')).toBe(100);
    });

    it('horizontal: subtracts the container left offset', () => {
      const rect = mockRect({ left: 50, top: 0, width: 400, height: 200 });
      expect(computeSplit(rect, { x: 150, y: 0 }, 'horizontal')).toBe(25);
    });

    it('vertical: projects the pointer y onto the container height', () => {
      const rect = mockRect({ left: 0, top: 0, width: 400, height: 200 });
      expect(computeSplit(rect, { x: 0, y: 50 }, 'vertical')).toBe(25);
      expect(computeSplit(rect, { x: 0, y: 100 }, 'vertical')).toBe(50);
      expect(computeSplit(rect, { x: 0, y: 200 }, 'vertical')).toBe(100);
    });

    it('vertical: subtracts the container top offset', () => {
      const rect = mockRect({ left: 0, top: 40, width: 400, height: 200 });
      expect(computeSplit(rect, { x: 0, y: 90 }, 'vertical')).toBe(25);
    });
  });

  describe('pointer drag (mocked getBoundingClientRect)', () => {
    it('pointerDown + pointerMove calls onSplitChange with the computed split', () => {
      const onSplitChange = vi.fn();
      const { container } = render(<SplitPane onSplitChange={onSplitChange} start="s" end="e" />);
      const splitPaneEl = container.querySelector('.split-pane') as HTMLElement;
      const splitter = screen.getByRole('separator');

      // jsdom does not lay out real pixels — mock the container's rect so the
      // pure computeSplit has real geometry to work against.
      vi.spyOn(splitPaneEl, 'getBoundingClientRect').mockReturnValue(
        mockRect({ left: 0, top: 0, width: 400, height: 200 }),
      );

      fireEvent.pointerDown(splitter);
      // horizontal: ((200 - 0) / 400) * 100 = 50
      fireEvent.pointerMove(splitter, { clientX: 200, clientY: 0 });
      expect(onSplitChange).toHaveBeenCalledWith(50);

      fireEvent.pointerUp(splitter);
      vi.mocked(splitPaneEl.getBoundingClientRect).mockRestore();
    });

    it('pointer drag respects orientation (vertical uses y)', () => {
      const onSplitChange = vi.fn();
      const { container } = render(
        <SplitPane orientation="vertical" onSplitChange={onSplitChange} start="s" end="e" />,
      );
      const splitPaneEl = container.querySelector('.split-pane') as HTMLElement;
      const splitter = screen.getByRole('separator');
      vi.spyOn(splitPaneEl, 'getBoundingClientRect').mockReturnValue(
        mockRect({ left: 0, top: 0, width: 400, height: 200 }),
      );

      fireEvent.pointerDown(splitter);
      // vertical: ((100 - 0) / 200) * 100 = 50
      fireEvent.pointerMove(splitter, { clientX: 0, clientY: 100 });
      expect(onSplitChange).toHaveBeenCalledWith(50);

      fireEvent.pointerUp(splitter);
      vi.mocked(splitPaneEl.getBoundingClientRect).mockRestore();
    });

    it('pointer drag clamps to [min, max]', () => {
      const onSplitChange = vi.fn();
      const { container } = render(
        <SplitPane min={20} max={80} onSplitChange={onSplitChange} start="s" end="e" />,
      );
      const splitPaneEl = container.querySelector('.split-pane') as HTMLElement;
      const splitter = screen.getByRole('separator');
      vi.spyOn(splitPaneEl, 'getBoundingClientRect').mockReturnValue(
        mockRect({ left: 0, top: 0, width: 400, height: 200 }),
      );

      fireEvent.pointerDown(splitter);
      // computed = ((500 - 0) / 400) * 100 = 125 → clamped to max (80)
      fireEvent.pointerMove(splitter, { clientX: 500, clientY: 0 });
      expect(onSplitChange).toHaveBeenCalledWith(80);

      fireEvent.pointerUp(splitter);
      vi.mocked(splitPaneEl.getBoundingClientRect).mockRestore();
    });

    it('pointerMove without pointerDown does not fire onSplitChange', () => {
      const onSplitChange = vi.fn();
      render(<SplitPane onSplitChange={onSplitChange} start="s" end="e" />);
      const splitter = screen.getByRole('separator');
      fireEvent.pointerMove(splitter, { clientX: 200, clientY: 0 });
      expect(onSplitChange).not.toHaveBeenCalled();
    });
  });

  describe('spec', () => {
    it('componentSpecSchema.parse(splitPaneSpec) does not throw', () => {
      expect(() => componentSpecSchema.parse(splitPaneSpec)).not.toThrow();
    });

    it('has the correct name, level, and package', () => {
      expect(splitPaneSpec.name).toBe('SplitPane');
      expect(splitPaneSpec.level).toBe('template');
      expect(splitPaneSpec.package).toBe('@starter/ui-core');
    });

    it('has slots start/end and event onSplitChange', () => {
      expect(splitPaneSpec.slots).toEqual(['start', 'end']);
      expect(splitPaneSpec.events).toEqual(['onSplitChange']);
    });
  });

  describe('registration', () => {
    beforeEach(() => {
      clearRegistry();
    });

    it('lookup("SplitPane") resolves after registerAll()', () => {
      registerAll();
      expect(() => lookup('SplitPane')).not.toThrow();
      expect(lookup('SplitPane').Component).toBeDefined();
      expect(lookup('SplitPane').spec.name).toBe('SplitPane');
      expect(lookup('SplitPane').spec.level).toBe('template');
    });
  });
});
