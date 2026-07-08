import { beforeEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';
import { defineComponentSpec, type ComponentLevel } from '@starter/ui-spec';
import { clearRegistry, register } from './registry';
import type { HandlerContext } from './handlers';
import { SchemaUI } from './SchemaUI';

/**
 * A minimal Button mock. Accepts an optional `onClick` (the resolved handler
 * seam) so the event test can fire it via `userEvent.click`.
 */
function Button({ label, onClick }: { label: string; onClick?: () => void }) {
  return <button onClick={onClick}>{label}</button>;
}

/**
 * A Card mock with a `body` slot prop. Renders
 * `<section data-card><h2>{title}</h2><div data-body>{body}</div></section>`.
 * The static-props Zod schema validates only `title`; the `body` slot is passed
 * by the renderer after validation.
 */
function Card({ title, body }: { title: string; body?: ReactElement }) {
  return (
    <section data-card>
      <h2>{title}</h2>
      <div data-body>{body}</div>
    </section>
  );
}

/** Builds a frozen, validated spec via the documented `defineComponentSpec` helper. */
function makeSpec(name: string, props: z.ZodType, component: unknown, slots: string[] = []) {
  return defineComponentSpec({
    name,
    level: 'atom' as const satisfies ComponentLevel,
    package: '@starter/ui-renderer-test',
    category: 'test',
    summary: `Mock ${name}`,
    component,
    props,
    slots,
    events: [],
    defaults: {},
    themeKeys: [],
    version: 1,
  });
}

describe('SchemaUI', () => {
  beforeEach(() => {
    clearRegistry();
  });

  it('renders a mock Card with a Button in its body slot (slot composition)', () => {
    register(makeSpec('Button', z.object({ label: z.string() }), Button, ['children']), Button);
    register(makeSpec('Card', z.object({ title: z.string() }), Card, ['body']), Card);
    render(
      <SchemaUI
        spec={{
          component: 'Card',
          props: { title: 'Hi' },
          slots: { body: { component: 'Button', props: { label: 'Save' } } },
        }}
      />,
    );
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('Hi');
    expect(screen.getByRole('button')).toHaveTextContent('Save');
    const card = document.querySelector('[data-card]');
    expect(card).not.toBeNull();
    const body = card?.querySelector('[data-body]');
    expect(body?.querySelector('button')).not.toBeNull();
  });

  it('surfaces invalid props via the ErrorBoundary fallback instead of crashing', () => {
    register(makeSpec('Button', z.object({ label: z.string() }), Button, ['children']), Button);
    // React logs caught errors to console.error — silence it for this case so
    // the test output stays clean. Restore after the assertion.
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      render(<SchemaUI spec={{ component: 'Button', props: { label: 123 } }} />);
      const fallback = screen.getByRole('alert');
      expect(fallback).toHaveAttribute('data-renderer-error');
      expect(fallback).toHaveTextContent(/Invalid props for component "Button"/);
    } finally {
      consoleError.mockRestore();
    }
  });

  it('surfaces an unknown component via the ErrorBoundary fallback', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      render(<SchemaUI spec={{ component: 'Nope' }} />);
      const fallback = screen.getByRole('alert');
      expect(fallback).toHaveAttribute('data-renderer-error');
      expect(fallback).toHaveTextContent(/Unknown component "Nope"/);
    } finally {
      consoleError.mockRestore();
    }
  });

  it('renders with the default registry when the registry prop is omitted', () => {
    register(makeSpec('Button', z.object({ label: z.string() }), Button, ['children']), Button);
    render(<SchemaUI spec={{ component: 'Button', props: { label: 'Default' } }} />);
    expect(screen.getByRole('button')).toHaveTextContent('Default');
  });

  it('renders with an explicit registry prop (the module-level registry functions)', async () => {
    register(makeSpec('Button', z.object({ label: z.string() }), Button, ['children']), Button);
    // Pass the module-level registry's lookup/validate as the override. This
    // exercises the custom-registry code path; since they're the same
    // functions, the result is identical to the default path.
    const { lookup, validate } = await import('./registry');
    render(
      <SchemaUI
        spec={{ component: 'Button', props: { label: 'Explicit' } }}
        registry={{ lookup, validate }}
      />,
    );
    expect(screen.getByRole('button')).toHaveTextContent('Explicit');
  });

  it('fires a declarative navigate handler on user click when a context is provided', async () => {
    register(makeSpec('Button', z.object({ label: z.string() }), Button, ['children']), Button);
    const navigateCalls: string[] = [];
    const ctx: HandlerContext = {
      handlers: {
        navigate: (to: string) => {
          navigateCalls.push(to);
        },
        emit: () => {},
      },
    };
    const user = userEvent.setup();
    render(
      <SchemaUI
        spec={{
          component: 'Button',
          props: { label: 'Go' },
          on: { onClick: { type: 'navigate', to: '/home' } },
        }}
        context={ctx}
      />,
    );
    await user.click(screen.getByRole('button'));
    expect(navigateCalls).toEqual(['/home']);
  });
});
