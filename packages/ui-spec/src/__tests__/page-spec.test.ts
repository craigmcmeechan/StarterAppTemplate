import { describe, expect, it } from 'vitest';
import {
  bindingSchema,
  eventHandlerSchema,
  pageNodeSchema,
  pageSpecSchema,
  slotsSchema,
  type PageNode,
} from '../page-spec';

/**
 * The worked-example login screen from docs/schema-driven-ui.md, expressed as a
 * TS object. Exercises single-node slots (`children`), array slots (`fields`,
 * `actions`), `props`, and nested composition.
 */
const loginScreen: PageNode = {
  component: 'PageLayout',
  slots: {
    content: {
      component: 'Card',
      props: { maxWidth: 'sm' },
      slots: {
        body: {
          component: 'Form',
          props: { action: '/api/login', method: 'post' },
          slots: {
            fields: [
              {
                component: 'FormField',
                props: { label: 'Email', name: 'email', type: 'email' },
              },
              {
                component: 'FormField',
                props: { label: 'Password', name: 'password', type: 'password' },
              },
            ],
            actions: [
              {
                component: 'Button',
                props: { variant: 'primary', type: 'submit' },
                slots: {
                  children: {
                    component: 'Text',
                    props: { value: 'Sign in' },
                  },
                },
              },
            ],
          },
        },
      },
    },
  },
};

describe('pageSpecSchema', () => {
  it('parses the worked-example login screen', () => {
    const parsed = pageSpecSchema.parse(loginScreen);
    expect(parsed.component).toBe('PageLayout');
    const content = parsed.slots?.content as PageNode;
    expect(content.component).toBe('Card');
    const body = content.slots?.body as PageNode;
    expect(body.component).toBe('Form');
    expect(Array.isArray(body.slots?.fields)).toBe(true);
    expect((body.slots?.fields as PageNode[]).length).toBe(2);
  });

  it('parses a slot value that is a single PageNode', () => {
    const node: PageNode = {
      component: 'Card',
      slots: { body: { component: 'Text', props: { value: 'hi' } } },
    };
    expect(() => pageSpecSchema.parse(node)).not.toThrow();
  });

  it('parses a slot value that is an array of PageNodes', () => {
    const node: PageNode = {
      component: 'Form',
      slots: {
        fields: [
          { component: 'FormField', props: { label: 'A' } },
          { component: 'FormField', props: { label: 'B' } },
        ],
      },
    };
    expect(() => pageSpecSchema.parse(node)).not.toThrow();
  });

  it('parses a 100-level deep single-slot chain without a stack overflow', () => {
    // Build the tree leaf-first: a 100-deep chain of single-slot nodes.
    let node: PageNode = { component: 'Leaf' };
    for (let i = 1; i < 100; i++) {
      node = { component: `N${i}`, slots: { child: node } };
    }
    expect(() => pageSpecSchema.parse(node)).not.toThrow();
  });

  it('rejects a non-string `component` (number)', () => {
    expect(() => pageSpecSchema.parse({ component: 42 })).toThrow();
  });

  it('rejects `slots` that is an array instead of a record', () => {
    expect(() =>
      pageSpecSchema.parse({
        component: 'X',
        slots: [{ component: 'Y' }],
      }),
    ).toThrow();
  });

  it('rejects an `on` handler that is not an object (a string)', () => {
    expect(() =>
      pageSpecSchema.parse({
        component: 'X',
        on: { onClick: 'navigate' },
      }),
    ).toThrow();
  });
});

describe('exported helper schemas', () => {
  it('slotsSchema accepts a single node and an array of nodes', () => {
    expect(() => slotsSchema.parse({ child: { component: 'A' } })).not.toThrow();
    expect(() =>
      slotsSchema.parse({ list: [{ component: 'A' }, { component: 'B' }] }),
    ).not.toThrow();
  });

  it('eventHandlerSchema accepts a typed object with extras, rejects non-objects', () => {
    const handler = eventHandlerSchema.parse({ type: 'navigate', to: '/x' });
    expect(handler.type).toBe('navigate');
    expect(() => eventHandlerSchema.parse('navigate')).toThrow();
    expect(() => eventHandlerSchema.parse({ to: '/x' })).toThrow();
  });

  it('bindingSchema accepts { prop, source } with extras', () => {
    const binding = bindingSchema.parse({ prop: 'value', source: 'user.name', extra: 1 });
    expect(binding.prop).toBe('value');
    expect(binding.source).toBe('user.name');
    expect(() => bindingSchema.parse({ prop: 'value' })).toThrow();
  });

  it('pageNodeSchema is the same schema as pageSpecSchema', () => {
    expect(pageNodeSchema).toBe(pageSpecSchema);
  });
});
