import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { componentLevelSchema, componentSpecSchema, type ComponentLevel } from '../component-spec';
import { defineComponentSpec } from '../define-spec';

/**
 * A minimal valid Button-style spec used across the cases below. `component`
 * is a dummy function (the field is opaque in the schema) and `props` is a
 * real Zod object schema.
 */
function buttonSpecInput() {
  return {
    name: 'Button',
    level: 'atom' as const satisfies ComponentLevel,
    package: '@starter/ui-core',
    category: 'actions',
    summary: 'A button',
    component: (() => {}) as unknown,
    props: z.object({ label: z.string() }),
    slots: ['children'],
    events: ['onClick'],
    defaults: {},
    themeKeys: ['color', 'radius'],
    version: 1,
  };
}

describe('componentSpecSchema', () => {
  it('parses a valid Button-style spec and fills defaults', () => {
    const parsed = componentSpecSchema.parse(buttonSpecInput());
    expect(parsed.name).toBe('Button');
    expect(parsed.level).toBe('atom');
    expect(parsed.props.safeParse({ label: 'Save' }).success).toBe(true);
    expect(parsed.slots).toEqual(['children']);
    expect(parsed.events).toEqual(['onClick']);
    expect(parsed.defaults).toEqual({});
    expect(parsed.themeKeys).toEqual(['color', 'radius']);
    expect(parsed.version).toBe(1);
  });

  it('rejects an invalid level ("widget")', () => {
    expect(() => componentSpecSchema.parse({ ...buttonSpecInput(), level: 'widget' })).toThrow();
  });

  it('rejects a missing name', () => {
    const { name: _name, ...rest } = buttonSpecInput();
    void _name;
    expect(() => componentSpecSchema.parse(rest)).toThrow();
  });

  it('rejects `props` that is not a Zod schema (plain object)', () => {
    expect(() =>
      componentSpecSchema.parse({
        ...buttonSpecInput(),
        props: { label: 'x' },
      }),
    ).toThrow();
  });

  it('componentLevelSchema exposes the four atomic levels', () => {
    expect(componentLevelSchema.options).toEqual(['atom', 'molecule', 'organism', 'template']);
  });
});

describe('defineComponentSpec', () => {
  it('returns a frozen, typed spec for valid input', () => {
    const spec = defineComponentSpec(buttonSpecInput());
    expect(Object.isFrozen(spec)).toBe(true);
    expect(spec.name).toBe('Button');
    expect(spec.props.safeParse({ label: 'Save' }).success).toBe(true);
  });

  it('throws on an invalid level ("widget")', () => {
    expect(() => defineComponentSpec({ ...buttonSpecInput(), level: 'widget' as never })).toThrow();
  });

  it('throws on `props` that is not a Zod schema', () => {
    expect(() =>
      defineComponentSpec({
        ...buttonSpecInput(),
        props: { label: 'x' } as unknown as z.ZodType,
      }),
    ).toThrow();
  });

  it('result is frozen: Object.defineProperty on a field throws', () => {
    const spec = defineComponentSpec(buttonSpecInput());
    expect(Object.isFrozen(spec)).toBe(true);
    // A frozen object rejects redefinition of existing own properties in
    // strict mode (TS modules are strict-mode).
    expect(() => Object.defineProperty(spec, 'name', { value: 'Other' })).toThrow();
  });
});
