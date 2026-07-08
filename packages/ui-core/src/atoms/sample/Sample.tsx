import type { ReactElement } from 'react';
import type { SampleProps } from './types';

/**
 * Sample atom — a trivial component rendered as a `<div>` with its `label`
 * and optional `children`.
 *
 * This exists only to prove the registry self-registration pattern in substep
 * 04.1. It demonstrates the per-component folder layout (`index.ts` +
 * `*.tsx` + `types.ts` + `*.spec.ts`) that every real atom in 04.2 will reuse.
 * It consumes a theme token (`var(--color-text)`) to model the theming
 * contract, but stays presentational with no business logic.
 *
 * @param props - {@link SampleProps}
 */
export function Sample({ label, children }: SampleProps): ReactElement {
  return (
    <div className="sample" data-testid="sample" style={{ color: 'var(--color-text)' }}>
      <span className="sample__label">{label}</span>
      {children}
    </div>
  );
}
