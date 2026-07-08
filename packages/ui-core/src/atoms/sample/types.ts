import type { ReactNode } from 'react';

/**
 * Props for the {@link Sample} atom.
 *
 * Kept minimal to prove the self-registration pattern; 04.2 introduces the
 * real atoms with richer prop surfaces. The shape mirrors the Zod schema in
 * `Sample.spec.ts` (the spec is the source of truth — these types stay
 * consistent with it).
 */
export interface SampleProps {
  /** Text rendered inside the sample. */
  label: string;
  /** Optional children rendered after the label. */
  children?: ReactNode;
}
