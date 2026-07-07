import type { Linter } from 'eslint';
import base from './base.js';
import web from './web.js';
import node from './node.js';
import reactLibrary from './react-library.js';

export { default as base } from './base.js';
export { default as web } from './web.js';
export { default as node } from './node.js';
export { default as reactLibrary } from './react-library.js';

/**
 * All presets, in preset order: base, web, node, react-library.
 *
 * @example
 * ```ts
 * import presets from '@starter/eslint-config/index';
 * console.log(presets.base, presets.web, presets.node, presets.reactLibrary);
 * ```
 */
const presets: {
  readonly base: Linter.Config[];
  readonly web: Linter.Config[];
  readonly node: Linter.Config[];
  readonly reactLibrary: Linter.Config[];
} = {
  base,
  web,
  node,
  reactLibrary,
};

export default presets;
