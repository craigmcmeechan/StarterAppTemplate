import { beforeEach, describe, expect, it } from 'vitest';
import { z } from 'zod';
import { defineComponentSpec, type ComponentLevel } from '@starter/ui-spec';
import { clearRegistry, getRegistry, lookup, register, validate } from './registry';

/**
 * A minimal stand-in React component. The registry stores it opaquely; tests
 * only check identity, so a distinct function per call is enough.
 */
function makeComponent(): (props: Record<string, unknown>) => null {
  return function StandIn() {
    return null;
  };
}

/**
 * Builds a mock Button-style `ComponentSpec` whose `props` is a Zod schema
 * validating `{ label: string }`. Uses `defineComponentSpec` (the documented
 * helper) so the spec is parsed + defaults-filled + frozen, exactly as
 * `ui-core`/`ui-ribbon` will build real specs.
 */
function buttonSpec() {
  return defineComponentSpec({
    name: 'Button',
    level: 'atom' as const satisfies ComponentLevel,
    package: '@starter/ui-core',
    category: 'actions',
    summary: 'A button',
    component: makeComponent(),
    props: z.object({ label: z.string() }),
    slots: ['children'],
    events: ['onClick'],
    defaults: {},
    themeKeys: ['color', 'radius'],
    version: 1,
  });
}

describe('registry', () => {
  beforeEach(() => {
    clearRegistry();
  });

  describe('register + lookup', () => {
    it('stores an entry and lookup returns it', () => {
      const spec = buttonSpec();
      const component = makeComponent();
      register(spec, component);
      const entry = lookup('Button');
      expect(entry.spec).toBe(spec);
      expect(entry.Component).toBe(component);
    });

    it('throws on lookup of an unknown name', () => {
      expect(() => lookup('Nope')).toThrow(/Unknown component "Nope"/);
    });
  });

  describe('validate', () => {
    it('returns parsed props for valid input', () => {
      register(buttonSpec(), makeComponent());
      expect(validate('Button', { label: 'Save' })).toEqual({ label: 'Save' });
    });

    it('throws for invalid props (Zod failure)', () => {
      register(buttonSpec(), makeComponent());
      expect(() => validate('Button', { label: 123 })).toThrow(
        /Invalid props for component "Button"/,
      );
    });

    it('re-throws when the component is unknown', () => {
      expect(() => validate('Nope', {})).toThrow(/Unknown component "Nope"/);
    });
  });

  describe('duplicate registration overwrites', () => {
    it('re-registering the same name replaces the component', () => {
      const spec = buttonSpec();
      const first = makeComponent();
      const second = makeComponent();
      register(spec, first);
      register(spec, second);
      const entry = lookup('Button');
      expect(entry.Component).toBe(second);
      expect(entry.Component).not.toBe(first);
    });
  });

  describe('clearRegistry + getRegistry', () => {
    it('clearRegistry empties the map so subsequent lookups throw', () => {
      register(buttonSpec(), makeComponent());
      expect(getRegistry().size).toBe(1);
      clearRegistry();
      expect(getRegistry().size).toBe(0);
      expect(() => lookup('Button')).toThrow(/Unknown component "Button"/);
    });

    it('getRegistry returns the backing map', () => {
      expect(getRegistry()).toBe(getRegistry());
      expect(getRegistry().size).toBe(0);
    });
  });
});
