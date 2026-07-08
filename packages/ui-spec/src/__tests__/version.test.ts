import { describe, expect, it } from 'vitest';
import {
  SPEC_FORMAT_VERSION,
  resolveSpecVersion,
  semverIshSchema,
  specVersionSchema,
} from '../version';

describe('semverIshSchema', () => {
  it('parses "1.0" and "2.3"', () => {
    expect(semverIshSchema.parse('1.0')).toBe('1.0');
    expect(semverIshSchema.parse('2.3')).toBe('2.3');
  });

  it('rejects "1.0.0" (patch), "v1" (prefix), "abc" (non-numeric)', () => {
    expect(() => semverIshSchema.parse('1.0.0')).toThrow();
    expect(() => semverIshSchema.parse('v1')).toThrow();
    expect(() => semverIshSchema.parse('abc')).toThrow();
  });
});

describe('specVersionSchema', () => {
  it('accepts a non-negative integer and a major.minor string', () => {
    expect(specVersionSchema.parse(0)).toBe(0);
    expect(specVersionSchema.parse(1)).toBe(1);
    expect(specVersionSchema.parse('2.0')).toBe('2.0');
  });

  it('rejects a negative number and a malformed string', () => {
    expect(() => specVersionSchema.parse(-1)).toThrow();
    expect(() => specVersionSchema.parse('v1')).toThrow();
  });
});

describe('resolveSpecVersion', () => {
  it('normalises a numeric version to { major, minor: 0, isCurrent }', () => {
    expect(resolveSpecVersion(1)).toEqual({ major: 1, minor: 0, isCurrent: true });
  });

  it('normalises "2.0" to { major: 2, minor: 0, isCurrent: false }', () => {
    expect(resolveSpecVersion('2.0')).toEqual({ major: 2, minor: 0, isCurrent: false });
  });

  it('normalises "1.5" to { major: 1, minor: 5, isCurrent: true } (major matches)', () => {
    expect(resolveSpecVersion('1.5')).toEqual({ major: 1, minor: 5, isCurrent: true });
  });

  it('treats a non-current numeric major as not current', () => {
    expect(resolveSpecVersion(2)).toEqual({ major: 2, minor: 0, isCurrent: false });
  });
});

describe('SPEC_FORMAT_VERSION', () => {
  it('is a positive integer', () => {
    expect(typeof SPEC_FORMAT_VERSION).toBe('number');
    expect(Number.isInteger(SPEC_FORMAT_VERSION)).toBe(true);
    expect(SPEC_FORMAT_VERSION).toBeGreaterThanOrEqual(1);
  });
});
