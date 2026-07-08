import { beforeEach, describe, expect, it } from 'vitest';
import { z } from 'zod';
import { render, screen, within } from '@testing-library/react';
import type { ReactElement } from 'react';
import { defineComponentSpec, type ComponentLevel } from '@starter/ui-spec';
import { clearRegistry, register } from './registry';
import { renderNode } from './render-node';

/**
 * A minimal Button mock: validates `{ label: string }` and renders
 * `<button>{label}</button>`. Used both as a leaf and as a slot child.
 */
function Button({ label }: { label: string }) {
  return <button>{label}</button>;
}

/**
 * A Card mock with a `body` slot prop. Renders
 * `<div data-card><div data-body>{body}</div></div>`. The static-props Zod
 * schema is `z.object({})` (no static props); the `body` slot is passed by the
 * renderer after validation, so it is NOT in the Zod schema.
 */
function Card({ body }: { body?: ReactElement }) {
  return (
    <div data-card>
      <div data-body>{body}</div>
    </div>
  );
}

/**
 * An Item mock used as a child of the Box array slot: renders `<li>{text}</li>`.
 */
function Item({ text }: { text: string }) {
  return <li>{text}</li>;
}

/**
 * A Box mock with an `items` array slot. Renders `<ul>{items}</ul>`; the
 * renderer passes a Fragment wrapping the rendered `<li>`s as `items`.
 */
function Box({ items }: { items?: ReactElement }) {
  return <ul>{items}</ul>;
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

describe('renderNode', () => {
  beforeEach(() => {
    clearRegistry();
  });

  it('renders a registered component with validated props (Button → <button>Save</button>)', () => {
    register(makeSpec('Button', z.object({ label: z.string() }), Button), Button);
    render(renderNode({ component: 'Button', props: { label: 'Save' } }));
    expect(screen.getByRole('button')).toHaveTextContent('Save');
  });

  it('fills a single-child named slot (Card body slot nests a Button)', () => {
    register(makeSpec('Button', z.object({ label: z.string() }), Button, ['children']), Button);
    register(makeSpec('Card', z.object({}), Card, ['body']), Card);
    render(
      renderNode({
        component: 'Card',
        slots: { body: { component: 'Button', props: { label: 'Hi' } } },
      }),
    );
    const card = document.querySelector('[data-card]');
    expect(card).not.toBeNull();
    const body = card?.querySelector('[data-body]');
    expect(body).not.toBeNull();
    const button = body?.querySelector('button');
    expect(button).not.toBeNull();
    expect(button).toHaveTextContent('Hi');
  });

  it('fills an array slot (Box items renders all child nodes in order)', () => {
    register(makeSpec('Item', z.object({ text: z.string() }), Item), Item);
    register(makeSpec('Box', z.object({}), Box, ['items']), Box);
    render(
      renderNode({
        component: 'Box',
        slots: {
          items: [
            { component: 'Item', props: { text: 'A' } },
            { component: 'Item', props: { text: 'B' } },
          ],
        },
      }),
    );
    const list = screen.getByRole('list');
    const items = within(list).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('A');
    expect(items[1]).toHaveTextContent('B');
  });

  it('throws on an unknown component name', () => {
    expect(() => renderNode({ component: 'Unknown' })).toThrow(/Unknown component "Unknown"/);
  });

  it('throws on invalid props (Zod validation failure)', () => {
    register(makeSpec('Button', z.object({ label: z.string() }), Button), Button);
    expect(() => renderNode({ component: 'Button', props: { label: 123 } })).toThrow(
      /Invalid props for component "Button"/,
    );
  });
});
