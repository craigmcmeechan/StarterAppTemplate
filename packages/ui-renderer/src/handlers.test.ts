import { describe, expect, it } from 'vitest';
import type { HandlerContext } from './handlers';
import { resolveEventHandlers } from './handlers';

/**
 * Builds a mock `HandlerContext` that records `navigate` and `emit` calls so
 * tests can assert what the resolved callbacks invoked. The returned object
 * carries a `calls` recorder alongside the `HandlerContext`-shaped value.
 */
function makeContext() {
  const calls = {
    navigate: [] as string[],
    emit: [] as Array<{ event: string; payload: unknown }>,
  };
  const ctx: HandlerContext = {
    handlers: {
      navigate: (to: string) => {
        calls.navigate.push(to);
      },
      emit: (event: string, payload: unknown) => {
        calls.emit.push({ event, payload });
      },
    },
  };
  return { ctx, calls };
}

describe('resolveEventHandlers', () => {
  it('resolves a "navigate" handler to a callback that calls context.handlers.navigate(to, ctx)', () => {
    const { ctx, calls } = makeContext();
    const resolved = resolveEventHandlers({ onClick: { type: 'navigate', to: '/home' } }, ctx);
    expect(typeof resolved.onClick).toBe('function');
    resolved.onClick();
    expect(calls.navigate).toEqual(['/home']);
  });

  it('resolves an "emit" handler to a callback that calls context.handlers.emit(event, payload, ctx)', () => {
    const { ctx, calls } = makeContext();
    const resolved = resolveEventHandlers(
      { onChange: { type: 'emit', event: 'save', payload: { a: 1 } } },
      ctx,
    );
    resolved.onChange();
    expect(calls.emit).toEqual([{ event: 'save', payload: { a: 1 } }]);
  });

  it('resolves an "emit" handler without a payload (payload is undefined)', () => {
    const { ctx, calls } = makeContext();
    const resolved = resolveEventHandlers({ onReset: { type: 'emit', event: 'reset' } }, ctx);
    resolved.onReset();
    expect(calls.emit).toEqual([{ event: 'reset', payload: undefined }]);
  });

  it('throws on an unknown handler type', () => {
    const { ctx } = makeContext();
    expect(() => resolveEventHandlers({ onClick: { type: 'nope' } }, ctx)).toThrow(
      /Unknown event handler type "nope" on event "onClick"/,
    );
  });

  it('throws when the matching context handler is missing (navigate)', () => {
    // `as any` is the documented test-only exception to bypass HandlerContext's
    // required-handler typing and exercise the runtime guard.
    const emptyCtx = { handlers: {} } as unknown as HandlerContext;
    expect(() =>
      resolveEventHandlers({ onClick: { type: 'navigate', to: '/x' } }, emptyCtx),
    ).toThrow(/Missing "navigate" handler in context for event "onClick"/);
  });

  it('throws when the matching context handler is missing (emit)', () => {
    const emptyCtx = { handlers: {} } as unknown as HandlerContext;
    expect(() =>
      resolveEventHandlers({ onClick: { type: 'emit', event: 'save' } }, emptyCtx),
    ).toThrow(/Missing "emit" handler in context for event "onClick"/);
  });

  it('resolves multiple events in one onMap independently', () => {
    const { ctx, calls } = makeContext();
    const resolved = resolveEventHandlers(
      {
        onClick: { type: 'navigate', to: '/page' },
        onChange: { type: 'emit', event: 'changed', payload: { v: 2 } },
      },
      ctx,
    );
    resolved.onClick();
    resolved.onChange();
    expect(calls.navigate).toEqual(['/page']);
    expect(calls.emit).toEqual([{ event: 'changed', payload: { v: 2 } }]);
  });
});
